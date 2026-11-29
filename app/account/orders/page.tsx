"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatCurrency } from "@/lib/currency";

type Order = {
  id: string;
  status: string;
  subtotal: number;
  created_at: string;
  order_items: { product_name: string; quantity: number; unit_price: number }[];
};

export default function OrderHistoryPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [needsLogin, setNeedsLogin] = useState(false);

  useEffect(() => {
    fetch("/api/orders")
      .then(async (response) => {
        const result = (await response.json()) as { orders?: Order[]; error?: string };
        if (response.status === 401) {
          setNeedsLogin(true);
          setError(result.error ?? "Please log in to view your orders.");
          return;
        }
        if (!response.ok) throw new Error(result.error ?? "Order history could not be loaded.");
        setOrders(result.orders ?? []);
      })
      .catch((requestError: unknown) => {
        console.error("Could not load order history.", requestError);
        setError(requestError instanceof Error ? requestError.message : "Order history could not be loaded.");
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="account-page">
      <div className="section-wrap">
        <span className="section-kicker">The scoop on your orders</span>
        <h1 className="account-heading">Order history.</h1>
        {loading && <p className="loading-state">Loading your orders…</p>}
        {!loading && error && (
          <div className="empty-state">
            <p className="error-message" role="alert">{error}</p>
            {needsLogin && <Link className="button-primary" href="/login">Log in</Link>}
            {!needsLogin && <Link className="button-outline" href="/menu">Browse menu</Link>}
          </div>
        )}
        {!loading && !error && orders.length === 0 && (
          <div className="empty-state">
            <h2>No orders just yet</h2>
            <p>Your confirmed orders will appear here after you place one.</p>
            <Link className="button-primary" href="/menu">Browse the menu</Link>
          </div>
        )}
        {!loading && !error && orders.map((order) => (
          <article className="account-row" key={order.id}>
            <div>
              <h2>Order {order.id.slice(0, 8).toUpperCase()}</h2>
              <p>{new Date(order.created_at).toLocaleString()} · {formatCurrency(Number(order.subtotal))}</p>
              <p>{order.order_items.map((item) => `${item.quantity} × ${item.product_name}`).join(", ")}</p>
            </div>
            <span className="status-pill">{order.status.replaceAll("_", " ")}</span>
          </article>
        ))}
      </div>
    </section>
  );
}
