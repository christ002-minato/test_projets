"use client";

type ErrorStateProps = {
  message: string;
};

export default function ErrorState({ message }: ErrorStateProps) {
  return (
    <div className="rounded-3xl bg-rose-50 p-4 text-sm text-rose-900 shadow-sm border border-rose-200">
      <p className="font-semibold">Erreur</p>
      <p className="mt-1">{message}</p>
    </div>
  );
}
