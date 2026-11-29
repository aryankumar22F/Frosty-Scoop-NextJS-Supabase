"use client";

import { useMemo, useState } from "react";
import { ProductCard } from "@/components/product-card";
import { useStore } from "@/components/store-provider";

const filters = [
  "All",
  "Featured",
  "New Arrivals",
  "Bestsellers",
  "Scoops",
  "Sundaes",
  "Shakes",
  "Special Flavours",
];

export default function MenuPage() {
  const { products, productsLoading, previewMode, productsError } = useStore();
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("featured");

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = products.filter((product) => {
      const matchesCategory =
        category === "All" ||
        (category === "Featured" && Boolean(product.featured)) ||
        (category === "New Arrivals" && product.badge === "New") ||
        (category === "Bestsellers" && product.badge === "Bestseller") ||
        product.category === category;
      const matchesSearch =
        !query ||
        `${product.name} ${product.description} ${product.category}`
          .toLowerCase()
          .includes(query);
      return matchesCategory && matchesSearch;
    });
    return [...filtered].sort((a, b) => {
      if (sort === "price-low") return a.price - b.price;
      if (sort === "price-high") return b.price - a.price;
      if (sort === "name") return a.name.localeCompare(b.name);
      if (sort === "popular") {
        return Number(b.badge === "Bestseller") - Number(a.badge === "Bestseller") ||
          Number(Boolean(b.featured)) - Number(Boolean(a.featured));
      }
      if (sort === "featured") {
        return Number(Boolean(b.featured)) - Number(Boolean(a.featured)) ||
          Number(Boolean(b.badge === "Bestseller")) - Number(Boolean(a.badge === "Bestseller"));
      }
      return 0;
    });
  }, [products, category, search, sort]);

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
            <div className="filter-list" aria-label="Filter menu">
              {filters.map((item) => (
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
            <label>
              <span className="sr-only">Sort flavours</span>
              <select
                className="menu-sort"
                value={sort}
                onChange={(event) => setSort(event.target.value)}
              >
                <option value="featured">Featured first</option>
                <option value="price-low">Price: low to high</option>
                <option value="price-high">Price: high to low</option>
                <option value="popular">Bestsellers first</option>
                <option value="name">Name: A to Z</option>
              </select>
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
            <div className="product-grid" aria-label="Loading menu">
              {Array.from({ length: 8 }).map((_, index) => (
                <div className="product-card-skeleton" key={index} aria-hidden="true">
                  <div className="skeleton-image" />
                  <div className="skeleton-line skeleton-line-wide" />
                  <div className="skeleton-line" />
                  <div className="skeleton-line skeleton-line-short" />
                </div>
              ))}
            </div>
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
