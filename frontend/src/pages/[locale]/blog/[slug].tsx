import { GetStaticProps, GetStaticPaths } from "next";
import { useTranslations } from "next-intl";
import { locales } from "@/i18n/config";
import { getPost, getPosts } from "@/services/contentService";
import { Post } from "@/types/content";
import { formatDate } from "@/lib/format";
import Article from "@/components/common/Article";
import Seo from "@/components/ui/Seo";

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
      <Seo title={post.title} description={post.summary} />
      <Article
        back={{ href: `/${locale}/blog`, label: t("back") }}
        title={post.title}
        byline={`${formatDate(post.date, locale)}, ${post.author}`}
        html={post.html}
      />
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
