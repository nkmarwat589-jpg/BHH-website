import React from "react";
import {
  Wifi,
  Sun,
  BatteryCharging,
  Zap,
  PlugZap,
  Utensils,
  Flame,
  Droplets,
  Snowflake,
  Shirt,
  Video,
  ShieldCheck,
  BookOpen,
  Moon,
  Car,
  Tv,
  Coffee,
  Sparkles,
  Check,
} from "lucide-react";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  wifi: Wifi,
  sun: Sun,
  "battery-charging": BatteryCharging,
  zap: Zap,
  "plug-zap": PlugZap,
  utensils: Utensils,
  flame: Flame,
  droplets: Droplets,
  snowflake: Snowflake,
  shirt: Shirt,
  video: Video,
  "shield-check": ShieldCheck,
  "book-open": BookOpen,
  moon: Moon,
  car: Car,
  tv: Tv,
  coffee: Coffee,
  sparkles: Sparkles,
};

export function FacilityIcon({
  iconKey,
  className = "w-4 h-4",
}: {
  iconKey: string;
  className?: string;
}) {
  const Icon = ICON_MAP[iconKey] ?? Check;
  return <Icon className={className} aria-hidden="true" />;
}
