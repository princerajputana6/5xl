import { NextResponse } from "next/server";
import { verifyCode } from "@/server/services/verification.service";

/** POST /api/verify — public product authenticity check. { code } → result. */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { code?: string };
  const code = (body.code ?? "").toString();
  if (!code.trim()) {
    return NextResponse.json({ error: "Enter a code." }, { status: 400 });
  }
  const result = await verifyCode(code);
  return NextResponse.json(result);
}
