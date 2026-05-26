"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import About from "../components/About";
import Footer from "../components/Footer";
import Hero from "../components/Hero";
import Navbar from "../components/Navbar";
import Products from "../components/Products";
import { useCart } from "../components/CartContext";
import usePixel from "../hooks/usePixel";
import theme from "../lib/theme";

export default function Home() {
  const { addToCart } = useCart();
  const [gratinRemaining, setGratinRemaining] = useState<number | null>(null);
  const [banner, setBanner] = useState<{ type: "success" | "error" | "info"; message: string } | null>(null);
  const router = useRouter();

  const fetchGratinStatus = async () => {
    try {
      const response = await fetch("/api/check-gratin", { cache: "no-store" });
      const data = await response.json();
      if (response.ok) {
        const remaining = Math.max(0, 220 - (data.count ?? 0));
        setGratinRemaining(remaining);
      }
    } catch {
      setBanner({ type: "error", message: "Impossible de charger les disponibilités du gratin." });
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchGratinStatus();
  }, []);

  const { trackEvent } = usePixel();
  const defaultGratin = theme.products.find((product) => /gratin/i.test(product.name));

  return (
    <div className="min-h-full bg-[#FAF6F2] text-[#AD1457]">
      <Navbar />
      <main className="flex flex-col">
        <Hero
          onOrder={() => {
            if (defaultGratin) {
              trackEvent("ViewContent", {
                content_name: defaultGratin.name,
                content_type: "product",
                value: Number(defaultGratin.price.replace(/[^0-9]/g, "")) || 0,
                currency: "XOF",
                product_category: defaultGratin.description,
              });
              addToCart(defaultGratin as unknown as Parameters<typeof addToCart>[0]);
              trackEvent("AddToCart", {
                content_name: defaultGratin.name,
                content_type: "product",
                value: Number(defaultGratin.price.replace(/[^0-9]/g, "")) || 0,
                currency: "XOF",
                quantity: 1,
                order_type: /gratin/i.test(defaultGratin.name) ? "commande" : "reservation",
              });
            }
            router.push("/cart");
          }}
        />
        <Products gratinRemaining={gratinRemaining ?? undefined} />
        {banner ? (
          <div
            className={`mx-auto mb-8 max-w-6xl rounded-4xl border px-6 py-5 text-center text-sm font-semibold ${
              banner.type === "success"
                ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                : banner.type === "error"
                ? "border-rose-300 bg-rose-50 text-rose-900"
                : "border-slate-300 bg-slate-50 text-slate-900"
            }`}
          >
            {banner.message}
          </div>
        ) : null}
        <About />
        <section id="contact" className="py-20 sm:py-32 bg-[#FCE4EC]">
          <div className="container mx-auto px-6">
            <div className="rounded-4xl border border-[#FF4081]/50 bg-[#FCE4EC] p-10 text-[#AD1457] shadow-lg sm:p-16 max-w-6xl mx-auto">
              <h2 className="text-4xl font-bold tracking-tight sm:text-5xl mb-6">
                Contactez-nous pour un événement réussi
              </h2>
              <p className="mt-4 max-w-2xl text-lg leading-8 text-[#AD1457]/80 mb-8">
                Nous sommes à votre écoute pour organiser le buffet parfait, adapter les portions et gérer la logistique complète.
              </p>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-3xl bg-white p-6 shadow-md">
                  <h3 className="font-semibold text-[#AD1457]">Email</h3>
                  <a
                    href="mailto:contact@audelia.ci"
                    className="mt-2 block text-[#AD1457]/70 hover:text-[#AD1457] hover:underline"
                  >
                    contact@audelia.ci
                  </a>
                </div>
                <div className="rounded-3xl bg-white p-6 shadow-md">
                  <h3 className="font-semibold text-[#AD1457]">Téléphone</h3>
                  <a
                    href="tel:+22521252627"
                    className="mt-2 block text-[#AD1457]/70 hover:text-[#AD1457] hover:underline"
                  >
                    +225 21 25 26 27
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
