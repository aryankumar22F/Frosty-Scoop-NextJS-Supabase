"use client";

import { useMemo, useState } from "react";
import { ProductCard } from "@/components/product-card";
import { useStore } from "@/components/store-provider";

const categories = ["All", "Scoops", "Sundaes", "Shakes", "Special Flavours"];

export default function MenuPage() {
  const { products, productsLoading, previewMode, productsError } = useStore();
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory = category === "All" || product.category === category;
      const matchesSearch =
        !query ||
        `${product.name} ${product.description} ${product.category}`
          .toLowerCase()
          .includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [products, category, search]);

  return (
    <>
      <section className="page-hero">
        <div className="section-wrap">
          <span className="section-kicker">Made for your kind of day</span>
          <h1 className="section-heading">A menu full of <em>little joys.</em></h1>
          <p>Pick a scoop, build a sundae, or find your new favourite shake.</p>
        </div>
      </section>
      <section className="menu-section">
        <div className="section-wrap">
          {previewMode && (
            <p className="preview-notice">
              This is a sample menu for preview. Before launch, replace the
              sample products and prices with your real catalogue in Supabase.
              Checkout stays unavailable until a live menu is configured.
            </p>
          )}
          {productsError && <p className="error-message" role="alert">{productsError}</p>}
          <div className="menu-toolbar">
            <div className="filter-list" aria-label="Filter menu by category">
              {categories.map((item) => (
                <button
                  type="button"
                  key={item}
                  className={category === item ? "filter-chip selected" : "filter-chip"}
                  aria-pressed={category === item}
                  onClick={() => setCategory(item)}
                >
                  {item}
                </button>
              ))}
            </div>
            <label>
              <span className="sr-only">Search flavours</span>
              <input
                className="search-input"
                type="search"
                placeholder="Search the menu"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </label>
          </div>
          {filteredProducts.length > 0 ? (
            <div className="product-grid">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : products.length > 0 ? (
            <div className="empty-state">
              <h2>No scoops found</h2>
              <p>Try a different search or choose another category.</p>
              <button
                className="button-outline"
                type="button"
                onClick={() => {
                  setSearch("");
                  setCategory("All");
                }}
              >
                Clear filters
              </button>
            </div>
          ) : productsLoading ? (
            <p className="loading-state">Loading the menu…</p>
          ) : !productsError ? (
            <div className="empty-state">
              <h2>We&apos;re preparing the menu</h2>
              <p>There aren&apos;t any flavours available right now.</p>
            </div>
          ) : null}
        </div>
      </section>
    </>
  );
}
