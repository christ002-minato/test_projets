"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { HiArrowLeft, HiShoppingBag } from "react-icons/hi";
import { useCart } from "../../components/CartContext";
import CartItem from "../../components/CartItem";
import CheckoutModal from "../../components/CheckoutModal";

export default function CartPage() {
  const { items, cartCount, subtotal, updateQuantity, removeFromCart, clearCart } = useCart();
  const [showCheckout, setShowCheckout] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const handleSuccess = (text: string) => {
    setMessage(text);
    clearCart();
    setShowCheckout(false);
  };

  return (
    <div className="min-h-screen bg-[#FAF6F2] text-[#AD1457]">
      <div className="fixed inset-x-0 top-0 z-40 border-b border-[#AD1457]/10 bg-white/90 backdrop-blur-sm">
        <div className="container mx-auto flex items-center justify-between px-6 py-4">
          <Link href="/" className="inline-flex items-center gap-2 text-[#AD1457] transition hover:text-[#C2185B]">
            <HiArrowLeft size={24} /> Retour au menu
          </Link>
          <div className="inline-flex items-center gap-2 rounded-full bg-[#FCE4EC] px-4 py-3 text-sm font-semibold text-[#AD1457] shadow-sm">
            <HiShoppingBag size={18} /> {cartCount} article{cartCount > 1 ? "s" : ""}
          </div>
        </div>
      </div>

      <main className="container mx-auto px-6 pt-28 pb-32">
        <div className="mx-auto max-w-3xl space-y-6">
          <section className="rounded-[40px] bg-white p-6 shadow-2xl border border-[#AD1457]/10">
            <div className="flex items-start justify-between gap-4 mb-6">
              <div>
                <p className="text-sm uppercase tracking-[0.3em] text-[#AD1457]/70">Panier</p>
                <h1 className="mt-2 text-4xl font-bold text-[#AD1457]">Commande</h1>
              </div>
              <div className="rounded-3xl bg-[#FCE4EC] px-4 py-3 text-sm font-semibold text-[#AD1457] shadow-sm">
                {items.length} produit{items.length > 1 ? "s" : ""}
              </div>
            </div>

            <div className="space-y-4">
              <AnimatePresence mode="wait">
                {items.length > 0 ? (
                  items.map((item) => (
                    <CartItem
                      key={item.id}
                      item={item}
                      onQuantityChange={(quantity) => updateQuantity(item.id, quantity)}
                      onRemove={() => removeFromCart(item.id)}
                    />
                  ))
                ) : (
                  <motion.div
                    key="empty"
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-[40px] border border-dashed border-[#AD1457]/30 bg-[#FCE4EC] p-8 text-center"
                  >
                    <p className="text-lg font-semibold text-[#AD1457]">Votre panier est vide.</p>
                    <p className="mt-2 text-sm text-[#6b1f47]/80">Ajoutez un produit pour commencer votre commande premium.</p>
                    <Link
                      href="/"
                      className="mt-6 inline-flex rounded-full bg-[#AD1457] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#C2185B]"
                    >
                      Retour au menu
                    </Link>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </section>

          <section className="rounded-[40px] bg-[#FCE4EC] p-6 shadow-lg border border-[#AD1457]/10">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-3xl bg-white p-5 shadow-sm">
                <p className="text-sm uppercase tracking-[0.2em] text-[#AD1457]/70">Sous-total</p>
                <p className="mt-3 text-3xl font-bold text-[#AD1457]">{subtotal}f</p>
              </div>
              <div className="rounded-3xl bg-white p-5 shadow-sm">
                <p className="text-sm uppercase tracking-[0.2em] text-[#AD1457]/70">Mode de livraison</p>
                <p className="mt-3 text-base font-semibold text-[#6b1f47]">Livraison standard</p>
                <p className="mt-2 text-sm text-[#6b1f47]/70">L’option de livraison est gérée par le serveur.</p>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={() => window.location.assign("/")}
                className="rounded-3xl border border-[#AD1457] bg-white px-6 py-4 text-sm font-semibold text-[#AD1457] transition hover:bg-[#FCE4EC]"
              >
                Ajouter d’autres produits
              </button>
              <button
                type="button"
                disabled={items.length === 0}
                onClick={() => setShowCheckout(true)}
                className="rounded-3xl bg-[#AD1457] px-6 py-4 text-sm font-semibold text-white transition hover:bg-[#C2185B] disabled:cursor-not-allowed disabled:opacity-60"
              >
                Valider la commande
              </button>
            </div>

            
          </section>

          {message ? (
            <section className="rounded-[40px] bg-emerald-50 p-5 text-sm text-emerald-900 shadow-sm border border-emerald-200">
              {message}
            </section>
          ) : null}
        </div>
      </main>

      <CheckoutModal
        open={showCheckout}
        onClose={() => setShowCheckout(false)}
        items={items}
        onSuccess={handleSuccess}
      />
    </div>
  );
}
