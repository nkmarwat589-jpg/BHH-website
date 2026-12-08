import { getSiteSettings } from "@/lib/data/queries";
import { AdminSettingsClient } from "@/components/admin/AdminSettingsClient";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const settings = await getSiteSettings();
  return <AdminSettingsClient initialSettings={settings} />;
}
