import React from "react";
import { useTranslations } from "next-intl";
import { ButtonLink, LinkArrow, SmartLink } from "@/components/ui/links";
import { paperOfTheWeek, previousPapers } from "@/data/papers";

const LINE_WIDTHS = [100, 97, 100, 94, 99, 96, 100, 62];

/** Grey bars standing in for a paragraph. */
const TextLines: React.FC = () => (
  <div className="flex flex-col gap-[9px]">
    {LINE_WIDTHS.map((width, i) => (
      <span
        key={i}
        className="h-[7px] bg-[#DDE4EE]"
        style={{ width: `${width}%` }}
      />
    ))}
  </div>
);

/** The first page of the paper, running off the bottom of the section. */
const PaperPreview: React.FC = () => (
  <div className="flex h-[clamp(400px,38vw,540px)] w-full max-w-[500px] flex-col gap-5 overflow-hidden bg-white px-[clamp(24px,4vw,56px)] pt-[clamp(28px,4vw,56px)] shadow-[0_1px_2px_rgba(10,26,51,0.08),0_18px_48px_rgba(10,26,51,0.1)]">
    <p className="text-[15px] text-slate">arXiv:{paperOfTheWeek.arxivId}</p>
    <p className="text-center font-serif text-[clamp(28px,2.6vw,36px)] leading-[1.12]">
      {paperOfTheWeek.title}
    </p>
    <p className="text-center font-serif leading-[1.4]">
      {paperOfTheWeek.authors.join(", ")}
    </p>
    <div aria-hidden="true" className="px-[8%] pt-2">
      <TextLines />
    </div>
    <div aria-hidden="true" className="grid grid-cols-2 gap-5 pt-2">
      <TextLines />
      <div className="h-[180px] bg-sky" />
    </div>
  </div>
);

const ReadingSection: React.FC = () => {
  const t = useTranslations("resources");

  return (
    <section
      id="resources"
      className="flex flex-wrap items-end gap-x-20 gap-y-12 overflow-hidden bg-lemon px-gutter pt-section"
    >
      <div className="flex min-w-0 flex-[1_1_320px] justify-center">
        <PaperPreview />
      </div>
      <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-8 self-center pb-[clamp(56px,7vw,104px)]">
        <div className="flex flex-col items-start gap-5">
          <h2 className="font-pixel text-section">{t("title")}</h2>
          <p className="max-w-[440px]">
            {t("description", {
              authors: paperOfTheWeek.shortAuthors,
              year: String(paperOfTheWeek.year),
            })}
          </p>
          <ButtonLink href={paperOfTheWeek.link}>{t("read")}</ButtonLink>
        </div>
        <div>
          <h3 className="mb-3 text-xl leading-[1.3] text-slate">
            {t("previous")}
          </h3>
          <div className="divide-y divide-navy/20 border-y border-navy/20">
            {previousPapers.map((paper) => (
              <SmartLink
                key={paper.link}
                href={paper.link}
                className="flex items-center justify-between gap-4 py-4 hover:underline hover:decoration-1 hover:underline-offset-4"
              >
                <span className="flex flex-col gap-0.5">
                  <span className="text-xl leading-[1.3]">{paper.title}</span>
                  <span className="text-slate">{paper.authors}</span>
                </span>
                <LinkArrow href={paper.link} size={20} />
              </SmartLink>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ReadingSection;
