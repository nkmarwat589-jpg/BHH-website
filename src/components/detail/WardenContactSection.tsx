"use client";

import React from "react";
import Link from "next/link";
import { Phone, MessageCircle, Lock, Clock, Languages, UserCheck } from "lucide-react";
import type { Warden, WardenPublic } from "@/types/database";

interface WardenContactSectionProps {
  hostelId: string;
  hostelName: string;
  hostelSlug: string;
  isAuthenticated: boolean;
  wardens: Warden[];
  wardensPublic: WardenPublic[];
}

export function WardenContactSection({
  hostelId,
  hostelName,
  hostelSlug,
  isAuthenticated,
  wardens,
  wardensPublic,
}: WardenContactSectionProps) {
  const list = isAuthenticated ? wardens : wardensPublic;

  function logClick(eventType: "call_click" | "whatsapp_click", wardenName: string) {
    fetch("/api/analytics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        event_type: eventType,
        hostel_id: hostelId,
        metadata: { warden: wardenName },
      }),
    }).catch(() => {});
  }

  const whatsappMessage = encodeURIComponent(
    `Assalam o Alaikum, I saw ${hostelName} on Bannu Hostel Hub and would like to ask about seat availability and monthly rent.`
  );

  return (
    <section aria-labelledby="warden-contact-heading" className="card-surface p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2
            id="warden-contact-heading"
            className="text-xl font-semibold text-[#161B26] flex items-center gap-2"
          >
            <UserCheck className="w-4 h-4 text-[#6E7687]" strokeWidth={1.5} />
            Warden &amp; hostel contacts
          </h2>
          <p className="text-sm text-[#4A5262] mt-1">
            {isAuthenticated
              ? "Call or message on WhatsApp to confirm room availability before visiting"
              : "Phone and WhatsApp numbers are protected and visible after student or parent log in"}
          </p>
        </div>
      </div>

      {list.length === 0 ? (
        <p className="text-sm text-[#6E7687]">No contacts listed yet.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {list.map((person) => {
            const fullPerson = isAuthenticated ? (person as Warden) : null;
            const cleanWa = fullPerson?.whatsapp
              ? fullPerson.whatsapp.replace(/[^0-9]/g, "")
              : "";

            return (
              <div
                key={person.id}
                className="p-4 rounded-xl bg-[#F7F5F0] border border-[rgba(22,27,38,0.08)] flex flex-col justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-medium text-[#161B26]">{person.name}</h3>
                    <span className="px-2 py-0.5 rounded-md text-xs font-mono capitalize bg-white border border-[rgba(22,27,38,0.08)] text-[#4A5262]">
                      {person.role}
                    </span>
                  </div>

                  {person.duty_timing && (
                    <p className="text-xs text-[#4A5262] flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#6E7687]" strokeWidth={1.5} />
                      Duty: {person.duty_timing}
                    </p>
                  )}

                  {person.languages && person.languages.length > 0 && (
                    <p className="text-xs text-[#4A5262] flex items-center gap-1.5">
                      <Languages className="w-3.5 h-3.5 text-[#6E7687]" strokeWidth={1.5} />
                      Languages: {person.languages.join(", ")}
                    </p>
                  )}
                </div>

                {isAuthenticated && fullPerson ? (
                  <div className="flex flex-wrap gap-2 pt-2 border-t border-[rgba(22,27,38,0.08)]">
                    {fullPerson.phone && (
                      <a
                        href={`tel:${fullPerson.phone}`}
                        onClick={() => logClick("call_click", person.name)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#0B1F4B] hover:bg-[#142C63] text-white text-xs font-medium transition-colors duration-150"
                      >
                        <Phone className="w-3.5 h-3.5" strokeWidth={1.5} />
                        Call warden
                      </a>
                    )}
                    {cleanWa && (
                      <a
                        href={`https://wa.me/${cleanWa}?text=${whatsappMessage}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => logClick("whatsapp_click", person.name)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-xs font-medium transition-colors duration-150"
                      >
                        <MessageCircle className="w-3.5 h-3.5" strokeWidth={1.5} />
                        WhatsApp warden
                      </a>
                    )}
                  </div>
                ) : (
                  <div className="pt-2 border-t border-[rgba(22,27,38,0.08)] flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 text-xs text-[#6E7687]">
                      <Lock className="w-3.5 h-3.5 text-[#6E7687]" strokeWidth={1.5} />
                      Phone &amp; WhatsApp hidden
                    </span>
                    <Link
                      href={`/login?redirect=/hostels/${hostelSlug}`}
                      className="px-3.5 py-1.5 rounded-lg bg-[#0B1F4B] hover:bg-[#142C63] text-white text-xs font-medium transition-colors duration-150"
                    >
                      Log in to view
                    </Link>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
