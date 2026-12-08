"use client";

import React, { useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import type { Profile, UserRole } from "@/types/database";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { ToastBanner, type ToastMessage } from "@/components/Toast";

export function AdminUsersClient({ initialUsers }: { initialUsers: Profile[] }) {
  const [users, setUsers] = useState(initialUsers);
  const [roleFilter, setRoleFilter] = useState("all");
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const filtered = users.filter((u) =>
    roleFilter === "all" ? true : u.role === roleFilter
  );

  async function toggleOwnerApproval(u: Profile) {
    if (!isSupabaseConfigured()) return;
    const next = !u.owner_approved;
    const supabase = createClient();
    const { error } = await supabase
      .from("profiles")
      .update({ owner_approved: next })
      .eq("id", u.id);

    if (error) setToast({ type: "error", text: error.message });
    else {
      setUsers((p) =>
        p.map((item) => (item.id === u.id ? { ...item, owner_approved: next } : item))
      );
      setToast({
        type: "success",
        text: next ? `Approved owner ${u.full_name}.` : `Revoked approval for ${u.full_name}.`,
      });
    }
  }

  async function changeRole(u: Profile, role: UserRole) {
    if (!isSupabaseConfigured()) return;
    const supabase = createClient();
    const { error } = await supabase
      .from("profiles")
      .update({ role })
      .eq("id", u.id);
    if (error) setToast({ type: "error", text: error.message });
    else {
      setUsers((p) => p.map((item) => (item.id === u.id ? { ...item, role } : item)));
      setToast({ type: "success", text: `Updated role to ${role}.` });
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-medium tracking-[-0.02em] text-[#161B26]">
            Users &amp; hostel owners (<span className="font-mono tabular-nums">{users.length}</span>)
          </h1>
          <p className="text-sm text-[#4A5262]">
            Approve hostel owner accounts and manage user roles.
          </p>
        </div>

        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          aria-label="Filter users by role"
          className="h-9 rounded-lg border border-[rgba(22,27,38,0.14)] bg-white px-3.5 text-sm font-medium text-[#161B26]"
        >
          <option value="all">All roles</option>
          <option value="student">Students</option>
          <option value="owner">Hostel owners</option>
          <option value="admin">Admins</option>
        </select>
      </div>

      <div className="card-surface overflow-x-auto">
        <table className="w-full min-w-[680px] text-left border-collapse text-sm">
          <thead>
            <tr className="bg-[#F7F5F0] border-b border-[rgba(22,27,38,0.08)] text-xs font-medium text-[#6E7687]">
              <th className="p-3.5">User</th>
              <th className="p-3.5">Mobile</th>
              <th className="p-3.5">Role</th>
              <th className="p-3.5">Owner approval</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[rgba(22,27,38,0.08)]">
            {filtered.map((u) => (
              <tr key={u.id}>
                <td className="p-3.5">
                  <p className="font-medium text-[#161B26]">{u.full_name || "Unnamed"}</p>
                  <p className="text-xs text-[#6E7687]">{u.email}</p>
                </td>
                <td className="p-3.5 text-xs font-mono tabular-nums text-[#4A5262]">{u.mobile || "—"}</td>
                <td className="p-3.5">
                  <select
                    value={u.role}
                    onChange={(e) => changeRole(u, e.target.value as UserRole)}
                    aria-label={`Role for ${u.email}`}
                    className="h-8 rounded-md border border-[rgba(22,27,38,0.14)] bg-white px-2.5 text-xs font-medium text-[#161B26]"
                  >
                    <option value="student">student</option>
                    <option value="owner">owner</option>
                    <option value="admin">admin</option>
                  </select>
                </td>
                <td className="p-3.5">
                  {u.role === "owner" ? (
                    <button
                      type="button"
                      onClick={() => toggleOwnerApproval(u)}
                      className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-md text-xs font-medium ${
                        u.owner_approved
                          ? "bg-[#ECFDF5] text-[#15803D]"
                          : "bg-[#FDF5DB] text-[#9A6B00]"
                      }`}
                    >
                      {u.owner_approved ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.5} /> Approved
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3.5 h-3.5" strokeWidth={1.5} /> Pending (click to approve)
                        </>
                      )}
                    </button>
                  ) : (
                    <span className="text-xs text-[#6E7687]">N/A</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
