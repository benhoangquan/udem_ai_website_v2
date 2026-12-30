import React, { useState } from "react";
import { GetStaticProps, GetStaticPaths } from "next";
import { useLocale, useTranslations } from "next-intl";
import { locales } from "@/i18n/config";
import { getProjects } from "@/services/contentService";
import { ProjectItem } from "@/types/content";
import { researchGroups } from "@/data/team";
import { DISCORD_URL } from "@/data/links";
import { capitalize, numberWord } from "@/lib/format";
import { ButtonLink, TextLink } from "@/components/ui/links";
import PageHero from "@/components/ui/PageHero";
import Seo from "@/components/ui/Seo";

export default function ProjectsPage({
  projects,
}: {
  projects: ProjectItem[];
}) {
  const t = useTranslations("projects");
  const tGroup = useTranslations("groups");
  const locale = useLocale();
  const [filter, setFilter] = useState<string | null>(null);

  const active = projects.filter((p) => p.status === "active").length;
  const title = capitalize(
    t("title", {
      total: numberWord(projects.length, locale),
      active: numberWord(active, locale),
      completed: projects.length - active,
    }),
  );

  const filters = [
    { tag: null, label: t("allFilter"), count: projects.length },
    ...researchGroups.map(({ key, tag }) => ({
      tag,
      label: tGroup(key),
      count: projects.filter((p) => p.tags.includes(tag)).length,
    })),
  ].filter(({ count }) => count > 0);

  const shown = filter
    ? projects.filter((p) => p.tags.includes(filter))
    : projects;

  // Research groups first, in the reader's language, then the other tags.
  const topics = (project: ProjectItem) => [
    ...researchGroups
      .filter(({ tag }) => project.tags.includes(tag))
      .map(({ key }) => tGroup(key)),
    ...project.tags.filter((tag) => !researchGroups.some((g) => g.tag === tag)),
  ];

  return (
    <>
      <Seo title={t("pageTitle")} description={t("description")} />
      <PageHero title={title}>
        <div
          role="group"
          aria-label={t("filterLabel")}
          className="mt-2 flex flex-wrap gap-2"
        >
          {filters.map(({ tag, label, count }) => (
            <button
              key={label}
              type="button"
              onClick={() => setFilter(tag)}
              aria-pressed={filter === tag}
              className="min-h-11 rounded-lg border border-navy px-4 transition-colors hover:bg-navy/10 aria-pressed:bg-navy aria-pressed:text-white"
            >
              {label} {count}
            </button>
          ))}
        </div>
      </PageHero>

      <div className="divide-y divide-navy/20 px-gutter pb-section">
        {shown.map((project) => (
          <article
            key={project.slug}
            id={project.slug}
            className="flex flex-wrap gap-x-12 gap-y-4 py-[clamp(32px,4vw,56px)]"
          >
            <div className="flex min-w-0 flex-[3_1_380px] flex-col items-start gap-4">
              <h2 className="text-name">{project.title}</h2>
              {project.summary && (
                <p className="max-w-[600px] text-xl leading-[1.45]">
                  {project.summary}
                </p>
              )}
              {project.link && (
                <TextLink href={project.link}>{t("view")}</TextLink>
              )}
            </div>
            <dl className="grid min-w-0 flex-[2_1_320px] grid-cols-[minmax(88px,max-content)_minmax(0,1fr)] content-start gap-x-4 gap-y-2 pt-3 [&_dt]:text-slate">
              <dt>{t("status")}</dt>
              <dd>{t(project.status)}</dd>
              <dt>{t("lead")}</dt>
              <dd>{project.lead}</dd>
              {project.members.length > 0 && (
                <>
                  <dt>{t("members")}</dt>
                  <dd>{project.members.join(", ")}</dd>
                </>
              )}
              {project.tags.length > 0 && (
                <>
                  <dt>{t("topics")}</dt>
                  <dd>{topics(project).join(", ")}</dd>
                </>
              )}
            </dl>
          </article>
        ))}
      </div>

      <section className="flex flex-wrap items-center justify-between gap-x-12 gap-y-6 bg-navy px-gutter py-[clamp(48px,6vw,88px)] text-white">
        <h2 className="max-w-[720px] font-pixel text-section">
          {t("joinTitle")}
        </h2>
        <div className="flex max-w-[420px] flex-col items-start gap-4">
          <p className="text-mist">{t("joinDescription")}</p>
          <ButtonLink href={DISCORD_URL} tone="sky">
            {t("joinDiscord")}
          </ButtonLink>
        </div>
      </section>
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
  return { props: { messages, projects: getProjects(locale) } };
};
