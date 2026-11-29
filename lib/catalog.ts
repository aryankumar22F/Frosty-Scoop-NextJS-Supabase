export type ProductCategory =
  | "Scoops"
  | "Sundaes"
  | "Shakes"
  | "Special Flavours";

export type Product = {
  id: string;
  slug: string;
  name: string;
  description: string;
  price: number;
  category: ProductCategory;
  imageUrl: string;
  badge?: string;
  featured?: boolean;
};
