import React, { useRef, useState } from "react";
import { useParams, useLocation } from "wouter";
import { AdminLayout } from "@/components/layout";
import { Breadcrumb, Button } from "@/components/shared";
import { VariantEditor, type VariantEditorHandle } from "@/components/variant-editor";
import { toast } from "sonner";
import * as queries from "@/lib/queries";

export default function Variants() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const editorRef = useRef<VariantEditorHandle>(null);
  const [saving, setSaving] = useState(false);

  const { data: product, isLoading } = queries.useProduct(id || "");
  const addVariantMutation = queries.useAddVariant();
  const removeVariantMutation = queries.useRemoveVariant();

  if (isLoading) {
    return <AdminLayout title="Loading..."><div className="py-8 text-center">Loading...</div></AdminLayout>;
  }

  if (!product) {
    return <AdminLayout title="Not found"><div className="py-8 text-center">Product not found.</div></AdminLayout>;
  }

  const existingColors = [...new Set(product.variants.map(v => v.color).filter(Boolean))];
  const existingSizes = [...new Set(product.variants.map(v => v.size).filter(Boolean))];

  const handleSave = async () => {
    if (!editorRef.current || !id) return;
    const matrix = editorRef.current.getMatrix();

    try {
      setSaving(true);

      const existingByKey = Object.fromEntries(
        product.variants.map(v => [`${v.color}__${v.size}`, v])
      );
      const matrixKeys = new Set(matrix.map(r => `${r.color}__${r.size}`));

      for (const row of matrix) {
        const key = `${row.color}__${row.size}`;
        if (!existingByKey[key]) {
          await addVariantMutation.mutateAsync({
            productId: id,
            data: { color: row.color, size: row.size, sku: row.sku },
          });
        }
      }

      for (const variant of product.variants) {
        const key = `${variant.color}__${variant.size}`;
        if (!matrixKeys.has(key)) {
          await removeVariantMutation.mutateAsync({ productId: id, variantId: variant.id });
        }
      }

      toast.success("Variants saved");
    } catch (error) {
      toast.error("Failed to save variants");
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout title="Variants">
      <Breadcrumb
        items={[
          { label: "Products", href: "/admin/products" },
          { label: product.name, href: `/admin/products/${id}/edit` },
          { label: "Variants" },
        ]}
      />

      <VariantEditor
        ref={editorRef}
        initialColors={existingColors.length > 0 ? existingColors : undefined}
        initialSizes={existingSizes.length > 0 ? existingSizes : undefined}
        initialVariants={product.variants}
      />

      <div className="fixed bottom-0 left-sidebar right-0 h-[72px] bg-background border-t border-border px-8 flex items-center justify-end gap-4 z-20">
        <Button variant="secondary" onClick={() => setLocation(`/admin/products/${id}/edit`)}>
          Back to Product
        </Button>
        <Button onClick={handleSave} isLoading={saving}>
          Save Variants
        </Button>
      </div>
    </AdminLayout>
  );
}
