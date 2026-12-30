import React from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { TextLink } from "@/components/ui/links";
import { ProjectItem } from "@/types/content";

const ProjectsSection: React.FC<{ projects: ProjectItem[] }> = ({
  projects,
}) => {
  const t = useTranslations("projects");
  const locale = useLocale();

  return (
    <section
      id="projects"
      className="flex flex-col gap-10 px-gutter py-section"
    >
      <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-4">
        <h2 className="font-pixel text-section">{t("homeTitle")}</h2>
        <TextLink href={`/${locale}/projects`}>{t("all")}</TextLink>
      </div>
      <div className="divide-y divide-navy/20 border-y border-navy/20">
        {projects.map((project) => (
          <Link
            key={project.slug}
            href={`/${locale}/projects#${project.slug}`}
            className="row flex flex-wrap items-baseline gap-x-8 gap-y-2 py-7"
          >
            <span className="flex-[1_1_260px] text-[clamp(26px,2.3vw,32px)] leading-[1.15] tracking-[-0.01em]">
              {project.title}
            </span>
            <span className="min-w-0 flex-[2_1_320px] empty:hidden nav:empty:block">
              {project.summary}
            </span>
            <span className="flex-[0_1_220px] text-slate">
              {project.status === "completed"
                ? t("leadCompleted", { lead: project.lead })
                : project.lead}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default ProjectsSection;
