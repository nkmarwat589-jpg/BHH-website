"use client";

import React, { useState } from "react";
import { Save } from "lucide-react";
import type { SiteSettings } from "@/types/database";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { ToastBanner, type ToastMessage } from "@/components/Toast";

export function AdminSettingsClient({
  initialSettings,
}: {
  initialSettings: SiteSettings;
}) {
  const [form, setForm] = useState<SiteSettings>(initialSettings);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!isSupabaseConfigured()) {
      setToast({ type: "error", text: "Supabase is not configured in .env.local." });
      return;
    }

    setSaving(true);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("site_settings")
        .upsert({ ...form, id: 1 });

      if (error) setToast({ type: "error", text: error.message });
      else setToast({ type: "success", text: "Site settings saved successfully." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-medium tracking-[-0.02em] text-[#161B26]">Site settings</h1>
        <p className="text-sm text-[#4A5262]">
          Update site name, tagline, contact details, social links, hero text, and About text.
        </p>
      </div>

      <form onSubmit={handleSave} className="card-surface p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#4A5262] mb-1">
              Site name
            </label>
            <input
              type="text"
              required
              value={form.site_name}
              onChange={(e) => setForm((p) => ({ ...p, site_name: e.target.value }))}
              className="w-full h-9 rounded-lg border border-[rgba(22,27,38,0.14)] px-3.5 text-sm text-[#161B26]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4A5262] mb-1">
              Tagline
            </label>
            <input
              type="text"
              required
              value={form.tagline}
              onChange={(e) => setForm((p) => ({ ...p, tagline: e.target.value }))}
              className="w-full h-9 rounded-lg border border-[rgba(22,27,38,0.14)] px-3.5 text-sm text-[#161B26]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#4A5262] mb-1">
              Contact phone
            </label>
            <input
              type="text"
              value={form.contact_phone}
              onChange={(e) => setForm((p) => ({ ...p, contact_phone: e.target.value }))}
              className="w-full h-9 rounded-lg border border-[rgba(22,27,38,0.14)] px-3.5 text-sm font-mono text-[#161B26]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4A5262] mb-1">
              Contact WhatsApp
            </label>
            <input
              type="text"
              value={form.contact_whatsapp}
              onChange={(e) =>
                setForm((p) => ({ ...p, contact_whatsapp: e.target.value }))
              }
              className="w-full h-9 rounded-lg border border-[rgba(22,27,38,0.14)] px-3.5 text-sm font-mono text-[#161B26]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4A5262] mb-1">
              Contact email
            </label>
            <input
              type="email"
              value={form.contact_email}
              onChange={(e) => setForm((p) => ({ ...p, contact_email: e.target.value }))}
              className="w-full h-9 rounded-lg border border-[rgba(22,27,38,0.14)] px-3.5 text-sm text-[#161B26]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#4A5262] mb-1">
            Office address
          </label>
          <input
            type="text"
            value={form.office_address}
            onChange={(e) => setForm((p) => ({ ...p, office_address: e.target.value }))}
            className="w-full h-9 rounded-lg border border-[rgba(22,27,38,0.14)] px-3.5 text-sm text-[#161B26]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {(["facebook", "instagram", "tiktok", "whatsapp"] as const).map((net) => (
            <div key={net}>
              <label className="block text-xs font-medium text-[#4A5262] capitalize mb-1">
                {net} URL
              </label>
              <input
                type="url"
                value={form.social_links?.[net] ?? ""}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    social_links: { ...p.social_links, [net]: e.target.value },
                  }))
                }
                className="w-full h-9 rounded-lg border border-[rgba(22,27,38,0.14)] px-3 text-xs text-[#161B26]"
              />
            </div>
          ))}
        </div>

        <div>
          <label className="block text-xs font-medium text-[#4A5262] mb-1">
            Hero title
          </label>
          <input
            type="text"
            value={form.hero_title}
            onChange={(e) => setForm((p) => ({ ...p, hero_title: e.target.value }))}
            className="w-full h-9 rounded-lg border border-[rgba(22,27,38,0.14)] px-3.5 text-sm text-[#161B26]"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#4A5262] mb-1">
            Hero subtitle
          </label>
          <textarea
            rows={2}
            value={form.hero_subtitle}
            onChange={(e) => setForm((p) => ({ ...p, hero_subtitle: e.target.value }))}
            className="w-full rounded-lg border border-[rgba(22,27,38,0.14)] px-3.5 py-2 text-sm text-[#161B26]"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#4A5262] mb-1">
            About page text
          </label>
          <textarea
            rows={5}
            value={form.about_text}
            onChange={(e) => setForm((p) => ({ ...p, about_text: e.target.value }))}
            className="w-full rounded-lg border border-[rgba(22,27,38,0.14)] px-3.5 py-2 text-sm text-[#161B26]"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 h-10 px-5 rounded-lg bg-[#0B1F4B] hover:bg-[#142C63] text-white text-sm font-medium disabled:opacity-60 transition-colors duration-150"
        >
          <Save className="w-4 h-4" strokeWidth={1.5} />
          {saving ? "Saving settings..." : "Save site settings"}
        </button>
      </form>

      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
