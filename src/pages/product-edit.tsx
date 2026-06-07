import React, { useState } from "react";
import { useLocation, useParams } from "wouter";
import { AdminLayout } from "@/components/layout";
import { Breadcrumb, Button } from "@/components/shared";
import { FormSection, TextInput, TextArea, Select, ImageUploader } from "@/components/form-controls";
import { toast } from "sonner";
import { VariantEditor } from "@/components/variant-editor";
import { MOCK_PRODUCTS } from "@/lib/mock-data";
import type { ProductStatus } from "@/lib/types";

const STATUS_OPTIONS = [
  { value: "Active", label: "Active" },
  { value: "Draft", label: "Draft" },
  { value: "Out of stock", label: "Out of stock" },
];

const CATEGORY_OPTIONS = [
  { value: "Women", label: "Women" },
  { value: "Men", label: "Men" },
];

export default function ProductEdit() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const isNew = !id || id === "new";

  const existingProduct = !isNew ? MOCK_PRODUCTS.find(p => p.id === id) : null;

  const [formData, setFormData] = useState({
    name: existingProduct?.name || "",
    slug: existingProduct ? existingProduct.name.toLowerCase().replace(/\s+/g, '-') : "",
    description: "",
    price: existingProduct?.price || "",
    compareAt: existingProduct?.compareAt || "",
    images: existingProduct?.image ? [existingProduct.image] : [],
    status: existingProduct?.status || "Draft",
    category: existingProduct?.category || "Women"
  });

  const [saving, setSaving] = useState(false);

  const handleSave = () => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      toast.success("Product saved successfully");
      setLocation("/admin/products");
    }, 600);
  };

  return (
    <AdminLayout title={isNew ? "New Product" : "Edit Product"}>
      <Breadcrumb 
        items={[
          { label: "Products", href: "/admin/products" },
          { label: isNew ? "New" : formData.name }
        ]} 
      />

      <div className="flex flex-col lg:flex-row gap-8 pb-24">
        <div className="flex-[2] flex flex-col gap-8">
          <FormSection title="Basics">
            <TextInput 
              label="Name" 
              value={formData.name} 
              onChange={e => {
                setFormData({
                  ...formData, 
                  name: e.target.value,
                  slug: e.target.value.toLowerCase().replace(/\s+/g, '-')
                });
              }} 
            />
            <TextInput 
              label="Slug" 
              value={formData.slug} 
              onChange={e => setFormData({...formData, slug: e.target.value})} 
            />
            <TextArea 
              label="Description" 
              value={formData.description} 
              onChange={e => setFormData({...formData, description: e.target.value})} 
            />
          </FormSection>

          <FormSection title="Pricing">
            <div className="grid grid-cols-2 gap-4">
              <TextInput 
                label="Price" 
                type="number"
                value={formData.price} 
                onChange={e => setFormData({...formData, price: e.target.value})} 
              />
              <TextInput 
                label="Compare-at Price" 
                type="number"
                value={formData.compareAt} 
                onChange={e => setFormData({...formData, compareAt: e.target.value})} 
              />
            </div>
          </FormSection>

          <FormSection title="Images">
            <ImageUploader 
              multiple 
              images={formData.images} 
              onChange={imgs => setFormData({...formData, images: imgs})} 
            />
          </FormSection>

          <FormSection title="Variants">
            <VariantEditor />
          </FormSection>
        </div>

        <div className="flex-1 flex flex-col gap-8 lg:sticky lg:top-[88px] self-start">
          <FormSection title="Status">
            <Select
              value={formData.status}
              onValueChange={value => setFormData({...formData, status: value as ProductStatus})}
              options={STATUS_OPTIONS}
            />
          </FormSection>

          <FormSection title="Organization">
            <Select
              label="Category"
              value={formData.category}
              onValueChange={value => setFormData({...formData, category: value})}
              options={CATEGORY_OPTIONS}
            />
          </FormSection>
        </div>
      </div>

      <div className="fixed bottom-0 left-sidebar right-0 h-[72px] bg-background border-t border-border px-8 flex items-center justify-end gap-4 z-20">
        <Button variant="secondary" onClick={() => setLocation("/admin/products")}>Cancel</Button>
        <Button onClick={handleSave} isLoading={saving}>Save Product</Button>
      </div>
    </AdminLayout>
  );
}
