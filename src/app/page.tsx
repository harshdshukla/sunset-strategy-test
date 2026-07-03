"use client";

import { useEffect, useState, useCallback } from "react";
import { Capability } from "@/lib/types";
import { DataTable } from "@/components/DataTable";
import { InsightsTab } from "@/components/InsightsTab";

type Tab = "data" | "insights";

export default function Home() {
  const [data, setData] = useState<Capability[]>([]);
  const [activeTab, setActiveTab] = useState<Tab>("data");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/capabilities")
      .then((res) => res.json())
      .then((rows) => {
        setData(rows);
        setLoading(false);
      });
  }, []);

  const handleUpdate = useCallback((id: number, field: string, value: string) => {
    setData((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [field]: value } : row))
    );
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white shadow-sm">
        <div className="mx-auto flex max-w-[1800px] items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1D1F48]">
              <svg className="h-5 w-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div>
              <h1 className="text-lg font-bold text-[#1D1F48]">FIS Sunset Strategy</h1>
              <p className="text-xs text-gray-500">Capability sunset planning & tracking</p>
            </div>
          </div>
          <a
            href="/api/export"
            className="inline-flex items-center gap-2 rounded-lg bg-[#1D1F48] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#2a2d5c] active:scale-[0.98]"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Download Excel
          </a>
        </div>
      </header>

      {/* Tab bar */}
      <div className="border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-[1800px] px-6">
          <nav className="flex gap-1" aria-label="Tabs">
            <TabButton
              active={activeTab === "data"}
              onClick={() => setActiveTab("data")}
              label="Data Entry"
            />
            <TabButton
              active={activeTab === "insights"}
              onClick={() => setActiveTab("insights")}
              label="Insights"
            />
          </nav>
        </div>
      </div>

      {/* Content */}
      <main className="mx-auto max-w-[1800px] px-6 py-6">
        {loading ? (
          <div className="flex h-64 items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-gray-300 border-t-[#1D1F48]" />
          </div>
        ) : activeTab === "data" ? (
          <DataTable data={data} onUpdate={handleUpdate} />
        ) : (
          <InsightsTab data={data} />
        )}
      </main>
    </div>
  );
}

function TabButton({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button
      onClick={onClick}
      className={`relative px-4 py-3 text-sm font-medium transition ${
        active
          ? "text-[#1D1F48]"
          : "text-gray-500 hover:text-gray-700"
      }`}
    >
      {label}
      {active && (
        <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-[#1D1F48]" />
      )}
    </button>
  );
}
