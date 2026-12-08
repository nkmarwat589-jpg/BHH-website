"use client";

import React, { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import type { Facility, MenuTemplate } from "@/types/database";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { FacilityIcon } from "@/components/FacilityIcon";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { ToastBanner, type ToastMessage } from "@/components/Toast";

const ICON_OPTIONS = [
  "wifi",
  "sun",
  "battery-charging",
  "zap",
  "utensils",
  "flame",
  "droplets",
  "shirt",
  "video",
  "shield-check",
  "book-open",
  "moon",
  "car",
  "tv",
  "coffee",
  "sparkles",
  "check",
];

export function AdminCatalogClient({
  initialFacilities,
  initialTemplates,
}: {
  initialFacilities: Facility[];
  initialTemplates: MenuTemplate[];
}) {
  const [facilities, setFacilities] = useState(initialFacilities);
  const [templates, setTemplates] = useState(initialTemplates);
  const [facName, setFacName] = useState("");
  const [facIcon, setFacIcon] = useState("check");
  const [facCategory, setFacCategory] = useState("general");
  const [tplName, setTplName] = useState("");
  const [tplDesc, setTplDesc] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState<{
    kind: "facility" | "template";
    id: string;
    name: string;
  } | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  async function addFacility(e: React.FormEvent) {
    e.preventDefault();
    if (!facName.trim() || !isSupabaseConfigured()) return;

    const supabase = createClient();
    const { data, error } = await supabase
      .from("facilities")
      .insert({
        name: facName.trim(),
        icon_key: facIcon,
        category: facCategory,
        sort_order: facilities.length + 1,
        is_active: true,
      })
      .select("*")
      .single();

    if (error) {
      setToast({ type: "error", text: error.message });
    } else if (data) {
      setFacilities((p) => [...p, data as Facility]);
      setFacName("");
      setToast({ type: "success", text: "Facility added to master list." });
    }
  }

  async function addEmptyTemplate(e: React.FormEvent) {
    e.preventDefault();
    if (!tplName.trim() || !isSupabaseConfigured()) return;

    const supabase = createClient();
    const { data, error } = await supabase
      .from("menu_templates")
      .insert({
        name: tplName.trim(),
        description: tplDesc.trim(),
        template_data: [
          { day: "monday", breakfast: ["Paratha", "Egg", "Tea"], lunch: ["Daal", "Roti"], dinner: ["Chicken Karahi", "Naan"] },
        ],
      })
      .select("*")
      .single();

    if (error) {
      setToast({ type: "error", text: error.message });
    } else if (data) {
      setTemplates((p) => [data as MenuTemplate, ...p]);
      setTplName("");
      setTplDesc("");
      setToast({ type: "success", text: "Menu template created." });
    }
  }

  async function confirmDelete() {
    if (!deleteConfirm || !isSupabaseConfigured()) return;
    const supabase = createClient();

    if (deleteConfirm.kind === "facility") {
      const { error } = await supabase
        .from("facilities")
        .delete()
        .eq("id", deleteConfirm.id);
      if (error) setToast({ type: "error", text: error.message });
      else {
        setFacilities((p) => p.filter((f) => f.id !== deleteConfirm.id));
        setToast({ type: "success", text: "Facility deleted." });
      }
    } else {
      const { error } = await supabase
        .from("menu_templates")
        .delete()
        .eq("id", deleteConfirm.id);
      if (error) setToast({ type: "error", text: error.message });
      else {
        setTemplates((p) => p.filter((t) => t.id !== deleteConfirm.id));
        setToast({ type: "success", text: "Menu template deleted." });
      }
    }
    setDeleteConfirm(null);
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-medium tracking-[-0.02em] text-[#161B26]">
          Facilities master list &amp; menu templates
        </h1>
        <p className="text-sm text-[#4A5262]">
          Add selectable facilities and manage reusable weekly menu templates.
        </p>
      </div>

      {/* Facilities Master Manager */}
      <section className="card-surface p-6 space-y-5">
        <h2 className="text-base font-semibold text-[#161B26]">
          Master facilities (<span className="font-mono tabular-nums">{facilities.length}</span>)
        </h2>

        <form onSubmit={addFacility} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <input
            type="text"
            required
            value={facName}
            onChange={(e) => setFacName(e.target.value)}
            placeholder="New facility name (e.g. Air Cooler)"
            className="sm:col-span-2 h-9 rounded-lg border border-[rgba(22,27,38,0.14)] px-3 text-sm text-[#161B26]"
          />
          <select
            value={facIcon}
            onChange={(e) => setFacIcon(e.target.value)}
            aria-label="Facility icon"
            className="h-9 rounded-lg border border-[rgba(22,27,38,0.14)] px-3 text-sm text-[#161B26]"
          >
            {ICON_OPTIONS.map((k) => (
              <option key={k} value={k}>
                Icon: {k}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-lg bg-[#0B1F4B] hover:bg-[#142C63] text-white text-sm font-medium transition-colors duration-150"
          >
            <Plus className="w-4 h-4" strokeWidth={1.5} /> Add facility
          </button>
          <input
            type="text"
            value={facCategory}
            onChange={(e) => setFacCategory(e.target.value)}
            placeholder="Category (power/water/security/living)"
            className="sm:col-span-2 h-9 rounded-lg border border-[rgba(22,27,38,0.14)] px-3 text-xs text-[#161B26]"
          />
        </form>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {facilities.map((fac) => (
            <div
              key={fac.id}
              className="p-3 rounded-xl bg-[#F7F5F0] border border-[rgba(22,27,38,0.08)] flex items-center justify-between gap-2"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <FacilityIcon iconKey={fac.icon_key} className="w-4 h-4 text-[#6E7687] shrink-0" />
                <span className="text-xs font-medium text-[#161B26] truncate">
                  {fac.name}
                </span>
              </div>
              <button
                type="button"
                onClick={() =>
                  setDeleteConfirm({ kind: "facility", id: fac.id, name: fac.name })
                }
                aria-label={`Delete ${fac.name}`}
                className="p-1.5 rounded-md text-[#DC2626] hover:bg-red-50"
              >
                <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Menu Templates */}
      <section className="card-surface p-6 space-y-5">
        <h2 className="text-base font-semibold text-[#161B26]">
          Menu templates (<span className="font-mono tabular-nums">{templates.length}</span>)
        </h2>

        <form onSubmit={addEmptyTemplate} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            required
            value={tplName}
            onChange={(e) => setTplName(e.target.value)}
            placeholder="Template name"
            className="h-9 rounded-lg border border-[rgba(22,27,38,0.14)] px-3 text-sm text-[#161B26]"
          />
          <input
            type="text"
            value={tplDesc}
            onChange={(e) => setTplDesc(e.target.value)}
            placeholder="Short description"
            className="h-9 rounded-lg border border-[rgba(22,27,38,0.14)] px-3 text-sm text-[#161B26]"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-lg bg-[#0B1F4B] hover:bg-[#142C63] text-white text-sm font-medium transition-colors duration-150"
          >
            <Plus className="w-4 h-4" strokeWidth={1.5} /> Create template
          </button>
        </form>

        <div className="space-y-2.5">
          {templates.map((tpl) => (
            <div
              key={tpl.id}
              className="p-4 rounded-xl bg-[#F7F5F0] border border-[rgba(22,27,38,0.08)] flex items-center justify-between gap-4"
            >
              <div>
                <h3 className="text-sm font-medium text-[#161B26]">{tpl.name}</h3>
                <p className="text-xs text-[#6E7687]">
                  {tpl.description || `${tpl.template_data?.length ?? 0} day(s) configured`}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setDeleteConfirm({ kind: "template", id: tpl.id, name: tpl.name })
                }
                aria-label={`Delete ${tpl.name}`}
                className="p-2 rounded-lg text-[#DC2626] hover:bg-[#FEF2F2]"
              >
                <Trash2 className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
          ))}
        </div>
      </section>

      <ConfirmDialog
        open={Boolean(deleteConfirm)}
        title={`Delete ${deleteConfirm?.kind === "facility" ? "Facility" : "Template"}?`}
        description={`Are you sure you want to delete "${deleteConfirm?.name}"?`}
        confirmLabel="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteConfirm(null)}
      />

      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
