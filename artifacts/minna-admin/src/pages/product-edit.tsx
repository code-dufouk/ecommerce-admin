import React, { useState } from "react";
import { useLocation, useParams } from "wouter";
import { AdminLayout } from "@/components/layout";
import { Breadcrumb, Button } from "@/components/shared";
import { FormSection, TextInput, TextArea, Select, ImageUploader } from "@/components/form-controls";
import { useToast } from "@/hooks/use-toast";
import { VariantEditor } from "@/components/variant-editor";
import { MOCK_PRODUCTS } from "@/lib/mock-data";

export default function ProductEdit() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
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
      toast({ title: "Product saved successfully", duration: 4000 });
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
              onChange={e => setFormData({...formData, status: e.target.value})}
            >
              <option value="Active">Active</option>
              <option value="Draft">Draft</option>
              <option value="Out of stock">Out of stock</option>
            </Select>
          </FormSection>

          <FormSection title="Organization">
            <Select 
              label="Category"
              value={formData.category} 
              onChange={e => setFormData({...formData, category: e.target.value})}
            >
              <option value="Women">Women</option>
              <option value="Men">Men</option>
            </Select>
          </FormSection>
        </div>
      </div>

      <div className="fixed bottom-0 left-[240px] right-0 h-[72px] bg-white border-t border-[#e5e5e5] px-8 flex items-center justify-end gap-4 z-20">
        <Button variant="secondary" onClick={() => setLocation("/admin/products")}>Cancel</Button>
        <Button onClick={handleSave} isLoading={saving}>Save Product</Button>
      </div>
    </AdminLayout>
  );
}
