import { getMasterFacilities, getMenuTemplates } from "@/lib/data/queries";
import { AdminCatalogClient } from "@/components/admin/AdminCatalogClient";

export const dynamic = "force-dynamic";

export default async function AdminCatalogPage() {
  const [facilities, templates] = await Promise.all([
    getMasterFacilities(),
    getMenuTemplates(),
  ]);

  return (
    <AdminCatalogClient
      initialFacilities={facilities}
      initialTemplates={templates}
    />
  );
}
