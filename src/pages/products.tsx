import React, { useState } from "react";
import { Link, useLocation } from "wouter";
import { AdminLayout } from "@/components/layout";
import { TableToolbar, DataTable, type Column } from "@/components/data-table";
import { StatusBadge, ConfirmDialog } from "@/components/shared";
import { MOCK_PRODUCTS } from "@/lib/mock-data";
import type { Product } from "@/lib/types";
import { Edit2, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function Products() {
  const [products, setProducts] = useState(MOCK_PRODUCTS);
  const [search, setSearch] = useState("");
  const [, setLocation] = useLocation();
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const filteredProducts = products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));

  const columns: Column<Product>[] = [
    {
      key: "image",
      label: "Image",
      render: (row) => (
        <img src={row.image} alt={row.name} className="w-[48px] h-[48px] object-cover rounded-sm border border-border" />
      )
    },
    { key: "name", label: "Name" },
    { key: "category", label: "Category" },
    {
      key: "price",
      label: "Price",
      render: (row) => <span className="text-price">${row.price}</span>
    },
    { key: "stock", label: "Stock" },
    {
      key: "status",
      label: "Status",
      render: (row) => <StatusBadge status={row.status} />
    },
    {
      key: "actions",
      label: "Actions",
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

  const handleDelete = () => {
    if (deleteId) {
      setProducts(products.filter(p => p.id !== deleteId));
      toast.success("Product deleted");
      setDeleteId(null);
    }
  };

  return (
    <AdminLayout title="Products">
      <TableToolbar 
        search={search}
        onSearchChange={setSearch}
        actionLabel="+ New Product"
        onAction={() => setLocation("/admin/products/new")}
      />
      
      <DataTable 
        columns={columns} 
        data={filteredProducts} 
        emptyState="No products found" 
        emptyActionLabel="Create Product"
        emptyAction={() => setLocation("/admin/products/new")}
      />

      <ConfirmDialog 
        isOpen={!!deleteId}
        title="Delete Product"
        body="Are you sure you want to delete this product? This action cannot be undone."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </AdminLayout>
  );
}
