import React from "react";
import { Search } from "lucide-react";
import { Button } from "./shared";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export function TableToolbar({
  search,
  onSearchChange,
  actionLabel,
  onAction,
  filters,
}: {
  search?: string;
  onSearchChange?: (val: string) => void;
  actionLabel?: string;
  onAction?: () => void;
  filters?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between mb-4">
      <div className="flex items-center gap-4">
        {onSearchChange !== undefined && (
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
            <Input
              type="search"
              aria-label="Search"
              placeholder="Search..."
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-[300px] pl-10"
            />
          </div>
        )}
        {filters}
      </div>
      {actionLabel && onAction && <Button onClick={onAction}>{actionLabel}</Button>}
    </div>
  );
}

export type Column<T> = {
  key: string;
  label: string;
  render?: (row: T) => React.ReactNode;
};

export function DataTable<T extends { id?: string | number }>({
  columns,
  data,
  emptyState = "No items yet",
  emptyAction,
  emptyActionLabel,
  loading = false,
}: {
  columns: Column<T>[];
  data: T[];
  emptyState?: string;
  emptyAction?: () => void;
  emptyActionLabel?: string;
  loading?: boolean;
}) {
  if (loading) {
    return (
      <div className="w-full bg-card border rounded-md">
        <div className="h-12 bg-muted border-b" />
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-16 border-b last:border-b-0 flex items-center px-4">
            <Skeleton className="h-4 w-1/3" />
          </div>
        ))}
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="w-full bg-card border rounded-md py-16 flex flex-col items-center justify-center text-center">
        <p className="text-base text-muted-foreground mb-4">{emptyState}</p>
        {emptyActionLabel && emptyAction && <Button onClick={emptyAction}>{emptyActionLabel}</Button>}
      </div>
    );
  }

  return (
    <div className="w-full bg-card border rounded-md overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted hover:bg-muted">
            {columns.map((col) => (
              <TableHead key={col.key} className="py-3 px-4 text-[13px] uppercase tracking-[0.04em] text-foreground">
                {col.label}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((row, i) => (
            <TableRow key={row.id ?? i}>
              {columns.map((col) => (
                <TableCell key={col.key} className="py-4 px-4 text-sm">
                  {col.render ? col.render(row) : (row as Record<string, React.ReactNode>)[col.key]}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
