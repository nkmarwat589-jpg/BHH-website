import type { Metadata } from "next";
import {
  getCurrentProfile,
  getMasterFacilities,
  getPublishedHostels,
  getUserFavouriteIds,
} from "@/lib/data/queries";
import { HostelsDirectoryClient } from "@/components/HostelsDirectoryClient";

export const metadata: Metadata = {
  title: "Hostels in Bannu",
  description:
    "Browse, filter, sort, and compare student hostels in Bannu City by monthly rent, seater type, electricity & solar backup, Wi-Fi, and mess plan.",
};

export const dynamic = "force-dynamic";

export default async function HostelsPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    area?: string;
    seater?: string;
    maxRent?: string;
    facility?: string;
  }>;
}) {
  const params = await searchParams;
  const [hostels, facilities, profile] = await Promise.all([
    getPublishedHostels(),
    getMasterFacilities(),
    getCurrentProfile(),
  ]);
  const favouriteIds = profile ? await getUserFavouriteIds(profile.id) : [];

  return (
    <HostelsDirectoryClient
      initialHostels={hostels}
      masterFacilities={facilities}
      favouriteIds={favouriteIds}
      isAuthenticated={Boolean(profile)}
      initialQuery={params.q ?? ""}
      initialArea={params.area ?? "all"}
      initialSeater={params.seater ?? "all"}
      initialMaxRent={params.maxRent ?? ""}
      initialFacility={params.facility ?? "all"}
    />
  );
}
