"use client";

import React from "react";
import { Download } from "lucide-react";

export interface HostelAnalyticsSummary {
  hostel_id: string;
  hostel_name: string;
  views: number;
  calls: number;
  whatsapps: number;
  favourites: number;
}

export interface GlobalEventCount {
  event_type: string;
  count: number;
}

export function AdminAnalyticsClient({
  globalCounts,
  perHostel,
}: {
  globalCounts: GlobalEventCount[];
  perHostel: HostelAnalyticsSummary[];
}) {
  const maxEvents = Math.max(1, ...globalCounts.map((g) => g.count));

  function exportCsv() {
    const headers = [
      "Hostel Name",
      "Views",
      "Call Clicks",
      "WhatsApp Clicks",
      "Favourites Saved",
    ];
    const rows = perHostel.map((r) => [
      `"${r.hostel_name.replace(/"/g, '""')}"`,
      r.views,
      r.calls,
      r.whatsapps,
      r.favourites,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `bannu-hostel-hub-analytics-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-medium tracking-[-0.02em] text-[#161B26]">
            Platform analytics &amp; research data
          </h1>
          <p className="text-sm text-[#4A5262]">
            Searches, filter usage, comparisons, favourites, and warden call or WhatsApp clicks.
          </p>
        </div>

        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-[#0B1F4B] hover:bg-[#142C63] text-white text-xs font-medium transition-colors duration-150"
        >
          <Download className="w-4 h-4" strokeWidth={1.5} />
          Export CSV
        </button>
      </div>

      {/* Event Breakdown Bar Chart */}
      <section className="card-surface p-6 space-y-4">
        <h2 className="text-base font-semibold text-[#161B26]">
          Events summary
        </h2>
        <div className="space-y-3">
          {globalCounts.map((item) => {
            const pct = Math.round((item.count / maxEvents) * 100);
            return (
              <div key={item.event_type} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="capitalize text-[#4A5262] font-medium">
                    {item.event_type.replace("_", " ")}
                  </span>
                  <span className="font-mono tabular-nums font-medium text-[#161B26]">{item.count}</span>
                </div>
                <div className="h-2.5 rounded-sm bg-[#EFECE4] overflow-hidden">
                  <div
                    className="h-full rounded-sm bg-[#0B1F4B]"
                    style={{ width: `${Math.max(item.count > 0 ? 4 : 0, pct)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Per Hostel Table */}
      <section className="card-surface overflow-x-auto">
        <table className="w-full min-w-[600px] text-left border-collapse text-sm">
          <thead>
            <tr className="bg-[#F7F5F0] border-b border-[rgba(22,27,38,0.08)] text-xs font-medium text-[#6E7687]">
              <th className="p-3.5">Hostel</th>
              <th className="p-3.5">Views</th>
              <th className="p-3.5">Call clicks</th>
              <th className="p-3.5">WhatsApp clicks</th>
              <th className="p-3.5">Favourites saved</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[rgba(22,27,38,0.08)]">
            {perHostel.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-6 text-center text-[#6E7687] text-sm">
                  No hostel-level events recorded yet.
                </td>
              </tr>
            ) : (
              perHostel.map((row) => (
                <tr key={row.hostel_id}>
                  <td className="p-3.5 font-medium text-[#161B26]">
                    {row.hostel_name}
                  </td>
                  <td className="p-3.5 font-mono tabular-nums text-[#4A5262]">{row.views}</td>
                  <td className="p-3.5 font-mono tabular-nums text-[#4A5262]">{row.calls}</td>
                  <td className="p-3.5 font-mono tabular-nums text-[#4A5262]">{row.whatsapps}</td>
                  <td className="p-3.5 font-mono tabular-nums text-[#4A5262]">{row.favourites}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </section>
    </div>
  );
}
