"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, ExternalLink, Loader2 } from "lucide-react";
import type { PageDTO } from "@/server/services/page.service";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function PagesClient({ rows }: { rows: PageDTO[] }) {
  const router = useRouter();
  const [deleting, setDeleting] = React.useState<string | null>(null);

  async function remove(slug: string, title: string) {
    if (!confirm(`Delete "${title}"? This cannot be undone.`)) return;
    setDeleting(slug);
    const res = await fetch(`/api/admin/pages/${slug}`, { method: "DELETE" });
    setDeleting(null);
    if (!res.ok) return toast.error("Could not delete page.");
    toast.success("Page deleted.");
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-extrabold uppercase tracking-tight">Pages</h1>
          <p className="text-sm text-muted-foreground">
            Editable content pages — About, Privacy Policy, Terms, Shipping, Contact and any other
            footer page. The slug matches the footer link (e.g. <span className="font-mono">/privacy</span>).
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/pages/new">
            <Plus className="mr-1 size-4" /> New page
          </Link>
        </Button>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-12 text-center text-muted-foreground">
          No pages yet. Create About, Privacy Policy, Terms, etc.
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-border">
          <table className="w-full text-sm">
            <thead className="bg-muted/60 text-left">
              <tr>
                <th className="px-4 py-3 font-semibold">Title</th>
                <th className="px-4 py-3 font-semibold">URL</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.slug} className="border-t border-border">
                  <td className="px-4 py-3 font-medium">{p.title}</td>
                  <td className="px-4 py-3 font-mono text-muted-foreground">/{p.slug}</td>
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-xs font-medium",
                        p.isPublished ? "bg-success/15 text-success" : "bg-muted text-muted-foreground"
                      )}
                    >
                      {p.isPublished ? "published" : "draft"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      {p.isPublished && (
                        <Button asChild variant="ghost" size="icon" aria-label="View">
                          <Link href={`/${p.slug}`} target="_blank">
                            <ExternalLink className="size-4" />
                          </Link>
                        </Button>
                      )}
                      <Button asChild variant="ghost" size="icon" aria-label="Edit">
                        <Link href={`/admin/pages/${p.slug}`}>
                          <Pencil className="size-4" />
                        </Link>
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive hover:text-destructive"
                        onClick={() => remove(p.slug, p.title)}
                        disabled={deleting === p.slug}
                        aria-label="Delete"
                      >
                        {deleting === p.slug ? (
                          <Loader2 className="size-4 animate-spin" />
                        ) : (
                          <Trash2 className="size-4" />
                        )}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
