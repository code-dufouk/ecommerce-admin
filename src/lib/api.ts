import { authFetch } from "@/lib/http";

const API_BASE = `${import.meta.env.VITE_API_BASE_URL}/api/admin/catalog`;

export interface MoneyDto {
  amount: number;
  currency: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  status: string;
  price: MoneyDto;
  categoryId: string;
  images: string[];
  variants: Variant[];
}

export interface Variant {
  id: string;
  size: string;
  color: string;
  sku: string;
  priceOverride?: MoneyDto;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
}

export interface AxisValue {
  name: string;
  code: string;
}

export interface ProductAxis {
  name: string;
  allowedValues: AxisValue[];
  sortOrder: number;
}

export interface CreateProductRequest {
  name: string;
  description?: string;
  price: MoneyDto;
  axes: ProductAxis[];
}

export interface CreateCategoryRequest {
  name: string;
}

export interface AddVariantRequest {
  axisValues: { values: Record<string, string> };
}

export interface CreatedResponse {
  id: string;
}

// Products
export async function getProducts(): Promise<Product[]> {
  const res = await authFetch(`${API_BASE}/products`);
  if (!res.ok) throw new Error(`Failed to fetch products: ${res.statusText}`);
  const { data } = await res.json();
  return data;
}

export async function getProduct(id: string): Promise<Product> {
  const res = await authFetch(`${API_BASE}/products/${id}`);
  if (!res.ok) throw new Error(`Failed to fetch product: ${res.statusText}`);
  return res.json();
}

export async function createProduct(data: CreateProductRequest, image: File): Promise<CreatedResponse> {
  const formData = new FormData();
  formData.append("data", new Blob([JSON.stringify(data)], { type: "application/json" }));
  formData.append("image", image);

  const res = await authFetch(`${API_BASE}/products`, {
    method: "POST",
    body: formData,
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Failed to create product (${res.status}): ${body || res.statusText}`);
  }
  return res.json();
}

export async function renameProduct(id: string, name: string): Promise<void> {
  const res = await authFetch(`${API_BASE}/products/${id}/name`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name }),
  });
  if (!res.ok) throw new Error(`Failed to rename product: ${res.statusText}`);
}

export async function changeProductPrice(id: string, price: MoneyDto): Promise<void> {
  const res = await authFetch(`${API_BASE}/products/${id}/price`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ price }),
  });
  if (!res.ok) throw new Error(`Failed to change product price: ${res.statusText}`);
}

export async function assignProductCategory(id: string, categoryId: string): Promise<void> {
  const res = await authFetch(`${API_BASE}/products/${id}/category`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ categoryId }),
  });
  if (!res.ok) throw new Error(`Failed to assign category: ${res.statusText}`);
}

export async function addProductImage(id: string, file: File): Promise<string> {
  const formData = new FormData();
  formData.append("image", file);

  const res = await authFetch(`${API_BASE}/products/${id}/images`, {
    method: "POST",
    body: formData,
  });
  if (!res.ok) throw new Error(`Failed to add image: ${res.statusText}`);

  const data = await res.json();
  return data.url || data.imageUrl || "";
}

export async function addProductImageUrl(id: string, url: string): Promise<void> {
  const res = await authFetch(`${API_BASE}/products/${id}/images`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url }),
  });
  if (!res.ok) throw new Error(`Failed to add image: ${res.statusText}`);
}

export async function removeProductImage(id: string, url: string): Promise<void> {
  const res = await authFetch(`${API_BASE}/products/${id}/images?url=${encodeURIComponent(url)}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error(`Failed to remove image: ${res.statusText}`);
}

export async function publishProduct(id: string): Promise<void> {
  const res = await authFetch(`${API_BASE}/products/${id}/publish`, {
    method: "POST",
  });
  if (!res.ok) throw new Error(`Failed to publish product: ${res.statusText}`);
}

export async function unpublishProduct(id: string): Promise<void> {
  const res = await authFetch(`${API_BASE}/products/${id}/unpublish`, {
    method: "POST",
  });
  if (!res.ok) throw new Error(`Failed to unpublish product: ${res.statusText}`);
}

export async function archiveProduct(id: string): Promise<void> {
  const res = await authFetch(`${API_BASE}/products/${id}/archive`, {
    method: "POST",
  });
  if (!res.ok) throw new Error(`Failed to archive product: ${res.statusText}`);
}

// Variants
export async function addVariantsBatch(productId: string, data: AddVariantRequest[]): Promise<CreatedResponse[]> {
  const res = await authFetch(`${API_BASE}/products/${productId}/variants/batch`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Failed to add variants (${res.status}): ${body || res.statusText}`);
  }
  return res.json();
}

export async function removeVariant(productId: string, variantId: string): Promise<void> {
  const res = await authFetch(`${API_BASE}/products/${productId}/variants/${variantId}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error(`Failed to remove variant: ${res.statusText}`);
}

export async function setVariantPrice(productId: string, variantId: string, price: MoneyDto): Promise<void> {
  const res = await authFetch(`${API_BASE}/products/${productId}/variants/${variantId}/price`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ price }),
  });
  if (!res.ok) throw new Error(`Failed to set variant price: ${res.statusText}`);
}

// Categories
export async function getCategories(): Promise<Category[]> {
  const res = await authFetch(`${API_BASE}/categories`);
  if (!res.ok) throw new Error(`Failed to fetch categories: ${res.statusText}`);
  const { data } = await res.json();
  return data;
}

export async function getCategory(id: string): Promise<Category> {
  const res = await authFetch(`${API_BASE}/categories/${id}`);
  if (!res.ok) throw new Error(`Failed to fetch category: ${res.statusText}`);
  return res.json();
}

export async function createCategory(data: CreateCategoryRequest): Promise<CreatedResponse> {
  const res = await authFetch(`${API_BASE}/categories`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(`Failed to create category: ${res.statusText}`);
  return res.json();
}

export async function renameCategory(id: string, name: string): Promise<void> {
  const res = await authFetch(`${API_BASE}/categories/${id}/name`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name }),
  });
  if (!res.ok) throw new Error(`Failed to rename category: ${res.statusText}`);
}

export async function deleteCategory(id: string): Promise<void> {
  const res = await authFetch(`${API_BASE}/categories/${id}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error(`Failed to delete category: ${res.statusText}`);
}
