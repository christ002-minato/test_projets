"use client";

import { useMemo, useState } from "react";
import type { AdminOrder } from "../../types/admin";

type OrdersTableProps = {
  initialOrders: AdminOrder[];
  title?: string;
};

const statuses = ["en attente", "confirmé", "préparation", "livré", "annulé"] as const;

export default function OrdersTable({ initialOrders, title = "Commandes" }: OrdersTableProps) {
  const [orders, setOrders] = useState(initialOrders);
  const [statusVariants, setStatusVariants] = useState(
    Object.fromEntries(initialOrders.map((order) => [String(order.id), order.status ?? "en attente"])) as Record<string, string>
  );
  const [loadingId, setLoadingId] = useState<number | string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const updatedCount = useMemo(
    () => orders.filter((order) => order.status === "confirmé" || order.status === "préparation").length,
    [orders]
  );

  const handleStatusChange = (id: number | string, value: string) => {
    setStatusVariants((current) => ({ ...current, [String(id)]: value }));
  };

  const updateOrderStatus = async (id: number | string) => {
    const selectedStatus = statusVariants[String(id)];
    if (!selectedStatus) {
      setMessage("Veuillez choisir un statut valide.");
      return;
    }

    setLoadingId(id);
    setMessage(null);

    try {
      const response = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id, status: selectedStatus }),
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        setMessage(data.message || "Impossible de mettre à jour le statut.");
        return;
      }

      setOrders((current) =>
        current.map((order) =>
          String(order.id) === String(id)
            ? {
                ...order,
                status: selectedStatus,
              }
            : order
        )
      );
      setMessage("Statut mis à jour avec succès.");
    } catch {
      setMessage("Impossible de mettre à jour le statut. Réessayez.");
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div className="rounded-[32px] border border-[#AD1457]/10 bg-white p-6 shadow-lg">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.28em] text-[#AD1457]/70">Tableau</p>
          <h2 className="mt-2 text-2xl font-bold text-[#AD1457]">{title}</h2>
        </div>
        <div className="rounded-3xl bg-[#FCE4EC] px-4 py-3 text-sm font-semibold text-[#AD1457] shadow-sm">
          {updatedCount} suivis actifs
        </div>
      </div>

      {message ? (
        <div className="mb-4 rounded-3xl bg-[#FEF3C7] p-4 text-sm text-[#92400e]">{message}</div>
      ) : null}

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-[#AD1457]/10 text-sm text-[#4f1d37]">
          <thead className="bg-[#FCE4EC] text-left text-xs uppercase tracking-[0.24em] text-[#AD1457]/80">
            <tr>
              <th className="px-4 py-3">Client</th>
              <th className="px-4 py-3">Produit</th>
              <th className="px-4 py-3">Quantité</th>
              <th className="px-4 py-3">Lieu</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Statut</th>
              <th className="px-4 py-3">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#AD1457]/10">
            {orders.map((order) => (
              <tr key={String(order.id)}>
                <td className="px-4 py-4">
                  <div className="font-semibold text-[#AD1457]">{order.first_name} {order.last_name}</div>
                  <div className="text-xs text-[#6b1f47]/70">{order.phone}</div>
                </td>
                <td className="px-4 py-4">{order.product}</td>
                <td className="px-4 py-4">{order.quantity}</td>
                <td className="px-4 py-4">{order.location}</td>
                <td className="px-4 py-4">
                  <div>{order.delivery_date}</div>
                  <div className="text-xs text-[#6b1f47]/70">{new Date(order.created_at).toLocaleString("fr-FR")}</div>
                </td>
                <td className="px-4 py-4 capitalize">{order.order_type}</td>
                <td className="px-4 py-4">
                  <select
                    value={statusVariants[String(order.id)]}
                    onChange={(event) => handleStatusChange(order.id, event.target.value)}
                    className="w-full rounded-3xl border border-[#AD1457]/20 bg-[#FCE4EC] px-3 py-2 text-sm text-[#4f1d37] outline-none"
                  >
                    {statuses.map((statusOption) => (
                      <option key={statusOption} value={statusOption}>
                        {statusOption}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-4">
                  <button
                    type="button"
                    disabled={loadingId === order.id}
                    onClick={() => updateOrderStatus(order.id)}
                    className="rounded-3xl bg-[#AD1457] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#C2185B] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {loadingId === order.id ? "Mise à jour..." : "Mettre à jour"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
