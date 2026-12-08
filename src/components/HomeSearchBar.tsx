"use client";

import React from "react";
import {
  MapPin,
  BedDouble,
  Banknote,
  Sparkles,
  Search,
  ChevronDown,
} from "lucide-react";

interface HomeSearchBarProps {
  areaOptions: string[];
}

export function HomeSearchBar({ areaOptions }: HomeSearchBarProps) {
  return (
    <form
      action="/hostels"
      method="get"
      className="bg-[#FFFFFF] border border-[rgba(11,31,75,0.08)] rounded-2xl p-3 sm:p-4 shadow-[0_20px_50px_rgba(11,31,75,0.14)] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2 lg:gap-0 lg:divide-x divide-[rgba(11,31,75,0.08)] items-center"
    >
      {/* 1. Location */}
      <div className="lg:col-span-3 relative px-3.5 py-2.5 rounded-xl hover:bg-[#F7F9FC] focus-within:bg-[#F7F9FC] transition-colors duration-150">
        <label
          htmlFor="hero-area"
          className="flex items-center gap-1.5 text-xs font-medium text-[#475569] mb-1"
        >
          <MapPin className="w-3.5 h-3.5 text-[#2352D8]" strokeWidth={2} />
          Location
        </label>
        <div className="relative flex items-center">
          <select
            id="hero-area"
            name="area"
            defaultValue="all"
            className="w-full appearance-none bg-transparent pr-5 text-sm text-[#0B1F4B] font-semibold focus:outline-none cursor-pointer"
          >
            <option value="all">All Areas in Bannu</option>
            {areaOptions.map((area) => (
              <option key={area} value={area}>
                {area}
              </option>
            ))}
          </select>
          <ChevronDown
            className="w-4 h-4 text-[#0B1F4B]/60 pointer-events-none absolute right-0"
            strokeWidth={1.75}
          />
        </div>
      </div>

      {/* 2. Room Type */}
      <div className="lg:col-span-2 relative px-3.5 py-2.5 rounded-xl hover:bg-[#F7F9FC] focus-within:bg-[#F7F9FC] transition-colors duration-150">
        <label
          htmlFor="hero-seater"
          className="flex items-center gap-1.5 text-xs font-medium text-[#475569] mb-1"
        >
          <BedDouble className="w-3.5 h-3.5 text-[#2352D8]" strokeWidth={2} />
          Room Type
        </label>
        <div className="relative flex items-center">
          <select
            id="hero-seater"
            name="seater"
            defaultValue="all"
            className="w-full appearance-none bg-transparent pr-5 text-sm text-[#0B1F4B] font-semibold focus:outline-none cursor-pointer"
          >
            <option value="all">Any Seater</option>
            <option value="1">1-Seater</option>
            <option value="2">2-Seater</option>
            <option value="3">3-Seater</option>
            <option value="4">4-Seater</option>
            <option value="5">5-Seater</option>
            <option value="6">6-Seater</option>
            <option value="4+">4+ Seater</option>
          </select>
          <ChevronDown
            className="w-4 h-4 text-[#0B1F4B]/60 pointer-events-none absolute right-0"
            strokeWidth={1.75}
          />
        </div>
      </div>

      {/* 3. Monthly Budget */}
      <div className="lg:col-span-3 relative px-3.5 py-2.5 rounded-xl hover:bg-[#F7F9FC] focus-within:bg-[#F7F9FC] transition-colors duration-150">
        <label
          htmlFor="hero-budget"
          className="flex items-center gap-1.5 text-xs font-medium text-[#475569] mb-1"
        >
          <Banknote className="w-3.5 h-3.5 text-[#2352D8]" strokeWidth={2} />
          Monthly Budget
        </label>
        <div className="relative flex items-center">
          <select
            id="hero-budget"
            name="maxRent"
            defaultValue=""
            className="w-full appearance-none bg-transparent pr-5 text-sm text-[#0B1F4B] font-semibold focus:outline-none cursor-pointer"
          >
            <option value="">Select Your Budget</option>
            <option value="4000">Up to Rs. 4,000</option>
            <option value="5000">Up to Rs. 5,000</option>
            <option value="6000">Up to Rs. 6,000</option>
            <option value="8000">Up to Rs. 8,000</option>
            <option value="10000">Up to Rs. 10,000</option>
          </select>
          <ChevronDown
            className="w-4 h-4 text-[#0B1F4B]/60 pointer-events-none absolute right-0"
            strokeWidth={1.75}
          />
        </div>
      </div>

      {/* 4. Hostel Facilities */}
      <div className="lg:col-span-2 relative px-3.5 py-2.5 rounded-xl hover:bg-[#F7F9FC] focus-within:bg-[#F7F9FC] transition-colors duration-150">
        <label
          htmlFor="hero-facility"
          className="flex items-center gap-1.5 text-xs font-medium text-[#475569] mb-1"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#F5B301]" strokeWidth={2} />
          Hostel Facilities
        </label>
        <div className="relative flex items-center">
          <select
            id="hero-facility"
            name="facility"
            defaultValue="all"
            className="w-full appearance-none bg-transparent pr-5 text-sm text-[#0B1F4B] font-semibold focus:outline-none cursor-pointer"
          >
            <option value="all">Select Facilities</option>
            <option value="wifi">Wi-Fi Internet</option>
            <option value="solar">Solar Power</option>
            <option value="generator">Generator Backup</option>
            <option value="mess">Mess / Food Plan</option>
          </select>
          <ChevronDown
            className="w-4 h-4 text-[#0B1F4B]/60 pointer-events-none absolute right-0"
            strokeWidth={1.75}
          />
        </div>
      </div>

      {/* Submit */}
      <div className="sm:col-span-2 lg:col-span-2 pt-1 lg:pt-0 lg:pl-3 border-none">
        <button
          type="submit"
          className="w-full h-12 px-5 rounded-xl bg-[#2352D8] hover:bg-[#0B1F4B] text-white font-semibold text-sm shadow-[0_6px_18px_rgba(35,82,216,0.28)] transition-all duration-150 inline-flex items-center justify-center gap-2 active:scale-[0.98]"
        >
          <Search className="w-4 h-4" strokeWidth={2} />
          <span>Find Hostel</span>
        </button>
      </div>
    </form>
  );
}
