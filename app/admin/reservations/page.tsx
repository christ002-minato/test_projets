import { supabaseServer } from "../../../lib/supabase-server";
import AdminSidebar from "../../../components/admin/AdminSidebar";
import OrdersTable from "../../../components/admin/OrdersTable";
import type { AdminOrder } from "../../../types/admin";

export default async function AdminReservationsPage() {
  const today = new Date().toISOString().slice(0, 10);
  const { data, error } = await supabaseServer
    .from("orders")
    .select("id,first_name,last_name,phone,location,product,quantity,order_type,delivery_date,created_at,status")
    .or(`order_type.eq.reservation,delivery_date.gt.${today}`)
    .order("delivery_date", { ascending: true });

  const reservations: AdminOrder[] = error
    ? []
    : (data ?? []).map((row) => ({
        id: (row as any).id,
        first_name: String((row as any).first_name ?? ""),
        last_name: String((row as any).last_name ?? ""),
        phone: String((row as any).phone ?? ""),
        location: String((row as any).location ?? ""),
        product: String((row as any).product ?? ""),
        quantity: Number((row as any).quantity ?? 0),
        order_type: String((row as any).order_type ?? "reservation"),
        delivery_date: String((row as any).delivery_date ?? ""),
        created_at: String((row as any).created_at ?? ""),
        status: String((row as any).status ?? "en attente"),
      }));

  return (
    <div className="min-h-screen bg-[#FAF6F2] text-[#1b1b1f]">
      <div className="container mx-auto px-6 py-10">
        <div className="grid gap-6 xl:grid-cols-[280px_1fr]">
          <AdminSidebar />
          <main className="space-y-6">
            <section className="rounded-[32px] border border-[#AD1457]/10 bg-white p-8 shadow-lg">
              <p className="text-sm uppercase tracking-[0.28em] text-[#AD1457]/70">Réservations</p>
              <h1 className="mt-3 text-4xl font-bold text-[#AD1457]">Réservations à venir</h1>
              <p className="mt-4 max-w-3xl text-sm text-[#6b1f47]/80">
                Retrouvez les réservations pour demain et les prochains jours, avec les statuts et détails de livraison.
              </p>
            </section>

            <OrdersTable initialOrders={reservations} title="Réservations" />
          </main>
        </div>
      </div>
    </div>
  );
}
