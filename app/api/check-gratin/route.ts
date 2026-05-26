import { NextResponse } from "next/server";
import { supabaseServer } from "../../../lib/supabase-server";

const GRATIN_LIMIT = 220;

function isGratinItem(product: unknown, type: unknown) {
  const value = [product, type]
    .filter(Boolean)
    .join(" ")
    .toString()
    .toLowerCase();
  return value.includes("gratin");
}

function formatDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

export async function GET() {
  const today = formatDate(new Date());

  if (!supabaseServer) {
    return NextResponse.json(
      { available: false, count: 0, message: "Supabase n'est pas configuré. Vérifiez vos variables d'environnement." },
      { status: 500 }
    );
  }

  const { data, error } = await supabaseServer
    .from("orders")
    .select("quantity,product,order_type,delivery_date")
    .eq("delivery_date", today);

  if (error) {
    console.error("Error fetching orders:", error);
    return NextResponse.json(
      { available: false, count: 0, message: "Impossible de lire le quota." },
      { status: 500 }
    );
  }

  type OrderRow = {
    quantity?: number;
    product?: string;
    order_type?: string;
  };

  const count = (data ?? []).reduce((sum, row) => {
    const orderRow = row as OrderRow;
    const quantity = Number(orderRow.quantity ?? 0);
    if (!quantity) {
      return sum;
    }

    return isGratinItem(orderRow.product, orderRow.order_type) ? sum + quantity : sum;
  }, 0);

  return NextResponse.json({ available: count < GRATIN_LIMIT, count });
}
