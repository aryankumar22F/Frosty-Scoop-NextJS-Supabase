"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import type { ProductCategory } from "@/lib/catalog";
import { formatCurrency } from "@/lib/currency";

type AdminProduct = {
  id: string;
  slug: string;
  name: string;
  description: string;
  price: number;
  category: ProductCategory;
  imageUrl: string;
  badge: string | null;
  featured: boolean;
  active: boolean;
};

type AdminOrder = {
  id: string;
  customer_name: string;
  phone: string;
  address: string;
  status: string;
  subtotal: number;
  created_at: string;
  order_items: { product_name: string; quantity: number; unit_price: number }[];
};

const categories: ProductCategory[] = ["Scoops", "Sundaes", "Shakes", "Special Flavours"];
const statuses = ["pending", "preparing", "ready", "completed", "cancelled"];

export function AdminDashboard({ initialError = "" }: { initialError?: string }) {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(!initialError);
  const [error, setError] = useState(initialError);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState<AdminProduct | null>(null);

  const loadDashboard = useCallback(async () => {
    try {
      const [productsResponse, ordersResponse] = await Promise.all([
        fetch("/api/admin/products"),
        fetch("/api/admin/orders"),
      ]);
      const [productsResult, ordersResult] = await Promise.all([
        productsResponse.json() as Promise<{ products?: AdminProduct[]; error?: string }>,
        ordersResponse.json() as Promise<{ orders?: AdminOrder[]; error?: string }>,
      ]);
      if (!productsResponse.ok) throw new Error(productsResult.error ?? "Products could not be loaded.");
      if (!ordersResponse.ok) throw new Error(ordersResult.error ?? "Orders could not be loaded.");
      setProducts(productsResult.products ?? []);
      setOrders(ordersResult.orders ?? []);
    } catch (requestError) {
      console.error("Could not load the admin dashboard.", requestError);
      setError(requestError instanceof Error ? requestError.message : "The dashboard could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialError) return;
    const timer = window.setTimeout(() => { void loadDashboard(); }, 0);
    return () => window.clearTimeout(timer);
  }, [initialError, loadDashboard]);

  async function saveProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    const form = event.currentTarget;
    const formData = new FormData(form);
    const payload = {
      slug: formData.get("slug"),
      name: formData.get("name"),
      description: formData.get("description"),
      price: Number(formData.get("price")),
      category: formData.get("category"),
      imageUrl: formData.get("imageUrl"),
      badge: formData.get("badge"),
      featured: formData.get("featured") === "on",
      active: formData.get("active") === "on",
    };

    try {
      const response = await fetch("/api/admin/products", {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing ? { ...payload, id: editing.id } : payload),
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(result.error ?? "Product could not be saved.");
      setNotice(editing ? "Product updated." : "Product added.");
      setEditing(null);
      form.reset();
      await loadDashboard();
    } catch (requestError) {
      console.error("Could not save product.", requestError);
      setError(requestError instanceof Error ? requestError.message : "Product could not be saved.");
    } finally {
      setBusy(false);
    }
  }

  async function deleteProduct(product: AdminProduct) {
    if (!window.confirm(`Delete ${product.name}?`)) return;
    setError("");
    setNotice("");
    try {
      const response = await fetch(`/api/admin/products?id=${encodeURIComponent(product.id)}`, {
        method: "DELETE",
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(result.error ?? "Product could not be deleted.");
      setNotice(`${product.name} was deleted.`);
      await loadDashboard();
    } catch (requestError) {
      console.error("Could not delete product.", requestError);
      setError(requestError instanceof Error ? requestError.message : "Product could not be deleted.");
    }
  }

  async function updateOrder(id: string, status: string) {
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(result.error ?? "Order status could not be updated.");
      setOrders((current) =>
        current.map((order) => order.id === id ? { ...order, status } : order),
      );
      setNotice("Order status updated.");
    } catch (requestError) {
      console.error("Could not update order status.", requestError);
      setError(requestError instanceof Error ? requestError.message : "Order status could not be updated.");
    }
  }

  return (
    <section className="account-page">
      <div className="section-wrap">
        <span className="section-kicker">Frosty Scoop</span>
        <h1 className="account-heading">Admin dashboard.</h1>
        {error && <p className="error-message" role="alert">{error}</p>}
        {notice && <p className="success-message" role="status">{notice}</p>}
        {loading && <p className="loading-state">Loading your store data…</p>}
        {!loading && !error && (
          <div className="admin-layout">
            <section className="admin-card">
              <h2>{editing ? "Edit product" : "Add a product"}</h2>
              <form key={editing?.id ?? "new-product"} className="form-stack" onSubmit={saveProduct}>
                <label className="form-label">Product name
                  <input className="form-input" name="name" defaultValue={editing?.name ?? ""} minLength={2} maxLength={100} required />
                </label>
                <label className="form-label">Slug
                  <input className="form-input" name="slug" defaultValue={editing?.slug ?? ""} pattern="[a-z0-9]+(-[a-z0-9]+)*" maxLength={80} required />
                </label>
                <label className="form-label">Description
                  <textarea className="form-textarea" name="description" defaultValue={editing?.description ?? ""} minLength={5} maxLength={500} required />
                </label>
                <label className="form-label">Price
                  <input className="form-input" name="price" type="number" step="0.01" min="0.01" max="10000" defaultValue={editing?.price ?? ""} required />
                </label>
                <label className="form-label">Category
                  <select className="form-select" name="category" defaultValue={editing?.category ?? categories[0]}>
                    {categories.map((category) => <option key={category}>{category}</option>)}
                  </select>
                </label>
                <label className="form-label">Image URL (HTTPS)
                  <input className="form-input" name="imageUrl" type="text" inputMode="url" placeholder="https://… or /images/…" defaultValue={editing?.imageUrl ?? ""} required />
                </label>
                <label className="form-label">Badge (optional)
                  <input className="form-input" name="badge" maxLength={40} defaultValue={editing?.badge ?? ""} />
                </label>
                <label className="form-label">
                  <span><input name="featured" type="checkbox" defaultChecked={editing?.featured ?? false} /> Show on home page</span>
                </label>
                <label className="form-label">
                  <span><input name="active" type="checkbox" defaultChecked={editing?.active ?? true} /> Available on menu</span>
                </label>
                <button className="button-primary form-submit" type="submit" disabled={busy}>
                  {busy ? "Saving…" : editing ? "Save changes" : "Add product"}
                </button>
                {editing && (
                  <button
                    className="button-outline"
                    type="button"
                    onClick={() => setEditing(null)}
                  >
                    Cancel editing
                  </button>
                )}
              </form>
            </section>

            <section className="admin-card">
              <h2>Products ({products.length})</h2>
              {products.length === 0 && <p className="form-help">No products have been added to the database yet.</p>}
              {products.map((product) => (
                <div className="admin-product-row" key={product.id}>
                  <div>
                    <strong>{product.name}</strong>
                    <br /><span>{formatCurrency(product.price)} · {product.active ? "available" : "hidden"}</span>
                  </div>
                  <button className="admin-action" type="button" onClick={() => setEditing(product)}>Edit</button>
                  <button className="admin-action" type="button" onClick={() => void deleteProduct(product)}>Delete</button>
                </div>
              ))}
            </section>

            <section className="admin-card admin-wide">
              <h2>Customer orders ({orders.length})</h2>
              {orders.length === 0 && <p className="form-help">Confirmed customer orders will show here.</p>}
              {orders.map((order) => (
                <div className="account-row" key={order.id}>
                  <div>
                    <h2>{order.customer_name} · {formatCurrency(Number(order.subtotal))}</h2>
                    <p>{order.phone} · {order.address}</p>
                    <p>{order.order_items.map((item) => `${item.quantity} × ${item.product_name}`).join(", ")}</p>
                    <p>{new Date(order.created_at).toLocaleString()}</p>
                  </div>
                  <label className="form-label">
                    <span className="sr-only">Update order status</span>
                    <select
                      className="form-select"
                      value={order.status}
                      onChange={(event) => void updateOrder(order.id, event.target.value)}
                    >
                      {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
                    </select>
                  </label>
                </div>
              ))}
            </section>
          </div>
        )}
      </div>
    </section>
  );
}
