import React, { useState } from "react";
import { AdminLayout } from "@/components/layout";
import { TableToolbar, DataTable, type Column } from "@/components/data-table";
import { ConfirmDialog, Button } from "@/components/shared";
import { MOCK_SUBSCRIBERS } from "@/lib/mock-data";
import type { Subscriber } from "@/lib/types";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

export default function Subscribers() {
  const [subscribers, setSubscribers] = useState(MOCK_SUBSCRIBERS);
  const [search, setSearch] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const filtered = subscribers.filter(s => s.email.toLowerCase().includes(search.toLowerCase()));

  const columns: Column<Subscriber>[] = [
    { key: "email", label: "Email" },
    {
      key: "subscribedAt",
      label: "Subscribed At",
      render: (row) => format(new Date(row.subscribedAt), "MMM d, yyyy")
    },
    { key: "source", label: "Source" },
    {
      key: "actions",
      label: "Actions",
      render: (row) => (
        <button onClick={() => setDeleteId(row.id)} className="text-muted-foreground hover:text-destructive">
          <Trash2 size={16} />
        </button>
      )
    }
  ];

  const handleDelete = () => {
    if (deleteId) {
      setSubscribers(subscribers.filter(s => s.id !== deleteId));
      toast.success("Subscriber removed");
      setDeleteId(null);
    }
  };

  const handleExport = () => {
    toast("CSV export started");
  };

  return (
    <AdminLayout title="Email Subscribers">
      <TableToolbar 
        search={search}
        onSearchChange={setSearch}
        actionLabel="Export CSV"
        onAction={handleExport}
      />
      
      <DataTable 
        columns={columns} 
        data={filtered} 
        emptyState="No subscribers found" 
      />

      <ConfirmDialog 
        isOpen={!!deleteId}
        title="Remove Subscriber"
        body="Are you sure you want to remove this email? They will no longer receive marketing emails."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </AdminLayout>
  );
}
