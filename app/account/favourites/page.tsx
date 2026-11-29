"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ProductCard } from "@/components/product-card";
import type { Product } from "@/lib/catalog";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export default function FavouritesPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadFavourites() {
      try {
        const supabase = getSupabaseBrowserClient();
        if (!supabase) {
          if (active) {
            setMessage("Supabase isn’t configured. Add your project URL and anon key to enable saved favourites.");
          }
          return;
        }

        const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
        if (!active) return;
        if (sessionError) {
          console.error("Could not check the current session.", sessionError);
          setMessage("Your account could not be checked. Please try again.");
          return;
        }
        const user = sessionData.session?.user;
        if (!user) {
          setMessage("Log in to see the flavours you’ve saved.");
          return;
        }
        setSignedIn(true);
        const { data, error } = await supabase
          .from("favourites")
          .select("product:products(id, slug, name, description, price, category, image_url, badge, featured)")
          .eq("user_id", user.id);

        if (!active) return;
        if (error) {
          console.error("Could not load favourites.", error);
          setMessage("Your favourites could not be loaded. Please try again.");
          return;
        }
        const savedProducts: Product[] = [];
        for (const row of data ?? []) {
          const product = row.product;
          if (product) {
            savedProducts.push({
              id: product.id,
              slug: product.slug,
              name: product.name,
              description: product.description,
              price: Number(product.price),
              category: product.category,
              imageUrl: product.image_url,
              badge: product.badge ?? undefined,
              featured: product.featured,
            });
          }
        }
        setProducts(savedProducts);
        if (savedProducts.length === 0) setMessage("You haven’t saved any flavours yet.");
      } catch (error) {
        console.error("Could not load favourites.", error);
        if (active) setMessage("Your favourites could not be loaded. Please try again.");
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadFavourites();
    return () => { active = false; };
  }, []);

  return (
    <section className="account-page">
      <div className="section-wrap">
        <span className="section-kicker">Saved just for you</span>
        <h1 className="account-heading">My favourites.</h1>
        {loading && <p className="loading-state">Loading your saved flavours…</p>}
        {!loading && message && (
          <div className="empty-state">
            <p>{message}</p>
            {!signedIn && (
              <Link className="button-primary" href="/login">Log in</Link>
            )}
            {signedIn && products.length === 0 && (
              <Link className="button-primary" href="/menu">Explore the menu</Link>
            )}
          </div>
        )}
        {products.length > 0 && (
          <div className="product-grid">
            {products.map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
        )}
        <p className="form-help" style={{ marginTop: 24 }}>
          Favourites require a configured Supabase project and a live product
          menu. Sign in to save or remove flavours.
        </p>
      </div>
    </section>
  );
}
