import type { Product, Category, Subscriber } from "./types";

export const MOCK_PRODUCTS: Product[] = [
  { id: "1", name: "Classic Cotton Tee", category: "Women", price: 50, compareAt: 60, stock: 120, status: "Active", image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=150&q=80" },
  { id: "2", name: "Heavyweight Hoodie", category: "Men", price: 85, compareAt: null, stock: 45, status: "Active", image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=150&q=80" },
  { id: "3", name: "Pleated Trousers", category: "Women", price: 120, compareAt: 150, stock: 0, status: "Out of stock", image: "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=150&q=80" },
  { id: "4", name: "Oversized Blazer", category: "Men", price: 210, compareAt: 250, stock: 12, status: "Active", image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=150&q=80" },
  { id: "5", name: "Ribbed Knit Tank", category: "Women", price: 45, compareAt: null, stock: 80, status: "Active", image: "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=150&q=80" },
  { id: "6", name: "Linen Shirt", category: "Men", price: 65, compareAt: 80, stock: 5, status: "Draft", image: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=150&q=80" },
];

export const MOCK_CATEGORIES: Category[] = [
  { id: "1", name: "Women", slug: "women", count: 24, status: "Active" },
  { id: "2", name: "Men", slug: "men", count: 18, status: "Active" },
];

export const MOCK_SUBSCRIBERS: Subscriber[] = Array.from({ length: 12 }).map((_, i) => ({
  id: String(i + 1),
  email: `user${i+1}@example.com`,
  subscribedAt: new Date(Date.now() - Math.random() * 10000000000).toISOString(),
  source: i % 2 === 0 ? "Home page" : "All products page"
}));
