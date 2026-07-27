import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as api from "@/lib/api";
import * as inventoryApi from "@/lib/inventory-api";

export { type Product, type Variant, type Category, type MoneyDto, type ImageResponse, type ImageVariant } from "@/lib/api";

// Query keys
export const productKeys = {
  all: ["products"] as const,
  lists: () => [...productKeys.all, "list"] as const,
  list: (filters?: object) => [...productKeys.lists(), { ...filters }] as const,
  details: () => [...productKeys.all, "detail"] as const,
  detail: (id: string) => [...productKeys.details(), id] as const,
};

export const categoryKeys = {
  all: ["categories"] as const,
  lists: () => [...categoryKeys.all, "list"] as const,
  list: (filters?: object) => [...categoryKeys.lists(), { ...filters }] as const,
  details: () => [...categoryKeys.all, "detail"] as const,
  detail: (id: string) => [...categoryKeys.details(), id] as const,
};

// Product hooks
export function useProducts() {
  return useQuery({
    queryKey: productKeys.list(),
    queryFn: () => api.getProducts(),
  });
}

export function useProduct(id: string) {
  return useQuery({
    queryKey: productKeys.detail(id),
    queryFn: () => api.getProduct(id),
    enabled: !!id,
  });
}

export function useCreateProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ data, images }: { data: api.CreateProductRequest; images: File[] }) =>
      api.createProduct(data, images),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: productKeys.lists() });
    },
  });
}

export function useUpdateProductName() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) =>
      api.renameProduct(id, name),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: productKeys.detail(id) });
    },
  });
}

export function useUpdateProductPrice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, price }: { id: string; price: api.MoneyDto }) =>
      api.changeProductPrice(id, price),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: productKeys.detail(id) });
    },
  });
}

export function useAssignProductCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, categoryId }: { id: string; categoryId: string }) =>
      api.assignProductCategory(id, categoryId),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: productKeys.detail(id) });
    },
  });
}

export function useAddProductImages() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, files }: { id: string; files: File[] }) =>
      api.addProductImages(id, files),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: productKeys.detail(id) });
    },
  });
}

export function useDeleteProductImage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, imageId }: { id: string; imageId: string }) =>
      api.deleteProductImage(id, imageId),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: productKeys.detail(id) });
    },
  });
}

export function useReorderProductImages() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, orderedImageIds }: { id: string; orderedImageIds: string[] }) =>
      api.reorderProductImages(id, orderedImageIds),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: productKeys.detail(id) });
    },
  });
}

export function useUpdateProductImageAltText() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, imageId, altText }: { id: string; imageId: string; altText: string }) =>
      api.updateProductImageAltText(id, imageId, altText),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: productKeys.detail(id) });
    },
  });
}

export function useUploadVariantImage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ productId, variantId, file }: { productId: string; variantId: string; file: File }) =>
      api.uploadVariantImage(productId, variantId, file),
    onSuccess: (_, { productId }) => {
      queryClient.invalidateQueries({ queryKey: productKeys.detail(productId) });
    },
  });
}

export function useDeleteVariantImage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ productId, variantId, imageId }: { productId: string; variantId: string; imageId: string }) =>
      api.deleteVariantImage(productId, variantId, imageId),
    onSuccess: (_, { productId }) => {
      queryClient.invalidateQueries({ queryKey: productKeys.detail(productId) });
    },
  });
}

export function useReorderVariantImages() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ productId, variantId, orderedImageIds }: { productId: string; variantId: string; orderedImageIds: string[] }) =>
      api.reorderVariantImages(productId, variantId, orderedImageIds),
    onSuccess: (_, { productId }) => {
      queryClient.invalidateQueries({ queryKey: productKeys.detail(productId) });
    },
  });
}

export function useUpdateVariantImageAltText() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ productId, variantId, imageId, altText }: { productId: string; variantId: string; imageId: string; altText: string }) =>
      api.updateVariantImageAltText(productId, variantId, imageId, altText),
    onSuccess: (_, { productId }) => {
      queryClient.invalidateQueries({ queryKey: productKeys.detail(productId) });
    },
  });
}

export function useArchiveProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.archiveProduct(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: productKeys.lists() });
    },
  });
}

export function usePublishProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.publishProduct(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: productKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: productKeys.lists() });
    },
  });
}

export function useUnpublishProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.unpublishProduct(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: productKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: productKeys.lists() });
    },
  });
}

// Variant hooks
export function useAddVariantsBatch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ productId, data }: { productId: string; data: api.AddVariantRequest[] }) =>
      api.addVariantsBatch(productId, data),
    onSuccess: (_, { productId }) => {
      queryClient.invalidateQueries({ queryKey: productKeys.detail(productId) });
    },
  });
}

export function useRemoveVariant() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ productId, variantId }: { productId: string; variantId: string }) =>
      api.removeVariant(productId, variantId),
    onSuccess: (_, { productId }) => {
      queryClient.invalidateQueries({ queryKey: productKeys.detail(productId) });
    },
  });
}

export function useSetVariantPrice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ productId, variantId, price }: { productId: string; variantId: string; price: api.MoneyDto }) =>
      api.setVariantPrice(productId, variantId, price),
    onSuccess: (_, { productId }) => {
      queryClient.invalidateQueries({ queryKey: productKeys.detail(productId) });
    },
  });
}

// Category hooks
export function useCategories() {
  return useQuery({
    queryKey: categoryKeys.list(),
    queryFn: () => api.getCategories(),
  });
}

export function useCategory(id: string) {
  return useQuery({
    queryKey: categoryKeys.detail(id),
    queryFn: () => api.getCategory(id),
    enabled: !!id,
  });
}

export function useCreateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: api.CreateCategoryRequest) => api.createCategory(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: categoryKeys.lists() });
    },
  });
}

export function useRenameCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) =>
      api.renameCategory(id, name),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: categoryKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: categoryKeys.lists() });
    },
  });
}

export function useDeleteCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.deleteCategory(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: categoryKeys.lists() });
    },
  });
}

// Stock query keys (T002)
export const stockKeys = {
  all: ["stock"] as const,
  details: () => [...stockKeys.all, "detail"] as const,
  detail: (variantId: string) => [...stockKeys.details(), variantId] as const,
};

// Hold query keys (T007)
export const holdKeys = {
  detail: (holdId: string) => ["hold", "detail", holdId] as const,
};

// Product stock query keys
export const productStockKeys = {
  all: ["productStock"] as const,
  lists: () => [...productStockKeys.all, "list"] as const,
  list: (filters?: object) => [...productStockKeys.lists(), { ...filters }] as const,
  details: () => [...productStockKeys.all, "detail"] as const,
  detail: (productId: string) => [...productStockKeys.details(), productId] as const,
};

export type {
  ProductStockSummaryResponse,
  ProductStockDetailResponse,
  VariantStockResponse,
} from "@/lib/inventory-api";

export function useProductStockList(params?: { search?: string; lowStockOnly?: boolean }) {
  return useQuery({
    queryKey: productStockKeys.list(params),
    queryFn: () => inventoryApi.listProductStock({ ...params, size: 100 }),
  });
}

export function useProductStockDetail(productId: string) {
  return useQuery({
    queryKey: productStockKeys.detail(productId),
    queryFn: () => inventoryApi.getProductStock(productId),
    enabled: !!productId,
  });
}

// Stock hooks (T003)
export function useStockItem(variantId: string) {
  return useQuery({
    queryKey: stockKeys.detail(variantId),
    queryFn: () => inventoryApi.getStockItem(variantId),
    enabled: !!variantId,
  });
}

// Hold hooks (T007)
export function useGetHold(holdId: string) {
  return useQuery({
    queryKey: holdKeys.detail(holdId),
    queryFn: () => inventoryApi.getHold(holdId),
    enabled: !!holdId,
  });
}

export function useReleaseHold() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ holdId }: { holdId: string }) => inventoryApi.releaseHold(holdId),
    onSuccess: (_, { holdId }) => {
      queryClient.invalidateQueries({ queryKey: stockKeys.all });
      queryClient.invalidateQueries({ queryKey: holdKeys.detail(holdId) });
    },
  });
}

export function useConfirmHold() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ holdId }: { holdId: string }) => inventoryApi.confirmHold(holdId),
    onSuccess: (_, { holdId }) => {
      queryClient.invalidateQueries({ queryKey: stockKeys.all });
      queryClient.invalidateQueries({ queryKey: holdKeys.detail(holdId) });
    },
  });
}

// Inventory mutation hooks (T009, T012)
export type ReceiveStockRequest = inventoryApi.ReceiveStockRequest;
export type AdjustStockRequest = inventoryApi.AdjustStockRequest;

export function useReceiveStock() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ variantId, data }: { variantId: string; data: ReceiveStockRequest }) =>
      inventoryApi.receiveStock(variantId, data),
    onSuccess: (_, { variantId }) => {
      queryClient.invalidateQueries({ queryKey: stockKeys.detail(variantId) });
      queryClient.invalidateQueries({ queryKey: productStockKeys.all });
    },
  });
}

export function useAdjustStock() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ variantId, data }: { variantId: string; data: AdjustStockRequest }) =>
      inventoryApi.adjustStock(variantId, data),
    onSuccess: (_, { variantId }) => {
      queryClient.invalidateQueries({ queryKey: stockKeys.detail(variantId) });
      queryClient.invalidateQueries({ queryKey: productStockKeys.all });
    },
  });
}
