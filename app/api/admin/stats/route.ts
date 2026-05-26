import { NextResponse } from "next/server";
import { supabaseServer } from "../../../../lib/supabase-server";

function formatDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

function isGratinItem(product: unknown, orderType: unknown) {
  const value = [product, orderType].filter(Boolean).join(" ").toString().toLowerCase();
  return value.includes("gratin");
}

export async function GET() {
  const today = formatDate(new Date());

  const { data, error } = await supabaseServer
    .from("orders")
    .select("quantity,product,order_type,delivery_date");

  if (error) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }

  const rows = data ?? [];
  const totalPlates = rows.reduce((sum, row) => sum + Number((row as any).quantity ?? 0), 0);
  const totalOrders = rows.length;
  const todayGratins = rows.reduce((sum, row) => {
    const rowData = row as any;
    const quantity = Number(rowData.quantity ?? 0);
    if (rowData.delivery_date === today && isGratinItem(rowData.product, rowData.order_type)) {
      return sum + quantity;
    }
    return sum;
  }, 0);
  const reservations = rows.reduce((sum, row) => {
    const rowData = row as any;
    if (rowData.order_type === "reservation" || rowData.delivery_date > today) {
      return sum + 1;
    }
    return sum;
  }, 0);

  const progress = Math.min(100, Math.round((totalPlates / 1200) * 100));

  return NextResponse.json({
    success: true,
    todayGratins,
    reservations,
    totalOrders,
    totalPlates,
    progress,
    dailyQuota: 220,
  });
}
