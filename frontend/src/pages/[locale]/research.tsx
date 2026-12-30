import { GetStaticProps, GetStaticPaths } from "next";
import { useLocale, useTranslations } from "next-intl";
import { locales } from "@/i18n/config";
import { getResearch } from "@/services/contentService";
import { ResearchItem } from "@/types/content";
import { formatDate } from "@/lib/format";
import { TextLink } from "@/components/ui/links";
import ResearchGroupsSection from "@/components/main/ResearchGroupsSection";
import PageHero from "@/components/ui/PageHero";
import Seo from "@/components/ui/Seo";

export default function ResearchPage({
  research,
}: {
  research: ResearchItem[];
}) {
  const t = useTranslations("research");
  const locale = useLocale();

  return (
    <>
      <Seo title={t("title")} description={t("description")} />
      <PageHero title={t("title")} description={t("description")} />
      {research.length > 0 && (
        <div className="divide-y divide-navy/20 px-gutter py-section">
          {research.map((item) => (
            <article
              key={item.slug}
              className="flex flex-wrap gap-x-12 gap-y-4 py-[clamp(32px,4vw,56px)] first:pt-0 last:pb-0"
            >
              <div className="flex min-w-0 flex-[3_1_380px] flex-col items-start gap-4">
                <h2 className="text-name">{item.title}</h2>
                {item.summary && (
                  <p className="max-w-[600px] text-xl leading-[1.45]">
                    {item.summary}
                  </p>
                )}
                {item.link && <TextLink href={item.link}>{t("read")}</TextLink>}
              </div>
              <div className="flex min-w-0 flex-[2_1_320px] flex-col gap-2 pt-3">
                <p>
                  {[t(item.kind), item.venue, item.result]
                    .filter(Boolean)
                    .join(", ")}
                </p>
                <p>{item.authors.join(", ")}</p>
                <p className="text-slate">{formatDate(item.date, locale)}</p>
              </div>
            </article>
          ))}
        </div>
      )}
      <ResearchGroupsSection aside={research.length === 0 && t("empty")} />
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
