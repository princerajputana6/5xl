import { desc, eq, like } from "drizzle-orm";
import { db } from "@/server/db";
import { verificationCodes } from "@/server/schema";

export type VerifyResult =
  | {
      valid: true;
      productName: string | null;
      batchNumber: string | null;
      mfgDate: string | null;
      expiryDate: string | null;
    }
  | { valid: false };

/** Public: check a scratch/QR code and return its batch details if genuine. */
export async function verifyCode(rawCode: string): Promise<VerifyResult> {
  const code = rawCode.trim();
  if (!code) return { valid: false };
  const row = await db()
    .select()
    .from(verificationCodes)
    // codes are compared case-insensitively
    .where(eq(verificationCodes.code, code.toUpperCase()))
    .get();
  if (!row || !row.isValid) return { valid: false };
  return {
    valid: true,
    productName: row.productName ?? null,
    batchNumber: row.batchNumber ?? null,
    mfgDate: row.mfgDate ?? null,
    expiryDate: row.expiryDate ?? null,
  };
}

/* ------------------------------- admin ------------------------------- */

export type VerificationCodeRowDTO = {
  id: string;
  code: string;
  productName: string;
  batchNumber: string;
  mfgDate: string;
  expiryDate: string;
  isValid: boolean;
};

export async function listVerificationCodes(q?: string): Promise<VerificationCodeRowDTO[]> {
  const where = q?.trim() ? like(verificationCodes.code, `%${q.trim().toUpperCase()}%`) : undefined;
  const rows = await db()
    .select()
    .from(verificationCodes)
    .where(where)
    .orderBy(desc(verificationCodes.createdAt))
    .limit(500)
    .all();
  return rows.map((r) => ({
    id: r.id,
    code: r.code,
    productName: r.productName ?? "",
    batchNumber: r.batchNumber ?? "",
    mfgDate: r.mfgDate ?? "",
    expiryDate: r.expiryDate ?? "",
    isValid: Boolean(r.isValid),
  }));
}

export type VerificationCodeInput = {
  code: string;
  productName?: string;
  batchNumber?: string;
  mfgDate?: string;
  expiryDate?: string;
  isValid?: boolean;
};

/** Create or update (by code) one verification code. Returns "created" | "updated". */
export async function upsertVerificationCode(input: VerificationCodeInput): Promise<"created" | "updated"> {
  const code = input.code.trim().toUpperCase();
  if (!code) throw new Error("Code is required.");
  const values = {
    code,
    productName: input.productName?.trim() || null,
    batchNumber: input.batchNumber?.trim() || null,
    mfgDate: input.mfgDate?.trim() || null,
    expiryDate: input.expiryDate?.trim() || null,
    isValid: input.isValid ?? true,
  };
  const existing = await db()
    .select({ id: verificationCodes.id })
    .from(verificationCodes)
    .where(eq(verificationCodes.code, code))
    .get();
  if (existing) {
    await db().update(verificationCodes).set(values).where(eq(verificationCodes.id, existing.id));
    return "updated";
  }
  await db().insert(verificationCodes).values(values);
  return "created";
}

/** Bulk import codes (newline/CSV: code,product,batch,mfg,expiry). Returns the count. */
export async function bulkImportCodes(text: string): Promise<number> {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  let n = 0;
  for (const line of lines) {
    const [code, productName, batchNumber, mfgDate, expiryDate] = line.split(",").map((x) => x?.trim());
    if (!code) continue;
    await upsertVerificationCode({ code, productName, batchNumber, mfgDate, expiryDate });
    n++;
  }
  return n;
}

export async function deleteVerificationCode(id: string): Promise<void> {
  await db().delete(verificationCodes).where(eq(verificationCodes.id, id));
}
