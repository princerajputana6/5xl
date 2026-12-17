import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireApiPermission } from "@/server/api-guard";
import { listPages, upsertPage } from "@/server/services/page.service";

const schema = z.object({
  slug: z.string().trim().min(2),
  title: z.string().trim().min(2, "Title is required"),
  contentHtml: z.string().optional(),
  seoTitle: z.string().trim().optional(),
  seoDescription: z.string().trim().optional(),
  isPublished: z.boolean().optional(),
  originalSlug: z.string().trim().optional(),
});

export async function GET() {
  const guard = await requireApiPermission("cms:write");
  if (!guard.ok) return guard.response;
  const rows = await listPages();
  return NextResponse.json({ rows });
}

export async function POST(req: Request) {
  const guard = await requireApiPermission("cms:write");
  if (!guard.ok) return guard.response;
  const parsed = schema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid page." },
      { status: 422 }
    );
  }
  const { originalSlug, ...input } = parsed.data;
  const slug = await upsertPage(input, originalSlug);
  revalidatePath(`/${slug}`);
  if (originalSlug) revalidatePath(`/${originalSlug}`);
  return NextResponse.json({ ok: true, slug });
}
