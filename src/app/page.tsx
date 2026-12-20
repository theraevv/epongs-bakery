"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { ArrowDown, ArrowRight, Clock3, Facebook, MapPin, Menu, MessageCircle, X } from "lucide-react";

type Product = {
  id: string;
  name: string;
  description: string | null;
  price: number | string;
  image_url: string | null;
};

const fallbackProductImage = "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=85";

const facebookUrl = process.env.NEXT_PUBLIC_FACEBOOK_URL || "https://www.facebook.com/epongsbakery";
const messengerUrl = process.env.NEXT_PUBLIC_MESSENGER_URL || "https://www.messenger.com/t/816703738369231";
const mapsUrl = process.env.NEXT_PUBLIC_MAPS_URL || "https://maps.app.goo.gl/QRUFRs3WDjXCSeWQ7";

export default function HomePage() {
  const reduceMotion = useReducedMotion();
  const [language, setLanguage] = useState<"en" | "fil">("en");
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("#products");
  const [products, setProducts] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadProducts() {
      try {
        const supabase = createClient();
        const { data, error } = await supabase
          .from("products")
          .select("id, name, description, price, image_url")
          .eq("is_available", true)
          .order("created_at", { ascending: false });

        if (error) throw error;
        if (active) setProducts((data ?? []) as Product[]);
      } catch (err) {
        if (active) {
          setProductsError(err instanceof Error ? err.message : "Unable to load the product catalog.");
        }
      } finally {
        if (active) setProductsLoading(false);
      }
    }

    loadProducts();
    return () => { active = false; };
  }, []);
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.18, rootMargin: "0px 0px -36px 0px" });
    document.querySelectorAll(".scroll-reveal, .product-card").forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [products]);
  useEffect(() => {
    const sections = document.querySelectorAll("#products, #about, #contact");
    const updateActive = () => {
      let current = "#products";
      sections.forEach((section) => {
        if (section.getBoundingClientRect().top <= 180) current = `#${section.id}`;
      });
      setActiveSection(current);
    };
    updateActive();
    window.addEventListener("scroll", updateActive, { passive: true });
    return () => window.removeEventListener("scroll", updateActive);
  }, []);
  const fil = language === "fil";
  const nav = fil
    ? [{ label: "Mga Tinapay", href: "#products" }, { label: "Tungkol", href: "#about" }, { label: "Lokasyon", href: "#contact" }]
    : [{ label: "Our Bread", href: "#products" }, { label: "Our Story", href: "#about" }, { label: "Find Us", href: "#contact" }];

  return (
    <main>
      <header className="sticky top-0 z-50 border-b border-[#e9dece] bg-[#fbf7ef]/95 backdrop-blur">
        <div className="container-shell flex h-[76px] items-center justify-between">
          <a href="#" className="flex items-center gap-3" aria-label="Epong's Bakery home">
            <Image src="/epongs-bakery-logo.svg" alt="Epong\'s Bakery logo" width={56} height={56} priority className="h-14 w-14 object-contain" />
            <span className="serif text-[21px] font-bold leading-none text-[#49301f]">Epong&apos;s <span className="block pt-1 font-normal tracking-[.2em] text-[10px]">BAKERY</span></span>
          </a>
          <nav className="hidden items-center gap-9 md:flex" aria-label="Bakery sections">
            {nav.map((item) => <a key={item.href} href={item.href} onClick={() => setActiveSection(item.href)} aria-current={activeSection === item.href ? "location" : undefined} className="relative py-3 text-sm text-[#6f5947] transition-colors hover:text-[#d87935]">{item.label}{activeSection === item.href && <motion.span layoutId="nav-indicator" className="absolute bottom-1 left-0 h-0.5 w-full rounded-full bg-[#d87935]" transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 32 }}/>}</a>)}
          </nav>
          <div className="hidden items-center gap-3 md:flex">
            <button onClick={() => setLanguage(fil ? "en" : "fil")} className="pressable rounded-full border border-[#d9c8b2] px-3 py-2 text-xs font-semibold text-[#654a34]">{fil ? "EN" : "FIL"}</button>
            <a href={messengerUrl} target="_blank" rel="noreferrer" className="pressable rounded-full bg-[#e8b27e] px-5 py-3 text-xs font-bold text-[#49301f] shadow-sm transition hover:-translate-y-0.5 hover:bg-[#d99a62]">{fil ? "Mag-message" : "Message us"} <ArrowRight className="ml-2 inline" size={14}/></a>
          </div>
          <button className="md:hidden" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">{menuOpen ? <X/> : <Menu/>}</button>
        </div>
        {menuOpen && <div className="container-shell flex flex-col gap-4 pb-5 md:hidden">{nav.map(item => <a key={item.href} href={item.href} onClick={() => setMenuOpen(false)}>{item.label}</a>)}<button onClick={() => setLanguage(fil ? "en" : "fil")} className="self-start rounded-full border border-[#d9c8b2] px-4 py-2 text-sm">{fil ? "English" : "Filipino"}</button></div>}
      </header>

      <section className="relative overflow-hidden bg-[#f1e5d4]">
        <div className="container-shell grid min-h-[650px] items-center gap-12 py-16 md:grid-cols-[1.02fr_.98fr] md:py-20">
          <div className="reveal relative z-10">
            <p className="eyebrow mb-6 text-[#a66534]">{fil ? "Mula sa aming panaderya, para sa inyong tahanan" : "From our oven to your home"}</p>
            <h1 className="serif max-w-[650px] text-5xl leading-[1.04] tracking-[-.045em] text-[#49301f] md:text-7xl">{fil ? <>Sarap na <em className="font-normal text-[#d87935]">bagong luto,</em> araw-araw.</> : <>A little warmth, <em className="font-normal text-[#d87935]">freshly baked</em> every day.</>}</h1>
            <p className="mt-7 max-w-[470px] text-base leading-8 text-[#765f4b]">{fil ? "Mga paboritong tinapay na inihanda nang may malasakit. Bisitahin kami sa Labuyo, Tangub City." : "Everyday bakery favorites, prepared with care and made to bring a little more joy to your table. Visit us in Labuyo, Tangub City."}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <a href="#products" className="pressable rounded-full bg-[#e8b27e] px-7 py-4 text-sm font-bold text-[#49301f] shadow-sm transition hover:-translate-y-1 hover:bg-[#d99a62]">{fil ? "Tingnan ang mga tinapay" : "Explore our bread"} <ArrowRight className="ml-2 inline" size={16}/></a>
              <a href={messengerUrl} target="_blank" rel="noreferrer" className="pressable rounded-full border border-[#bda88f] px-7 py-4 text-sm font-bold text-[#49301f] transition hover:bg-white/50"><MessageCircle className="mr-2 inline" size={16}/>{fil ? "Magtanong" : "Ask us"}</a>
            </div>
            <div className="mt-14 flex items-center gap-3 text-xs text-[#856e58]"><span className="h-px w-10 bg-[#b99d7b]"/>{fil ? "Ginawa nang may malasakit sa bawat kagat" : "Made with care, enjoyed with every bite"}</div>
          </div>
          <div className="hero-visual relative mx-auto w-full max-w-[540px]">
            <div className="absolute -inset-3 rounded-[32px] border border-[#c8a985]"/>
            <div className="relative aspect-[16/10] overflow-hidden rounded-[24px] bg-[#dfc5a4]">
              <img
                src="/epongs-bakery-storefront.webp"
                alt="Epong's Bakery storefront with its logo visible"
                className="h-full w-full object-cover object-[22%_center]"
              />
              <div className="absolute bottom-5 left-5 rounded-2xl bg-[#fbf7ef]/95 px-5 py-4 shadow-lg">
                <p className="eyebrow text-[#a66534]">
                  {fil ? "Laging sariwa" : "Fresh from the oven"}
                </p>
                <p className="serif mt-1 text-xl text-[#49301f]">
                  {fil ? "Para sa bawat araw" : "Made for everyday moments"}
                </p>
              </div>
            </div>
            <div className="bakery-badge absolute -right-2 top-10 flex h-24 w-24 rotate-12 flex-col items-center justify-center rounded-full bg-[#e98a43] text-center text-[#49301f] shadow-lg md:-right-8"><span className="serif text-2xl">♥</span><span className="eyebrow text-[8px]">{fil ? "Gawang may puso" : "Baked with love"}</span></div>
          </div>
        </div>
        <a href="#products" className="absolute bottom-5 left-1/2 hidden -translate-x-1/2 items-center gap-2 text-[10px] uppercase tracking-[.2em] text-[#96795e] md:flex">{fil ? "Mag-scroll" : "Scroll to discover"} <ArrowDown size={13}/></a>
      </section>

      <section id="products" className="container-shell py-24">
        <div className="mb-12 flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div><p className="eyebrow mb-4 text-[#b16b37]">{fil ? "Mga paborito ng lahat" : "Made for your everyday"}</p><h2 className="serif text-4xl tracking-tight text-[#49301f] md:text-5xl">{fil ? "Mula sa aming panaderya" : "Freshly baked favorites"}</h2><p className="mt-4 max-w-xl text-sm leading-7 text-[#806b57]">{fil ? "Tuklasin ang aming mga tinapay. Mag-message para sa tanong tungkol sa availability." : "Take a look at our bakery favorites. Send us a message to ask about today's availability."}</p></div>
          <a href={messengerUrl} target="_blank" rel="noreferrer" className="text-sm font-bold text-[#9a5d30] underline underline-offset-4">{fil ? "Magtanong sa Messenger" : "Ask about our bread"} <ArrowRight className="ml-1 inline" size={14}/></a>
        </div>
        {productsLoading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" role="status" aria-label={fil ? "Kinukuha ang mga produkto" : "Loading bakery favorites"}>
            {[0, 1, 2].map((item) => <div key={item} className="space-y-4" aria-hidden="true"><div className="bakery-shimmer aspect-[4/3] rounded-[3px]"/><div className="bakery-shimmer h-7 w-2/3 rounded"/><div className="bakery-shimmer h-4 w-full rounded"/></div>)}
            <span className="sr-only">{fil ? "Kinukuha ang mga produkto..." : "Loading bakery favorites..."}</span>
          </div>
        ) : productsError ? (
          <p role="alert" className="rounded-xl bg-[#f8e8df] px-5 py-4 text-sm text-[#8a3d25]">{fil ? "Hindi ma-load ang mga produkto sa ngayon." : "We could not load the product catalog right now. Please try again later."}</p>
        ) : products.length === 0 ? (
          <p className="rounded-xl border border-dashed border-[#cbb69d] px-5 py-12 text-center text-sm text-[#806b57]">{fil ? "Wala pang produktong available. Bumalik muli sa susunod." : "There are no available products at the moment. Please check back soon."}</p>
        ) : (
          <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => <article key={product.id} className="group product-card">
              <div className="relative mb-5 aspect-[4/3] overflow-hidden rounded-[3px] bg-[#eadcc9]">
                <img src={product.image_url || fallbackProductImage} alt={product.name} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105"/>
                <span className="absolute left-4 top-4 bg-[#fbf7ef]/95 px-3 py-2 text-[9px] font-bold uppercase tracking-[.14em] text-[#795333]">{fil ? "Paborito ng panaderya" : "Bakery favorite"}</span>
              </div>
              <div className="flex items-start justify-between gap-3"><div><h3 className="serif text-2xl text-[#49301f]">{product.name}</h3><p className="mt-2 max-w-[270px] text-sm leading-6 text-[#806b57]">{product.description || (fil ? "Masarap na tinapay na inihanda nang may malasakit." : "A freshly prepared bakery favorite, made with care.")}</p></div><p className="shrink-0 text-sm font-bold text-[#9a5d30]">₱{Number(product.price).toFixed(2)}</p></div>
            </article>)}
          </div>
        )}
      </section>

      <section id="about" className="scroll-reveal bg-[#49301f] py-24 text-[#fbf7ef]">
        <div className="container-shell grid gap-12 md:grid-cols-2 md:items-center">
          <div><p className="eyebrow mb-5 text-[#e9a46d]">{fil ? "Ang aming kuwento" : "A little about us"}</p><h2 className="serif text-4xl leading-tight md:text-5xl">{fil ? <>Simpleng saya sa bawat <em className="font-normal text-[#e9a46d]">kagat.</em></> : <>Simple joys, made one <em className="font-normal text-[#e9a46d]">bake</em> at a time.</>}</h2></div>
          <div><p className="text-sm leading-8 text-[#e0cdb8]">{fil ? "Sa Epong's Bakery, naniniwala kami na ang masarap na tinapay ay bahagi ng masasayang sandali sa araw-araw. Halina&apos;t bumisita at tikman ang aming mga paninda." : "At Epong&apos;s Bakery, we believe good bread belongs in life&apos;s everyday moments. Whether it is a quick breakfast, an afternoon snack, or something to share at home, we are happy to be part of your day."}</p><a href={messengerUrl} target="_blank" rel="noreferrer" className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-[#f0b47f]">{fil ? "Kumustahin kami" : "Say hello"} <ArrowRight size={16}/></a></div>
        </div>
      </section>

      <section id="contact" className="scroll-reveal container-shell py-24">
        <div className="grid gap-12 md:grid-cols-[.9fr_1.1fr]">
          <div><p className="eyebrow mb-4 text-[#b16b37]">{fil ? "Bumisita sa amin" : "Come say hello"}</p><h2 className="serif text-4xl leading-tight text-[#49301f] md:text-5xl">{fil ? "Nasa malapit lang kami." : "Your neighborhood bakery."}</h2><p className="mt-5 text-sm leading-7 text-[#806b57]">{fil ? "Hanapin kami sa Barangay Labuyo, Tangub City. Masaya kaming makita kayo!" : "Find us in Barangay Labuyo, Tangub City. We would love to see you."}</p>
            <a href={mapsUrl} target="_blank" rel="noreferrer" className="pressable mt-7 inline-flex items-center gap-2 rounded-full bg-[#e8b27e] px-6 py-4 text-sm font-bold text-[#49301f] shadow-sm transition hover:-translate-y-0.5 hover:bg-[#d99a62]"><MapPin size={16}/>{fil ? "Kumuha ng direksyon" : "Get directions"} <ArrowRight size={15}/></a>
          </div>
          <div className="bg-[#f1e7d9] p-8 md:p-10">
            <div className="mb-7 flex items-center gap-3"><Clock3 className="text-[#a66534]"/><h3 className="serif text-2xl text-[#49301f]">{fil ? "Oras ng operasyon" : "Opening hours"}</h3></div>
            <div className="space-y-4 text-sm"><div className="flex justify-between border-b border-[#d9c8b2] pb-3"><span className="text-[#806b57]">{fil ? "Lunes – Sabado" : "Monday – Saturday"}</span><strong className="text-[#49301f]">6:00 AM – 7:00 PM</strong></div><div className="flex justify-between border-b border-[#d9c8b2] pb-3"><span className="text-[#806b57]">{fil ? "Linggo" : "Sunday"}</span><strong className="text-[#49301f]">10:00 AM – 7:00 PM</strong></div></div>
            <div className="mt-8 flex flex-wrap gap-3"><a href={facebookUrl} target="_blank" rel="noreferrer" className="pressable inline-flex items-center gap-2 rounded-full border border-[#cbb69d] px-5 py-3 text-xs font-bold text-[#49301f] hover:bg-white/60"><Facebook size={15}/>Facebook Page</a><a href={messengerUrl} target="_blank" rel="noreferrer" className="pressable inline-flex items-center gap-2 rounded-full border border-[#cbb69d] px-5 py-3 text-xs font-bold text-[#49301f] hover:bg-white/60"><MessageCircle size={15}/>Messenger</a></div>
          </div>
        </div>
      </section>

            <footer className="bg-[#2f2118] py-9 text-[#e9d9c6]">
        <div className="container-shell flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div>
            <p className="serif text-2xl">Epong&apos;s Bakery</p>
            <p className="mt-2 text-xs text-[#bca58c]">
              Barangay Labuyo, Tangub City, Philippines
            </p>
          </div>
          <p className="text-xs text-[#bca58c]">
            © {new Date().getFullYear()} Epong&apos;s Bakery.{" "}
            {fil ? "Ginawa nang may malasakit." : "Made with care."}
          </p>
        </div>
      </footer>
    </main>
  );
}
