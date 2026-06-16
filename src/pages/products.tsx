import React, { useState } from "react";
import { Link, useLocation } from "wouter";
import { AdminLayout } from "@/components/layout";
import { TableToolbar, DataTable, type Column } from "@/components/data-table";
import { StatusBadge, ConfirmDialog } from "@/components/shared";
import type { Product } from "@/lib/types";
import { Edit2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { PRODUCT_TEXTS } from "@/lib/text-constants";
import * as queries from "@/lib/queries";

export default function Products() {
  const { data: products = [], isLoading } = queries.useProducts();
  const archiveMutation = queries.useArchiveProduct();

  const [search, setSearch] = useState("");
  const [, setLocation] = useLocation();
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const filteredProducts = products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));

  const columns: Column<queries.Product>[] = [
    {
      key: "image",
      label: PRODUCT_TEXTS.table_columns.image,
      render: (row) => row.images[0] ? (
        <img src={row.images[0]} alt={row.name} className="w-[48px] h-[48px] object-cover rounded-sm border border-border" />
      ) : <div className="w-[48px] h-[48px] bg-muted rounded-sm border border-border" />
    },
    { key: "name", label: PRODUCT_TEXTS.table_columns.name },
    {
      key: "price",
      label: PRODUCT_TEXTS.table_columns.price,
      render: (row) => <span className="text-price">${row.price.amount}</span>
    },
    {
      key: "status",
      label: PRODUCT_TEXTS.table_columns.status,
      render: (row) => <StatusBadge status={row.status} />
    },
    {
      key: "actions",
      label: PRODUCT_TEXTS.table_columns.actions,
      render: (row) => (
        <div className="flex items-center gap-3">
          <Link href={`/admin/products/${row.id}/edit`} className="text-muted-foreground hover:text-foreground transition-colors">
            <Edit2 size={16} />
          </Link>
          <button onClick={() => setDeleteId(row.id)} className="text-muted-foreground hover:text-destructive transition-colors">
            <Trash2 size={16} />
          </button>
        </div>
      )
    }
  ];

  const handleDelete = async () => {
    if (deleteId) {
      try {
        await archiveMutation.mutateAsync(deleteId);
        toast.success(PRODUCT_TEXTS.toasts.product_deleted);
      } catch (error) {
        toast.error("Failed to delete product");
        console.error(error);
      }
      setDeleteId(null);
    }
  };

  return (
    <AdminLayout title={PRODUCT_TEXTS.page_title}>
      <TableToolbar
        search={search}
        onSearchChange={setSearch}
        actionLabel={PRODUCT_TEXTS.buttons_and_labels.new_product_action}
        onAction={() => setLocation("/admin/products/new")}
      />

      <DataTable
        columns={columns}
        data={filteredProducts}
        emptyState={PRODUCT_TEXTS.empty_states.no_products_found}
      />

      <ConfirmDialog
        isOpen={!!deleteId}
        title={PRODUCT_TEXTS.dialogs.delete_product.title}
        body={PRODUCT_TEXTS.dialogs.delete_product.body}
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </AdminLayout>
  );
}
