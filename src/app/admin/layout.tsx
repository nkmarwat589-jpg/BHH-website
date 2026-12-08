import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/data/queries";
import { AdminNav } from "@/components/admin/AdminNav";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await getCurrentProfile();
  if (!profile) {
    redirect("/login?redirect=/admin");
  }
  if (profile.role !== "admin") {
    redirect("/");
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        <AdminNav />
        <div className="flex-1 w-full min-w-0">{children}</div>
      </div>
    </div>
  );
}
