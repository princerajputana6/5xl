import { NextResponse } from "next/server";
import { requireApiPermission } from "@/server/api-guard";
import {
  listVerificationCodes,
  upsertVerificationCode,
  bulkImportCodes,
} from "@/server/services/verification.service";

export async function GET() {
  const guard = await requireApiPermission("cms:write");
  if (!guard.ok) return guard.response;
  const rows = await listVerificationCodes();
  return NextResponse.json({ rows });
}

export async function POST(req: Request) {
  const guard = await requireApiPermission("cms:write");
  if (!guard.ok) return guard.response;

  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;

  // Bulk import: { bulk: "code,product,batch,mfg,expiry\n..." }
  if (typeof body.bulk === "string") {
    const count = await bulkImportCodes(body.bulk);
    return NextResponse.json({ ok: true, count });
  }

  const code = (body.code ?? "").toString().trim();
  if (!code) return NextResponse.json({ error: "Code is required." }, { status: 422 });

  const outcome = await upsertVerificationCode({
    code,
    productName: body.productName?.toString(),
    batchNumber: body.batchNumber?.toString(),
    mfgDate: body.mfgDate?.toString(),
    expiryDate: body.expiryDate?.toString(),
    isValid: body.isValid === undefined ? true : Boolean(body.isValid),
  });
  return NextResponse.json({ ok: true, outcome });
}
