import React, { useState } from "react";
import { AdminLayout } from "@/components/layout";
import { TableToolbar, DataTable, type Column } from "@/components/data-table";
import { TextInput, Select } from "@/components/form-controls";
import { StatusBadge, ConfirmDialog } from "@/components/shared";
import { MOCK_CATEGORIES } from "@/lib/mock-data";
import type { Category, CategoryStatus } from "@/lib/types";
import { Edit2, Trash2, Check, X } from "lucide-react";
import { toast } from "sonner";

const STATUS_OPTIONS = [
  { value: "Active", label: "Active" },
  { value: "Inactive", label: "Inactive" },
];

export default function Categories() {
  const [categories, setCategories] = useState(MOCK_CATEGORIES);
  const [search, setSearch] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<{ name: string; slug: string; status: CategoryStatus }>({
    name: "",
    slug: "",
    status: "Active",
  });

  const filteredCategories = categories.filter(c => c.name.toLowerCase().includes(search.toLowerCase()));

  const handleEdit = (category: Category) => {
    setEditingId(category.id);
    setEditForm({ name: category.name, slug: category.slug, status: category.status });
  };

  const handleSave = () => {
    if (editingId === "new") {
      // Replace the temporary "new" placeholder row with a real persisted row.
      setCategories(categories.map(c =>
        c.id === "new" ? { id: String(Date.now()), ...editForm, count: 0 } : c
      ));
      toast.success("Category created");
    } else {
      setCategories(categories.map(c => c.id === editingId ? { ...c, ...editForm } : c));
      toast.success("Category updated");
    }
    setEditingId(null);
  };

  const handleCancel = () => {
    // Drop the temporary "new" placeholder row if the add was cancelled.
    if (editingId === "new") {
      setCategories(categories.filter(c => c.id !== "new"));
    }
    setEditingId(null);
  };

  const handleDelete = () => {
    if (deleteId) {
      setCategories(categories.filter(c => c.id !== deleteId));
      toast.success("Category deleted");
      setDeleteId(null);
    }
  };

  const columns: Column<Category>[] = [
    {
      key: "name",
      label: "Name",
      render: (row) => editingId === row.id ? (
        <TextInput
          value={editForm.name}
          onChange={e => setEditForm({...editForm, name: e.target.value, slug: e.target.value.toLowerCase().replace(/\s+/g, '-')})}
        />
      ) : row.name
    },
    {
      key: "slug",
      label: "Slug",
      render: (row) => editingId === row.id ? (
        <TextInput
          value={editForm.slug}
          onChange={e => setEditForm({...editForm, slug: e.target.value})}
        />
      ) : row.slug
    },
    { key: "count", label: "Product Count" },
    {
      key: "status",
      label: "Status",
      render: (row) => editingId === row.id ? (
        <Select
          value={editForm.status}
          onValueChange={value => setEditForm({...editForm, status: value as CategoryStatus})}
          options={STATUS_OPTIONS}
        />
      ) : <StatusBadge status={row.status} />
    },
    {
      key: "actions",
      label: "Actions",
      render: (row) => editingId === row.id ? (
        <div className="flex items-center gap-3">
          <button onClick={handleSave} className="text-success hover:opacity-80"><Check size={18} /></button>
          <button onClick={handleCancel} className="text-destructive hover:opacity-80"><X size={18} /></button>
        </div>
      ) : (
        <div className="flex items-center gap-3">
          <button onClick={() => handleEdit(row)} className="text-muted-foreground hover:text-foreground">
            <Edit2 size={16} />
          </button>
          <button onClick={() => setDeleteId(row.id)} className="text-muted-foreground hover:text-destructive">
            <Trash2 size={16} />
          </button>
        </div>
      )
    }
  ];

  return (
    <AdminLayout title="Categories">
      <TableToolbar 
        search={search}
        onSearchChange={setSearch}
        actionLabel="+ New Category"
        onAction={() => {
          setEditingId("new");
          setEditForm({ name: "", slug: "", status: "Active" });
          setCategories([{ id: "new", name: "", slug: "", count: 0, status: "Active" }, ...categories]);
        }}
      />
      
      <DataTable 
        columns={columns} 
        data={categories} 
      />

      <ConfirmDialog 
        isOpen={!!deleteId}
        title="Delete Category"
        body="Are you sure? This cannot be undone."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </AdminLayout>
  );
}
