"use client";

import { useEffect } from "react";

export function HostelViewTracker({ hostelId }: { hostelId: string }) {
  useEffect(() => {
    fetch("/api/analytics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ event_type: "hostel_view", hostel_id: hostelId }),
    }).catch(() => {});
  }, [hostelId]);

  return null;
}
