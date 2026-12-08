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

export default async function AdminEditHostelPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const profile = await getCurrentProfile();
  if (!profile || profile.role !== "admin") redirect("/login?redirect=/admin");

  const hostel = await getHostelByIdForEditor(id);
  if (!hostel) notFound();

  const [facilities, templates] = await Promise.all([
    getMasterFacilities(),
    getMenuTemplates(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/hostels"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4A5262] hover:text-[#161B26] mb-2 transition-colors duration-150"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
          Back to hostels
        </Link>
        <h1 className="text-2xl font-medium tracking-[-0.02em] text-[#161B26]">
          Edit hostel: {hostel.name}
        </h1>
      </div>

      <HostelWizard
        mode="admin"
        userId={profile.id}
        initialData={hostelToWizardData(hostel)}
        masterFacilities={facilities}
        menuTemplates={templates}
        redirectAfterSave="/admin/hostels"
      />
    </div>
  );
}
