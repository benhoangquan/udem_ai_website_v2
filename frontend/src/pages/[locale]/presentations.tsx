import React, { useState } from "react";
import { GetStaticProps, GetStaticPaths } from "next";
import { useTranslations } from "next-intl";
import { locales } from "@/i18n/config";
import { Presentation, semesters } from "@/data/presentations";
import PageHero from "@/components/ui/PageHero";
import Seo from "@/components/ui/Seo";

/** Opens the PDF in a new tab, or saves it. */
const FileLinks: React.FC<{ item: Presentation; className?: string }> = ({
  item,
  className = "",
}) => {
  const t = useTranslations("presentations");
  const link =
    "inline-flex min-h-11 items-center underline decoration-1 underline-offset-4 hover:decoration-2";
  return (
    <div className={`flex gap-5 ${className}`}>
      <a
        href={item.link}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${t("open")}: ${item.title}`}
        className={link}
      >
        {t("open")}
      </a>
      <a
        href={item.link}
        download
        aria-label={`${t("download")}: ${item.title}`}
        className={link}
      >
        {t("download")}
      </a>
    </div>
  );
};

export default function PresentationsPage() {
  const t = useTranslations("presentations");
  const tTerm = useTranslations("terms");
  const [selected, setSelected] = useState<Presentation | undefined>(
    semesters[0]?.items[0],
  );

  return (
    <>
      <Seo title={t("title")} description={t("description")} />
      <PageHero title={t("title")} description={t("description")} />

      <div className="flex gap-12 px-gutter py-section">
        <div className="flex min-w-0 flex-1 flex-col gap-14 lg:max-w-[420px]">
          {semesters.map((semester) => (
            <section key={`${semester.term}-${semester.year}`}>
              <h2 className="mb-5 font-pixel text-[38px] leading-[1.1]">
                {tTerm(semester.term, { year: semester.year })}
              </h2>
              <ul className="divide-y divide-navy/20 border-y border-navy/20">
                {semester.items.map((item) => (
                  <li key={item.link}>
                    {/* Wide screens: pick the slides to preview. */}
                    <button
                      type="button"
                      onClick={() => setSelected(item)}
                      aria-pressed={selected?.link === item.link}
                      className="hidden w-full flex-col gap-1 px-4 py-5 text-left transition-colors hover:bg-lemon aria-pressed:bg-sky lg:flex"
                    >
                      <span>{t("week", { week: item.week })}</span>
                      <span className="text-2xl leading-tight">
                        {item.title}
                      </span>
                    </button>
                    {/* Small screens: phones show PDFs better in their own tab. */}
                    <div className="py-5 lg:hidden">
                      <p className="text-slate">
                        {t("week", { week: item.week })}
                      </p>
                      <p className="mt-1 text-2xl leading-tight">
                        {item.title}
                      </p>
                      <FileLinks item={item} />
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        {selected && (
          <div className="hidden min-w-0 flex-[2] flex-col lg:flex">
            <div className="flex items-center justify-between gap-6 bg-navy px-5 py-1.5 text-white">
              <p className="truncate">{selected.title}</p>
              <FileLinks item={selected} className="flex-none" />
            </div>
            <iframe
              src={`${selected.link}#toolbar=0`}
              loading="lazy"
              title={t("preview", { title: selected.title })}
              className="h-[72vh] min-h-[560px] w-full border border-t-0 border-navy/20"
            />
          </div>
        )}
      </div>
    </>
  );
}

export const getStaticPaths: GetStaticPaths = async () => {
  return {
    paths: locales.map((locale) => ({ params: { locale } })),
    fallback: false,
  };
};

export const getStaticProps: GetStaticProps = async ({ params }) => {
  const locale = params?.locale as string;
  const messages = (await import(`../../messages/${locale}.json`)).default;

  return {
    props: {
      messages,
    },
  };
};
