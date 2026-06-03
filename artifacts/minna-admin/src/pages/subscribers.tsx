import React, { useState } from "react";
import { AdminLayout } from "@/components/layout";
import { TableToolbar, DataTable } from "@/components/data-table";
import { ConfirmDialog, Button } from "@/components/shared";
import { MOCK_SUBSCRIBERS } from "@/lib/mock-data";
import { Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

export default function Subscribers() {
  const [subscribers, setSubscribers] = useState(MOCK_SUBSCRIBERS);
  const [search, setSearch] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const { toast } = useToast();

  const filtered = subscribers.filter(s => s.email.toLowerCase().includes(search.toLowerCase()));

  const columns = [
    { key: "email", label: "Email" },
    { 
      key: "subscribedAt", 
      label: "Subscribed At",
      render: (row: any) => format(new Date(row.subscribedAt), "MMM d, yyyy")
    },
    { key: "source", label: "Source" },
    { 
      key: "actions", 
      label: "Actions",
      render: (row: any) => (
        <button onClick={() => setDeleteId(row.id)} className="text-[#696969] hover:text-[#d7373c]">
          <Trash2 size={16} />
        </button>
      )
    }
  ];

  const handleDelete = () => {
    if (deleteId) {
      setSubscribers(subscribers.filter(s => s.id !== deleteId));
      toast({ title: "Subscriber removed", duration: 4000 });
      setDeleteId(null);
    }
  };

  const handleExport = () => {
    toast({ title: "CSV export started", duration: 3000 });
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
