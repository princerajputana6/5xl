import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requirePermission } from "@/lib/session";
import { getCategoryProductsForAdmin } from "@/server/services/category.service";
import { CategoryProductsOrder } from "@/components/admin/category-products-order";

export const metadata: Metadata = { title: "Order products" };

export default async function CategoryProductsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requirePermission("cms:write");
  const { id } = await params;
  let data;
  try {
    data = await getCategoryProductsForAdmin(id);
  } catch {
    notFound();
  }
  return (
    <CategoryProductsOrder
      categoryId={id}
      categoryName={data.categoryName}
      products={data.products}
    />
  );
}
