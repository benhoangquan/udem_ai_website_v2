import Head from "next/head";
import Link from "next/link";
import { GetStaticProps, GetStaticPaths } from "next";
import { useTranslations } from "next-intl";
import { locales } from "@/i18n/config";
import { getPosts } from "@/services/contentService";
import { PostMeta } from "@/types/content";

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
      <Head>
        <title>{`${t("title")} | UdeM AI`}</title>
        <meta name="description" content={t("description")} />
      </Head>
      <main className="min-h-screen bg-cream pt-24 text-seth-coral">
        <div className="container mx-auto px-6 max-w-3xl py-16">
          <h1 className="text-5xl font-bold mb-4">{t("title")}</h1>
          <p className="text-xl text-seth-coral/80 mb-12">{t("description")}</p>
          {posts.length === 0 ? (
            <p className="text-2xl italic text-gray-600">{t("empty")}</p>
          ) : (
            <ul className="space-y-6">
              {posts.map((post) => (
                <li key={post.slug}>
                  <Link
                    href={`/${locale}/blog/${post.slug}`}
                    className="block bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow"
                  >
                    <p className="text-sm text-gray-600 mb-1">
                      {post.date} · {post.author}
                    </p>
                    <h2 className="text-2xl font-semibold mb-2">
                      {post.title}
                    </h2>
                    {post.summary && (
                      <p className="text-gray-800">{post.summary}</p>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>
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
