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

export const previewProducts: Product[] = [
  {
    id: "strawberry-cloud",
    slug: "strawberry-cloud",
    name: "Strawberry Cloud",
    description: "Strawberry cream, berry ripple, and a little sunshine.",
    price: 5.5,
    category: "Scoops",
    imageUrl: "/images/strawberry-cloud.jpg",
    featured: true,
  },
  {
    id: "honeycomb-crunch",
    slug: "honeycomb-crunch",
    name: "Honeycomb Crunch",
    description: "Brown-butter vanilla folded with golden honeycomb.",
    price: 6,
    category: "Scoops",
    imageUrl: "/images/honeycomb-crunch.jpg",
    featured: true,
  },
  {
    id: "chocolate-hazelnut",
    slug: "chocolate-hazelnut",
    name: "Chocolate Hazelnut",
    description: "Deep cocoa, roasted hazelnut, and a silky finish.",
    price: 6,
    category: "Scoops",
    imageUrl: "/images/pexels-461430.jpg",
    featured: true,
  },
  {
    id: "peaches-and-cream",
    slug: "peaches-and-cream",
    name: "Peaches & Cream",
    description: "Ripe peach sorbet swirled through sweet cream.",
    price: 6.5,
    category: "Special Flavours",
    imageUrl: "/images/pexels-1625235.jpg",
    featured: true,
  },
  {
    id: "berry-bliss-sundae",
    slug: "berry-bliss-sundae",
    name: "Berry Bliss Sundae",
    description: "Vanilla scoops, warm berry sauce, and crisp crumble.",
    price: 9,
    category: "Sundaes",
    imageUrl: "/images/ice-cream-alt.jpg",
    featured: true,
  },
  {
    id: "salted-caramel-shake",
    slug: "salted-caramel-shake",
    name: "Salted Caramel Shake",
    description: "A thick, slow-sipped shake with house caramel.",
    price: 8,
    category: "Shakes",
    imageUrl: "/images/salted-caramel-shake.jpg",
  },
  {
    id: "pistachio-dream",
    slug: "pistachio-dream",
    name: "Pistachio Dream",
    description: "Toasty pistachio with a delicate hint of sea salt.",
    price: 6.5,
    category: "Special Flavours",
    imageUrl: "/images/pexels-1352278.jpg",
  },
  {
    id: "cookie-dough-sundae",
    slug: "cookie-dough-sundae",
    name: "Cookie Dough Sundae",
    description: "Cookie dough bites, vanilla scoops, and chocolate fudge.",
    price: 9.5,
    category: "Sundaes",
    imageUrl: "/images/pexels-461430.jpg",
  },
];
