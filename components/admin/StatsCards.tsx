import type { AdminStats } from "../../types/admin";

export default function StatsCards({ stats }: { stats: AdminStats }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      <div className="rounded-4xl border border-[#AD1457]/10 bg-white p-6 shadow-sm">
        <p className="text-sm uppercase tracking-[0.24em] text-[#AD1457]/70">Gratins aujourd’hui</p>
        <p className="mt-4 text-3xl font-bold text-[#AD1457]">{stats.todayGratins}</p>
        <p className="mt-2 text-sm text-[#6b1f47]/80">Quota journalier {stats.dailyQuota}</p>
      </div>
      <div className="rounded-4xl border border-[#AD1457]/10 bg-white p-6 shadow-sm">
        <p className="text-sm uppercase tracking-[0.24em] text-[#AD1457]/70">Réservations</p>
        <p className="mt-4 text-3xl font-bold text-[#AD1457]">{stats.reservations}</p>
        <p className="mt-2 text-sm text-[#6b1f47]/80">Prévisions du service</p>
      </div>
      <div className="rounded-4xl border border-[#AD1457]/10 bg-white p-6 shadow-sm">
        <p className="text-sm uppercase tracking-[0.24em] text-[#AD1457]/70">Commandes totales</p>
        <p className="mt-4 text-3xl font-bold text-[#AD1457]">{stats.totalOrders}</p>
        <p className="mt-2 text-sm text-[#6b1f47]/80">Nombre d’entrées enregistrées</p>
      </div>
      <div className="rounded-4xl border border-[#AD1457]/10 bg-white p-6 shadow-sm">
        <p className="text-sm uppercase tracking-[0.24em] text-[#AD1457]/70">Objectif 1200 plats</p>
        <p className="mt-4 text-3xl font-bold text-[#AD1457]">{stats.totalPlates}</p>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#FCE4EC]">
          <div className="h-full rounded-full bg-[#AD1457]" style={{ width: `${stats.progress}%` }} />
        </div>
        <p className="mt-2 text-sm text-[#6b1f47]/80">Progression {stats.progress}%</p>
      </div>
    </div>
  );
}
