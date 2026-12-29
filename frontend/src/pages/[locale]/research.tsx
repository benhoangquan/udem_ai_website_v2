import Head from "next/head";
import { GetStaticProps, GetStaticPaths } from "next";
import { useTranslations } from "next-intl";
import { locales } from "@/i18n/config";
import { getResearch } from "@/services/contentService";
import { ResearchCard } from "@/components/research/Cards";
import { ResearchItem } from "@/types/content";

export default function ResearchPage({
  research,
}: {
  research: ResearchItem[];
}) {
  const t = useTranslations("research");

  return (
    <>
      <Head>
        <title>{`${t("title")} | UdeM AI`}</title>
        <meta name="description" content={t("description")} />
      </Head>
      <main className="min-h-screen bg-cream pt-24 text-seth-coral">
        <div className="container mx-auto px-6 max-w-4xl py-16">
          <h1 className="text-5xl font-bold mb-4">{t("title")}</h1>
          <p className="text-xl text-seth-coral/80 mb-12">{t("description")}</p>
          {research.length === 0 ? (
            <p className="text-2xl italic text-gray-600">{t("empty")}</p>
          ) : (
            <div className="grid gap-6">
              {research.map((item) => (
                <ResearchCard key={item.slug} item={item} />
              ))}
            </div>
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
  const messages = (await import(`../../messages/${locale}.json`)).default;
  return { props: { messages, research: getResearch() } };
};
