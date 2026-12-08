import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import {
  getCurrentProfile,
  getHostelByIdForEditor,
  getMasterFacilities,
  getMenuTemplates,
} from "@/lib/data/queries";
import { hostelToWizardData } from "@/lib/data/hostel-mutations";
import { HostelWizard } from "@/components/hostel-editor/HostelWizard";

export const dynamic = "force-dynamic";

export default async function OwnerEditHostelPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const profile = await getCurrentProfile();
  if (!profile) redirect(`/login?redirect=/dashboard/owner/hostels/${id}`);

  const hostel = await getHostelByIdForEditor(id);
  if (!hostel) notFound();

  if (profile.role !== "admin" && hostel.owner_id !== profile.id) {
    redirect("/dashboard/owner");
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
          Edit hostel: {hostel.name}
        </h1>
      </div>

      <HostelWizard
        mode="owner"
        userId={profile.id}
        initialData={hostelToWizardData(hostel)}
        masterFacilities={facilities}
        menuTemplates={templates}
        redirectAfterSave="/dashboard/owner"
      />
    </div>
  );
}
