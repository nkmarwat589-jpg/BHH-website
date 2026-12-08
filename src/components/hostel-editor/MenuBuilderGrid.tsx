"use client";

import React, { useState } from "react";
import { Copy, Sparkles, Save } from "lucide-react";
import type { DayOfWeek, MealType, MenuTemplate } from "@/types/database";
import type { HostelWizardFormData } from "@/lib/data/hostel-wizard-types";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

const DAYS: { key: DayOfWeek; label: string; short: string }[] = [
  { key: "monday", label: "Monday", short: "Mon" },
  { key: "tuesday", label: "Tuesday", short: "Tue" },
  { key: "wednesday", label: "Wednesday", short: "Wed" },
  { key: "thursday", label: "Thursday", short: "Thu" },
  { key: "friday", label: "Friday", short: "Fri" },
  { key: "saturday", label: "Saturday", short: "Sat" },
  { key: "sunday", label: "Sunday", short: "Sun" },
];

const MEALS: { key: MealType; label: string; placeholder: string }[] = [
  { key: "breakfast", label: "Breakfast", placeholder: "Paratha, Fried Egg, Tea" },
  { key: "lunch", label: "Lunch", placeholder: "Daal Chana, Roti, Salad" },
  { key: "dinner", label: "Dinner", placeholder: "Chicken Karahi, Naan" },
  { key: "tea_snack", label: "Tea / Snack (opt)", placeholder: "Evening Tea" },
];

interface MenuBuilderGridProps {
  menuItems: HostelWizardFormData["menu_items"];
  templates: MenuTemplate[];
  onChange: (next: HostelWizardFormData["menu_items"]) => void;
}

export function MenuBuilderGrid({
  menuItems,
  templates,
  onChange,
}: MenuBuilderGridProps) {
  const [sourceDay, setSourceDay] = useState<DayOfWeek>("monday");
  const [targetDays, setTargetDays] = useState<DayOfWeek[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState("");
  const [templateName, setTemplateName] = useState("");
  const [templateMsg, setTemplateMsg] = useState("");

  function getCellItems(day: DayOfWeek, meal: MealType): string {
    const found = menuItems.find(
      (m) => m.day_of_week === day && m.meal_type === meal
    );
    return found ? found.items.join(", ") : "";
  }

  function updateCell(day: DayOfWeek, meal: MealType, rawText: string) {
    const parsed = rawText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const rest = menuItems.filter(
      (m) => !(m.day_of_week === day && m.meal_type === meal)
    );
    if (parsed.length > 0) {
      rest.push({
        day_of_week: day,
        meal_type: meal,
        items: parsed,
        dish_photo_url: "",
      });
    }
    onChange(rest);
  }

  function copyDayToTargets(daysToCopy: DayOfWeek[]) {
    const dayRows = menuItems.filter((m) => m.day_of_week === sourceDay);
    if (dayRows.length === 0 || daysToCopy.length === 0) return;

    const targetSet = new Set(daysToCopy);
    const preserved = menuItems.filter((m) => !targetSet.has(m.day_of_week));
    const copied: HostelWizardFormData["menu_items"] = [];

    for (const d of daysToCopy) {
      for (const row of dayRows) {
        copied.push({
          day_of_week: d,
          meal_type: row.meal_type,
          items: [...row.items],
          dish_photo_url: row.dish_photo_url,
        });
      }
    }
    onChange([...preserved, ...copied]);
  }

  function toggleTargetDay(day: DayOfWeek) {
    setTargetDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  }

  function applyTemplate(templateId: string) {
    setSelectedTemplateId(templateId);
    const tpl = templates.find((t) => t.id === templateId);
    if (!tpl) return;

    const next: HostelWizardFormData["menu_items"] = [];
    for (const entry of tpl.template_data) {
      if (entry.breakfast?.length) {
        next.push({ day_of_week: entry.day, meal_type: "breakfast", items: entry.breakfast, dish_photo_url: "" });
      }
      if (entry.lunch?.length) {
        next.push({ day_of_week: entry.day, meal_type: "lunch", items: entry.lunch, dish_photo_url: "" });
      }
      if (entry.dinner?.length) {
        next.push({ day_of_week: entry.day, meal_type: "dinner", items: entry.dinner, dish_photo_url: "" });
      }
      if (entry.tea_snack?.length) {
        next.push({ day_of_week: entry.day, meal_type: "tea_snack", items: entry.tea_snack, dish_photo_url: "" });
      }
    }
    onChange(next);
  }

  async function saveAsTemplate() {
    if (!templateName.trim() || menuItems.length === 0) return;
    if (!isSupabaseConfigured()) {
      setTemplateMsg("Connect Supabase to save templates to database.");
      return;
    }

    const templateData = DAYS.map((d) => {
      const b = menuItems.find((m) => m.day_of_week === d.key && m.meal_type === "breakfast")?.items;
      const l = menuItems.find((m) => m.day_of_week === d.key && m.meal_type === "lunch")?.items;
      const dn = menuItems.find((m) => m.day_of_week === d.key && m.meal_type === "dinner")?.items;
      const ts = menuItems.find((m) => m.day_of_week === d.key && m.meal_type === "tea_snack")?.items;
      return {
        day: d.key,
        ...(b ? { breakfast: b } : {}),
        ...(l ? { lunch: l } : {}),
        ...(dn ? { dinner: dn } : {}),
        ...(ts ? { tea_snack: ts } : {}),
      };
    });

    const supabase = createClient();
    const { error } = await supabase.from("menu_templates").insert({
      name: templateName.trim(),
      description: "Saved from weekly menu builder",
      template_data: templateData,
    });
    if (error) {
      setTemplateMsg(error.message);
    } else {
      setTemplateName("");
      setTemplateMsg("Menu template saved!");
    }
  }

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-xl bg-[#F7F5F0] border border-[rgba(22,27,38,0.08)] space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-[#161B26]">Copy day:</span>
            <select
              aria-label="Copy menu from day"
              value={sourceDay}
              onChange={(e) => setSourceDay(e.target.value as DayOfWeek)}
              className="h-8 rounded-lg border border-[rgba(22,27,38,0.14)] bg-white px-2.5 text-xs font-medium text-[#161B26]"
            >
              {DAYS.map((d) => (
                <option key={d.key} value={d.key}>
                  {d.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => copyDayToTargets(DAYS.map((d) => d.key))}
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-[#0B1F4B] text-white text-xs font-medium hover:bg-[#142C63] transition-colors duration-150"
            >
              <Copy className="w-3.5 h-3.5" strokeWidth={1.5} />
              Copy to all 7 days
            </button>
            <button
              type="button"
              disabled={targetDays.length === 0}
              onClick={() => copyDayToTargets(targetDays)}
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-[rgba(22,27,38,0.14)] bg-white text-[#161B26] text-xs font-medium disabled:opacity-40 hover:bg-[#EFECE4] transition-colors duration-150"
            >
              Copy to selected (<span className="font-mono tabular-nums">{targetDays.length}</span>)
            </button>
          </div>

          {templates.length > 0 && (
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#6E7687]" strokeWidth={1.5} />
              <select
                aria-label="Load menu template"
                value={selectedTemplateId}
                onChange={(e) => applyTemplate(e.target.value)}
                className="h-8 rounded-lg border border-[rgba(22,27,38,0.14)] bg-white px-2.5 text-xs font-medium text-[#161B26]"
              >
                <option value="">Load saved menu template</option>
                {templates.map((tpl) => (
                  <option key={tpl.id} value={tpl.id}>
                    {tpl.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Target Day Checkboxes for Selective Copy */}
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="text-[#6E7687] font-medium">Select target days:</span>
          {DAYS.map((d) => (
            <label key={d.key} className="inline-flex items-center gap-1.5 cursor-pointer text-[#4A5262]">
              <input
                type="checkbox"
                checked={targetDays.includes(d.key)}
                onChange={() => toggleTargetDay(d.key)}
                className="accent-[#0B1F4B]"
              />
              <span>{d.short}</span>
            </label>
          ))}
        </div>
      </div>

      <p className="text-xs text-[#6E7687]">
        Separate multiple dishes in a cell with commas (e.g. <code className="font-mono">Paratha, Fried Egg, Tea</code>).
      </p>

      <div className="overflow-x-auto border border-[rgba(22,27,38,0.09)] rounded-xl">
        <table className="w-full min-w-[720px] text-left border-collapse text-xs">
          <thead>
            <tr className="bg-[#F7F5F0] border-b border-[rgba(22,27,38,0.08)]">
              <th className="p-3 font-medium text-[#6E7687] w-28">Day</th>
              {MEALS.map((m) => (
                <th key={m.key} className="p-3 font-medium text-[#161B26]">
                  {m.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[rgba(22,27,38,0.08)]">
            {DAYS.map((day) => (
              <tr key={day.key} className="hover:bg-[#F7F5F0]/50">
                <td className="p-2.5 font-medium text-[#161B26] bg-[#F7F5F0]/50">
                  {day.label}
                </td>
                {MEALS.map((meal) => (
                  <td key={meal.key} className="p-2">
                    <input
                      type="text"
                      value={getCellItems(day.key, meal.key)}
                      onChange={(e) => updateCell(day.key, meal.key, e.target.value)}
                      placeholder={meal.placeholder}
                      aria-label={`${day.label} ${meal.label}`}
                      className="w-full h-8 rounded-lg border border-[rgba(22,27,38,0.14)] bg-white px-2.5 text-xs text-[#161B26]"
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Save Current Menu as Template */}
      <div className="flex flex-wrap items-center gap-2 pt-1">
        <input
          type="text"
          value={templateName}
          onChange={(e) => setTemplateName(e.target.value)}
          placeholder="Save this weekly menu as template (name)"
          className="flex-1 min-w-[220px] h-9 rounded-lg border border-[rgba(22,27,38,0.14)] px-3 text-xs text-[#161B26]"
        />
        <button
          type="button"
          onClick={saveAsTemplate}
          className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#0B1F4B] hover:bg-[#142C63] text-white text-xs font-medium transition-colors duration-150"
        >
          <Save className="w-3.5 h-3.5" strokeWidth={1.5} /> Save as template
        </button>
        {templateMsg && <span className="text-xs font-medium text-[#2352D8]">{templateMsg}</span>}
      </div>
    </div>
  );
}
