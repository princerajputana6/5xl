import type { Metadata } from "next";
import { requirePermission } from "@/lib/session";
import { PageForm } from "@/components/admin/page-form";

export const metadata: Metadata = { title: "New page" };

export default async function AdminNewPagePage() {
  await requirePermission("cms:write");
  return <PageForm />;
}
