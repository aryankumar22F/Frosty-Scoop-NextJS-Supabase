"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useStore } from "@/components/store-provider";

export default function CartPage() {
  const {
    products,
    productsLoading,
    previewMode,
    currency,
    currencyConfigured,
    productsError,
    cart,
    cartSubtotal,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useStore();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [orderId, setOrderId] = useState("");
  const lines = cart
    .map((item) => ({
      ...item,
      product: products.find((product) => product.id === item.productId),
    }))
    .filter((item) => item.product);

  async function placeOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    const form = event.currentTarget;
    const formData = new FormData(form);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: formData.get("customerName"),
          phone: formData.get("phone"),
          address: formData.get("address"),
          items: lines.map((item) => ({
            productId: item.product!.id,
            quantity: item.quantity,
          })),
        }),
      });
      const result = (await response.json()) as { orderId?: string; error?: string };
      if (!response.ok || !result.orderId) {
        setError(result.error ?? "Your order could not be placed. Please try again.");
        return;
      }
      setOrderId(result.orderId);
      clearCart();
      form.reset();
    } catch (requestError) {
      console.error("Order submission failed.", requestError);
      setError("We couldn’t reach the order service. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (orderId) {
    return (
      <section className="account-page">
        <div className="section-wrap">
          <div className="empty-state">
            <span className="section-kicker">Order received</span>
            <h1 className="account-heading">Thanks for your order.</h1>
            <p>Your order reference is <strong>{orderId}</strong>. You can follow its progress in your account.</p>
            <Link className="button-primary" href="/account/orders">View order history</Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="cart-page">
      <div className="section-wrap">
        <span className="section-kicker">Your next happy moment</span>
        <h1 className="account-heading">Your bag.</h1>
        {productsLoading && cart.length > 0 ? (
          <p className="loading-state">Loading your bag…</p>
        ) : productsError && cart.length > 0 ? (
          <div className="empty-state">
            <p className="error-message" role="alert">{productsError}</p>
            <Link className="button-outline" href="/menu">Return to menu</Link>
          </div>
        ) : lines.length === 0 ? (
          <div className="empty-state">
            <h2>Your bag is taking a little break</h2>
            <p>Add a scoop or two and we&apos;ll keep them right here.</p>
            <Link className="button-primary" href="/menu">Find a flavour</Link>
          </div>
        ) : (
          <div className="cart-layout">
            <div className="cart-lines">
              {lines.map(({ product, quantity }) => product && (
                <article className="cart-line" key={product.id}>
                  <div
                    className="cart-line-image"
                    role="img"
                    aria-label={product.name}
                    style={{ backgroundImage: `url(${JSON.stringify(product.imageUrl)})` }}
                  />
                  <div>
                    <h2>{product.name}</h2>
                    <p>{new Intl.NumberFormat("en-US", { style: "currency", currency }).format(product.price)} each</p>
                    <div className="quantity-controls" aria-label={`Quantity for ${product.name}`}>
                      <button
                        type="button"
                        aria-label={`Decrease ${product.name} quantity`}
                        onClick={() => updateQuantity(product.id, quantity - 1)}
                      >−</button>
                      <span>{quantity}</span>
                      <button
                        type="button"
                        aria-label={`Increase ${product.name} quantity`}
                        onClick={() => updateQuantity(product.id, quantity + 1)}
                      >+</button>
                    </div>
                    <button className="remove-button" type="button" onClick={() => removeFromCart(product.id)}>
                      Remove
                    </button>
                  </div>
                  <span className="cart-line-price">
                    {new Intl.NumberFormat("en-US", { style: "currency", currency }).format(product.price * quantity)}
                  </span>
                </article>
              ))}
            </div>
            <aside className="summary-card">
              <h2>Order details</h2>
              <div className="summary-row">
                <span>Subtotal ({lines.reduce((count, item) => count + item.quantity, 0)} items)</span>
                <strong>{new Intl.NumberFormat("en-US", { style: "currency", currency }).format(cartSubtotal)}</strong>
              </div>
              <div className="summary-row total">
                <span>Estimated total</span>
                <strong>{new Intl.NumberFormat("en-US", { style: "currency", currency }).format(cartSubtotal)}</strong>
              </div>
              <p className="form-help">
                Taxes, delivery availability, and final pricing will be confirmed
                once your store setup is complete.
              </p>
              {(previewMode || !currencyConfigured) && (
                <p className="preview-notice">
                  {previewMode
                    ? "Checkout is disabled for the preview menu. Configure Supabase and add your real products before accepting orders."
                    : "Set a valid NEXT_PUBLIC_STORE_CURRENCY before accepting orders."}
                </p>
              )}
              {error && <p className="error-message" role="alert">{error}</p>}
              <form className="form-stack" onSubmit={placeOrder}>
                <label className="form-label">
                  Your name
                  <input className="form-input" name="customerName" autoComplete="name" minLength={2} maxLength={100} required />
                </label>
                <label className="form-label">
                  Phone number
                  <input className="form-input" name="phone" type="tel" autoComplete="tel" minLength={7} maxLength={25} required />
                </label>
                <label className="form-label">
                  Delivery address
                  <textarea className="form-textarea" name="address" autoComplete="street-address" minLength={8} maxLength={500} required />
                </label>
                <button className="button-primary form-submit" type="submit" disabled={busy || previewMode || !currencyConfigured}>
                  {busy ? "Placing order…" : "Place order"}
                </button>
              </form>
              {!previewMode && (
                <p className="form-help">
                  You&apos;ll need to be logged in.{" "}
                  <Link href="/login?next=%2Fcart">Log in or create an account</Link>{" "}
                  to continue. Your order is only confirmed after it has been
                  saved successfully.
                </p>
              )}
            </aside>
          </div>
        )}
      </div>
    </section>
  );
}
