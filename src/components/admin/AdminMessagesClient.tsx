"use client";

import React, { useState } from "react";
import { Mail, Check, Trash2 } from "lucide-react";
import type { ContactMessage } from "@/types/database";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { ToastBanner, type ToastMessage } from "@/components/Toast";

export function AdminMessagesClient({
  initialMessages,
}: {
  initialMessages: ContactMessage[];
}) {
  const [messages, setMessages] = useState(initialMessages);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  async function markStatus(id: string, status: "read" | "replied") {
    if (!isSupabaseConfigured()) return;
    const supabase = createClient();
    const { error } = await supabase
      .from("contact_messages")
      .update({ status })
      .eq("id", id);

    if (!error) {
      setMessages((p) => p.map((m) => (m.id === id ? { ...m, status } : m)));
      setToast({ type: "success", text: `Message marked as ${status}.` });
    }
  }

  async function confirmDelete() {
    if (!deleteId || !isSupabaseConfigured()) return;
    const supabase = createClient();
    const { error } = await supabase
      .from("contact_messages")
      .delete()
      .eq("id", deleteId);
    if (!error) {
      setMessages((p) => p.filter((m) => m.id !== deleteId));
      setToast({ type: "success", text: "Message deleted." });
    }
    setDeleteId(null);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-medium tracking-[-0.02em] text-[#161B26]">
          Contact messages (<span className="font-mono tabular-nums">{messages.length}</span>)
        </h1>
        <p className="text-sm text-[#4A5262]">
          Inquiries submitted via the public contact form.
        </p>
      </div>

      {messages.length === 0 ? (
        <div className="card-surface p-8 text-center text-sm text-[#6E7687]">
          No contact messages received yet.
        </div>
      ) : (
        <div className="space-y-4">
          {messages.map((m) => (
            <div key={m.id} className="card-surface p-5 space-y-2.5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-[#6E7687]" strokeWidth={1.5} />
                    <h2 className="font-medium text-[#161B26]">
                      {m.subject || "Contact inquiry"}
                    </h2>
                    <span
                      className={`px-2 py-0.5 rounded-md text-xs font-medium capitalize ${
                        m.status === "unread"
                          ? "bg-[#FDF5DB] text-[#9A6B00]"
                          : "bg-[#ECFDF5] text-[#15803D]"
                      }`}
                    >
                      {m.status}
                    </span>
                  </div>
                  <p className="text-xs text-[#6E7687] mt-1">
                    From: <strong className="font-medium text-[#161B26]">{m.name}</strong> ({m.email}
                    {m.mobile ? ` · ${m.mobile}` : ""}) ·{" "}
                    <span className="font-mono tabular-nums">{new Date(m.created_at).toLocaleString()}</span>
                  </p>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => markStatus(m.id, "replied")}
                    className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-[#0B1F4B] hover:bg-[#142C63] text-white text-xs font-medium"
                  >
                    <Check className="w-3.5 h-3.5" strokeWidth={1.5} /> Mark replied
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteId(m.id)}
                    aria-label="Delete message"
                    className="p-2 rounded-lg bg-[#FEF2F2] text-[#DC2626] hover:bg-red-100"
                  >
                    <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </button>
                </div>
              </div>
              <p className="text-sm text-[#4A5262] whitespace-pre-line">{m.message}</p>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Delete Message?"
        description="Are you sure you want to delete this contact message?"
        confirmLabel="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteId(null)}
      />

      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
