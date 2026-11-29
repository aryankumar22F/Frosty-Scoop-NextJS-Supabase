import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/supabase/admin";

const orderStatuses = ["pending", "preparing", "ready", "completed", "cancelled"];

export async function GET() {
  const access = await requireAdmin();
  if (!access.supabase) return access.response;

  const { data, error } = await access.supabase
    .from("orders")
    .select("id, customer_name, phone, address, status, subtotal, created_at, order_items(product_name, quantity, unit_price)")
    .order("created_at", { ascending: false });
  if (error) {
    console.error("Could not load orders for admin.", error);
    return NextResponse.json({ error: "Orders could not be loaded." }, { status: 500 });
  }
  return NextResponse.json({ orders: data ?? [] });
}

export async function PATCH(request: Request) {
  const access = await requireAdmin();
  if (!access.supabase) return access.response;

  let input: { id?: unknown; status?: unknown };
  try {
    input = (await request.json()) as { id?: unknown; status?: unknown };
  } catch {
    return NextResponse.json({ error: "Invalid order details." }, { status: 400 });
  }
  if (typeof input.id !== "string" || typeof input.status !== "string" || !orderStatuses.includes(input.status)) {
    return NextResponse.json({ error: "Choose a valid order and status." }, { status: 400 });
  }

  const { data, error } = await access.supabase
    .from("orders")
    .update({ status: input.status })
    .eq("id", input.id)
    .select("id")
    .maybeSingle();
  if (error) {
    console.error("Could not update order status.", error);
    return NextResponse.json({ error: "Order status could not be updated." }, { status: 400 });
  }
  if (!data) return NextResponse.json({ error: "Order was not found." }, { status: 404 });
  return NextResponse.json({ updated: true });
}
