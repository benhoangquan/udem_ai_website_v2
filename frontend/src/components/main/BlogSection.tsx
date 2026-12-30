import React from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { ArrowRight } from "@/components/ui/icons";
import { formatDate } from "@/lib/format";
import { PostMeta } from "@/types/content";

/** The latest blog post. */
const BlogSection: React.FC<{ post?: PostMeta }> = ({ post }) => {
  const t = useTranslations("blog");
  const locale = useLocale();
  if (!post) return null;

  return (
    <section id="blog" className="px-gutter py-section">
      <Link
        href={`/${locale}/blog/${post.slug}`}
        className="row flex flex-wrap items-baseline gap-x-16 gap-y-3"
      >
        <span className="flex-[1_1_280px] text-slate">
          {t("latest", { date: formatDate(post.date, locale) })}
        </span>
        <span className="flex min-w-0 flex-[999_1_560px] flex-col gap-3">
          <span className="text-name">{post.title}</span>
          <span className="inline-flex items-center gap-2.5 text-xl">
            {post.summary ?? t("read")}
            <ArrowRight size={20} />
          </span>
        </span>
      </Link>
    </section>
  );
};

export default BlogSection;
