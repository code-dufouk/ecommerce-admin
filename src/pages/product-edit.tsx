import React, { useState, useEffect } from "react";
import { useLocation, useParams } from "wouter";
import { AdminLayout } from "@/components/layout";
import { Breadcrumb, Button } from "@/components/shared";
import { FormSection, TextInput, TextArea, Select, ImageUploader } from "@/components/form-controls";
import { toast } from "sonner";
import { PRODUCT_EDIT_TEXTS, PRODUCT_STATUS_OPTIONS } from "@/lib/text-constants";
import * as queries from "@/lib/queries";

export default function ProductEdit() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const isNew = !id || id === "new";

  const { data: product, isLoading } = queries.useProduct(id || "");
  const { data: categories = [] } = queries.useCategories();

  const createMutation = queries.useCreateProduct();
  const renameMutation = queries.useUpdateProductName();
  const priceMutation = queries.useUpdateProductPrice();
  const categoryMutation = queries.useAssignProductCategory();
  const uploadMutation = queries.useAddProductImage();
  const publishMutation = queries.usePublishProduct();
  const unpublishMutation = queries.useUnpublishProduct();
  const archiveMutation = queries.useArchiveProduct();

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "0",
    currency: "USD",
    categoryId: "",
    status: "draft",
    images: [] as string[],
  });

  const [saving, setSaving] = useState(false);
  const [selectedImages, setSelectedImages] = useState<File[]>([]);

  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name,
        description: product.description || "",
        price: product.price.amount.toString(),
        currency: product.price.currency,
        categoryId: product.categoryId || "",
        status: product.status || "draft",
        images: product.images || [],
      });
    }
  }, [product]);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.currentTarget.files) {
      setSelectedImages(Array.from(e.currentTarget.files));
    }
  };

  const handleSave = async () => {
    if (!formData.name.trim()) {
      toast.error("Product name is required");
      return;
    }

    if (isNew && selectedImages.length === 0) {
      toast.error("Please select at least one image for new products");
      return;
    }

    try {
      setSaving(true);
      const price = {
        amount: parseFloat(formData.price) || 0,
        currency: formData.currency,
      };

      let productId: string;

      if (isNew) {
        const res = await createMutation.mutateAsync({
          data: {
            name: formData.name,
            description: formData.description || undefined,
            price,
          },
          image: selectedImages[0],
        });
        productId = res.id;

        if (formData.status === "published") await publishMutation.mutateAsync(productId);
        else if (formData.status === "archived") await archiveMutation.mutateAsync(productId);

        // Upload remaining images if multiple selected
        if (selectedImages.length > 1) {
          for (let i = 1; i < selectedImages.length; i++) {
            try {
              await uploadMutation.mutateAsync({ id: productId, file: selectedImages[i] });
            } catch (error) {
              console.error("Failed to upload image:", error);
              toast.error(`Failed to upload image: ${selectedImages[i].name}`);
            }
          }
        }
      } else if (product) {
        productId = product.id;
        await renameMutation.mutateAsync({ id: productId, name: formData.name });
        await priceMutation.mutateAsync({ id: productId, price });
        if (formData.categoryId) {
          await categoryMutation.mutateAsync({ id: productId, categoryId: formData.categoryId });
        }
        if (formData.status !== product.status) {
          if (formData.status === "published") await publishMutation.mutateAsync(productId);
          else if (formData.status === "draft") await unpublishMutation.mutateAsync(productId);
          else if (formData.status === "archived") await archiveMutation.mutateAsync(productId);
        }

        // Upload new images
        if (selectedImages.length > 0) {
          for (const file of selectedImages) {
            try {
              await uploadMutation.mutateAsync({ id: productId, file });
            } catch (error) {
              console.error("Failed to upload image:", error);
              toast.error(`Failed to upload image: ${file.name}`);
            }
          }
        }
      } else {
        throw new Error("No product ID available");
      }

      toast.success(PRODUCT_EDIT_TEXTS.toasts.product_saved_successfully);
      setLocation("/admin/products");
    } catch (error) {
      toast.error("Failed to save product");
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  if (!isNew && isLoading) {
    return <AdminLayout title="Loading..."><div className="text-center py-8">Loading...</div></AdminLayout>;
  }

  return (
    <AdminLayout title={isNew ? PRODUCT_EDIT_TEXTS.page_titles.new_product : PRODUCT_EDIT_TEXTS.page_titles.edit_product}>
      <Breadcrumb
        items={[
          { label: PRODUCT_EDIT_TEXTS.breadcrumbs.products, href: "/admin/products" },
          { label: isNew ? PRODUCT_EDIT_TEXTS.breadcrumbs.new : (formData.name || "Loading...") }
        ]}
      />

      <div className="flex flex-col lg:flex-row gap-8 pb-24">
        <div className="flex-[2] flex flex-col gap-8">
          <FormSection title={PRODUCT_EDIT_TEXTS.form_sections.basics.title}>
            <TextInput
              label={PRODUCT_EDIT_TEXTS.form_sections.basics.fields.name}
              value={formData.name}
              onChange={e => setFormData({...formData, name: e.target.value})}
            />
            <TextArea
              label={PRODUCT_EDIT_TEXTS.form_sections.basics.fields.description}
              value={formData.description}
              onChange={e => setFormData({...formData, description: e.target.value})}
            />
          </FormSection>

          <FormSection title={PRODUCT_EDIT_TEXTS.form_sections.pricing.title}>
            <div className="grid grid-cols-2 gap-4">
              <TextInput
                label={PRODUCT_EDIT_TEXTS.form_sections.pricing.fields.price}
                type="number"
                step="0.01"
                value={formData.price}
                onChange={e => setFormData({...formData, price: e.target.value})}
              />
              <Select
                label="Currency"
                value={formData.currency}
                onValueChange={value => setFormData({...formData, currency: value})}
                options={[
                  { value: "USD", label: "USD" },
                  { value: "EUR", label: "EUR" },
                  { value: "GBP", label: "GBP" },
                ]}
              />
            </div>
          </FormSection>

          <FormSection title={PRODUCT_EDIT_TEXTS.form_sections.images.title}>
            <ImageUploader
              images={formData.images}
              onChange={(imgs) => setFormData({ ...formData, images: imgs })}
              multiple
              onFilesSelected={setSelectedImages}
            />
            {selectedImages.length > 0 && (
              <p className="text-sm text-muted-foreground">{selectedImages.length} new image(s) queued for upload</p>
            )}
          </FormSection>

          {!isNew && (
            <FormSection title={PRODUCT_EDIT_TEXTS.form_sections.variants.title}>
              <p className="text-sm text-muted-foreground">Manage sizes, colors, and SKUs for this product.</p>
              <div>
                <a
                  href={`/admin/products/${id}/variants`}
                  className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
                >
                  Manage Variants →
                </a>
              </div>
            </FormSection>
          )}
        </div>

        <div className="flex-1 flex flex-col gap-8 lg:sticky lg:top-[88px] self-start">
          <FormSection title={PRODUCT_EDIT_TEXTS.form_sections.status.title}>
            <Select
              label="Status"
              value={formData.status}
              onValueChange={value => setFormData({...formData, status: value})}
              options={PRODUCT_STATUS_OPTIONS}
            />
          </FormSection>

          <FormSection title={PRODUCT_EDIT_TEXTS.form_sections.organization.title}>
            <Select
              label={PRODUCT_EDIT_TEXTS.form_sections.organization.fields.category}
              value={formData.categoryId}
              onValueChange={value => setFormData({...formData, categoryId: value})}
              options={categories.map(cat => ({ value: cat.id, label: cat.name }))}
              placeholder="Select a category"
            />
          </FormSection>
        </div>
      </div>

      <div className="fixed bottom-0 left-sidebar right-0 h-[72px] bg-background border-t border-border px-8 flex items-center justify-end gap-4 z-20">
        <Button variant="secondary" onClick={() => setLocation("/admin/products")}>{PRODUCT_EDIT_TEXTS.buttons.cancel}</Button>
        <Button onClick={handleSave} isLoading={saving}>{PRODUCT_EDIT_TEXTS.buttons.save_product}</Button>
      </div>
    </AdminLayout>
  );
}
