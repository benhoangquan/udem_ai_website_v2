import React from "react";
import { useLocale, useTranslations } from "next-intl";
import { LinkArrow, SmartLink, TextLink } from "@/components/ui/links";
import { semesters } from "@/data/presentations";
import { formatDate } from "@/lib/format";
import { MeetingNoteMeta } from "@/types/content";

const ROWS = 3;

const MeetingsSection: React.FC<{ notes: MeetingNoteMeta[] }> = ({ notes }) => {
  const t = useTranslations("meetings");
  const tTerm = useTranslations("terms");
  const locale = useLocale();

  const slides = semesters.flatMap((semester) =>
    [...semester.items].reverse().map((item) => ({
      when: t("week", {
        term: tTerm(semester.term, { year: semester.year }),
        week: item.week,
      }),
      title: item.title,
      kind: t("slides"),
      href: item.link,
    })),
  );
  const rows = [
    ...notes.map((note) => ({
      when: formatDate(note.date, locale),
      title: note.title,
      kind: t("notes"),
      href: `/${locale}/meetings/${note.slug}`,
    })),
    ...slides,
  ].slice(0, ROWS);

  return (
    <section
      id="meetings"
      className="flex flex-wrap gap-x-16 gap-y-8 px-gutter py-section"
    >
      <div className="flex flex-[1_1_280px] flex-col items-start gap-4">
        <h2 className="font-pixel text-section">{t("title")}</h2>
        <p className="max-w-[320px] text-slate">{t("description")}</p>
        <TextLink href={`/${locale}/presentations`}>{t("all")}</TextLink>
      </div>
      <div className="min-w-0 flex-[999_1_560px] divide-y divide-navy/20 border-y border-navy/20">
        {rows.map((row) => (
          <SmartLink
            key={row.href}
            href={row.href}
            className="row flex flex-wrap items-baseline gap-x-6 gap-y-1 py-6"
          >
            <span className="flex-[0_0_176px] text-slate">{row.when}</span>
            <span className="min-w-0 flex-[1_1_280px] text-2xl leading-tight">
              {row.title}
            </span>
            <span className="inline-flex items-center gap-2">
              {row.kind}
              <LinkArrow href={row.href} />
            </span>
          </SmartLink>
        ))}
      </div>
    </section>
  );
};

export default MeetingsSection;
