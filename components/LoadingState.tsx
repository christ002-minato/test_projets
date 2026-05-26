"use client";

type LoadingStateProps = {
  message?: string;
};

export default function LoadingState({ message = "Validation de votre commande..." }: LoadingStateProps) {
  return (
    <div className="flex items-center gap-3 rounded-3xl border border-[#AD1457]/20 bg-[#FCE4EC] px-4 py-3 text-sm text-[#6b1f47]">
      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#AD1457] text-white">
        <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
      </div>
      <p>{message}</p>
    </div>
  );
}
