import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ProductsManager, { type Product } from "./products-manager";

const OWNER_EMAIL = "raextaku@gmail.com";

export default async function AdminPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");
  if (user.email?.toLowerCase() !== OWNER_EMAIL) redirect("/");

  const { data, error } = await supabase
    .from("products")
    .select("id, name, description, price, image_url, is_available, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Unable to load products: ${error.message}`);
  }

  const products = (data ?? []) as Product[];

  return (
    <main className="min-h-screen bg-[#f7f1e8]">
      <header className="border-b border-[#e6d5bd] bg-[#fbf7ef]">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-5">
          <div>
            <Link href="/" className="serif text-2xl font-bold text-[#49301f]">Epong&apos;s Bakery</Link>
            <p className="mt-1 text-xs uppercase tracking-[.16em] text-[#a66534]">Owner dashboard</p>
          </div>
          <p className="hidden text-sm text-[#806b57] sm:block">{user.email}</p>
        </div>
      </header>
      <div className="mx-auto max-w-6xl px-5 py-10">
        <div className="mb-8">
          <p className="eyebrow text-[#a66534]">Catalog management</p>
          <h1 className="serif mt-2 text-4xl text-[#49301f]">Your products</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#806b57]">Add bakery items, update prices, change availability, and upload product photos. Changes are saved directly to Supabase.</p>
        </div>
        <ProductsManager initialProducts={products} />
      </div>
    </main>
  );
}
