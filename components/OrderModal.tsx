"use client";

import { FormEvent, useState } from "react";
import { FaTimes } from "react-icons/fa";
import type { CreateOrderResponse, OrderPayload, OrderType } from "../types/order";
import theme from "../lib/theme";

type OrderModalProps = {
  open: boolean;
  initialDate: string;
  initialType: OrderType;
  initialProduct?: string;
  onClose: () => void;
  onSubmit: (order: OrderPayload) => Promise<CreateOrderResponse>;
};

function isGratinProduct(productName: string) {
  return /gratin/i.test(productName);
}

export default function OrderModal({
  open,
  initialDate,
  initialType,
  initialProduct,
  onClose,
  onSubmit,
}: OrderModalProps) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [product, setProduct] = useState(initialProduct || theme.products[0]?.name || "");
  const [quantity, setQuantity] = useState(1);
  const [type, setType] = useState<OrderType>(initialType);
  const [date, setDate] = useState(initialDate);
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState<string>("");

  const isGratin = isGratinProduct(product);
  const effectiveType: OrderType = isGratin ? type : "reservation";
  const minDate = isGratin ? new Date().toISOString().slice(0, 10) : initialDate;

  if (!open) {
    return null;
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus("loading");
    setMessage("");

    const payload: OrderPayload = {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      phone: phone.trim(),
      location: location.trim(),
      product,
      quantity,
      type: effectiveType,
      date,
    };

    const result = await onSubmit(payload);

    if (result.success) {
      setStatus("success");
      setMessage(result.message);
      setTimeout(() => {
        onClose();
      }, 1400);
      return;
    }

    setStatus("error");
    setMessage(result.message ?? "Une erreur est survenue.");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 py-8">
      <div className="w-full max-w-2xl rounded-4xl bg-white p-8 shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-[#AD1457]/10 pb-4 mb-6">
          <div>
            <h2 className="text-3xl font-bold text-[#AD1457]">Passer une commande</h2>
            <p className="mt-2 text-sm text-[#6b1f47]/80">
              Remplissez le formulaire pour réserver ou commander votre produit.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-3 text-[#AD1457] transition hover:bg-[#AD1457]/10"
            aria-label="Fermer"
          >
            <FaTimes />
          </button>
        </div>

        <form className="grid gap-4" onSubmit={handleSubmit}>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium text-[#4f1d37]">
              Prénom
              <input
                value={firstName}
                onChange={(event) => setFirstName(event.target.value)}
                className="mt-2 w-full rounded-3xl border border-[#AD1457]/20 bg-[#FAF6F2] px-4 py-3 text-sm text-[#161211] outline-none transition focus:border-[#AD1457]"
                required
              />
            </label>
            <label className="block text-sm font-medium text-[#4f1d37]">
              Nom
              <input
                value={lastName}
                onChange={(event) => setLastName(event.target.value)}
                className="mt-2 w-full rounded-3xl border border-[#AD1457]/20 bg-[#FAF6F2] px-4 py-3 text-sm text-[#161211] outline-none transition focus:border-[#AD1457]"
                required
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium text-[#4f1d37]">
              Téléphone
              <input
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                className="mt-2 w-full rounded-3xl border border-[#AD1457]/20 bg-[#FAF6F2] px-4 py-3 text-sm text-[#161211] outline-none transition focus:border-[#AD1457]"
                required
              />
            </label>
            <label className="block text-sm font-medium text-[#4f1d37]">
              Lieu de retrait / livraison
              <input
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                className="mt-2 w-full rounded-3xl border border-[#AD1457]/20 bg-[#FAF6F2] px-4 py-3 text-sm text-[#161211] outline-none transition focus:border-[#AD1457]"
                required
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <label className="block text-sm font-medium text-[#4f1d37]">
              Produit
              <select
                value={product}
                onChange={(event) => setProduct(event.target.value)}
                className="mt-2 w-full rounded-3xl border border-[#AD1457]/20 bg-[#FAF6F2] px-4 py-3 text-sm text-[#161211] outline-none transition focus:border-[#AD1457]"
                required
              >
                {theme.products.map((item) => (
                  <option key={item.name} value={item.name}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-sm font-medium text-[#4f1d37]">
              Quantité
              <input
                type="number"
                min={1}
                value={quantity}
                onChange={(event) => setQuantity(Number(event.target.value))}
                className="mt-2 w-full rounded-3xl border border-[#AD1457]/20 bg-[#FAF6F2] px-4 py-3 text-sm text-[#161211] outline-none transition focus:border-[#AD1457]"
                required
              />
            </label>

            <label className="block text-sm font-medium text-[#4f1d37]">
              Type de commande
              <select
                value={effectiveType}
                onChange={(event) => setType(event.target.value as OrderType)}
                disabled={!isGratin}
                className="mt-2 w-full rounded-3xl border border-[#AD1457]/20 bg-[#FAF6F2] px-4 py-3 text-sm text-[#161211] outline-none transition focus:border-[#AD1457] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <option value="commande">Commande</option>
                <option value="reservation">Réservation</option>
              </select>
              {!isGratin ? (
                <p className="mt-2 text-xs text-[#AD1457]/80">Ce produit est réservé par défaut.</p>
              ) : null}
            </label>
          </div>

          <label className="block text-sm font-medium text-[#4f1d37]">
            Date souhaitée
            <input
              type="date"
              min={minDate}
              value={date}
              onChange={(event) => setDate(event.target.value)}
              className="mt-2 w-full rounded-3xl border border-[#AD1457]/20 bg-[#FAF6F2] px-4 py-3 text-sm text-[#161211] outline-none transition focus:border-[#AD1457]"
              required
            />
          </label>

          {status !== "idle" && (
            <div
              className={`rounded-3xl px-4 py-3 text-sm ${
                status === "success"
                  ? "bg-emerald-100 text-emerald-900"
                  : "bg-rose-100 text-rose-900"
              }`}
            >
              {message}
            </div>
          )}

          <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-3xl border border-[#AD1457] px-6 py-3 text-sm font-semibold text-[#AD1457] transition hover:bg-[#FCE4EC]"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={status === "loading"}
              className="rounded-3xl bg-[#AD1457] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#C2185B] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {status === "loading" ? "Envoi..." : "Confirmer la commande"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
