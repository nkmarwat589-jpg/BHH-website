import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import {
  getCurrentProfile,
  getMasterFacilities,
  getMenuTemplates,
} from "@/lib/data/queries";
import { HostelWizard } from "@/components/hostel-editor/HostelWizard";

export const dynamic = "force-dynamic";

export default async function OwnerNewHostelPage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login?redirect=/dashboard/owner/hostels/new");
  if (profile.role !== "owner" && profile.role !== "admin") {
    redirect("/dashboard/student");
  }

  const [facilities, templates] = await Promise.all([
    getMasterFacilities(),
    getMenuTemplates(),
  ]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div>
        <Link
          href="/dashboard/owner"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4A5262] hover:text-[#161B26] mb-2 transition-colors duration-150"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
          Back to owner dashboard
        </Link>
        <h1 className="text-2xl sm:text-3xl font-medium tracking-[-0.02em] text-[#161B26]">
          Submit a hostel
        </h1>
        <p className="text-sm text-[#4A5262] mt-1">
          New owner submissions go to <strong className="font-medium text-[#161B26]">Pending approval</strong> for admin review before appearing publicly.
        </p>
      </div>

      <HostelWizard
        mode="owner"
        userId={profile.id}
        masterFacilities={facilities}
        menuTemplates={templates}
        redirectAfterSave="/dashboard/owner"
      />
    </div>
  );
}
