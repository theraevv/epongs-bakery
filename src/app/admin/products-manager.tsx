"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export type Product = {
  id: string;
  name: string;
  description: string | null;
  price: number | string;
  image_url: string | null;
  is_available: boolean;
  created_at: string;
};

type ProductDraft = {
  name: string;
  description: string;
  price: string;
  is_available: boolean;
};

const emptyDraft: ProductDraft = { name: "", description: "", price: "", is_available: true };

export default function ProductsManager({ initialProducts }: { initialProducts: Product[] }) {
  const [products, setProducts] = useState(initialProducts);
  const [draft, setDraft] = useState<ProductDraft>(emptyDraft);
  const [image, setImage] = useState<File | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function resetForm() {
    setDraft(emptyDraft);
    setImage(null);
    setEditingId(null);
    const input = document.getElementById("product-image") as HTMLInputElement | null;
    if (input) input.value = "";
  }

  function startEdit(product: Product) {
    setEditingId(product.id);
    setDraft({
      name: product.name,
      description: product.description ?? "",
      price: String(product.price),
      is_available: product.is_available,
    });
    setImage(null);
    setMessage("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");

    try {
      const supabase = createClient();
      let imageUrl = editingId ? products.find((item) => item.id === editingId)?.image_url ?? null : null;

      if (image) {
        if (!["image/jpeg", "image/png", "image/webp"].includes(image.type)) {
          throw new Error("Please upload a JPG, PNG, or WebP image.");
        }
        if (image.size > 5 * 1024 * 1024) {
          throw new Error("Image must be 5 MB or smaller.");
        }

        const extension = image.name.split(".").pop()?.toLowerCase() || "jpg";
        const filePath = `${crypto.randomUUID()}.${extension}`;
        const { error: uploadError } = await supabase.storage
          .from("product-images")
          .upload(filePath, image, { contentType: image.type, upsert: false });

        if (uploadError) throw uploadError;
        imageUrl = supabase.storage.from("product-images").getPublicUrl(filePath).data.publicUrl;
      }

      const payload = {
        name: draft.name.trim(),
        description: draft.description.trim() || null,
        price: Number(draft.price),
        image_url: imageUrl,
        is_available: draft.is_available,
      };

      if (!payload.name) throw new Error("Product name is required.");
      if (!Number.isFinite(payload.price) || payload.price < 0) throw new Error("Enter a valid non-negative price.");

      if (editingId) {
        const { data, error: updateError } = await supabase
          .from("products")
          .update(payload)
          .eq("id", editingId)
          .select("id, name, description, price, image_url, is_available, created_at")
          .single();
        if (updateError) throw updateError;
        setProducts((current) => current.map((item) => item.id === editingId ? data as Product : item));
        setMessage("Product updated successfully.");
      } else {
        const { data, error: insertError } = await supabase
          .from("products")
          .insert(payload)
          .select("id, name, description, price, image_url, is_available, created_at")
          .single();
        if (insertError) throw insertError;
        setProducts((current) => [data as Product, ...current]);
        setMessage("Product added successfully.");
      }

      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function deleteProduct(product: Product) {
    if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`)) return;
    setBusy(true);
    setError("");
    setMessage("");

    try {
      const supabase = createClient();
      const { error: deleteError } = await supabase.from("products").delete().eq("id", product.id);
      if (deleteError) throw deleteError;
      setProducts((current) => current.filter((item) => item.id !== product.id));
      setMessage(`${product.name} was deleted.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete this product.");
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    window.location.assign("/login");
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(280px,.8fr)_minmax(0,1.2fr)]">
      <section className="h-fit rounded-2xl border border-[#e6d5bd] bg-[#fbf7ef] p-6">
        <div className="mb-6 flex items-center justify-between gap-3">
          <h2 className="serif text-2xl text-[#49301f]">{editingId ? "Edit product" : "Add a product"}</h2>
          {editingId && <button type="button" onClick={resetForm} className="text-xs font-semibold text-[#a66534] underline">Cancel edit</button>}
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block text-sm font-semibold text-[#49301f]">Product name
            <input required maxLength={100} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="e.g. Pandesal" className="mt-2 w-full rounded-xl border border-[#d9c8b2] bg-white px-4 py-3 text-sm outline-none focus:border-[#a66534]" />
          </label>
          <label className="block text-sm font-semibold text-[#49301f]">Description
            <textarea rows={3} maxLength={500} value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} placeholder="Describe this bakery item…" className="mt-2 w-full resize-y rounded-xl border border-[#d9c8b2] bg-white px-4 py-3 text-sm outline-none focus:border-[#a66534]" />
          </label>
          <label className="block text-sm font-semibold text-[#49301f]">Price (PHP)
            <input required type="number" min="0" step="0.01" value={draft.price} onChange={(e) => setDraft({ ...draft, price: e.target.value })} placeholder="0.00" className="mt-2 w-full rounded-xl border border-[#d9c8b2] bg-white px-4 py-3 text-sm outline-none focus:border-[#a66534]" />
          </label>
          <label className="block text-sm font-semibold text-[#49301f]">Product photo <span className="font-normal text-[#9a8774]">(optional, max 5 MB)</span>
            <input id="product-image" type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => setImage(e.target.files?.[0] ?? null)} className="mt-2 block w-full text-sm text-[#806b57] file:mr-3 file:rounded-full file:border-0 file:bg-[#f1e5d4] file:px-4 file:py-2 file:text-xs file:font-bold file:text-[#49301f]" />
          </label>
          <label className="flex items-center gap-3 text-sm text-[#49301f]">
            <input type="checkbox" checked={draft.is_available} onChange={(e) => setDraft({ ...draft, is_available: e.target.checked })} className="h-4 w-4 accent-[#a66534]" />
            Available for customers
          </label>
          {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
          {message && <p role="status" className="rounded-xl bg-green-50 px-4 py-3 text-sm text-green-800">{message}</p>}
          <button disabled={busy} className="w-full rounded-full bg-[#49301f] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#76563c] disabled:opacity-60">{busy ? "Saving…" : editingId ? "Save changes" : "Add product"}</button>
        </form>
        <button onClick={signOut} className="mt-5 w-full rounded-full border border-[#d9c8b2] px-5 py-3 text-sm font-semibold text-[#654a34] transition hover:bg-white">Sign out</button>
      </section>

      <section>
        <div className="mb-4 flex items-end justify-between gap-3">
          <div><p className="eyebrow text-[#a66534]">Your catalog</p><h2 className="serif mt-1 text-2xl text-[#49301f]">{products.length} products</h2></div>
          <Link href="/" className="text-xs font-bold text-[#9a5d30] underline underline-offset-4">View website ↗</Link>
        </div>
        <div className="space-y-3">
          {products.length === 0 && <div className="rounded-2xl border border-dashed border-[#cbb69d] bg-[#fbf7ef] p-8 text-center text-sm text-[#806b57]">No products yet. Add your first bakery item using the form.</div>}
          {products.map((product) => (
            <article key={product.id} className="flex gap-4 rounded-2xl border border-[#e6d5bd] bg-[#fbf7ef] p-4">
              <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-[#eadcc9]">
                {product.image_url ? <img src={product.image_url} alt={product.name} className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center text-[10px] font-bold uppercase tracking-wider text-[#a58b70]">No photo</div>}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold text-[#49301f]">{product.name}</h3>
                  <span className={product.is_available ? "rounded-full bg-green-100 px-2 py-1 text-[10px] font-bold text-green-800" : "rounded-full bg-stone-200 px-2 py-1 text-[10px] font-bold text-stone-600"}>{product.is_available ? "Available" : "Unavailable"}</span>
                </div>
                <p className="mt-1 line-clamp-2 text-xs leading-5 text-[#806b57]">{product.description || "No description"}</p>
                <p className="mt-2 text-sm font-bold text-[#9a5d30]">₱{Number(product.price).toFixed(2)}</p>
              </div>
              <div className="flex shrink-0 flex-col gap-2">
                <button disabled={busy} onClick={() => startEdit(product)} className="rounded-full border border-[#d9c8b2] px-3 py-2 text-xs font-bold text-[#654a34] hover:bg-white disabled:opacity-50">Edit</button>
                <button disabled={busy} onClick={() => deleteProduct(product)} className="rounded-full border border-red-200 px-3 py-2 text-xs font-bold text-red-700 hover:bg-red-50 disabled:opacity-50">Delete</button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
