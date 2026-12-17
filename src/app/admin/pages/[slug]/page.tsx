import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requirePermission } from "@/lib/session";
import { getPageAdmin } from "@/server/services/page.service";
import { PageForm } from "@/components/admin/page-form";

export const metadata: Metadata = { title: "Edit page" };

export default async function AdminEditPagePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await requirePermission("cms:write");
  const { slug } = await params;
  const page = await getPageAdmin(slug);
  if (!page) notFound();
  return <PageForm page={page} />;
}
