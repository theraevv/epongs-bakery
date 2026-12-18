"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const OWNER_EMAIL = "raextaku@gmail.com";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState(OWNER_EMAIL);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const supabase = createClient();
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInError) throw signInError;

      if (data.user?.email?.toLowerCase() !== OWNER_EMAIL) {
        await supabase.auth.signOut();
        throw new Error("This account is not authorized to access the bakery dashboard.");
      }

      router.replace("/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f3eadb] px-5 py-12">
      <div className="w-full max-w-md rounded-3xl border border-[#e4d4c0] bg-[#fbf7ef] p-8 shadow-xl shadow-[#49301f]/5 sm:p-10">
        <Link href="/" className="text-xs font-bold uppercase tracking-[.18em] text-[#a66534]">← Back to bakery</Link>
        <p className="eyebrow mt-10 text-[#a66534]">Owner access</p>
        <h1 className="serif mt-3 text-4xl text-[#49301f]">Welcome back.</h1>
        <p className="mt-3 text-sm leading-6 text-[#806b57]">Sign in to manage Epong&apos;s Bakery products and photos.</p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <label className="block text-sm font-semibold text-[#49301f]">
            Email address
            <input
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-2 w-full rounded-xl border border-[#d9c8b2] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#a66534] focus:ring-2 focus:ring-[#a66534]/15"
            />
          </label>
          <label className="block text-sm font-semibold text-[#49301f]">
            Password
            <input
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="mt-2 w-full rounded-xl border border-[#d9c8b2] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#a66534] focus:ring-2 focus:ring-[#a66534]/15"
            />
          </label>

          {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

          <button disabled={loading} className="w-full rounded-full bg-[#49301f] px-6 py-4 text-sm font-bold text-white transition hover:bg-[#76563c] disabled:cursor-not-allowed disabled:opacity-60">
            {loading ? "Signing in…" : "Sign in to dashboard"}
          </button>
        </form>
        <p className="mt-6 text-center text-xs leading-5 text-[#9a8774]">Restricted to the registered bakery owner account.</p>
      </div>
    </main>
  );
}
