import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireApiPermission } from "@/server/api-guard";
import { deletePage } from "@/server/services/page.service";

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const guard = await requireApiPermission("cms:write");
  if (!guard.ok) return guard.response;
  const { slug } = await params;
  await deletePage(slug);
  revalidatePath(`/${slug}`);
  return NextResponse.json({ ok: true });
}
