import React from "react";
import { Search } from "lucide-react";
import { Button } from "./shared";

export function TableToolbar({ 
  search, 
  onSearchChange, 
  actionLabel, 
  onAction,
  filters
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
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#696969]" size={16} />
            <input 
              type="text" 
              placeholder="Search..." 
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-[300px] h-[40px] pl-10 pr-4 border border-[#e5e5e5] rounded-sm text-[14px] focus:outline-none focus:border-black transition-colors"
            />
          </div>
        )}
        {filters}
      </div>
      {actionLabel && onAction && (
        <Button onClick={onAction}>{actionLabel}</Button>
      )}
    </div>
  );
}

export function DataTable({ 
  columns, 
  data, 
  emptyState = "No items yet", 
  emptyAction,
  emptyActionLabel,
  loading = false
}: { 
  columns: { key: string; label: string; render?: (row: any) => React.ReactNode }[];
  data: any[];
  emptyState?: string;
  emptyAction?: () => void;
  emptyActionLabel?: string;
  loading?: boolean;
}) {
  if (loading) {
    return (
      <div className="w-full bg-white border border-[#e5e5e5] rounded-sm">
        <div className="h-[48px] bg-[#f5f5f5] border-b border-[#e5e5e5]"></div>
        {[1, 2, 3].map(i => (
          <div key={i} className="h-[64px] border-b border-[#e5e5e5] bg-white animate-pulse flex items-center px-4">
            <div className="h-4 bg-gray-200 rounded w-1/3"></div>
          </div>
        ))}
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="w-full bg-white border border-[#e5e5e5] rounded-sm py-16 flex flex-col items-center justify-center text-center">
        <p className="text-[16px] text-[#696969] mb-4">{emptyState}</p>
        {emptyActionLabel && emptyAction && (
          <Button onClick={emptyAction}>{emptyActionLabel}</Button>
        )}
      </div>
    );
  }

  return (
    <div className="w-full bg-white border border-[#e5e5e5] rounded-sm overflow-hidden">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-[#f5f5f5] border-b border-[#e5e5e5]">
            {columns.map(col => (
              <th key={col.key} className="py-3 px-4 text-[13px] font-medium uppercase tracking-[0.04em] text-[#222222]">
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, i) => (
            <tr key={row.id || i} className="border-b border-[#e5e5e5] hover:bg-[#f5f5f5] transition-colors last:border-b-0">
              {columns.map(col => (
                <td key={col.key} className="py-4 px-4 text-[14px] text-[#222222]">
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
