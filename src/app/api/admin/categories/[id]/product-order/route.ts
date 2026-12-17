import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireApiPermission } from "@/server/api-guard";
import { setCategoryProductOrder } from "@/server/services/category.service";
import { AdminError } from "@/server/services/admin.service";

const schema = z.object({ productIds: z.array(z.string()).max(2000) });

/** PUT /api/admin/categories/[id]/product-order — save curated product order. */
export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const guard = await requireApiPermission("cms:write");
  if (!guard.ok) return guard.response;

  const { id } = await params;
  const parsed = schema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid order." }, { status: 422 });
  }

  try {
    await setCategoryProductOrder(id, parsed.data.productIds);
    revalidatePath("/products");
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AdminError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("[admin/categories/product-order] failed", err);
    return NextResponse.json({ error: "Could not save order." }, { status: 500 });
  }
}
