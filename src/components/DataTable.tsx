"use client";

import { useCallback, useState } from "react";
import { Capability } from "@/lib/types";

const LEGACY_OPTIONS = ["Yes", "No", "TBD", "N/A"];

interface DataTableProps {
  data: Capability[];
  onUpdate: (id: number, field: string, value: string) => void;
}

export function DataTable({ data, onUpdate }: DataTableProps) {
  const [saving, setSaving] = useState<Record<string, boolean>>({});

  const handleSave = useCallback(
    async (id: number, field: string, value: string) => {
      const key = `${id}-${field}`;
      setSaving((prev) => ({ ...prev, [key]: true }));
      await fetch(`/api/capabilities/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [field]: value }),
      });
      onUpdate(id, field, value);
      setTimeout(() => setSaving((prev) => ({ ...prev, [key]: false })), 1200);
    },
    [onUpdate]
  );

  const columns: { key: string; label: string; editable: boolean; width: string }[] = [
    { key: "capability", label: "Capability", editable: false, width: "min-w-[200px]" },
    { key: "type", label: "Type", editable: false, width: "min-w-[110px]" },
    { key: "description", label: "Description", editable: true, width: "min-w-[280px]" },
    { key: "legacy_exists", label: "Legacy Exists?", editable: true, width: "min-w-[130px]" },
    { key: "legacy_replaced", label: "Legacy Replaced", editable: true, width: "min-w-[150px]" },
    { key: "num_clients", label: "Num Clients", editable: true, width: "min-w-[110px]" },
    { key: "revenue", label: "Revenue", editable: true, width: "min-w-[110px]" },
    { key: "impl_weeks", label: "Impl Weeks", editable: true, width: "min-w-[110px]" },
    { key: "platform_spend", label: "Platform Spend", editable: true, width: "min-w-[130px]" },
    { key: "resources", label: "Resources", editable: true, width: "min-w-[110px]" },
    { key: "commentary", label: "Commentary", editable: true, width: "min-w-[220px]" },
  ];

  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200 shadow-sm">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="bg-[#1D1F48]">
            {columns.map((col) => (
              <th
                key={col.key}
                className={`px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-white/90 ${col.width}`}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {data.map((row, rowIdx) => {
            const isNo = row.legacy_exists === "No";
            return (
              <tr
                key={row.id}
                className={`transition-colors hover:bg-indigo-50/40 ${
                  rowIdx % 2 === 0 ? "bg-white" : "bg-gray-50/60"
                }`}
              >
                {columns.map((col) => {
                  const value = row[col.key as keyof Capability] as string;
                  const savingKey = `${row.id}-${col.key}`;
                  const greyed =
                    isNo &&
                    ["legacy_replaced", "num_clients", "revenue"].includes(col.key);

                  if (!col.editable) {
                    return (
                      <td
                        key={col.key}
                        className="px-4 py-3 font-medium text-[#1D1F48] whitespace-pre-line"
                      >
                        {col.key === "type" ? (
                          <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            value === "R1"
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-amber-100 text-amber-700"
                          }`}>
                            {value}
                          </span>
                        ) : (
                          value
                        )}
                      </td>
                    );
                  }

                  if (col.key === "legacy_exists") {
                    return (
                      <td key={col.key} className="px-2 py-2">
                        <div className="relative">
                          <select
                            className="w-full rounded-md border border-gray-200 bg-white px-3 py-1.5 text-sm text-gray-700 shadow-sm transition focus:border-[#1D1F48] focus:outline-none focus:ring-1 focus:ring-[#1D1F48]/30"
                            value={value}
                            onChange={(e) =>
                              handleSave(row.id, col.key, e.target.value)
                            }
                          >
                            {LEGACY_OPTIONS.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                          {saving[savingKey] && <SavedBadge />}
                        </div>
                      </td>
                    );
                  }

                  return (
                    <td
                      key={col.key}
                      className={`px-2 py-2 ${greyed ? "opacity-50" : ""}`}
                    >
                      <div className="relative">
                        <input
                          type="text"
                          className="w-full rounded-md border border-gray-200 bg-white px-3 py-1.5 text-sm text-gray-700 shadow-sm transition placeholder:text-gray-300 focus:border-[#1D1F48] focus:outline-none focus:ring-1 focus:ring-[#1D1F48]/30"
                          value={value}
                          onChange={(e) => onUpdate(row.id, col.key, e.target.value)}
                          onBlur={(e) => handleSave(row.id, col.key, e.target.value)}
                          placeholder="—"
                        />
                        {saving[savingKey] && <SavedBadge />}
                      </div>
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function SavedBadge() {
  return (
    <span className="absolute -top-1 right-1 animate-fade-in rounded bg-emerald-500 px-1.5 py-0.5 text-[10px] font-bold text-white shadow-sm">
      Saved
    </span>
  );
}
