import React, { useState } from "react";
import { AdminLayout } from "@/components/layout";
import { TableToolbar, DataTable, type Column } from "@/components/data-table";
import { TextInput } from "@/components/form-controls";
import { ConfirmDialog } from "@/components/shared";
import { Edit2, Trash2, Check, X } from "lucide-react";
import { toast } from "sonner";
import { CATEGORY_TEXTS } from "@/lib/text-constants";
import * as queries from "@/lib/queries";

export default function Categories() {
  const { data: categories = [], isLoading } = queries.useCategories();
  const createMutation = queries.useCreateCategory();
  const renameMutation = queries.useRenameCategory();
  const deleteMutation = queries.useDeleteCategory();

  const [search, setSearch] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<{ name: string }>({
    name: "",
  });

  const filteredCategories = categories.filter(c => c.name.toLowerCase().includes(search.toLowerCase()));

  const displayCategories = editingId === "new"
    ? [{ id: "new", name: editForm.name, slug: "" } as queries.Category, ...filteredCategories]
    : filteredCategories;

  const handleEdit = (category: queries.Category) => {
    setEditingId(category.id);
    setEditForm({ name: category.name });
  };

  const handleSave = async () => {
    try {
      if (editingId === "new") {
        await createMutation.mutateAsync({ name: editForm.name });
        toast.success(CATEGORY_TEXTS.toasts.category_created);
      } else if (editingId) {
        await renameMutation.mutateAsync({ id: editingId, name: editForm.name });
        toast.success(CATEGORY_TEXTS.toasts.category_updated);
      }
    } catch (error) {
      toast.error("Failed to save category");
      console.error(error);
    }
    setEditingId(null);
  };

  const handleCancel = () => {
    setEditingId(null);
  };

  const handleDelete = async () => {
    if (deleteId) {
      try {
        await deleteMutation.mutateAsync(deleteId);
        toast.success(CATEGORY_TEXTS.toasts.category_deleted);
      } catch (error) {
        toast.error("Failed to delete category");
        console.error(error);
      }
      setDeleteId(null);
    }
  };

  const columns: Column<queries.Category>[] = [
    {
      key: "name",
      label: CATEGORY_TEXTS.table_columns.name,
      render: (row) => editingId === row.id ? (
        <TextInput
          value={editForm.name}
          onChange={e => setEditForm({...editForm, name: e.target.value})}
        />
      ) : row.name
    },
    {
      key: "slug",
      label: CATEGORY_TEXTS.table_columns.slug,
      render: (row) => row.slug
    },
    {
      key: "actions",
      label: CATEGORY_TEXTS.table_columns.actions,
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
    <AdminLayout title={CATEGORY_TEXTS.page_title}>
      <TableToolbar
        search={search}
        onSearchChange={setSearch}
        actionLabel={CATEGORY_TEXTS.buttons_and_labels.new_category_action}
        onAction={() => {
          setEditingId("new");
          setEditForm({ name: "" });
        }}
      />

      <DataTable
        columns={columns}
        data={displayCategories}
      />

      <ConfirmDialog
        isOpen={!!deleteId}
        title={CATEGORY_TEXTS.dialogs.delete_category.title}
        body={CATEGORY_TEXTS.dialogs.delete_category.body}
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </AdminLayout>
  );
}
