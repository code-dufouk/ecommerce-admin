import React, { useState } from "react";
import { Link, useLocation } from "wouter";
import { AdminLayout } from "@/components/layout";
import { TableToolbar, DataTable } from "@/components/data-table";
import { StatusBadge, ConfirmDialog } from "@/components/shared";
import { MOCK_PRODUCTS } from "@/lib/mock-data";
import { Edit2, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Products() {
  const [products, setProducts] = useState(MOCK_PRODUCTS);
  const [search, setSearch] = useState("");
  const [, setLocation] = useLocation();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const { toast } = useToast();

  const filteredProducts = products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));

  const columns = [
    { 
      key: "image", 
      label: "Image",
      render: (row: any) => (
        <img src={row.image} alt={row.name} className="w-[48px] h-[48px] object-cover rounded-sm border border-[#e5e5e5]" />
      )
    },
    { key: "name", label: "Name" },
    { key: "category", label: "Category" },
    { 
      key: "price", 
      label: "Price",
      render: (row: any) => <span className="text-[#fa5d42]">${row.price}</span>
    },
    { key: "stock", label: "Stock" },
    { 
      key: "status", 
      label: "Status",
      render: (row: any) => <StatusBadge status={row.status} />
    },
    { 
      key: "actions", 
      label: "Actions",
      render: (row: any) => (
        <div className="flex items-center gap-3">
          <Link href={`/admin/products/${row.id}/edit`} className="text-[#696969] hover:text-black transition-colors">
            <Edit2 size={16} />
          </Link>
          <button onClick={() => setDeleteId(row.id)} className="text-[#696969] hover:text-[#d7373c] transition-colors">
            <Trash2 size={16} />
          </button>
        </div>
      )
    }
  ];

  const handleDelete = () => {
    if (deleteId) {
      setProducts(products.filter(p => p.id !== deleteId));
      toast({ title: "Product deleted", duration: 4000 });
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
