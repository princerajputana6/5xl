"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft, GripVertical, ChevronUp, ChevronDown, Loader2 } from "lucide-react";
import type { CategoryProductRow } from "@/server/services/category.service";
import { Button } from "@/components/ui/button";
import { ProductImage } from "@/components/shop/product-image";
import { cn } from "@/lib/utils";

export function CategoryProductsOrder({
  categoryId,
  categoryName,
  products,
}: {
  categoryId: string;
  categoryName: string;
  products: CategoryProductRow[];
}) {
  const router = useRouter();
  const [items, setItems] = React.useState(products);
  const [dragIndex, setDragIndex] = React.useState<number | null>(null);
  const [pending, setPending] = React.useState(false);

  function move(i: number, dir: -1 | 1) {
    const t = i + dir;
    if (t < 0 || t >= items.length) return;
    setItems((arr) => {
      const next = [...arr];
      [next[i], next[t]] = [next[t], next[i]];
      return next;
    });
  }
  function reorder(from: number, to: number) {
    if (from === to) return;
    setItems((arr) => {
      const next = [...arr];
      const [m] = next.splice(from, 1);
      next.splice(to, 0, m);
      return next;
    });
  }

  async function save() {
    setPending(true);
    const res = await fetch(`/api/admin/categories/${categoryId}/product-order`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productIds: items.map((p) => p.id) }),
    });
    setPending(false);
    if (!res.ok) return toast.error("Could not save order.");
    toast.success("Product order saved.");
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <Link
        href="/admin/categories"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Back to categories
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold uppercase tracking-tight">
            Order products · {categoryName}
          </h1>
          <p className="text-sm text-muted-foreground">
            Drag or use the arrows to set the order products appear in this category (default
            “Relevance” sort). {items.length} product{items.length === 1 ? "" : "s"}.
          </p>
        </div>
        <Button onClick={save} disabled={pending}>
          {pending && <Loader2 className="mr-2 size-4 animate-spin" />}
          Save order
        </Button>
      </div>

      {items.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border p-10 text-center text-muted-foreground">
          No products in this category yet.
        </p>
      ) : (
        <ul className="space-y-2">
          {items.map((p, i) => (
            <li
              key={p.id}
              draggable
              onDragStart={() => setDragIndex(i)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragIndex !== null) reorder(dragIndex, i);
                setDragIndex(null);
              }}
              className={cn(
                "flex items-center gap-3 rounded-lg border bg-card p-2.5",
                dragIndex === i ? "border-primary shadow-md" : "border-border"
              )}
            >
              <span className="grid size-6 shrink-0 place-items-center text-xs font-semibold text-muted-foreground">
                {i + 1}
              </span>
              <GripVertical className="size-4 shrink-0 cursor-grab text-muted-foreground active:cursor-grabbing" />
              <span className="relative size-10 shrink-0 overflow-hidden rounded-md border border-border bg-muted">
                <ProductImage src={p.image} alt={p.name} fill sizes="40px" className="object-cover" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="line-clamp-1 text-sm font-medium">{p.name}</span>
                <span className="font-mono text-xs text-muted-foreground">{p.sku}</span>
              </span>
              <div className="flex shrink-0 gap-1">
                <Button variant="ghost" size="icon" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Up">
                  <ChevronUp className="size-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  disabled={i === items.length - 1}
                  onClick={() => move(i, 1)}
                  aria-label="Down"
                >
                  <ChevronDown className="size-4" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
