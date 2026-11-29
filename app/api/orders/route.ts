import { NextResponse } from "next/server";
import { storeCurrencyConfigured } from "@/lib/currency";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { isMissingSupabaseSession } from "@/lib/supabase/config";

type CheckoutPayload = {
  customerName?: unknown;
  phone?: unknown;
  address?: unknown;
  items?: unknown;
};

function isValidItems(value: unknown): value is { productId: string; quantity: number }[] {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.length <= 30 &&
    value.every(
      (item) =>
        item &&
        typeof item.productId === "string" &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0 &&
        item.quantity <= 25,
    )
  );
}

export async function GET() {
  const supabase = await getSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase is not configured for this application." },
      { status: 503 },
    );
  }

  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError && !isMissingSupabaseSession(userError)) {
    console.error("Could not verify the current session for order history.", userError);
    return NextResponse.json({ error: "Authentication could not be verified." }, { status: 503 });
  }
  if (!userData.user) {
    return NextResponse.json({ error: "Please log in to view your orders." }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("orders")
    .select("id, status, subtotal, created_at, order_items(product_name, quantity, unit_price)")
    .eq("user_id", userData.user.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Could not load order history.", error);
    return NextResponse.json({ error: "Order history could not be loaded." }, { status: 500 });
  }

  return NextResponse.json({ orders: data ?? [] });
}

export async function POST(request: Request) {
  if (!storeCurrencyConfigured) {
    return NextResponse.json(
      { error: "Set a valid NEXT_PUBLIC_STORE_CURRENCY before accepting orders." },
      { status: 503 },
    );
  }

  const supabase = await getSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase is not configured. Orders cannot be placed yet." },
      { status: 503 },
    );
  }

  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError && !isMissingSupabaseSession(userError)) {
    console.error("Could not verify the current session for checkout.", userError);
    return NextResponse.json({ error: "Authentication could not be verified." }, { status: 503 });
  }
  if (!userData.user) {
    return NextResponse.json({ error: "Please log in before placing an order." }, { status: 401 });
  }

  let payload: CheckoutPayload;
  try {
    payload = (await request.json()) as CheckoutPayload;
  } catch {
    return NextResponse.json({ error: "The order details were not valid JSON." }, { status: 400 });
  }

  const customerName =
    typeof payload.customerName === "string" ? payload.customerName.trim() : "";
  const phone = typeof payload.phone === "string" ? payload.phone.trim() : "";
  const address = typeof payload.address === "string" ? payload.address.trim() : "";
  const phoneDigits = phone.replace(/\D/g, "");

  if (customerName.length < 2 || customerName.length > 100) {
    return NextResponse.json({ error: "Enter a name between 2 and 100 characters." }, { status: 400 });
  }
  if (phoneDigits.length < 7 || phoneDigits.length > 15) {
    return NextResponse.json({ error: "Enter a valid phone number." }, { status: 400 });
  }
  if (address.length < 8 || address.length > 500) {
    return NextResponse.json({ error: "Enter a delivery address between 8 and 500 characters." }, { status: 400 });
  }
  if (!isValidItems(payload.items)) {
    return NextResponse.json({ error: "Your cart is empty or contains invalid quantities." }, { status: 400 });
  }

  const items = payload.items.map((item) => ({
    product_id: item.productId,
    quantity: item.quantity,
  }));
  const { data: orderId, error } = await supabase.rpc("place_order", {
    p_customer_name: customerName,
    p_phone: phone,
    p_address: address,
    p_items: items,
  });

  if (error || typeof orderId !== "string") {
    console.error("Could not create order.", error);
    return NextResponse.json(
      { error: "Your order could not be placed. Please check the menu and try again." },
      { status: 500 },
    );
  }

  return NextResponse.json({ orderId }, { status: 201 });
}
