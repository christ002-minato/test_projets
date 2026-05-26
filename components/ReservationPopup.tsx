"use client";

type ReservationPopupProps = {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
};

export default function ReservationPopup({
  open,
  onClose,
  onConfirm,
  title = "Jour complet",
  description = "Les commandes du jour sont complètes. Réservez pour demain afin de garantir votre gratin.",
  confirmLabel = "Suivant",
  cancelLabel = "Annuler",
}: ReservationPopupProps) {
  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#140708]/70 px-4 py-8">
      <div className="w-full max-w-lg rounded-4xl bg-white p-8 shadow-2xl">
        <div className="space-y-4">
          <h2 className="text-3xl font-bold text-[#AD1457]">{title}</h2>
          <p className="text-[#4f1d37]">{description}</p>
          <div className="rounded-3xl bg-[#FCE4EC] p-4 text-sm text-[#4f1d37]">
            <p>La réservation J+1 est préparée automatiquement.</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-3xl border border-[#AD1457] px-6 py-3 text-sm font-semibold text-[#AD1457] transition hover:bg-[#FCE4EC]"
            >
              {cancelLabel}
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className="rounded-3xl bg-[#AD1457] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#C2185B]"
            >
              {confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
