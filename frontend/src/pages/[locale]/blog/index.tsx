import Link from "next/link";
import { GetStaticProps, GetStaticPaths } from "next";
import { useTranslations } from "next-intl";
import { locales } from "@/i18n/config";
import { getPosts } from "@/services/contentService";
import { PostMeta } from "@/types/content";
import { formatDate } from "@/lib/format";
import PageHero from "@/components/ui/PageHero";
import Seo from "@/components/ui/Seo";

export default function BlogIndex({
  posts,
  locale,
}: {
  posts: PostMeta[];
  locale: string;
}) {
  const t = useTranslations("blog");

  return (
    <>
      <Seo title={t("title")} description={t("description")} />
      <PageHero title={t("title")} description={t("description")} />
      <div className="px-gutter py-section">
        {posts.length === 0 ? (
          <p className="text-2xl text-slate">{t("empty")}</p>
        ) : (
          <ul className="divide-y divide-navy/20 border-y border-navy/20">
            {posts.map((post) => (
              <li key={post.slug}>
                <Link
                  href={`/${locale}/blog/${post.slug}`}
                  className="row flex flex-wrap items-baseline gap-x-16 gap-y-3 py-8"
                >
                  <span className="flex-[1_1_220px] text-slate">
                    {formatDate(post.date, locale)}
                    <br />
                    {post.author}
                  </span>
                  <span className="flex min-w-0 flex-[999_1_560px] flex-col gap-3">
                    <h2 className="text-name">{post.title}</h2>
                    {post.summary && (
                      <span className="text-xl">{post.summary}</span>
                    )}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}

export const getStaticPaths: GetStaticPaths = async () => ({
  paths: locales.map((locale) => ({ params: { locale } })),
  fallback: false,
});

export const getStaticProps: GetStaticProps = async ({ params }) => {
  const locale = params?.locale as string;
  const messages = (await import(`../../../messages/${locale}.json`)).default;
  return { props: { messages, locale, posts: getPosts(locale) } };
};
