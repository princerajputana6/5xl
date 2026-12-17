"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import type { PageDTO } from "@/server/services/page.service";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { RichTextEditor } from "@/components/admin/rich-text-editor";

const slugify = (s: string) =>
  s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

export function PageForm({ page }: { page?: PageDTO }) {
  const router = useRouter();
  const editing = Boolean(page);

  const [title, setTitle] = React.useState(page?.title ?? "");
  const [slug, setSlug] = React.useState(page?.slug ?? "");
  const [slugTouched, setSlugTouched] = React.useState(editing);
  const [contentHtml, setContentHtml] = React.useState(page?.contentHtml ?? "");
  const [seoTitle, setSeoTitle] = React.useState(page?.seoTitle ?? "");
  const [seoDescription, setSeoDescription] = React.useState(page?.seoDescription ?? "");
  const [isPublished, setIsPublished] = React.useState(page?.isPublished ?? true);
  const [pending, setPending] = React.useState(false);

  function onTitle(v: string) {
    setTitle(v);
    if (!slugTouched) setSlug(slugify(v));
  }

  async function save() {
    if (title.trim().length < 2) return toast.error("Title is required.");
    if (slug.trim().length < 2) return toast.error("Slug is required.");
    setPending(true);
    const res = await fetch("/api/admin/pages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        slug,
        title: title.trim(),
        contentHtml,
        seoTitle: seoTitle.trim() || undefined,
        seoDescription: seoDescription.trim() || undefined,
        isPublished,
        originalSlug: editing ? page!.slug : undefined,
      }),
    });
    const data = await res.json().catch(() => ({}));
    setPending(false);
    if (!res.ok) return toast.error(data.error ?? "Could not save page.");
    toast.success("Page saved.");
    router.push("/admin/pages");
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-extrabold uppercase tracking-tight">
          {editing ? "Edit page" : "New page"}
        </h1>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => router.push("/admin/pages")}>
            Cancel
          </Button>
          <Button onClick={save} disabled={pending}>
            {pending && <Loader2 className="mr-2 size-4 animate-spin" />}
            Save
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label>Title</Label>
            <Input value={title} onChange={(e) => onTitle(e.target.value)} placeholder="Privacy Policy" />
          </div>
          <div className="space-y-1.5">
            <Label>URL slug</Label>
            <Input
              value={slug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(slugify(e.target.value));
              }}
              className="font-mono"
            />
            <p className="text-xs text-muted-foreground">
              Lives at <span className="font-mono">/{slug || "…"}</span> — matches the footer link.
            </p>
          </div>
          <div className="space-y-1.5">
            <Label>Content</Label>
            <RichTextEditor value={contentHtml} onChange={setContentHtml} />
          </div>
        </div>

        <div className="space-y-4">
          <div className="space-y-1.5 rounded-xl border border-border p-4">
            <label className="flex items-center gap-2 text-sm">
              <Checkbox checked={isPublished} onCheckedChange={(v) => setIsPublished(v === true)} />
              Published
            </label>
          </div>
          <div className="space-y-3 rounded-xl border border-border p-4">
            <p className="text-sm font-semibold">SEO</p>
            <div className="space-y-1.5">
              <Label>Meta title</Label>
              <Input value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Meta description</Label>
              <textarea
                value={seoDescription}
                onChange={(e) => setSeoDescription(e.target.value)}
                rows={3}
                className="w-full rounded-md border border-input bg-background p-2 text-sm"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
