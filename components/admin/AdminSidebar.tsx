"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { label: "Dashboard", href: "/admin" },
  { label: "Commandes", href: "/admin/orders" },
  { label: "Réservations", href: "/admin/reservations" },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-full max-w-full rounded-[32px] border border-[#AD1457]/10 bg-white p-6 shadow-lg md:w-72">
      <div className="mb-8">
        <p className="text-xs uppercase tracking-[0.32em] text-[#AD1457]/60">Espace Admin</p>
        <h1 className="mt-4 text-2xl font-bold text-[#AD1457]">N’Traiteur</h1>
        <p className="mt-2 text-sm text-[#6b1f47]/80">Suivi rapide des commandes et réservations.</p>
      </div>
      <nav className="space-y-3">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`block rounded-3xl px-4 py-3 text-sm font-semibold transition ${
                isActive
                  ? "bg-[#AD1457] text-white shadow-sm"
                  : "text-[#6b1f47] hover:bg-[#FCE4EC] hover:text-[#AD1457]"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
