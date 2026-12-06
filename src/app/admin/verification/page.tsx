import type { Metadata } from "next";
import { requirePermission } from "@/lib/session";
import { listVerificationCodes } from "@/server/services/verification.service";
import { VerificationClient } from "@/components/admin/verification-client";

export const metadata: Metadata = { title: "Product Verification" };

export default async function AdminVerificationPage() {
  await requirePermission("cms:write");
  const rows = await listVerificationCodes();
  return <VerificationClient rows={rows} />;
}
