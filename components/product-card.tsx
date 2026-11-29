"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Product } from "@/lib/catalog";
import { useStore } from "@/components/store-provider";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export function ProductCard({
  product,
  showFavourite = true,
  showDetails = true,
}: {
  product: Product;
  showFavourite?: boolean;
  showDetails?: boolean;
}) {
  const { addToCart, currency, previewMode } = useStore();
  const [favourite, setFavourite] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadFavourite() {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) return;
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
      if (sessionError) {
        console.error("Could not check the current session.", sessionError);
        return;
      }
      const user = sessionData.session?.user;
      if (!user) return;
      const { data: favouritesData, error: favouritesError } = await supabase
        .from("favourites")
        .select("product_id")
        .eq("user_id", user.id)
        .eq("product_id", product.id)
        .maybeSingle();
      if (favouritesError) {
        console.error("Could not check saved favourite.", favouritesError);
        return;
      }
      if (active) setFavourite(Boolean(favouritesData));
    }

    void loadFavourite();
    return () => { active = false; };
  }, [product.id]);

  async function toggleFavourite() {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setMessage("Sign-in and Supabase setup are needed to save favourites.");
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      const { data, error } = await supabase.auth.getSession();
      if (error) {
        console.error("Could not check the current session.", error);
        setMessage("Your account could not be checked. Please try again.");
        return;
      }
      const user = data.session?.user;
      if (!user) {
        setMessage("Log in to save this flavour to your favourites.");
        return;
      }

      const result = favourite
        ? await supabase
            .from("favourites")
            .delete()
            .eq("user_id", user.id)
            .eq("product_id", product.id)
        : await supabase.from("favourites").insert({
            user_id: user.id,
            product_id: product.id,
          });

      if (result.error) {
        console.error("Could not update favourite.", result.error);
        setMessage("Could not save this favourite. Please try again.");
        return;
      }
      setFavourite(!favourite);
      setMessage(favourite ? "Removed from favourites." : "Saved to favourites.");
    } catch (error) {
      console.error("Could not update favourite.", error);
      setMessage("Could not save this favourite. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="product-card">
      <div
        className="product-image"
        style={{ backgroundImage: `url(${JSON.stringify(product.imageUrl)})` }}
      >
        {product.badge && <span className="product-badge">{product.badge}</span>}
        {showFavourite && (
          <button
            className={favourite ? "favourite-button selected" : "favourite-button"}
            type="button"
            aria-label={favourite ? `Remove ${product.name} from favourites` : `Save ${product.name} to favourites`}
            aria-pressed={favourite}
            disabled={busy}
            onClick={toggleFavourite}
          >
            {favourite ? "♥" : "♡"}
          </button>
        )}
      </div>
      <div className="product-copy">
        <div className="product-title-row">
          <h3>
            {!previewMode && showDetails
              ? <Link href={`/menu/${product.slug}`}>{product.name}</Link>
              : product.name}
          </h3>
          <span className="product-price">
            {new Intl.NumberFormat("en-US", { style: "currency", currency }).format(product.price)}
          </span>
        </div>
        <p>{product.description}</p>
        <button
          className="add-button"
          type="button"
          onClick={() => addToCart(product.id)}
          aria-label={`Add ${product.name} to bag`}
        >
          <span>Add to bag</span><span aria-hidden="true">+</span>
        </button>
        {message && <p className="inline-message" role="status">{message}</p>}
      </div>
    </article>
  );
}
