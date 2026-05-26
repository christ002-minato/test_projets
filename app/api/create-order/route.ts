import { NextResponse } from "next/server";
import { supabaseServer } from "../../../lib/supabase-server";
import type { OrderType } from "../../../types/order";

const GRATIN_LIMIT = 220;

function formatDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

function isGratinItem(product: string, type: string) {
  return /gratin/i.test(`${product} ${type}`);
}

function getTomorrow() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return formatDate(tomorrow);
}

export async function POST(request: Request) {
  if (!supabaseServer) {
    return NextResponse.json(
      { success: false, message: "Supabase n'est pas configuré. Vérifiez vos variables d'environnement." },
      { status: 500 }
    );
  }

  try {
    const body = await request.json();

    const firstName = String(body.firstName ?? "").trim();
    const lastName = String(body.lastName ?? "").trim();
    const phone = String(body.phone ?? "").trim();
    const location = String(body.location ?? "").trim();
    const product = String(body.product ?? "").trim();
    const quantity = Number(body.quantity ?? 0);
    const type = body.type === "reservation" ? "reservation" : "commande";
    const dateInput = String(body.date ?? "").trim();

    if (!firstName || !lastName || !phone || !location || !product || !dateInput) {
      return NextResponse.json(
        { success: false, message: "Tous les champs sont obligatoires." },
        { status: 400 }
      );
    }

    if (!/^[0-9+\s()-]{6,20}$/.test(phone)) {
      return NextResponse.json(
        { success: false, message: "Numéro de téléphone invalide." },
        { status: 400 }
      );
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      return NextResponse.json(
        { success: false, message: "La quantité doit être un entier positif." },
        { status: 400 }
      );
    }

    const requestedDate = new Date(dateInput);
    const requestedDateIso = formatDate(requestedDate);
    const todayIso = formatDate(new Date());
    const tomorrowIso = getTomorrow();

    if (requestedDateIso < todayIso) {
      return NextResponse.json(
        { success: false, message: "La date de commande ne peut pas être antérieure à aujourd'hui." },
        { status: 400 }
      );
    }

    let orderDate = requestedDateIso;
    let orderType: OrderType = type;
    const isGratin = isGratinItem(product, type);

    if (!isGratin) {
      orderType = "reservation";
      if (requestedDateIso <= todayIso) {
        orderDate = tomorrowIso;
      }
    }

    if (isGratin && requestedDateIso === todayIso) {
      const { data, error } = await supabaseServer
        .from("orders")
        .select("quantity,product,order_type,delivery_date")
        .eq("delivery_date", todayIso);

      if (error) {
        return NextResponse.json(
          { success: false, message: "Impossible de vérifier le quota." },
          { status: 500 }
        );
      }

      type OrderRow = {
        quantity?: number;
        product?: string;
        order_type?: string;
      };

      const todayCount = (data ?? []).reduce((sum, row) => {
        const orderRow = row as OrderRow;
        const quantityValue = Number(orderRow.quantity ?? 0);
        return isGratinItem(orderRow.product ?? "", orderRow.order_type ?? "")
          ? sum + quantityValue
          : sum;
      }, 0);

      if (todayCount + quantity > GRATIN_LIMIT) {
        orderDate = tomorrowIso;
        orderType = "reservation";
      }
    }

    const { error: insertError } = await supabaseServer.from("orders").insert({
      first_name: firstName,
      last_name: lastName,
      phone,
      location,
      product,
      quantity,
      order_type: orderType,
      delivery_date: orderDate,
    });

    if (insertError) {
      console.error("Supabase insert error:", insertError);
      return NextResponse.json(
        {
          success: false,
          message:
            insertError.message || "Impossible de créer la commande.",
          details: insertError.details,
        },
        { status: 500 }
      );
    }

    const message = orderDate === tomorrowIso
      ? "Quota du jour atteint. Réservation automatique pour demain enregistrée."
      : "Votre commande a été enregistrée avec succès.";

    return NextResponse.json({ success: true, message, reservedDate: orderDate });
  } catch {
    return NextResponse.json(
      { success: false, message: "Requête invalide." },
      { status: 400 }
    );
  }
}
