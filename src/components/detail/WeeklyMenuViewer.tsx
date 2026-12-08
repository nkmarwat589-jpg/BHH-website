"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Utensils, Clock, Coffee, CheckCircle2, Info, Expand, X } from "lucide-react";
import type { DayOfWeek, MealPlan, MenuItem } from "@/types/database";
import { formatFoodPlan } from "@/lib/hostel-utils";

const DAYS: { key: DayOfWeek; label: string; short: string }[] = [
  { key: "monday", label: "Monday", short: "Mon" },
  { key: "tuesday", label: "Tuesday", short: "Tue" },
  { key: "wednesday", label: "Wednesday", short: "Wed" },
  { key: "thursday", label: "Thursday", short: "Thu" },
  { key: "friday", label: "Friday", short: "Fri" },
  { key: "saturday", label: "Saturday", short: "Sat" },
  { key: "sunday", label: "Sunday", short: "Sun" },
];

const JS_DAY_TO_KEY: DayOfWeek[] = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
];

interface WeeklyMenuViewerProps {
  mealPlan: MealPlan | null;
  menuItems: MenuItem[];
}

export function WeeklyMenuViewer({
  mealPlan,
  menuItems,
}: WeeklyMenuViewerProps) {
  const todayKey = JS_DAY_TO_KEY[new Date().getDay()] ?? "monday";
  const [activeDay, setActiveDay] = useState<DayOfWeek>(todayKey);
  const [menuZoomOpen, setMenuZoomOpen] = useState(false);

  const dayMeals = menuItems.filter((m) => m.day_of_week === activeDay);
  const mealMap = new Map(dayMeals.map((m) => [m.meal_type, m]));
  const menuPhotoUrl = mealPlan?.menu_photo_url || "";

  return (
    <section aria-labelledby="food-menu-heading" className="card-surface p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2
            id="food-menu-heading"
            className="text-xl font-semibold text-[#161B26] flex items-center gap-2"
          >
            <Utensils className="w-4 h-4 text-[#6E7687]" strokeWidth={1.5} />
            Food, mess &amp; weekly menu
          </h2>
          {mealPlan && (
            <p className="text-sm text-[#4A5262] mt-1">
              Food plan:{" "}
              <strong className="font-medium text-[#161B26]">
                {formatFoodPlan(mealPlan.food_plan, mealPlan.monthly_mess_charge)}
              </strong>{" "}
              {mealPlan.mess_available && `· ${mealPlan.meals_per_day} meals/day`}
            </p>
          )}
        </div>

        {mealPlan && (
          <div className="flex flex-wrap gap-2 text-xs font-medium">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#F7F5F0] text-[#4A5262]">
              <Coffee className="w-3.5 h-3.5 text-[#6E7687]" strokeWidth={1.5} />
              {mealPlan.tea_included ? "Tea included" : "Tea extra"}
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#F7F5F0] text-[#4A5262]">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#6E7687]" strokeWidth={1.5} />
              {mealPlan.cooking_allowed ? "Self-cooking allowed" : "No self-cooking"}
            </span>
          </div>
        )}
      </div>

      {/* Meal Timings & Price Summary */}
      {mealPlan && mealPlan.mess_available && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="p-3.5 rounded-xl bg-[#F7F5F0] border border-[rgba(22,27,38,0.08)]">
            <span className="text-[#6E7687] flex items-center gap-1.5 font-medium">
              <Clock className="w-3.5 h-3.5" strokeWidth={1.5} /> Breakfast
            </span>
            <p className="font-mono tabular-nums font-medium text-[#161B26] mt-1">{mealPlan.breakfast_time}</p>
          </div>
          <div className="p-3.5 rounded-xl bg-[#F7F5F0] border border-[rgba(22,27,38,0.08)]">
            <span className="text-[#6E7687] flex items-center gap-1.5 font-medium">
              <Clock className="w-3.5 h-3.5" strokeWidth={1.5} /> Lunch
            </span>
            <p className="font-mono tabular-nums font-medium text-[#161B26] mt-1">{mealPlan.lunch_time}</p>
          </div>
          <div className="p-3.5 rounded-xl bg-[#F7F5F0] border border-[rgba(22,27,38,0.08)]">
            <span className="text-[#6E7687] flex items-center gap-1.5 font-medium">
              <Clock className="w-3.5 h-3.5" strokeWidth={1.5} /> Dinner
            </span>
            <p className="font-mono tabular-nums font-medium text-[#161B26] mt-1">{mealPlan.dinner_time}</p>
          </div>
          <div className="p-3.5 rounded-xl bg-[#FDF5DB]/60 border border-[#F5B301]/30">
            <span className="text-[#785300] font-medium">Guest meal price</span>
            <p className="font-mono tabular-nums font-medium text-[#161B26] mt-1">
              {mealPlan.guest_meal_price > 0
                ? `Rs. ${mealPlan.guest_meal_price}`
                : "Ask warden"}
            </p>
          </div>
        </div>
      )}

      {/* Official Food Menu Picture + Day Tabs */}
      <div
        className={
          menuPhotoUrl
            ? "grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
            : "space-y-4"
        }
      >
        {menuPhotoUrl && (
          <div className="lg:col-span-5 rounded-xl border border-[rgba(22,27,38,0.08)] bg-[#F7F5F0] p-3 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[#161B26]">
                Official food menu photo
              </span>
              <button
                type="button"
                onClick={() => setMenuZoomOpen(true)}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#2352D8] hover:underline"
              >
                <Expand className="w-3.5 h-3.5" strokeWidth={1.5} />
                Full size
              </button>
            </div>
            <button
              type="button"
              onClick={() => setMenuZoomOpen(true)}
              className="relative w-full h-80 sm:h-96 rounded-lg overflow-hidden bg-white border border-[rgba(22,27,38,0.08)] group block"
              aria-label="Open full-size hostel food menu image"
            >
              <Image
                src={menuPhotoUrl}
                alt="Official Hostel Food Menu"
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                unoptimized={menuPhotoUrl.endsWith(".svg")}
                className="object-contain p-1 transition-opacity duration-150 group-hover:opacity-90"
              />
            </button>
            <p className="text-xs text-[#6E7687] text-center">
              Click the menu photo to view full size
            </p>
          </div>
        )}

        <div className={menuPhotoUrl ? "lg:col-span-7 space-y-4" : "space-y-4"}>
          {menuItems.length > 0 ? (
            <div className="space-y-4">
              <div
                role="tablist"
                aria-label="Weekly food menu days"
                className="flex flex-wrap gap-1.5"
              >
                {DAYS.map((day) => {
                  const isToday = day.key === todayKey;
                  const isSelected = day.key === activeDay;
                  return (
                    <button
                      key={day.key}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => setActiveDay(day.key)}
                      className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors duration-150 flex items-center gap-1.5 ${
                        isSelected
                          ? "bg-[#0B1F4B] text-white"
                          : isToday
                          ? "bg-[#FDF5DB] text-[#161B26] border border-[#F5B301]/50"
                          : "bg-[#F7F5F0] text-[#4A5262] hover:text-[#161B26]"
                      }`}
                    >
                      <span>{day.short}</span>
                      {isToday && (
                        <span className="font-mono text-xs text-[#9A6B00]">
                          Today
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Meals for Selected Day */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {(["breakfast", "lunch", "dinner"] as const).map((mealType) => {
                  const entry = mealMap.get(mealType);
                  return (
                    <div
                      key={mealType}
                      className="p-4 rounded-xl bg-[#F7F5F0] border border-[rgba(22,27,38,0.08)] space-y-2"
                    >
                      <h3 className="text-xs font-medium text-[#6E7687] capitalize">
                        {mealType}
                      </h3>
                      {entry && entry.items.length > 0 ? (
                        <ul className="space-y-1 text-sm font-medium text-[#161B26]">
                          {entry.items.map((dish, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#F5B301] mt-2 shrink-0" />
                              <span>{dish}</span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-xs text-[#6E7687]">Not listed</p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <p className="text-sm text-[#6E7687]">
              Weekly menu schedule has not been added yet.
            </p>
          )}
        </div>
      </div>

      {/* Menu Image Zoom Modal */}
      {menuZoomOpen && menuPhotoUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Full-size hostel food menu"
          className="fixed inset-0 z-50 bg-black/90 flex flex-col items-center justify-center p-4"
        >
          <button
            type="button"
            onClick={() => setMenuZoomOpen(false)}
            aria-label="Close food menu lightbox"
            className="absolute top-4 right-4 p-2.5 rounded-lg bg-white/15 hover:bg-white/25 text-white"
          >
            <X className="w-5 h-5" strokeWidth={1.5} />
          </button>
          <div className="relative w-full max-w-3xl h-[80vh]">
            <Image
              src={menuPhotoUrl}
              alt="Official Hostel Food Menu Full View"
              fill
              unoptimized={menuPhotoUrl.endsWith(".svg")}
              className="object-contain"
            />
          </div>
          <p className="mt-3 text-xs text-white/75">
            Official hostel food menu board
          </p>
        </div>
      )}

      {(mealPlan?.special_diet_notes || mealPlan?.kitchen_hygiene_note) && (
        <div className="p-3.5 rounded-xl bg-[#F7F5F0] border border-[rgba(22,27,38,0.08)] text-xs text-[#4A5262] space-y-1">
          {mealPlan.kitchen_hygiene_note && (
            <p className="flex items-start gap-2">
              <Info className="w-4 h-4 text-[#6E7687] shrink-0 mt-0.5" strokeWidth={1.5} />
              <span>
                <strong className="font-medium text-[#161B26]">Kitchen hygiene:</strong> {mealPlan.kitchen_hygiene_note}
              </span>
            </p>
          )}
          {mealPlan.special_diet_notes && (
            <p className="pl-6">
              <strong className="font-medium text-[#161B26]">Diet notes:</strong> {mealPlan.special_diet_notes}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
