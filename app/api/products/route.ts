import { NextResponse } from "next/server";
import { previewProducts } from "@/lib/catalog";
import { storeCurrency, storeCurrencyConfigured } from "@/lib/currency";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await getSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({
      products: previewProducts,
      preview: true,
      currency: storeCurrency,
      currencyConfigured: storeCurrencyConfigured,
    });
  }

  const { data, error } = await supabase
    .from("products")
    .select("id, slug, name, description, price, category, image_url, badge, featured")
    .eq("active", true)
    .order("name");

  if (error) {
    console.error("Could not load products from Supabase.", error);
    return NextResponse.json(
      { error: "The menu could not be loaded." },
      { status: 500 },
    );
  }

  const products = (data ?? []).map((product) => ({
    id: product.id,
    slug: product.slug,
    name: product.name,
    description: product.description,
    price: Number(product.price),
    category: product.category,
    imageUrl: product.image_url,
    badge: product.badge ?? undefined,
    featured: product.featured,
  }));

  return NextResponse.json({
    products,
    preview: false,
    currency: storeCurrency,
    currencyConfigured: storeCurrencyConfigured,
  });
}
