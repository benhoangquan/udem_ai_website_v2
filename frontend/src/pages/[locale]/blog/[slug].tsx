import Head from "next/head";
import Link from "next/link";
import { GetStaticProps, GetStaticPaths } from "next";
import { useTranslations } from "next-intl";
import { locales } from "@/i18n/config";
import { getPost, getPosts } from "@/services/contentService";
import { Post } from "@/types/content";

export default function BlogPost({
  post,
  locale,
}: {
  post: Post;
  locale: string;
}) {
  const t = useTranslations("blog");

  return (
    <>
      <Head>
        <title>{`${post.title} | UdeM AI`}</title>
        {post.summary && <meta name="description" content={post.summary} />}
      </Head>
      <main className="min-h-screen bg-cream pt-24 text-seth-coral">
        <article className="container mx-auto px-6 max-w-3xl py-16">
          <Link
            href={`/${locale}/blog`}
            className="font-bold underline hover:opacity-80"
          >
            ← {t("back")}
          </Link>
          <h1 className="text-5xl font-bold mt-6 mb-2">{post.title}</h1>
          <p className="text-gray-600 mb-10">
            {post.date} · {post.author}
          </p>
          {/* Posts are Markdown files committed to this repo, so the HTML is trusted. */}
          <div
            className="post-body"
            dangerouslySetInnerHTML={{ __html: post.html }}
          />
        </article>
      </main>
    </>
  );
}

export const getStaticPaths: GetStaticPaths = async () => ({
  paths: locales.flatMap((locale) =>
    getPosts(locale).map(({ slug }) => ({ params: { locale, slug } })),
  ),
  fallback: false,
});

export const getStaticProps: GetStaticProps = async ({ params }) => {
  const locale = params?.locale as string;
  const post = getPost(params?.slug as string, locale);
  if (!post) return { notFound: true };
  const messages = (await import(`../../../messages/${locale}.json`)).default;
  return { props: { messages, locale, post } };
};
