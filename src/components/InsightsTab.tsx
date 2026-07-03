"use client";

import { Capability } from "@/lib/types";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie,
} from "recharts";

interface InsightsProps {
  data: Capability[];
}

function isReal(val: string): boolean {
  if (!val || val.trim() === "") return false;
  const lower = val.trim().toLowerCase();
  return lower !== "tbd" && lower !== "n/a";
}

function isNumeric(val: string): boolean {
  return isReal(val) && !isNaN(parseFloat(val));
}

export function InsightsTab({ data }: InsightsProps) {
  const total = data.length;
  const r1Count = data.filter((d) => d.type === "R1").length;
  const plannedCount = total - r1Count;

  const metricsColumns: { key: keyof Capability; label: string }[] = [
    { key: "description", label: "Description" },
    { key: "legacy_exists", label: "Legacy Exists" },
    { key: "legacy_replaced", label: "Legacy Replaced" },
    { key: "num_clients", label: "Num Clients" },
    { key: "revenue", label: "Revenue" },
    { key: "impl_weeks", label: "Impl Weeks" },
    { key: "platform_spend", label: "Platform Spend" },
    { key: "resources", label: "Resources" },
    { key: "commentary", label: "Commentary" },
  ];

  const completeness = metricsColumns.map((col) => {
    const filled = data.filter((d) => isReal(d[col.key] as string)).length;
    return { name: col.label, filled, total, pct: Math.round((filled / total) * 100) };
  });

  // Clients bar chart data
  const clientsData = data
    .filter((d) => isNumeric(d.num_clients))
    .map((d) => ({ name: d.capability.split("\n")[0], value: parseInt(d.num_clients, 10) }))
    .sort((a, b) => b.value - a.value);

  // Type breakdown
  const typeData = [
    { name: "R1", value: r1Count },
    { name: "Planned Release", value: plannedCount },
  ];

  // Revenue/Spend/Resources check
  const revenueNumeric = data.filter((d) => isNumeric(d.revenue)).length;
  const spendNumeric = data.filter((d) => isNumeric(d.platform_spend)).length;
  const resourcesNumeric = data.filter((d) => isNumeric(d.resources)).length;

  return (
    <div className="space-y-8">
      {/* Summary stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Capabilities" value={total} />
        <StatCard label="R1 (Released)" value={r1Count} accent="emerald" />
        <StatCard label="Planned Release" value={plannedCount} accent="amber" />
        <StatCard
          label="Revenue Populated"
          value={`${revenueNumeric} of ${total}`}
          accent={revenueNumeric > 0 ? "blue" : "gray"}
        />
      </div>

      {/* Data Completeness — hero chart */}
      <Card title="Data Completeness" subtitle="Percentage of capabilities with a real value (excludes TBD, N/A, blank)">
        <div className="space-y-3">
          {completeness.map((item) => (
            <div key={item.name} className="flex items-center gap-3">
              <span className="w-32 shrink-0 text-sm font-medium text-gray-600">
                {item.name}
              </span>
              <div className="flex-1 h-6 rounded-full bg-gray-100 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${item.pct}%`,
                    backgroundColor: item.pct === 100 ? "#059669" : item.pct > 50 ? "#1D1F48" : "#6366f1",
                  }}
                />
              </div>
              <span className="w-20 text-right text-sm font-semibold text-gray-700">
                {item.filled}/{item.total} ({item.pct}%)
              </span>
            </div>
          ))}
        </div>
      </Card>

      {/* Two-column layout for charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Clients bar chart */}
        {clientsData.length >= 2 ? (
          <Card
            title="Clients Across Capabilities"
            subtitle={`Based on ${clientsData.length} of ${total} capabilities with numeric client data`}
          >
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={clientsData} layout="vertical" margin={{ left: 20, right: 20, top: 10, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 12 }} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={140} />
                  <Tooltip
                    contentStyle={{ borderRadius: 8, border: "1px solid #e5e7eb" }}
                    formatter={(value) => [value, "Clients"]}
                  />
                  <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                    {clientsData.map((_, i) => (
                      <Cell key={i} fill={i === 0 ? "#1D1F48" : "#6366f1"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        ) : (
          <EmptyState
            title="Clients Across Capabilities"
            message={`Only ${clientsData.length} capability has numeric client data. Need at least 2 to chart.`}
          />
        )}

        {/* Type breakdown */}
        <Card
          title="Capabilities by Type"
          subtitle={`${total} total capabilities`}
        >
          <div className="flex items-center justify-center h-72">
            <div className="flex items-center gap-8">
              <ResponsiveContainer width={200} height={200}>
                <PieChart>
                  <Pie
                    data={typeData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    dataKey="value"
                    stroke="none"
                  >
                    <Cell fill="#1D1F48" />
                    <Cell fill="#f59e0b" />
                  </Pie>
                  <Tooltip
                    contentStyle={{ borderRadius: 8, border: "1px solid #e5e7eb" }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-3">
                {typeData.map((item) => (
                  <div key={item.name} className="flex items-center gap-2">
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: item.name === "R1" ? "#1D1F48" : "#f59e0b" }}
                    />
                    <span className="text-sm text-gray-600">{item.name}</span>
                    <span className="ml-1 text-sm font-bold text-gray-800">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Revenue / Platform Spend / Resources */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <MetricStatus
          title="Revenue"
          numericCount={revenueNumeric}
          total={total}
        />
        <MetricStatus
          title="Platform Spend"
          numericCount={spendNumeric}
          total={total}
        />
        <MetricStatus
          title="Resources"
          numericCount={resourcesNumeric}
          total={total}
        />
      </div>
    </div>
  );
}

function StatCard({ label, value, accent }: { label: string; value: string | number; accent?: string }) {
  const colors: Record<string, string> = {
    emerald: "border-emerald-200 bg-emerald-50",
    amber: "border-amber-200 bg-amber-50",
    blue: "border-blue-200 bg-blue-50",
    gray: "border-gray-200 bg-gray-50",
  };
  const textColors: Record<string, string> = {
    emerald: "text-emerald-700",
    amber: "text-amber-700",
    blue: "text-blue-700",
    gray: "text-gray-600",
  };
  const bg = accent ? colors[accent] || "border-gray-200 bg-white" : "border-gray-200 bg-white";
  const textColor = accent ? textColors[accent] || "text-[#1D1F48]" : "text-[#1D1F48]";

  return (
    <div className={`rounded-xl border p-5 ${bg}`}>
      <p className="text-xs font-medium uppercase tracking-wide text-gray-500">{label}</p>
      <p className={`mt-1 text-2xl font-bold ${textColor}`}>{value}</p>
    </div>
  );
}

function Card({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <h3 className="text-base font-semibold text-[#1D1F48]">{title}</h3>
      {subtitle && <p className="mt-0.5 text-xs text-gray-500">{subtitle}</p>}
      <div className="mt-5">{children}</div>
    </div>
  );
}

function EmptyState({ title, message }: { title: string; message: string }) {
  return (
    <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50/50 p-6">
      <h3 className="text-base font-semibold text-gray-400">{title}</h3>
      <p className="mt-2 text-sm text-gray-400">{message}</p>
      <div className="mt-4 flex h-32 items-center justify-center">
        <svg className="h-12 w-12 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      </div>
    </div>
  );
}

function MetricStatus({ title, numericCount, total }: { title: string; numericCount: number; total: number }) {
  if (numericCount >= 2) {
    return (
      <Card title={title} subtitle={`${numericCount} of ${total} capabilities have numeric data`}>
        <p className="text-sm text-gray-500">Numeric values available for analysis.</p>
      </Card>
    );
  }
  return (
    <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50/50 p-6">
      <h3 className="text-base font-semibold text-gray-400">{title}</h3>
      <p className="mt-1 text-xs text-gray-400">
        {numericCount === 0
          ? "No numeric data populated yet"
          : `Only ${numericCount} of ${total} rows have numeric values`}
      </p>
      <div className="mt-4 flex items-center gap-2">
        <div className="h-2 flex-1 rounded-full bg-gray-200">
          <div
            className="h-full rounded-full bg-gray-300"
            style={{ width: `${(numericCount / total) * 100}%` }}
          />
        </div>
        <span className="text-xs font-medium text-gray-400">{numericCount}/{total}</span>
      </div>
      <p className="mt-3 text-xs text-gray-400 italic">
        Data not yet populated — values show as TBD or blank.
      </p>
    </div>
  );
}
