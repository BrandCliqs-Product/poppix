import { AdminCategoriesClient } from "@/components/admin/AdminCategoriesClient";
import { requireSuperAdmin } from "@/services/session";

export default async function AdminCategoriesPage() {
  await requireSuperAdmin();
  return <AdminCategoriesClient />;
}
