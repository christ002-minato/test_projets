import { NextResponse } from "next/server";
import { supabaseServer } from "../../../lib/supabase-server";

const GRATIN_LIMIT = 220;

function formatDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

function getTomorrow() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return formatDate(tomorrow);
}

function isGratinItem(product: string, type: string) {
  return /gratin/i.test(`${product} ${type}`);
}

type CheckoutCustomer = {
  first_name: string;
  last_name: string;
  phone: string;
  location: string;
  delivery_date: string;
  delivery_time: string;
};

type CheckoutItem = {
  id: string;
  name: string;
  quantity: number;
  price: number;
  type: string;
};

type CheckoutRequest = {
  customer: CheckoutCustomer;
  items: CheckoutItem[];
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CheckoutRequest;

    const customer = body.customer;
    const items = Array.isArray(body.items) ? body.items : [];

    if (
      !customer ||
      typeof customer.first_name !== "string" ||
      typeof customer.last_name !== "string" ||
      typeof customer.phone !== "string" ||
      typeof customer.location !== "string" ||
      typeof customer.delivery_date !== "string" ||
      typeof customer.delivery_time !== "string"
    ) {
      return NextResponse.json({ success: false, message: "Informations client invalides." }, { status: 400 });
    }

    const firstName = customer.first_name.trim();
    const lastName = customer.last_name.trim();
    const phone = customer.phone.trim();
    const location = customer.location.trim();
    const deliveryDate = customer.delivery_date.trim();
    const deliveryTime = customer.delivery_time.trim();

    if (!firstName || !lastName || !phone || !location || !deliveryDate || !deliveryTime) {
      return NextResponse.json({ success: false, message: "Tous les champs client sont requis." }, { status: 400 });
    }

    if (!/^[0-9+\s()-]{6,20}$/.test(phone)) {
      return NextResponse.json({ success: false, message: "Numéro de téléphone invalide." }, { status: 400 });
    }

    if (!/^\d{2}:\d{2}$/.test(deliveryTime)) {
      return NextResponse.json({ success: false, message: "Heure de livraison invalide." }, { status: 400 });
    }

    const parsedDate = new Date(deliveryDate);
    const requestedDateIso = formatDate(parsedDate);
    if (Number.isNaN(parsedDate.getTime())) {
      return NextResponse.json({ success: false, message: "Date de livraison invalide." }, { status: 400 });
    }

    const todayIso = formatDate(new Date());
    const tomorrowIso = getTomorrow();

    if (requestedDateIso < todayIso) {
      return NextResponse.json({ success: false, message: "La date ne peut pas être antérieure à aujourd'hui." }, { status: 400 });
    }

    if (!items.length) {
      return NextResponse.json({ success: false, message: "Le panier ne peut pas être vide." }, { status: 400 });
    }

    const validatedItems = items.map((item, index) => {
      if (
        !item ||
        typeof item.id !== "string" ||
        typeof item.name !== "string" ||
        typeof item.quantity !== "number" ||
        typeof item.price !== "number" ||
        typeof item.type !== "string"
      ) {
        throw new Error(`Item invalide à l'index ${index}.`);
      }

      const name = item.name.trim();
      const id = item.id.trim();
      const quantity = Number(item.quantity);
      const price = Number(item.price);
      const type = item.type === "reservation" ? "reservation" : "commande";

      if (!id || !name || quantity < 1 || !Number.isInteger(quantity) || price < 0) {
        throw new Error(`Item invalide à l'index ${index}.`);
      }

      return { id, name, quantity, price, type } as CheckoutItem;
    });

    const todayGratinCountResult = await supabaseServer
      .from("orders")
      .select("quantity,product,order_type,delivery_date")
      .eq("delivery_date", todayIso);

    if (todayGratinCountResult.error) {
      return NextResponse.json({ success: false, message: "Impossible de vérifier le quota de gratin." }, { status: 500 });
    }

    const currentGratinCount = (todayGratinCountResult.data ?? []).reduce((sum, row) => {
      const quantity = Number((row as any).quantity ?? 0);
      const product = String((row as any).product ?? "");
      const orderType = String((row as any).order_type ?? "");
      return isGratinItem(product, orderType) ? sum + quantity : sum;
    }, 0);

    const requestedTodayGratinCount = validatedItems.reduce((sum, item) => {
      const isGratin = isGratinItem(item.name, item.type);
      return isGratin && requestedDateIso === todayIso ? sum + item.quantity : sum;
    }, 0);

    const needsReservation = currentGratinCount + requestedTodayGratinCount > GRATIN_LIMIT;

    const rows = validatedItems.map((item) => {
      const isGratin = isGratinItem(item.name, item.type);
      let orderDate = requestedDateIso;
      let orderType = item.type;

      if (!isGratin) {
        orderType = "reservation";
        if (requestedDateIso <= todayIso) {
          orderDate = tomorrowIso;
        }
      }

      if (isGratin && requestedDateIso === todayIso && needsReservation) {
        orderType = "reservation";
        orderDate = tomorrowIso;
      }

      return {
        first_name: firstName,
        last_name: lastName,
        phone,
        location,
        product: item.name,
        quantity: item.quantity,
        order_type: orderType,
        delivery_date: orderDate,
      };
    });

    const insertResult = await supabaseServer.from("orders").insert(rows);
    if (insertResult.error) {
      return NextResponse.json(
        { success: false, message: "Impossible de sauvegarder votre commande. Réessayez plus tard." },
        { status: 500 }
      );
    }

    const message = needsReservation
      ? "Quota du jour atteint, réservation déplacée à demain."
      : "Commande confirmée. Merci !";

    return NextResponse.json({ success: true, message, reservedDate: needsReservation ? tomorrowIso : requestedDateIso });
  } catch (error) {
    return NextResponse.json({ success: false, message: "Le format de la requête est invalide." }, { status: 400 });
  }
}
