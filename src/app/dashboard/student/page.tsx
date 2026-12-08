import { redirect } from "next/navigation";
import {
  getCurrentProfile,
  getHostelsByIds,
  getUserFavouriteIds,
} from "@/lib/data/queries";
import { StudentDashboardClient } from "@/components/dashboard/StudentDashboardClient";

export const dynamic = "force-dynamic";

export default async function StudentDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const profile = await getCurrentProfile();
  if (!profile) {
    redirect("/login?redirect=/dashboard/student");
  }

  const params = await searchParams;
  const favIds = await getUserFavouriteIds(profile.id);
  const favouriteHostels = await getHostelsByIds(favIds);

  return (
    <StudentDashboardClient
      profile={profile}
      initialFavourites={favouriteHostels}
      initialTab={params.tab}
    />
  );
}
