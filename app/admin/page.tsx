import { supabaseServer } from "../../lib/supabase-server";
import AdminSidebar from "../../components/admin/AdminSidebar";
import StatsCards from "../../components/admin/StatsCards";
import type { AdminStats } from "../../types/admin";

function formatDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

function isGratinItem(product: unknown, orderType: unknown) {
  const value = [product, orderType].filter(Boolean).join(" ").toString().toLowerCase();
  return value.includes("gratin");
}

export default async function AdminPage() {
  const today = formatDate(new Date());
  const { data, error } = await supabaseServer.from("orders").select("quantity,product,order_type,delivery_date");
  const rows = error ? [] : data ?? [];

  const stats: AdminStats = {
    todayGratins: rows.reduce((sum, row) => {
      const rowData = row as any;
      const quantity = Number(rowData.quantity ?? 0);
      return rowData.delivery_date === today && isGratinItem(rowData.product, rowData.order_type)
        ? sum + quantity
        : sum;
    }, 0),
    reservations: rows.reduce((sum, row) => {
      const rowData = row as any;
      return rowData.order_type === "reservation" || rowData.delivery_date > today ? sum + 1 : sum;
    }, 0),
    totalOrders: rows.length,
    totalPlates: rows.reduce((sum, row) => sum + Number((row as any).quantity ?? 0), 0),
    progress: Math.min(100, Math.round((rows.reduce((sum, row) => sum + Number((row as any).quantity ?? 0), 0) / 1200) * 100)),
    dailyQuota: 220,
  };

  return (
    <div className="min-h-screen bg-[#FAF6F2] text-[#1b1b1f]">
      <div className="container mx-auto px-6 py-10">
        <div className="grid gap-6 xl:grid-cols-[280px_1fr]">
          <AdminSidebar />
          <main className="space-y-6">
            <section className="rounded-[32px] border border-[#AD1457]/10 bg-white p-8 shadow-lg">
              <p className="text-sm uppercase tracking-[0.28em] text-[#AD1457]/70">Admin</p>
              <h1 className="mt-3 text-4xl font-bold text-[#AD1457]">Tableau de bord</h1>
              <p className="mt-4 max-w-3xl text-sm text-[#6b1f47]/80">
                Suivez les ventes, gérez les réservations et mesurez votre objectif de 1200 plats.
              </p>
            </section>

            <StatsCards stats={stats} />

            <section className="rounded-[32px] border border-[#AD1457]/10 bg-white p-8 shadow-lg">
              <h2 className="text-2xl font-bold text-[#AD1457]">Vue stratégique</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="rounded-3xl bg-[#FCE4EC] p-5 text-sm text-[#6b1f47] shadow-sm">
                  <p className="font-semibold text-[#AD1457]">Commandes totales</p>
                  <p className="mt-2 text-3xl font-bold text-[#AD1457]">{stats.totalOrders}</p>
                </div>
                <div className="rounded-3xl bg-[#FCE4EC] p-5 text-sm text-[#6b1f47] shadow-sm">
                  <p className="font-semibold text-[#AD1457]">Réservations à venir</p>
                  <p className="mt-2 text-3xl font-bold text-[#AD1457]">{stats.reservations}</p>
                </div>
              </div>
            </section>
          </main>
        </div>
      </div>
    </div>
  );
}
