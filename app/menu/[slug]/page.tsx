import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/product-card";
import type { Product } from "@/lib/catalog";
import { storeCurrency } from "@/lib/currency";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export const instant = false;

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const supabase = await getSupabaseServerClient();
  if (!supabase) return { title: "Menu | Frosty Scoop" };

  const { data } = await supabase
    .from("products")
    .select("name, description")
    .eq("slug", slug)
    .eq("active", true)
    .maybeSingle();

  return data
    ? {
        title: `${data.name} | Frosty Scoop`,
        description: data.description,
      }
    : { title: "Menu | Frosty Scoop" };
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const supabase = await getSupabaseServerClient();
  if (!supabase) notFound();

  const { data: product, error } = await supabase
    .from("products")
    .select("id, slug, name, description, price, category, image_url, badge, featured")
    .eq("slug", slug)
    .eq("active", true)
    .maybeSingle();

  if (error) {
    console.error("Could not load product details.", error);
    throw new Error("The product details could not be loaded.");
  }
  if (!product) notFound();

  const selected: Product = {
    id: product.id,
    slug: product.slug,
    name: product.name,
    description: product.description,
    price: Number(product.price),
    category: product.category,
    imageUrl: product.image_url,
    badge: product.badge ?? undefined,
    featured: product.featured,
  };

  const { data: relatedRows, error: relatedError } = await supabase
    .from("products")
    .select("id, slug, name, description, price, category, image_url, badge, featured")
    .eq("active", true)
    .eq("category", product.category)
    .neq("id", product.id)
    .limit(4);

  if (relatedError) {
    console.error("Could not load related products.", relatedError);
  }

  const related: Product[] = (relatedRows ?? []).map((row) => ({
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description,
    price: Number(row.price),
    category: row.category,
    imageUrl: row.image_url,
    badge: row.badge ?? undefined,
    featured: row.featured,
  }));

  const formattedPrice = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: storeCurrency,
  }).format(selected.price);

  return (
    <div>
      <section className="product-detail">
        <div className="section-wrap product-detail-grid">
          <div
            className="product-detail-image"
            role="img"
            aria-label={selected.name}
            style={{ backgroundImage: `url(${JSON.stringify(selected.imageUrl)})` }}
          />
          <div className="product-detail-copy">
            {selected.badge && <span className="product-badge detail-badge">{selected.badge}</span>}
            <span className="section-kicker">{selected.category}</span>
            <h1 className="section-heading">{selected.name}</h1>
            <p className="product-detail-price">{formattedPrice}</p>
            <p>{selected.description}</p>
            <ProductCard product={selected} showFavourite showDetails={false} />
          </div>
        </div>
      </section>
      {related.length > 0 && (
        <section className="section">
          <div className="section-wrap">
            <span className="section-kicker">You may also like</span>
            <h2 className="section-heading">More <em>lovely choices.</em></h2>
            <div className="product-grid">
              {related.map((item) => <ProductCard key={item.id} product={item} />)}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
