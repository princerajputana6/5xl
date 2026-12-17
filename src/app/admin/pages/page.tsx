import type { Metadata } from "next";
import { requirePermission } from "@/lib/session";
import { listPages } from "@/server/services/page.service";
import { PagesClient } from "@/components/admin/pages-client";

export const metadata: Metadata = { title: "Pages" };

export default async function AdminPagesPage() {
  await requirePermission("cms:write");
  const rows = await listPages();
  return <PagesClient rows={rows} />;
}
