import { NextResponse } from "next/server";
import { supabaseServer } from "../../../../lib/supabase-server";

type OrderUpdateRequest = {
  id: number | string;
  status: string;
};

export async function GET() {
  const { data, error } = await supabaseServer.from("orders").select("*").order("created_at", { ascending: false });
  if (error) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true, orders: data ?? [] });
}

export async function PATCH(request: Request) {
  try {
    const body = (await request.json()) as OrderUpdateRequest;
    const status = String(body.status ?? "").trim();

    if (!body.id || !status) {
      return NextResponse.json({ success: false, message: "Identifiant ou statut invalide." }, { status: 400 });
    }

    const { error } = await supabaseServer.from("orders").update({ status }).eq("id", body.id).single();
    if (error) {
      return NextResponse.json({ success: false, message: error.message || "Impossible de mettre à jour le statut." }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ success: false, message: "Requête invalide." }, { status: 400 });
  }
}
