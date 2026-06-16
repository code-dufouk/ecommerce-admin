export type ProductStatus = "Active" | "Draft" | "Out of stock";

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  compareAt: number | null;
  stock: number;
  status: ProductStatus;
  image: string;
}

export type CategoryStatus = "Active" | "Inactive";

export interface Category {
  id: string;
  name: string;
  slug: string;
  count: number;
  status: CategoryStatus;
}

export interface Subscriber {
  id: string;
  email: string;
  subscribedAt: string;
  source: string;
}
