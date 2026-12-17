import { desc, eq } from "drizzle-orm";
import { db } from "@/server/db";
import { pages } from "@/server/schema";

export type PageDTO = {
  slug: string;
  title: string;
  contentHtml: string;
  seoTitle: string;
  seoDescription: string;
  isPublished: boolean;
};

export type PageInput = {
  slug: string;
  title: string;
  contentHtml?: string;
  seoTitle?: string;
  seoDescription?: string;
  isPublished?: boolean;
};

const slugify = (s: string) =>
  s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

/** Public read: a published page by slug. */
export async function getPublishedPage(slug: string): Promise<PageDTO | null> {
  const p = await db().select().from(pages).where(eq(pages.slug, slug)).get();
  if (!p || !p.isPublished) return null;
  return {
    slug: p.slug,
    title: p.title,
    contentHtml: p.contentHtml ?? "",
    seoTitle: p.seoTitle ?? "",
    seoDescription: p.seoDescription ?? "",
    isPublished: Boolean(p.isPublished),
  };
}

export async function listPages(): Promise<PageDTO[]> {
  const rows = await db().select().from(pages).orderBy(desc(pages.updatedAt)).all();
  return rows.map((p) => ({
    slug: p.slug,
    title: p.title,
    contentHtml: p.contentHtml ?? "",
    seoTitle: p.seoTitle ?? "",
    seoDescription: p.seoDescription ?? "",
    isPublished: Boolean(p.isPublished),
  }));
}

export async function getPageAdmin(slug: string): Promise<PageDTO | null> {
  const p = await db().select().from(pages).where(eq(pages.slug, slug)).get();
  if (!p) return null;
  return {
    slug: p.slug,
    title: p.title,
    contentHtml: p.contentHtml ?? "",
    seoTitle: p.seoTitle ?? "",
    seoDescription: p.seoDescription ?? "",
    isPublished: Boolean(p.isPublished),
  };
}

/** Create or update a page (keyed by slug). */
export async function upsertPage(input: PageInput, originalSlug?: string): Promise<string> {
  const slug = slugify(input.slug);
  const values = {
    slug,
    title: input.title.trim(),
    contentHtml: input.contentHtml ?? "",
    seoTitle: input.seoTitle?.trim() || null,
    seoDescription: input.seoDescription?.trim() || null,
    isPublished: input.isPublished ?? true,
  };
  // If the slug changed on an edit, remove the old row first.
  if (originalSlug && originalSlug !== slug) {
    await db().delete(pages).where(eq(pages.slug, originalSlug));
  }
  await db()
    .insert(pages)
    .values(values)
    .onConflictDoUpdate({
      target: pages.slug,
      set: {
        title: values.title,
        contentHtml: values.contentHtml,
        seoTitle: values.seoTitle,
        seoDescription: values.seoDescription,
        isPublished: values.isPublished,
      },
    });
  return slug;
}

export async function deletePage(slug: string): Promise<void> {
  await db().delete(pages).where(eq(pages.slug, slug));
}
