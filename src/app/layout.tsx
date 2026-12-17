import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Epong's Bakery | Freshly Baked, Made with Care",
  description: "Discover freshly baked favorites from Epong's Bakery in Barangay Labuyo, Tangub City. Browse our bread selection and message us on Facebook.",
  metadataBase: new URL("https://epongs-bakery.vercel.app"),
  openGraph: {
    title: "Epong's Bakery",
    description: "Freshly baked favorites, made with care.",
    type: "website"
  }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
