import React from "react";
import Link from "next/link";
import PageHero from "@/components/ui/PageHero";
import { ArrowLeft } from "@/components/ui/icons";

/** Page layout for a Markdown article: a blog post or meeting notes. */
const Article: React.FC<{
  back: { href: string; label: string };
  title: string;
  byline: string;
  html: string;
}> = ({ back, title, byline, html }) => (
  <article>
    <PageHero
      long
      title={title}
      description={byline}
      before={
        <Link
          href={back.href}
          className="inline-flex min-h-11 items-center gap-2 underline decoration-1 underline-offset-4 hover:decoration-2"
        >
          <ArrowLeft />
          {back.label}
        </Link>
      }
    />
    {/* Articles are Markdown files committed to this repo, so the HTML is trusted. */}
    <div
      className="post-body px-gutter py-section"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  </article>
);

export default Article;
