"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  Eye,
  Save,
  CheckCircle2,
  Layers,
  X,
} from "lucide-react";
import type { Facility, MenuTemplate, RoomStatus, WardenRole } from "@/types/database";
import {
  createEmptyWizardData,
  slugifyHostelName,
  type HostelWizardFormData,
} from "@/lib/data/hostel-wizard-types";
import { saveHostelFromWizard } from "@/lib/data/hostel-mutations";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { PhotoManagerStep } from "./PhotoManagerStep";
import { MenuBuilderGrid } from "./MenuBuilderGrid";
import { ToastBanner, type ToastMessage } from "@/components/Toast";

const STEPS = [
  "Basic Info",
  "Photos",
  "Rooms & Seaters",
  "Wardens / Contacts",
  "Electricity & Wi-Fi",
  "Food & Menu",
  "Facilities & Rules",
  "Charges & Nearby",
  "Review & Publish",
];

interface HostelWizardProps {
  mode: "owner" | "admin";
  userId: string;
  initialData?: HostelWizardFormData;
  masterFacilities: Facility[];
  menuTemplates: MenuTemplate[];
  redirectAfterSave: string;
}

export function HostelWizard({
  mode,
  userId,
  initialData,
  masterFacilities,
  menuTemplates,
  redirectAfterSave,
}: HostelWizardProps) {
  const router = useRouter();
  const draftKey = `bhh-wizard-draft-${mode}-${initialData?.id ?? "new"}`;

  const [step, setStep] = useState(0);
  const [form, setForm] = useState<HostelWizardFormData>(
    initialData ?? createEmptyWizardData()
  );
  const [saving, setSaving] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [autosavedAt, setAutosavedAt] = useState<string>("");

  // Bulk room add controls
  const [bulkCount, setBulkCount] = useState(3);
  const [bulkSeater, setBulkSeater] = useState(4);
  const [bulkRent, setBulkRent] = useState(4000);
  const [bulkFloor, setBulkFloor] = useState("1st Floor");
  const [bulkAttached, setBulkAttached] = useState(false);

  // Extra charge & nearby helpers
  const [newRuleText, setNewRuleText] = useState("");

  // Restore local autosave on new hostel creation
  useEffect(() => {
    if (initialData?.id) return;
    try {
      const saved = localStorage.getItem(draftKey);
      if (saved) {
        setForm(JSON.parse(saved) as HostelWizardFormData);
      }
    } catch {
      // Ignore storage errors
    }
  }, [draftKey, initialData?.id]);

  // Autosave draft locally on changes
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        localStorage.setItem(draftKey, JSON.stringify(form));
        setAutosavedAt(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
      } catch {
        // Ignore quota errors
      }
    }, 600);
    return () => clearTimeout(timer);
  }, [form, draftKey]);

  function validateStep(currentStep: number): string | null {
    if (currentStep === 0) {
      if (!form.name.trim()) return "Hostel name is required.";
      if (!form.area.trim()) return "Area in Bannu is required.";
    }
    if (currentStep === 2 && form.rooms.length === 0) {
      return "Add at least one room before continuing.";
    }
    if (currentStep === 3 && !form.wardens.some((w) => w.name.trim() && w.phone.trim())) {
      return "Add at least one warden/owner contact with a name and phone number.";
    }
    return null;
  }

  function handleNext() {
    const err = validateStep(step);
    if (err) {
      setToast({ type: "error", text: err });
      return;
    }
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
  }

  function handleBulkAddRooms() {
    const count = Math.max(1, Math.min(25, Number(bulkCount) || 1));
    const startNum = form.rooms.length + 1;
    const added: HostelWizardFormData["rooms"] = Array.from({ length: count }).map((_, idx) => ({
      room_number: `${bulkFloor.startsWith("G") ? "G" : "R"}-${startNum + idx}`,
      floor: bulkFloor,
      seater_type: bulkSeater,
      total_beds: bulkSeater,
      occupied_beds: 0,
      rent_per_seat: bulkRent,
      full_room_rent: null,
      attached_bathroom: bulkAttached,
      balcony: false,
      cooling_heating: "Ceiling Fan",
      furniture: {
        bed: true,
        mattress: true,
        cupboard: true,
        study_table: false,
        chair: false,
        shelf: false,
      },
      status: "available",
    }));
    setForm((prev) => ({ ...prev, rooms: [...prev.rooms, ...added] }));
    setToast({ type: "success", text: `Added ${count} rooms (${bulkSeater}-seater).` });
  }

  async function handleSave(targetStatus?: "draft" | "pending" | "published") {
    const err0 = validateStep(0);
    if (err0) {
      setStep(0);
      setToast({ type: "error", text: err0 });
      return;
    }

    if (!isSupabaseConfigured()) {
      setToast({
        type: "error",
        text: "Supabase is not configured in .env.local. Draft was autosaved locally in your browser.",
      });
      return;
    }

    setSaving(true);
    try {
      const supabase = createClient();
      const payload: HostelWizardFormData = {
        ...form,
        status:
          mode === "owner"
            ? targetStatus === "draft"
              ? "draft"
              : "pending"
            : targetStatus ?? form.status,
      };

      await saveHostelFromWizard(supabase, payload, mode, userId);
      try {
        localStorage.removeItem(draftKey);
      } catch {
        // ignore
      }
      setToast({
        type: "success",
        text:
          mode === "owner" && payload.status === "pending"
            ? "Hostel submitted for admin approval!"
            : "Hostel saved successfully!",
      });
      setTimeout(() => {
        router.push(redirectAfterSave);
        router.refresh();
      }, 900);
    } catch (e) {
      setToast({
        type: "error",
        text: e instanceof Error ? e.message : "Failed to save hostel.",
      });
    } finally {
      setSaving(false);
    }
  }

  const totalRoomsCount = form.rooms.length;
  const totalBedsCount = form.rooms.reduce((s, r) => s + (Number(r.total_beds) || 0), 0);
  const availBedsCount = form.rooms.reduce(
    (s, r) => s + Math.max(0, (Number(r.total_beds) || 0) - (Number(r.occupied_beds) || 0)),
    0
  );
  const minRentPreview =
    form.rooms.length > 0 ? Math.min(...form.rooms.map((r) => Number(r.rent_per_seat) || 0)) : 0;

  return (
    <div className="space-y-6">
      {/* Step Progress Header */}
      <div className="card-surface p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-xs font-mono text-[#6E7687]">
              Step {step + 1} of {STEPS.length}
            </span>
            <h2 className="text-xl font-semibold text-[#161B26]">{STEPS[step]}</h2>
          </div>

          <div className="flex items-center gap-2">
            {autosavedAt && (
              <span className="text-xs text-[#6E7687] hidden sm:inline">
                Draft autosaved {autosavedAt}
              </span>
            )}
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-[rgba(22,27,38,0.14)] text-xs font-medium text-[#161B26] hover:bg-[#F7F5F0] transition-colors duration-150"
            >
              <Eye className="w-4 h-4 text-[#6E7687]" strokeWidth={1.5} />
              Preview as student
            </button>
          </div>
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {STEPS.map((label, idx) => (
            <button
              key={label}
              type="button"
              onClick={() => setStep(idx)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors duration-150 ${
                idx === step
                  ? "bg-[#0B1F4B] text-white"
                  : idx < step
                  ? "bg-[#ECFDF5] text-[#15803D]"
                  : "bg-[#F7F5F0] text-[#4A5262] hover:text-[#161B26]"
              }`}
            >
              {idx + 1}. {label}
            </button>
          ))}
        </div>
      </div>

      {/* Step Content */}
      <div className="card-surface p-6 space-y-6">
        {/* STEP 1: BASIC INFO */}
        {step === 0 && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#4A5262] mb-1">
                  Hostel name
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => {
                    const name = e.target.value;
                    setForm((p) => ({
                      ...p,
                      name,
                      slug: p.id ? p.slug : slugifyHostelName(name),
                    }));
                  }}
                  placeholder="Al-Madina Student Hostel"
                  className="w-full h-10 rounded-lg border border-[rgba(22,27,38,0.14)] px-3.5 text-sm text-[#161B26]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#4A5262] mb-1">
                  Area in Bannu
                </label>
                <input
                  type="text"
                  required
                  value={form.area}
                  onChange={(e) => setForm((p) => ({ ...p, area: e.target.value }))}
                  placeholder="Circular Road, Township, or University Road"
                  className="w-full h-10 rounded-lg border border-[rgba(22,27,38,0.14)] px-3.5 text-sm text-[#161B26]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#4A5262] mb-1">
                  Full street address
                </label>
                <input
                  type="text"
                  value={form.address}
                  onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                  placeholder="Plot / Street / Phase"
                  className="w-full h-10 rounded-lg border border-[rgba(22,27,38,0.14)] px-3.5 text-sm text-[#161B26]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A5262] mb-1">
                  Nearby landmark
                </label>
                <input
                  type="text"
                  value={form.landmark}
                  onChange={(e) => setForm((p) => ({ ...p, landmark: e.target.value }))}
                  placeholder="Near Township Degree College"
                  className="w-full h-10 rounded-lg border border-[rgba(22,27,38,0.14)] px-3.5 text-sm text-[#161B26]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#4A5262] mb-1">
                  Google Maps link
                </label>
                <input
                  type="url"
                  value={form.google_maps_url}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, google_maps_url: e.target.value }))
                  }
                  placeholder="https://maps.google.com/?q=..."
                  className="w-full h-10 rounded-lg border border-[rgba(22,27,38,0.14)] px-3.5 text-sm text-[#161B26]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A5262] mb-1">
                  URL slug
                </label>
                <input
                  type="text"
                  value={form.slug}
                  onChange={(e) => setForm((p) => ({ ...p, slug: e.target.value }))}
                  placeholder="auto-generated-from-name"
                  className="w-full h-10 rounded-lg border border-[rgba(22,27,38,0.14)] px-3.5 text-sm font-mono text-[#161B26]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4A5262] mb-1">
                Hostel description
              </label>
              <textarea
                rows={4}
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                placeholder="Describe the study environment, cleanliness, and proximity to colleges"
                className="w-full rounded-lg border border-[rgba(22,27,38,0.14)] px-3.5 py-2.5 text-sm text-[#161B26]"
              />
            </div>
          </div>
        )}

        {/* STEP 2: PHOTOS */}
        {step === 1 && (
          <PhotoManagerStep
            photos={form.photos}
            onChange={(photos) => setForm((p) => ({ ...p, photos }))}
          />
        )}

        {/* STEP 3: ROOMS & SEATERS */}
        {step === 2 && (
          <div className="space-y-6">
            {/* Summary Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-xl bg-[#F7F5F0] border border-[rgba(22,27,38,0.08)] text-xs">
              <div>
                <span className="text-[#6E7687] block">Total rooms</span>
                <strong className="text-base font-mono tabular-nums font-medium text-[#161B26]">{totalRoomsCount}</strong>
              </div>
              <div>
                <span className="text-[#6E7687] block">Total beds</span>
                <strong className="text-base font-mono tabular-nums font-medium text-[#161B26]">{totalBedsCount}</strong>
              </div>
              <div>
                <span className="text-[#6E7687] block">Available beds</span>
                <strong className="text-base font-mono tabular-nums font-medium text-[#15803D]">{availBedsCount}</strong>
              </div>
              <div>
                <span className="text-[#6E7687] block">Starting rent</span>
                <strong className="text-base font-mono tabular-nums font-medium text-[#161B26]">
                  Rs. {minRentPreview.toLocaleString()}
                </strong>
              </div>
            </div>

            {/* Bulk Add Box */}
            <div className="p-4 rounded-xl bg-[#FDF5DB]/60 border border-[#F5B301]/30 space-y-3">
              <h3 className="text-sm font-medium text-[#161B26] flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-[#9A6B00]" strokeWidth={1.5} />
                Bulk add rooms
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-6 gap-2.5 items-end">
                <div>
                  <label className="block text-xs font-medium text-[#4A5262] mb-1">
                    Rooms Count
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={25}
                    value={bulkCount}
                    onChange={(e) => setBulkCount(Number(e.target.value))}
                    className="w-full rounded-lg border border-[rgba(22,27,38,0.14)] bg-white px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4A5262] mb-1">
                    Seater Type
                  </label>
                  <select
                    value={bulkSeater}
                    onChange={(e) => setBulkSeater(Number(e.target.value))}
                    className="w-full rounded-lg border border-[rgba(22,27,38,0.14)] bg-white px-2.5 py-1.5 text-xs"
                  >
                    {[1, 2, 3, 4, 5, 6].map((n) => (
                      <option key={n} value={n}>
                        {n === 6 ? "6+ Dorm" : `${n}-Seater`}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4A5262] mb-1">
                    Rent / Seat (PKR)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={100}
                    value={bulkRent}
                    onChange={(e) => setBulkRent(Number(e.target.value))}
                    className="w-full rounded-lg border border-[rgba(22,27,38,0.14)] bg-white px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4A5262] mb-1">
                    Floor
                  </label>
                  <input
                    type="text"
                    value={bulkFloor}
                    onChange={(e) => setBulkFloor(e.target.value)}
                    className="w-full rounded-lg border border-[rgba(22,27,38,0.14)] bg-white px-2.5 py-1.5 text-xs"
                  />
                </div>
                <label className="flex items-center gap-1.5 text-xs font-medium text-[#4A5262] pb-2">
                  <input
                    type="checkbox"
                    checked={bulkAttached}
                    onChange={(e) => setBulkAttached(e.target.checked)}
                  />
                  Attached Bath
                </label>
                <button
                  type="button"
                  onClick={handleBulkAddRooms}
                  className="px-3 py-2 rounded-lg bg-[#0B1F4B] text-white text-xs font-bold hover:bg-[#2352D8]"
                >
                  + Bulk Add
                </button>
              </div>
            </div>

            {/* Individual Rooms List */}
            <div className="space-y-3">
              {form.rooms.map((room, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl border border-[rgba(22,27,38,0.08)] bg-[#F7F5F0] space-y-3"
                >
                  <div className="grid grid-cols-2 sm:grid-cols-6 gap-2.5">
                    <div>
                      <label className="block text-xs font-medium text-[#4A5262]">
                        Room #
                      </label>
                      <input
                        type="text"
                        value={room.room_number}
                        onChange={(e) => {
                          const copy = [...form.rooms];
                          copy[idx] = { ...copy[idx], room_number: e.target.value };
                          setForm((p) => ({ ...p, rooms: copy }));
                        }}
                        className="w-full rounded-lg border border-[rgba(22,27,38,0.14)] bg-white px-2.5 py-1.5 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#4A5262]">
                        Floor
                      </label>
                      <input
                        type="text"
                        value={room.floor}
                        onChange={(e) => {
                          const copy = [...form.rooms];
                          copy[idx] = { ...copy[idx], floor: e.target.value };
                          setForm((p) => ({ ...p, rooms: copy }));
                        }}
                        className="w-full rounded-lg border border-[rgba(22,27,38,0.14)] bg-white px-2.5 py-1.5 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#4A5262]">
                        Seater
                      </label>
                      <select
                        value={room.seater_type}
                        onChange={(e) => {
                          const seater = Number(e.target.value);
                          const copy = [...form.rooms];
                          copy[idx] = { ...copy[idx], seater_type: seater, total_beds: seater };
                          setForm((p) => ({ ...p, rooms: copy }));
                        }}
                        className="w-full rounded-lg border border-[rgba(22,27,38,0.14)] bg-white px-2.5 py-1.5 text-xs"
                      >
                        {[1, 2, 3, 4, 5, 6].map((n) => (
                          <option key={n} value={n}>
                            {n === 6 ? "6+ Dorm" : `${n}-Seater`}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#4A5262]">
                        Total / Occupied
                      </label>
                      <div className="flex gap-1">
                        <input
                          type="number"
                          min={1}
                          value={room.total_beds}
                          onChange={(e) => {
                            const copy = [...form.rooms];
                            copy[idx] = { ...copy[idx], total_beds: Number(e.target.value) };
                            setForm((p) => ({ ...p, rooms: copy }));
                          }}
                          className="w-1/2 rounded-lg border border-[rgba(22,27,38,0.14)] bg-white px-2 py-1.5 text-xs"
                        />
                        <input
                          type="number"
                          min={0}
                          max={room.total_beds}
                          value={room.occupied_beds}
                          onChange={(e) => {
                            const copy = [...form.rooms];
                            copy[idx] = { ...copy[idx], occupied_beds: Number(e.target.value) };
                            setForm((p) => ({ ...p, rooms: copy }));
                          }}
                          className="w-1/2 rounded-lg border border-[rgba(22,27,38,0.14)] bg-white px-2 py-1.5 text-xs"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#4A5262]">
                        Rent/Seat (PKR)
                      </label>
                      <input
                        type="number"
                        min={0}
                        step={100}
                        value={room.rent_per_seat}
                        onChange={(e) => {
                          const copy = [...form.rooms];
                          copy[idx] = { ...copy[idx], rent_per_seat: Number(e.target.value) };
                          setForm((p) => ({ ...p, rooms: copy }));
                        }}
                        className="w-full rounded-lg border border-[rgba(22,27,38,0.14)] bg-white px-2.5 py-1.5 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#4A5262]">
                        Status
                      </label>
                      <select
                        value={room.status}
                        onChange={(e) => {
                          const copy = [...form.rooms];
                          copy[idx] = { ...copy[idx], status: e.target.value as RoomStatus };
                          setForm((p) => ({ ...p, rooms: copy }));
                        }}
                        className="w-full rounded-lg border border-[rgba(22,27,38,0.14)] bg-white px-2.5 py-1.5 text-xs"
                      >
                        <option value="available">Available</option>
                        <option value="full">Full</option>
                        <option value="maintenance">Maintenance</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex flex-wrap gap-3">
                      <label className="inline-flex items-center gap-1">
                        <input
                          type="checkbox"
                          checked={room.attached_bathroom}
                          onChange={(e) => {
                            const copy = [...form.rooms];
                            copy[idx] = { ...copy[idx], attached_bathroom: e.target.checked };
                            setForm((p) => ({ ...p, rooms: copy }));
                          }}
                        />
                        Attached Bath
                      </label>
                      <label className="inline-flex items-center gap-1">
                        <input
                          type="checkbox"
                          checked={room.furniture.study_table}
                          onChange={(e) => {
                            const copy = [...form.rooms];
                            copy[idx] = {
                              ...copy[idx],
                              furniture: { ...copy[idx].furniture, study_table: e.target.checked },
                            };
                            setForm((p) => ({ ...p, rooms: copy }));
                          }}
                        />
                        Study Table
                      </label>
                      <label className="inline-flex items-center gap-1">
                        <input
                          type="checkbox"
                          checked={room.furniture.cupboard}
                          onChange={(e) => {
                            const copy = [...form.rooms];
                            copy[idx] = {
                              ...copy[idx],
                              furniture: { ...copy[idx].furniture, cupboard: e.target.checked },
                            };
                            setForm((p) => ({ ...p, rooms: copy }));
                          }}
                        />
                        Cupboard/Locker
                      </label>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setForm((p) => ({
                          ...p,
                          rooms: p.rooms.filter((_, i) => i !== idx),
                        }))
                      }
                      className="inline-flex items-center gap-1 text-red-600 font-semibold hover:underline"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Remove
                    </button>
                  </div>
                </div>
              ))}

              <button
                type="button"
                onClick={() =>
                  setForm((p) => ({
                    ...p,
                    rooms: [
                      ...p.rooms,
                      {
                        room_number: `${p.rooms.length + 101}`,
                        floor: "Ground",
                        seater_type: 3,
                        total_beds: 3,
                        occupied_beds: 0,
                        rent_per_seat: 4500,
                        full_room_rent: null,
                        attached_bathroom: false,
                        balcony: false,
                        cooling_heating: "Ceiling Fan",
                        furniture: {
                          bed: true,
                          mattress: true,
                          cupboard: true,
                          study_table: false,
                          chair: false,
                          shelf: false,
                        },
                        status: "available",
                      },
                    ],
                  }))
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#2352D8] text-[#2352D8] text-xs font-bold hover:bg-[#2352D8]/5"
              >
                <Plus className="w-4 h-4" /> Add Single Room
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: WARDENS / CONTACTS */}
        {step === 3 && (
          <div className="space-y-4">
            <p className="text-xs text-[#4A5262]">
              Warden phone &amp; WhatsApp numbers are protected and shown only to logged-in users.
            </p>
            {form.wardens.map((w, idx) => (
              <div key={idx} className="p-4 rounded-xl border border-[rgba(22,27,38,0.08)] bg-[#F7F5F0] space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#4A5262] mb-1">
                      Contact Name *
                    </label>
                    <input
                      type="text"
                      value={w.name}
                      onChange={(e) => {
                        const copy = [...form.wardens];
                        copy[idx] = { ...copy[idx], name: e.target.value };
                        setForm((p) => ({ ...p, wardens: copy }));
                      }}
                      placeholder="e.g. Haji Tariq"
                      className="w-full rounded-lg border border-[rgba(22,27,38,0.14)] bg-white px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#4A5262] mb-1">
                      Role
                    </label>
                    <select
                      value={w.role}
                      onChange={(e) => {
                        const copy = [...form.wardens];
                        copy[idx] = { ...copy[idx], role: e.target.value as WardenRole };
                        setForm((p) => ({ ...p, wardens: copy }));
                      }}
                      className="w-full rounded-lg border border-[rgba(22,27,38,0.14)] bg-white px-3 py-2 text-xs"
                    >
                      <option value="warden">Warden</option>
                      <option value="owner">Owner</option>
                      <option value="manager">Manager</option>
                      <option value="caretaker">Caretaker</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#4A5262] mb-1">
                      Duty Timing
                    </label>
                    <input
                      type="text"
                      value={w.duty_timing}
                      onChange={(e) => {
                        const copy = [...form.wardens];
                        copy[idx] = { ...copy[idx], duty_timing: e.target.value };
                        setForm((p) => ({ ...p, wardens: copy }));
                      }}
                      placeholder="08:00 AM - 10:00 PM"
                      className="w-full rounded-lg border border-[rgba(22,27,38,0.14)] bg-white px-3 py-2 text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#4A5262] mb-1">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      value={w.phone}
                      onChange={(e) => {
                        const copy = [...form.wardens];
                        copy[idx] = { ...copy[idx], phone: e.target.value };
                        setForm((p) => ({ ...p, wardens: copy }));
                      }}
                      placeholder="+923331234567"
                      className="w-full rounded-lg border border-[rgba(22,27,38,0.14)] bg-white px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#4A5262] mb-1">
                      WhatsApp Number
                    </label>
                    <input
                      type="tel"
                      value={w.whatsapp}
                      onChange={(e) => {
                        const copy = [...form.wardens];
                        copy[idx] = { ...copy[idx], whatsapp: e.target.value };
                        setForm((p) => ({ ...p, wardens: copy }));
                      }}
                      placeholder="+923331234567"
                      className="w-full rounded-lg border border-[rgba(22,27,38,0.14)] bg-white px-3 py-2 text-xs"
                    />
                  </div>
                </div>

                {form.wardens.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setForm((p) => ({
                        ...p,
                        wardens: p.wardens.filter((_, i) => i !== idx),
                      }))
                    }
                    className="text-xs text-red-600 font-semibold hover:underline"
                  >
                    Remove contact
                  </button>
                )}
              </div>
            ))}

            <button
              type="button"
              onClick={() =>
                setForm((p) => ({
                  ...p,
                  wardens: [
                    ...p.wardens,
                    {
                      name: "",
                      role: "manager",
                      phone: "",
                      whatsapp: "",
                      duty_timing: "",
                      languages: ["Pashto", "Urdu"],
                      is_primary: false,
                    },
                  ],
                }))
              }
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg border border-[rgba(22,27,38,0.14)] text-[#161B26] hover:bg-[#F7F5F0] text-xs font-medium"
            >
              <Plus className="w-4 h-4" strokeWidth={1.5} /> Add another contact
            </button>
          </div>
        )}

        {/* STEP 5: ELECTRICITY & WI-FI */}
        {step === 4 && (
          <div className="space-y-6">
            <div className="space-y-3">
              <h3 className="text-base font-semibold text-[#161B26]">
                Electricity &amp; solar power
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#4A5262] mb-1">
                    Solar Level
                  </label>
                  <select
                    value={form.utilities.solar_level}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        utilities: {
                          ...p.utilities,
                          solar_level: e.target.value as "none" | "partial" | "full",
                        },
                      }))
                    }
                    className="w-full rounded-xl border border-[rgba(22,27,38,0.14)] px-3 py-2 text-sm"
                  >
                    <option value="none">None</option>
                    <option value="partial">Partial Solar</option>
                    <option value="full">Full Solar</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4A5262] mb-1">
                    Solar Capacity (kW)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    value={form.utilities.solar_kw ?? ""}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        utilities: {
                          ...p.utilities,
                          solar_kw: e.target.value ? Number(e.target.value) : null,
                        },
                      }))
                    }
                    placeholder="e.g. 10"
                    className="w-full rounded-xl border border-[rgba(22,27,38,0.14)] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4A5262] mb-1">
                    Backup Hours / Day
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={24}
                    value={form.utilities.backup_hours_per_day}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        utilities: {
                          ...p.utilities,
                          backup_hours_per_day: Number(e.target.value),
                        },
                      }))
                    }
                    className="w-full rounded-xl border border-[rgba(22,27,38,0.14)] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-4 text-sm">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.utilities.has_ups}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        utilities: { ...p.utilities, has_ups: e.target.checked },
                      }))
                    }
                  />
                  UPS / Battery Backup
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.utilities.has_generator}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        utilities: { ...p.utilities, has_generator: e.target.checked },
                      }))
                    }
                  />
                  Backup Generator
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#4A5262] mb-1">
                    Electricity Bill Type
                  </label>
                  <select
                    value={form.utilities.electricity_bill_type}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        utilities: {
                          ...p.utilities,
                          electricity_bill_type: e.target.value as
                            | "included"
                            | "extra_fixed"
                            | "per_unit"
                            | "per_student",
                        },
                      }))
                    }
                    className="w-full rounded-xl border border-[rgba(22,27,38,0.14)] px-3 py-2 text-sm"
                  >
                    <option value="included">Included in rent</option>
                    <option value="extra_fixed">Extra fixed per month</option>
                    <option value="per_unit">Per unit (sub-meter)</option>
                    <option value="per_student">Split per student</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4A5262] mb-1">
                    Extra Amount (PKR, if not included)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.utilities.electricity_bill_amount}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        utilities: {
                          ...p.utilities,
                          electricity_bill_amount: Number(e.target.value),
                        },
                      }))
                    }
                    className="w-full rounded-xl border border-[rgba(22,27,38,0.14)] px-3 py-2 text-sm"
                  />
                </div>
              </div>
            </div>

            <hr className="border-[rgba(22,27,38,0.08)]" />

            {/* Wi-Fi */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold text-[#161B26]">
                  Wi-Fi &amp; internet
                </h3>
                <label className="inline-flex items-center gap-2 text-sm font-medium text-[#161B26]">
                  <input
                    type="checkbox"
                    checked={form.utilities.wifi_available}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        utilities: { ...p.utilities, wifi_available: e.target.checked },
                      }))
                    }
                  />
                  Wi-Fi Available
                </label>
              </div>

              {form.utilities.wifi_available && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#4A5262] mb-1">
                      Type
                    </label>
                    <select
                      value={form.utilities.wifi_type}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          utilities: {
                            ...p.utilities,
                            wifi_type: e.target.value as "Fibre" | "DSL" | "Mobile data" | "Other",
                          },
                        }))
                      }
                      className="w-full rounded-xl border border-[rgba(22,27,38,0.14)] px-3 py-2 text-sm"
                    >
                      <option value="Fibre">Fibre</option>
                      <option value="DSL">DSL</option>
                      <option value="Mobile data">Mobile data</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#4A5262] mb-1">
                      Coverage
                    </label>
                    <select
                      value={form.utilities.wifi_coverage}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          utilities: {
                            ...p.utilities,
                            wifi_coverage: e.target.value as "All rooms" | "Common area only",
                          },
                        }))
                      }
                      className="w-full rounded-xl border border-[rgba(22,27,38,0.14)] px-3 py-2 text-sm"
                    >
                      <option value="All rooms">All rooms</option>
                      <option value="Common area only">Common area only</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#4A5262] mb-1">
                      Speed (Mbps)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={form.utilities.wifi_speed_mbps ?? ""}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          utilities: {
                            ...p.utilities,
                            wifi_speed_mbps: e.target.value ? Number(e.target.value) : null,
                          },
                        }))
                      }
                      placeholder="e.g. 50"
                      className="w-full rounded-xl border border-[rgba(22,27,38,0.14)] px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-[#4A5262] mb-1">
                      Quality Note
                    </label>
                    <input
                      type="text"
                      value={form.utilities.wifi_quality_note}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          utilities: { ...p.utilities, wifi_quality_note: e.target.value },
                        }))
                      }
                      placeholder="e.g. Works well for online classes"
                      className="w-full rounded-xl border border-[rgba(22,27,38,0.14)] px-3 py-2 text-sm"
                    />
                  </div>
                  <label className="flex items-center gap-2 text-xs font-bold pt-4">
                    <input
                      type="checkbox"
                      checked={form.utilities.wifi_included_in_rent}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          utilities: {
                            ...p.utilities,
                            wifi_included_in_rent: e.target.checked,
                          },
                        }))
                      }
                    />
                    Included in Rent
                  </label>
                </div>
              )}
            </div>
          </div>
        )}

        {/* STEP 6: FOOD & MENU BUILDER */}
        {step === 5 && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#4A5262] mb-1">
                  Food Plan
                </label>
                <select
                  value={form.meal_plan.food_plan}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      meal_plan: {
                        ...p.meal_plan,
                        food_plan: e.target.value as "included" | "optional_extra" | "not_available",
                      },
                    }))
                  }
                  className="w-full rounded-xl border border-[rgba(22,27,38,0.14)] px-3 py-2 text-sm"
                >
                  <option value="included">Included in rent</option>
                  <option value="optional_extra">Optional extra</option>
                  <option value="not_available">Not available</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A5262] mb-1">
                  Monthly Mess Charge (PKR)
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.meal_plan.monthly_mess_charge}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      meal_plan: { ...p.meal_plan, monthly_mess_charge: Number(e.target.value) },
                    }))
                  }
                  className="w-full rounded-xl border border-[rgba(22,27,38,0.14)] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A5262] mb-1">
                  Meals per Day
                </label>
                <select
                  value={form.meal_plan.meals_per_day}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      meal_plan: { ...p.meal_plan, meals_per_day: Number(e.target.value) as 1 | 2 | 3 },
                    }))
                  }
                  className="w-full rounded-xl border border-[rgba(22,27,38,0.14)] px-3 py-2 text-sm"
                >
                  <option value={3}>3 Meals</option>
                  <option value={2}>2 Meals</option>
                  <option value={1}>1 Meal</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 text-sm">
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.meal_plan.mess_available}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      meal_plan: { ...p.meal_plan, mess_available: e.target.checked },
                    }))
                  }
                />
                Mess Available
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.meal_plan.tea_included}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      meal_plan: { ...p.meal_plan, tea_included: e.target.checked },
                    }))
                  }
                />
                Tea Included
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.meal_plan.cooking_allowed}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      meal_plan: { ...p.meal_plan, cooking_allowed: e.target.checked },
                    }))
                  }
                />
                Self-cooking Allowed
              </label>
            </div>

            <MenuBuilderGrid
              menuItems={form.menu_items}
              templates={menuTemplates}
              onChange={(menu_items) => setForm((p) => ({ ...p, menu_items }))}
            />
          </div>
        )}

        {/* STEP 7: FACILITIES & RULES */}
        {step === 6 && (
          <div className="space-y-6">
            <div>
              <h3 className="text-base font-semibold text-[#161B26] mb-3">
                Select available facilities
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                {masterFacilities.map((fac) => {
                  const checked = form.facility_ids.includes(fac.id);
                  return (
                    <label
                      key={fac.id}
                      className={`p-2.5 rounded-lg border text-xs font-medium flex items-center gap-2 cursor-pointer transition-colors duration-150 ${
                        checked
                          ? "bg-[#F7F5F0] border-[#0B1F4B] text-[#161B26]"
                          : "bg-white border-[rgba(22,27,38,0.1)] text-[#4A5262]"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setForm((p) => ({
                            ...p,
                            facility_ids: checked
                              ? p.facility_ids.filter((id) => id !== fac.id)
                              : [...p.facility_ids, fac.id],
                          }))
                        }
                      />
                      <span>{fac.name}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-[rgba(22,27,38,0.08)]">
              <label className="flex items-center gap-2 text-sm font-medium">
                <input
                  type="checkbox"
                  checked={form.utilities.filtered_water}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      utilities: { ...p.utilities, filtered_water: e.target.checked },
                    }))
                  }
                />
                Filtered Drinking Water
              </label>
              <label className="flex items-center gap-2 text-sm font-medium">
                <input
                  type="checkbox"
                  checked={form.utilities.hot_water_geyser}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      utilities: { ...p.utilities, hot_water_geyser: e.target.checked },
                    }))
                  }
                />
                Hot Water / Geyser
              </label>
              <label className="flex items-center gap-2 text-sm font-medium">
                <input
                  type="checkbox"
                  checked={form.utilities.water_24_7}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      utilities: { ...p.utilities, water_24_7: e.target.checked },
                    }))
                  }
                />
                24/7 Water Supply
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-[rgba(22,27,38,0.08)]">
              <div>
                <label className="block text-xs font-medium text-[#4A5262] mb-1">
                  Curfew Time
                </label>
                <input
                  type="text"
                  value={form.rules.curfew_time}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      rules: { ...p.rules, curfew_time: e.target.value },
                    }))
                  }
                  className="w-full rounded-xl border border-[rgba(22,27,38,0.14)] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A5262] mb-1">
                  Gate Closing Time
                </label>
                <input
                  type="text"
                  value={form.rules.gate_closing_time}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      rules: { ...p.rules, gate_closing_time: e.target.value },
                    }))
                  }
                  className="w-full rounded-xl border border-[rgba(22,27,38,0.14)] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A5262] mb-1">
                  Visitors Policy
                </label>
                <input
                  type="text"
                  value={form.rules.visitors_policy}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      rules: { ...p.rules, visitors_policy: e.target.value },
                    }))
                  }
                  className="w-full rounded-xl border border-[rgba(22,27,38,0.14)] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A5262] mb-1">
                  ID Requirement
                </label>
                <input
                  type="text"
                  value={form.rules.id_requirement}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      rules: { ...p.rules, id_requirement: e.target.value },
                    }))
                  }
                  className="w-full rounded-xl border border-[rgba(22,27,38,0.14)] px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={newRuleText}
                onChange={(e) => setNewRuleText(e.target.value)}
                placeholder="Add custom rule..."
                className="flex-1 rounded-xl border border-[rgba(22,27,38,0.14)] px-3 py-2 text-xs"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newRuleText.trim()) return;
                  setForm((p) => ({
                    ...p,
                    rules: {
                      ...p.rules,
                      extra_rules: [...p.rules.extra_rules, newRuleText.trim()],
                    },
                  }));
                  setNewRuleText("");
                }}
                className="h-9 px-4 rounded-lg bg-[#0B1F4B] hover:bg-[#142C63] text-white text-xs font-medium"
              >
                Add Rule
              </button>
            </div>
          </div>
        )}

        {/* STEP 8: CHARGES & NEARBY */}
        {step === 7 && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#4A5262] mb-1">
                  Advance Months
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.charges.advance_months}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      charges: { ...p.charges, advance_months: Number(e.target.value) },
                    }))
                  }
                  className="w-full rounded-xl border border-[rgba(22,27,38,0.14)] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A5262] mb-1">
                  Security Deposit (PKR)
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.charges.security_deposit}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      charges: { ...p.charges, security_deposit: Number(e.target.value) },
                    }))
                  }
                  className="w-full rounded-xl border border-[rgba(22,27,38,0.14)] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A5262] mb-1">
                  Monthly Due Date
                </label>
                <input
                  type="text"
                  value={form.charges.monthly_due_date}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      charges: { ...p.charges, monthly_due_date: e.target.value },
                    }))
                  }
                  className="w-full rounded-xl border border-[rgba(22,27,38,0.14)] px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4A5262] mb-1">
                Security Refund Policy
              </label>
              <input
                type="text"
                value={form.charges.refund_policy}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    charges: { ...p.charges, refund_policy: e.target.value },
                  }))
                }
                className="w-full rounded-xl border border-[rgba(22,27,38,0.14)] px-3 py-2 text-sm"
              />
            </div>

            {/* Extra Charges */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#161B26]">
                  Extra charges (shown in &ldquo;No hidden charges&rdquo;)
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    setForm((p) => ({
                      ...p,
                      charges: {
                        ...p.charges,
                        extra_charges: [
                          ...p.charges.extra_charges,
                          { name: "", amount: 0 },
                        ],
                      },
                    }))
                  }
                  className="text-xs font-bold text-[#2352D8] hover:underline"
                >
                  + Add Extra Charge
                </button>
              </div>
              {form.charges.extra_charges.map((ec, idx) => (
                <div key={idx} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Charge name (e.g. Admission fee)"
                    value={ec.name}
                    onChange={(e) => {
                      const copy = [...form.charges.extra_charges];
                      copy[idx] = { ...copy[idx], name: e.target.value };
                      setForm((p) => ({ ...p, charges: { ...p.charges, extra_charges: copy } }));
                    }}
                    className="flex-1 rounded-lg border border-[rgba(22,27,38,0.14)] px-3 py-1.5 text-xs"
                  />
                  <input
                    type="number"
                    placeholder="PKR"
                    value={ec.amount}
                    onChange={(e) => {
                      const copy = [...form.charges.extra_charges];
                      copy[idx] = { ...copy[idx], amount: Number(e.target.value) };
                      setForm((p) => ({ ...p, charges: { ...p.charges, extra_charges: copy } }));
                    }}
                    className="w-28 rounded-lg border border-[rgba(22,27,38,0.14)] px-3 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setForm((p) => ({
                        ...p,
                        charges: {
                          ...p.charges,
                          extra_charges: p.charges.extra_charges.filter((_, i) => i !== idx),
                        },
                      }))
                    }
                    className="p-1.5 text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            {/* Nearby Places */}
            <div className="space-y-2 pt-3 border-t border-[rgba(22,27,38,0.08)]">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#161B26]">
                  Nearby colleges, bus stops &amp; markets
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    setForm((p) => ({
                      ...p,
                      nearby_places: [
                        ...p.nearby_places,
                        {
                          place_type: "college",
                          name: "",
                          distance_time: "5 mins",
                          transport_mode: "walk",
                        },
                      ],
                    }))
                  }
                  className="text-xs font-bold text-[#2352D8] hover:underline"
                >
                  + Add Nearby Place
                </button>
              </div>

              {form.nearby_places.map((np, idx) => (
                <div key={idx} className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                  <select
                    value={np.place_type}
                    onChange={(e) => {
                      const copy = [...form.nearby_places];
                      copy[idx] = {
                        ...copy[idx],
                        place_type: e.target.value as typeof np.place_type,
                      };
                      setForm((p) => ({ ...p, nearby_places: copy }));
                    }}
                    className="rounded-lg border border-[rgba(22,27,38,0.14)] px-2.5 py-1.5 text-xs"
                  >
                    <option value="college">College / Uni</option>
                    <option value="bus_stop">Bus Stop</option>
                    <option value="market">Market</option>
                    <option value="hospital">Hospital</option>
                    <option value="mosque">Mosque</option>
                    <option value="other">Other</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Place name"
                    value={np.name}
                    onChange={(e) => {
                      const copy = [...form.nearby_places];
                      copy[idx] = { ...copy[idx], name: e.target.value };
                      setForm((p) => ({ ...p, nearby_places: copy }));
                    }}
                    className="rounded-lg border border-[rgba(22,27,38,0.14)] px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="e.g. 5 mins"
                    value={np.distance_time}
                    onChange={(e) => {
                      const copy = [...form.nearby_places];
                      copy[idx] = { ...copy[idx], distance_time: e.target.value };
                      setForm((p) => ({ ...p, nearby_places: copy }));
                    }}
                    className="rounded-lg border border-[rgba(22,27,38,0.14)] px-2.5 py-1.5 text-xs"
                  />
                  <div className="flex gap-1">
                    <select
                      value={np.transport_mode}
                      onChange={(e) => {
                        const copy = [...form.nearby_places];
                        copy[idx] = {
                          ...copy[idx],
                          transport_mode: e.target.value as "walk" | "ride",
                        };
                        setForm((p) => ({ ...p, nearby_places: copy }));
                      }}
                      className="flex-1 rounded-lg border border-[rgba(22,27,38,0.14)] px-2.5 py-1.5 text-xs"
                    >
                      <option value="walk">Walk</option>
                      <option value="ride">Ride</option>
                    </select>
                    <button
                      type="button"
                      onClick={() =>
                        setForm((p) => ({
                          ...p,
                          nearby_places: p.nearby_places.filter((_, i) => i !== idx),
                        }))
                      }
                      className="p-1.5 text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* STEP 9: REVIEW & SUBMIT / PUBLISH */}
        {step === 8 && (
          <div className="space-y-5">
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 space-y-2 text-sm text-emerald-950">
              <p className="font-bold flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                Ready to {mode === "admin" ? "Publish or Save" : "Submit for Approval"}
              </p>
              <ul className="text-xs space-y-1 pl-7 list-disc">
                <li>
                  <strong>Hostel:</strong> {form.name || "(Missing name)"} ({form.area || "No area"})
                </li>
                <li>
                  <strong>Photos:</strong> {form.photos.length} uploaded
                </li>
                <li>
                  <strong>Rooms:</strong> {totalRoomsCount} rooms ({availBedsCount} of {totalBedsCount} seats open, starting Rs. {minRentPreview.toLocaleString()})
                </li>
                <li>
                  <strong>Wardens:</strong> {form.wardens.filter((w) => w.name).length} contact(s)
                </li>
                <li>
                  <strong>Weekly Menu:</strong> {form.menu_items.length} meal cell(s) configured
                </li>
              </ul>
            </div>

            {mode === "admin" && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-[#F7F5F0] border border-[rgba(22,27,38,0.08)]">
                <div>
                  <label className="block text-xs font-medium text-[#4A5262] mb-1">
                    Listing Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        status: e.target.value as "draft" | "pending" | "published",
                      }))
                    }
                    className="w-full rounded-xl border border-[rgba(22,27,38,0.14)] bg-white px-3 py-2 text-sm"
                  >
                    <option value="published">Published (Live)</option>
                    <option value="pending">Pending Approval</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#4A5262] mb-1">
                    Verification Level
                  </label>
                  <select
                    value={form.verification_level}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        verification_level: e.target.value as "none" | "basic" | "verified",
                      }))
                    }
                    className="w-full rounded-xl border border-[rgba(22,27,38,0.14)] bg-white px-3 py-2 text-sm"
                  >
                    <option value="none">None</option>
                    <option value="basic">Basic (Owner CNIC Checked)</option>
                    <option value="verified">Verified (CNIC + Physical Visit)</option>
                  </select>
                </div>

                <label className="flex items-center gap-2 text-sm font-bold pt-6">
                  <input
                    type="checkbox"
                    checked={form.is_featured}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, is_featured: e.target.checked }))
                    }
                  />
                  Feature on Home Page
                </label>
              </div>
            )}

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSave("draft")}
                className="inline-flex items-center gap-2 h-10 px-5 rounded-lg border border-[rgba(22,27,38,0.14)] bg-white text-sm font-medium text-[#161B26] hover:bg-[#F7F5F0] disabled:opacity-60 transition-colors duration-150"
              >
                <Save className="w-4 h-4 text-[#6E7687]" strokeWidth={1.5} />
                Save as draft
              </button>

              {mode === "owner" ? (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSave("pending")}
                  className="inline-flex items-center gap-2 h-10 px-5 rounded-lg bg-[#0B1F4B] hover:bg-[#142C63] text-white text-sm font-medium disabled:opacity-60 transition-colors duration-150"
                >
                  {saving ? "Submitting..." : "Submit for admin approval"}
                </button>
              ) : (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSave(form.status === "draft" ? "published" : form.status)}
                  className="inline-flex items-center gap-2 h-10 px-5 rounded-lg bg-[#0B1F4B] hover:bg-[#142C63] text-white text-sm font-medium disabled:opacity-60 transition-colors duration-150"
                >
                  {saving ? "Saving..." : "Save & apply status"}
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Step Footer Navigation */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          disabled={step === 0}
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          className="inline-flex items-center gap-1.5 h-10 px-4 rounded-lg border border-[rgba(22,27,38,0.14)] bg-white text-sm font-medium text-[#161B26] disabled:opacity-40 transition-colors duration-150"
        >
          <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
          Previous
        </button>

        {step < STEPS.length - 1 && (
          <button
            type="button"
            onClick={handleNext}
            className="inline-flex items-center gap-1.5 h-10 px-5 rounded-lg bg-[#0B1F4B] hover:bg-[#142C63] text-white text-sm font-medium transition-colors duration-150"
          >
            Next step
            <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
          </button>
        )}
      </div>

      {/* Preview as Student Modal */}
      {previewOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Student preview"
          className="fixed inset-0 z-50 bg-[#161B26]/60 backdrop-blur-[2px] flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-2xl border border-[rgba(22,27,38,0.1)] max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 space-y-4 shadow-[0_12px_32px_rgba(22,27,38,0.14)]">
            <div className="flex items-center justify-between border-b border-[rgba(22,27,38,0.08)] pb-3">
              <h3 className="text-base font-semibold text-[#161B26]">
                Student view preview
              </h3>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="p-1.5 rounded-lg text-[#6E7687] hover:bg-[#EFECE4]"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
            <div className="space-y-3 text-sm">
              <h4 className="text-xl font-semibold text-[#161B26]">
                {form.name || "Untitled hostel"}
              </h4>
              <p className="text-[#4A5262]">
                {form.area || "Area"} · {form.address}
              </p>
              <p className="text-[#4A5262]">{form.description || "No description yet."}</p>
              <div className="grid grid-cols-2 gap-3 bg-[#F7F5F0] border border-[rgba(22,27,38,0.08)] p-3.5 rounded-xl text-xs">
                <div>
                  <strong className="font-medium text-[#161B26]">Starting rent:</strong>{" "}
                  <span className="font-mono tabular-nums">Rs. {minRentPreview.toLocaleString()}/mo</span>
                </div>
                <div>
                  <strong className="font-medium text-[#161B26]">Available seats:</strong>{" "}
                  <span className="font-mono tabular-nums">{availBedsCount} of {totalBedsCount}</span>
                </div>
                <div>
                  <strong className="font-medium text-[#161B26]">Solar:</strong> {form.utilities.solar_level}
                </div>
                <div>
                  <strong className="font-medium text-[#161B26]">Wi-Fi:</strong>{" "}
                  {form.utilities.wifi_available ? form.utilities.wifi_type : "No"}
                </div>
              </div>
              <p className="text-xs text-[#6E7687]">
                Note: Warden phone &amp; WhatsApp remain hidden until a student logs in.
              </p>
            </div>
          </div>
        </div>
      )}

      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
