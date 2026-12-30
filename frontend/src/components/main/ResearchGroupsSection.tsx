import React from "react";
import { useLocale, useTranslations } from "next-intl";
import { leadsOf, researchGroups } from "@/data/team";
import { formatNames } from "@/lib/format";

/** Navy band listing each research group and who leads it. */
const ResearchGroupsSection: React.FC<{
  /** Shown beside the title: a note, or a link to finished work. */
  aside: React.ReactNode;
}> = ({ aside }) => {
  const t = useTranslations("groups");
  const locale = useLocale();

  return (
    <section
      id="research"
      className="flex flex-col gap-10 bg-navy px-gutter py-section text-white"
    >
      <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-4">
        <h2 className="font-pixel text-[32px] leading-[1.1]">{t("title")}</h2>
        <div className="text-mist">{aside}</div>
      </div>
      <ul>
        {researchGroups.map(({ key }) => (
          <li
            key={key}
            className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1 border-t border-white/25 py-5"
          >
            <span className="text-name">{t(key)}</span>
            <span className="text-xl text-mist">
              {formatNames(leadsOf(key), locale)}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default ResearchGroupsSection;
