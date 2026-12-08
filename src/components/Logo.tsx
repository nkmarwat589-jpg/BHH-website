import React from "react";
import Image from "next/image";

interface LogoProps {
  className?: string;
  showWordmark?: boolean;
  darkText?: boolean;
}

export function Logo({
  className = "",
  showWordmark = true,
  darkText = true,
}: LogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <span
        className={`inline-flex items-center justify-center shrink-0 ${
          darkText ? "" : "rounded-lg bg-white p-1"
        }`}
      >
        <Image
          src="/images/logo.png"
          alt="Bannu Hostel Hub"
          width={36}
          height={36}
          priority
          className="w-9 h-9 object-contain"
        />
      </span>

      {showWordmark && (
        <span className="flex flex-col leading-none gap-0.5">
          <span
            className={`text-base font-semibold tracking-tight ${
              darkText ? "text-[#0B1F4B]" : "text-white"
            }`}
          >
            Bannu Hostel Hub
          </span>
          <span
            className={`text-xs font-normal ${
              darkText ? "text-[#64748B]" : "text-white/70"
            }`}
          >
            Bannu City, KPK
          </span>
        </span>
      )}
    </span>
  );
}
