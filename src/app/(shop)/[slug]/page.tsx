import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublishedPage } from "@/server/services/page.service";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = await getPublishedPage(slug);
  if (!page) return { title: "Not found" };
  return {
    title: page.seoTitle || page.title,
    description: page.seoDescription || undefined,
  };
}

/** Generic CMS-driven content page (privacy, terms, shipping, contact, …). */
export default async function ContentPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = await getPublishedPage(slug);
  if (!page) notFound();

  return (
    <div className="container-5xl py-10 md:py-14">
      <article className="mx-auto max-w-3xl">
        <h1 className="font-display text-3xl font-extrabold uppercase tracking-tight md:text-4xl">
          {page.title}
        </h1>
        {page.contentHtml ? (
          <div
            className="blog-content mt-6"
            dangerouslySetInnerHTML={{ __html: page.contentHtml }}
          />
        ) : (
          <p className="mt-6 text-muted-foreground">This page has no content yet.</p>
        )}
      </article>
    </div>
  );
}
