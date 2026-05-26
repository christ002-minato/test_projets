"use client";

import type { CartItem } from "./CartContext";

type CartSummaryProps = {
  items: CartItem[];
  subtotal: number;
  deliveryTime: string;
  deliveryDate: string;
  deliveryLocation: string;
  gratinRemaining?: number;
};

const formatCurrency = (value: number) => `${value.toLocaleString("fr-FR")}f`;

export default function CartSummary({
  items,
  subtotal,
  deliveryTime,
  deliveryDate,
  deliveryLocation,
  gratinRemaining,
}: CartSummaryProps) {
  const total = subtotal;
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const typeLabel = items.some((item) => item.type === "commande")
    ? items.some((item) => item.type === "reservation")
      ? "Mixte"
      : "Commande"
    : "Réservation";

  return (
    <section className="rounded-[32px] border border-[#AD1457]/10 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.28em] text-[#AD1457]/70">Résumé de commande</p>
          <h3 className="mt-2 text-xl font-bold text-[#AD1457]">Détails de la commande</h3>
        </div>
        <span className="rounded-full bg-[#FCE4EC] px-3 py-1 text-xs font-semibold text-[#AD1457]">{typeLabel}</span>
      </div>

      <div className="space-y-4">
        {items.map((item) => (
          <div key={item.id} className="grid gap-4 rounded-3xl border border-[#AD1457]/10 bg-[#FDF2F8] p-4 sm:grid-cols-[auto_1fr]">
            <div className="h-20 w-20 overflow-hidden rounded-3xl bg-white shadow-sm">
              <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
            </div>
            <div className="space-y-2 text-sm text-[#6b1f47]/90">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <p className="font-semibold text-[#AD1457]">{item.name}</p>
                  <p className="mt-1 text-xs text-[#6b1f47]/70">{item.description}</p>
                </div>
                <p className="font-semibold text-[#AD1457]">{formatCurrency(item.unitPrice)}</p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-[#fff5f8] p-3 text-xs font-semibold text-[#6b1f47]">
                <span>Quantité : {item.quantity}</span>
                <span>Sous-total : {formatCurrency(item.unitPrice * item.quantity)}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 rounded-[28px] bg-[#FCE4EC] p-5 text-sm text-[#4f1d37] shadow-sm">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-3xl bg-white p-4 shadow-sm">
            <p className="text-xs uppercase tracking-[0.32em] text-[#AD1457]/70">Total produits</p>
            <p className="mt-2 text-2xl font-semibold text-[#AD1457]">{itemCount}</p>
          </div>
          <div className="rounded-3xl bg-white p-4 shadow-sm">
            <p className="text-xs uppercase tracking-[0.32em] text-[#AD1457]/70">Total général</p>
            <p className="mt-2 text-2xl font-semibold text-[#AD1457]">{formatCurrency(total)}</p>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-3 text-sm text-[#6b1f47]">
        <div className="rounded-3xl bg-[#fff5f8] p-4">
          <p className="font-semibold text-[#AD1457]">Date</p>
          <p className="mt-1">{deliveryDate}</p>
        </div>
        <div className="rounded-3xl bg-[#fff5f8] p-4">
          <p className="font-semibold text-[#AD1457]">Heure</p>
          <p className="mt-1">{deliveryTime}</p>
        </div>
        <div className="rounded-3xl bg-[#fff5f8] p-4">
          <p className="font-semibold text-[#AD1457]">Lieu</p>
          <p className="mt-1">{deliveryLocation || "À renseigner"}</p>
        </div>
      </div>

      <div className="mt-6 rounded-[28px] border border-[#AD1457]/10 bg-[#fff5f8] p-4 text-sm text-[#6b1f47] shadow-sm">
        <p className="font-semibold text-[#AD1457]">Quota du jour</p>
        {typeof gratinRemaining === "number" ? (
          <p className="mt-2">
            {gratinRemaining > 0
              ? `${220 - gratinRemaining} / 220 gratins réservés aujourd’hui`
              : "Quota du jour atteint. Votre commande sera réservée pour demain."}
          </p>
        ) : (
          <p className="mt-2 text-[#6b1f47]/70">Vérification du quota en cours...</p>
        )}
      </div>
    </section>
  );
}
