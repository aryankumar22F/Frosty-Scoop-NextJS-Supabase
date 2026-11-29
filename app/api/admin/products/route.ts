import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/supabase/admin";
import type { ProductCategory } from "@/lib/catalog";

const categories: ProductCategory[] = ["Scoops", "Sundaes", "Shakes", "Special Flavours"];
type ProductInput = {
  slug?: unknown;
  name?: unknown;
  description?: unknown;
  price?: unknown;
  category?: unknown;
  imageUrl?: unknown;
  badge?: unknown;
  featured?: unknown;
  active?: unknown;
};

function parseProduct(input: ProductInput) {
  const slug = typeof input.slug === "string" ? input.slug.trim().toLowerCase() : "";
  const name = typeof input.name === "string" ? input.name.trim() : "";
  const description = typeof input.description === "string" ? input.description.trim() : "";
  const imageUrl = typeof input.imageUrl === "string" ? input.imageUrl.trim() : "";
  const price = typeof input.price === "number" ? input.price : Number(input.price);
  const category = input.category;
  const badge = typeof input.badge === "string" ? input.badge.trim() : "";

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 80) {
    return { error: "Use a URL-friendly product slug." } as const;
  }
  if (name.length < 2 || name.length > 100 || description.length < 5 || description.length > 500) {
    return { error: "Enter a product name and description within the allowed lengths." } as const;
  }
  if (!Number.isFinite(price) || price <= 0 || price > 10000) {
    return { error: "Enter a valid product price greater than zero." } as const;
  }
  if (typeof category !== "string" || !categories.includes(category as ProductCategory)) {
    return { error: "Choose a valid product category." } as const;
  }
  const safeLocalImage =
    imageUrl.startsWith("/images/") &&
    !imageUrl.includes("\\") &&
    !imageUrl.split("/").includes("..");
  let safeRemoteImage = false;
  try {
    safeRemoteImage = new URL(imageUrl).protocol === "https:";
  } catch {
    safeRemoteImage = false;
  }
  if (!safeLocalImage && !safeRemoteImage) {
    return { error: "Enter a valid HTTPS image URL." } as const;
  }
  if (badge.length > 40) return { error: "Keep the product badge under 40 characters." } as const;

  return {
    value: {
      slug,
      name,
      description,
      price: Math.round(price * 100) / 100,
      category: category as ProductCategory,
      image_url: imageUrl,
      badge: badge || null,
      featured: input.featured === true,
      active: input.active !== false,
    },
  } as const;
}

export async function GET() {
  const access = await requireAdmin();
  if (!access.supabase) return access.response;

  const { data, error } = await access.supabase
    .from("products")
    .select("id, slug, name, description, price, category, image_url, badge, featured, active")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Could not load products for admin.", error);
    return NextResponse.json({ error: "Products could not be loaded." }, { status: 500 });
  }
  return NextResponse.json({
    products: (data ?? []).map((product) => ({
      id: product.id,
      slug: product.slug,
      name: product.name,
      description: product.description,
      price: Number(product.price),
      category: product.category,
      imageUrl: product.image_url,
      badge: product.badge,
      featured: product.featured,
      active: product.active,
    })),
  });
}

export async function POST(request: Request) {
  const access = await requireAdmin();
  if (!access.supabase) return access.response;

  let input: ProductInput;
  try {
    input = (await request.json()) as ProductInput;
  } catch {
    return NextResponse.json({ error: "Invalid product details." }, { status: 400 });
  }
  const parsed = parseProduct(input);
  if ("error" in parsed) return NextResponse.json({ error: parsed.error }, { status: 400 });

  const { data, error } = await access.supabase
    .from("products")
    .insert(parsed.value)
    .select("id")
    .single();
  if (error) {
    console.error("Could not create product.", error);
    return NextResponse.json({ error: "Product could not be created. Check that the slug is unique." }, { status: 400 });
  }
  return NextResponse.json({ id: data.id }, { status: 201 });
}

export async function PATCH(request: Request) {
  const access = await requireAdmin();
  if (!access.supabase) return access.response;

  let input: ProductInput & { id?: unknown };
  try {
    input = (await request.json()) as ProductInput & { id?: unknown };
  } catch {
    return NextResponse.json({ error: "Invalid product details." }, { status: 400 });
  }
  if (typeof input.id !== "string") {
    return NextResponse.json({ error: "A product ID is required." }, { status: 400 });
  }
  const parsed = parseProduct(input);
  if ("error" in parsed) return NextResponse.json({ error: parsed.error }, { status: 400 });

  const { data, error } = await access.supabase
    .from("products")
    .update(parsed.value)
    .eq("id", input.id)
    .select("id")
    .maybeSingle();
  if (error) {
    console.error("Could not update product.", error);
    return NextResponse.json({ error: "Product could not be updated." }, { status: 400 });
  }
  if (!data) return NextResponse.json({ error: "Product was not found." }, { status: 404 });
  return NextResponse.json({ updated: true });
}

export async function DELETE(request: Request) {
  const access = await requireAdmin();
  if (!access.supabase) return access.response;

  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "A product ID is required." }, { status: 400 });
  const { data, error } = await access.supabase
    .from("products")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();
  if (error) {
    console.error("Could not delete product.", error);
    return NextResponse.json({ error: "Product could not be deleted." }, { status: 400 });
  }
  if (!data) return NextResponse.json({ error: "Product was not found." }, { status: 404 });
  return NextResponse.json({ deleted: true });
}
