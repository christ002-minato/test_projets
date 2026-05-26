"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { HiX } from "react-icons/hi";
import type { CartItem } from "./CartContext";
import CartSummary from "./CartSummary";
import ErrorState from "./ErrorState";
import LoadingState from "./LoadingState";
import ReservationPopup from "./ReservationPopup";
import usePixel from "../hooks/usePixel";

type CheckoutModalProps = {
  open: boolean;
  onClose: () => void;
  items: CartItem[];
  onSuccess: (message: string) => void;
};

type Receipt = {
  message: string;
  reservedDate: string;
  reference: string;
};

const midiSlots = ["11:00", "11:30", "12:00", "12:30", "13:00"];
const soirSlots = ["13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00"];

function formatDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

function getTomorrow() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return formatDate(tomorrow);
}

export default function CheckoutModal({ open, onClose, items, onSuccess }: CheckoutModalProps) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [date, setDate] = useState(() => {
    const today = formatDate(new Date());
    const tomorrow = getTomorrow();
    return items.some((item) => !item.isGratin) ? tomorrow : today;
  });
  const [time, setTime] = useState("12:00");
  const [slot, setSlot] = useState<"midi" | "soir">("midi");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [quotaPopup, setQuotaPopup] = useState(false);
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [gratinCount, setGratinCount] = useState<number | null>(null);
  const [gratinAvailableState, setGratinAvailableState] = useState(true);
  const { trackEvent } = usePixel();

  const hasGratin = items.some((item) => item.isGratin);
  const hasReservationOnly = items.some((item) => !item.isGratin);
  const minDate = hasReservationOnly ? getTomorrow() : formatDate(new Date());
  const todayIso = formatDate(new Date());
  const tomorrowIso = getTomorrow();
  const shouldCheckGratin = open && hasGratin && date === todayIso;
  const gratinAvailable = shouldCheckGratin ? gratinAvailableState : true;
  const deliveryLocation = location.trim();
  const deliveryOptions = slot === "midi" ? midiSlots : soirSlots;

  useEffect(() => {
    if (!deliveryOptions.includes(time)) {
      setTime(deliveryOptions[0]);
    }
  }, [deliveryOptions, time]);

  useEffect(() => {
    if (!shouldCheckGratin) {
      return;
    }

    const abortController = new AbortController();

    const checkGratin = async () => {
      try {
        const response = await fetch("/api/check-gratin", { cache: "no-store", signal: abortController.signal });
        const data = await response.json();
        const available = response.ok && data.available;
        setGratinAvailableState(available);
        setGratinCount(typeof data.count === "number" ? data.count : null);
      } catch {
        setGratinAvailableState(true);
      }
    };

    void checkGratin();

    return () => abortController.abort();
  }, [open, hasGratin, date]);

  const totalItems = useMemo(() => items.reduce((sum, item) => sum + item.quantity, 0), [items]);
  const subtotal = useMemo(() => items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0), [items]);
  const gratinRemaining = gratinCount === null ? undefined : Math.max(0, 220 - gratinCount);

  useEffect(() => {
    if (open && items.length > 0) {
      trackEvent("InitiateCheckout", {
        value: subtotal,
        currency: "XOF",
        content_type: "cart",
        num_items: totalItems,
      });
    }
  }, [open, items.length, subtotal, totalItems, trackEvent]);

  const handleSubmit = async () => {
    if (!firstName || !lastName || !phone || !location) {
      const validationError = "Veuillez remplir tous les champs avant de confirmer.";
      setError(validationError);
      trackEvent("CheckoutError", {
        error_reason: "validation",
        message: validationError,
      });
      return;
    }

    if (!gratinAvailable && hasGratin && date === todayIso) {
      setQuotaPopup(true);
      return;
    }

    setLoading(true);
    setError(null);
    setInfo(null);

    const payload = {
      customer: {
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        phone: phone.trim(),
        location: location.trim(),
        delivery_date: date,
        delivery_time: time,
      },
      items: items.map((item) => ({
        id: item.id,
        name: item.name,
        quantity: item.quantity,
        price: item.unitPrice,
        type: item.type,
      })),
    };

    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        const failureMessage = data.message || "Impossible d’enregistrer votre commande. Réessayez dans quelques instants.";
        setError(failureMessage);
        trackEvent("CheckoutError", {
          error_reason: "submission",
          message: failureMessage,
          value: subtotal,
          currency: "XOF",
        });
        return;
      }

      trackEvent("Purchase", {
        value: subtotal,
        currency: "XOF",
        num_items: totalItems,
        content_name: items.map((item) => item.name).join(", "),
        order_type: items.some((item) => item.type === "reservation") ? "reservation" : "commande",
      });

      const reference = `NT-${Math.floor(100000 + Math.random() * 900000)}`;
      setReceipt({
        message: data.message || "Votre commande est confirmée.",
        reservedDate: data.reservedDate ?? date,
        reference,
      });
      setInfo("Votre reçu est prêt. Notre équipe vous contactera dans 30 minutes pour confirmer la commande.");
    } catch {
      setError("Impossible d’envoyer votre commande. Réessayez dans quelques instants.");
    } finally {
      setLoading(false);
    }
  };

  const handleReservationConfirm = () => {
    setDate(tomorrowIso);
    setQuotaPopup(false);
    setInfo("Date mise à jour pour une réservation J+1.");
  };

  const handleClose = () => {
    setReceipt(null);
    setError(null);
    setInfo(null);
    onClose();
  };

  const handleReceiptClose = () => {
    if (receipt) {
      onSuccess(receipt.message);
    }
    handleClose();
  };

  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 px-4 py-6 sm:items-center sm:px-6">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 24 }}
        className="w-full max-w-2xl max-h-[calc(100vh-4rem)] overflow-hidden rounded-4xl bg-white p-6 shadow-2xl flex flex-col"
      >
        <div className="flex flex-col gap-4 border-b border-[#AD1457]/10 pb-4 mb-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-3xl font-bold text-[#AD1457]">Finaliser la commande</h2>
            <p className="mt-2 text-sm text-[#6b1f47]/80">{totalItems} article{totalItems > 1 ? "s" : ""} dans le panier.</p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-full p-2 text-[#AD1457] transition hover:bg-[#AD1457]/10"
            aria-label="Fermer"
          >
            <HiX size={24} />
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto pr-1 pb-4">
          {loading ? <LoadingState /> : null}
          {error ? <ErrorState message={error} /> : null}
          {info ? (
            <div className="rounded-3xl bg-emerald-50 p-4 text-sm text-emerald-900">{info}</div>
          ) : null}

          <div className="grid gap-6 lg:grid-cols-[1.4fr_0.9fr]">
            <div className="space-y-4">
              {receipt ? (
                <div className="rounded-4xl border border-[#AD1457]/10 bg-[#F9FEF6] p-6 shadow-sm">
                  <div className="mb-4">
                    <p className="text-sm uppercase tracking-[0.28em] text-[#238636]/90">Reçu de commande</p>
                    <h3 className="mt-2 text-2xl font-bold text-[#1b4332]">Commande confirmée</h3>
                  </div>
                  <div className="grid gap-3 text-sm text-[#1b4332]">
                    <div className="rounded-3xl bg-white p-4 shadow-sm">
                      <p className="font-semibold text-[#1b4332]">Référence</p>
                      <p className="mt-2">{receipt.reference}</p>
                    </div>
                    <div className="rounded-3xl bg-white p-4 shadow-sm">
                      <p className="font-semibold text-[#1b4332]">Date validée</p>
                      <p className="mt-2">{receipt.reservedDate}</p>
                    </div>
                    <div className="rounded-3xl bg-white p-4 shadow-sm">
                      <p className="font-semibold text-[#1b4332]">Suivi</p>
                      <p className="mt-2">Notre équipe vous contactera dans 15 minutes pour confirmer votre commande.</p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block text-sm font-medium text-[#4f1d37]">
                      Prénom
                      <input
                        value={firstName}
                        onChange={(event) => setFirstName(event.target.value)}
                        className="mt-2 w-full rounded-3xl border border-[#AD1457]/20 bg-[#FCE4EC] px-4 py-3 text-sm text-[#161211] outline-none transition focus:border-[#AD1457]"
                      />
                    </label>
                    <label className="block text-sm font-medium text-[#4f1d37]">
                      Nom
                      <input
                        value={lastName}
                        onChange={(event) => setLastName(event.target.value)}
                        className="mt-2 w-full rounded-3xl border border-[#AD1457]/20 bg-[#FCE4EC] px-4 py-3 text-sm text-[#161211] outline-none transition focus:border-[#AD1457]"
                      />
                    </label>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block text-sm font-medium text-[#4f1d37]">
                      Téléphone
                      <input
                        value={phone}
                        onChange={(event) => setPhone(event.target.value)}
                        className="mt-2 w-full rounded-3xl border border-[#AD1457]/20 bg-[#FCE4EC] px-4 py-3 text-sm text-[#161211] outline-none transition focus:border-[#AD1457]"
                        type="tel"
                      />
                    </label>
                    <label className="block text-sm font-medium text-[#4f1d37]">
                      Lieu de livraison
                      <input
                        value={location}
                        onChange={(event) => setLocation(event.target.value)}
                        className="mt-2 w-full rounded-3xl border border-[#AD1457]/20 bg-[#FCE4EC] px-4 py-3 text-sm text-[#161211] outline-none transition focus:border-[#AD1457]"
                      />
                    </label>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block text-sm font-medium text-[#4f1d37]">
                      Date de livraison
                      <input
                        type="date"
                        min={minDate}
                        value={date}
                        onChange={(event) => setDate(event.target.value)}
                        className="mt-2 w-full rounded-3xl border border-[#AD1457]/20 bg-[#FCE4EC] px-4 py-3 text-sm text-[#161211] outline-none transition focus:border-[#AD1457]"
                      />
                    </label>
                    <label className="block text-sm font-medium text-[#4f1d37]">
                      Zone de livraison
                      <select
                        value={slot}
                        onChange={(event) => setSlot(event.target.value as "midi" | "soir")}
                        className="mt-2 w-full rounded-3xl border border-[#AD1457]/20 bg-[#FCE4EC] px-4 py-3 text-sm text-[#161211] outline-none transition focus:border-[#AD1457]"
                      >
                        <option value="midi">Midi 11:00 - 13:00 (livraison interne N’Traiteur)</option>
                        <option value="soir">Soir 13:00 - 19:00 (Livraison par Yango)</option>
                      </select>
                    </label>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block text-sm font-medium text-[#4f1d37]">
                      Heure de livraison
                      <select
                        value={time}
                        onChange={(event) => setTime(event.target.value)}
                        className="mt-2 w-full rounded-3xl border border-[#AD1457]/20 bg-[#FCE4EC] px-4 py-3 text-sm text-[#161211] outline-none transition focus:border-[#AD1457]"
                      >
                        {deliveryOptions.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    </label>
                    <div className="rounded-3xl bg-[#fff5f8] p-4 text-sm text-[#6b1f47]">
                      <p className="font-semibold text-[#AD1457]">Détails de la zone</p>
                      <p className="mt-2 text-[#6b1f47]/75">
                        {slot === "midi"
                          ? "Livraison gérée directement par N’Traiteur entre 11h et 13h."
                          : "Livraison réalisée hors service livreur N’Traiteur, entre 13h et 19h."}
                      </p>
                    </div>
                  </div>

                  {hasGratin && date === todayIso && !gratinAvailable ? (
                    <div className="rounded-3xl bg-rose-50 p-4 text-sm text-rose-900">
                      <strong>Quota gratin atteint.</strong> La commande sera automatiquement réservée pour demain si vous poursuivez.
                    </div>
                  ) : null}
                </div>
              )}
            </div>

            <div className="rounded-4xl border border-[#AD1457]/10 bg-[#FCE4EC]/80 p-4">
              <CartSummary
                items={items}
                subtotal={subtotal}
                deliveryDate={date}
                deliveryTime={time}
                deliveryLocation={deliveryLocation}
                gratinRemaining={gratinRemaining}
              />
            </div>
          </div>
        </div>

        <div className="sticky bottom-0 left-0 right-0 bg-white pt-4 pb-3">
          {receipt ? (
            <button
              type="button"
              onClick={handleReceiptClose}
              className="w-full rounded-3xl bg-[#1b4332] px-6 py-4 text-base font-semibold text-white transition hover:bg-[#184c33]"
            >
              Fermer le reçu
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={loading || items.length === 0}
              className="w-full rounded-3xl bg-[#AD1457] px-6 py-4 text-base font-semibold text-white transition hover:bg-[#C2185B] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Validation de votre commande..." : "Valider la commande"}
            </button>
          )}
        </div>
      </motion.div>

      <ReservationPopup
        open={quotaPopup}
        onClose={() => setQuotaPopup(false)}
        onConfirm={handleReservationConfirm}
        title="J+1 recommandé"
        description="Le quota du jour est atteint pour le gratin. Nous allons automatiquement réserver pour demain."
        confirmLabel="Réserver pour demain"
        cancelLabel="Annuler"
      />
    </div>
  );
}
