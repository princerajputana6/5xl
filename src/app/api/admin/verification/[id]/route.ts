import { NextResponse } from "next/server";
import { requireApiPermission } from "@/server/api-guard";
import { deleteVerificationCode } from "@/server/services/verification.service";

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const guard = await requireApiPermission("cms:write");
  if (!guard.ok) return guard.response;
  const { id } = await params;
  await deleteVerificationCode(id);
  return NextResponse.json({ ok: true });
}
