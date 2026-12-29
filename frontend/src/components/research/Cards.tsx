import React from "react";
import { useTranslations } from "next-intl";
import { ExternalLink } from "lucide-react";
import { ProjectItem, ResearchItem } from "@/types/content";

const Tag: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span className="bg-seth-coral/10 text-seth-coral px-3 py-1 rounded-full text-sm font-bold">
    {children}
  </span>
);

export const ResearchCard: React.FC<{ item: ResearchItem }> = ({ item }) => {
  const t = useTranslations("research");
  return (
    <article className="bg-white p-6 rounded-lg shadow-md text-seth-coral flex flex-col">
      <div className="flex flex-wrap gap-2 mb-3">
        <Tag>{t(item.kind)}</Tag>
        {item.result && <Tag>{item.result}</Tag>}
        <span className="text-sm text-gray-600 self-center">{item.date}</span>
      </div>
      <h3 className="text-2xl font-semibold mb-1">{item.title}</h3>
      {item.venue && <p className="font-bold mb-1">{item.venue}</p>}
      <p className="italic text-gray-600 mb-3">{item.authors.join(", ")}</p>
      {item.summary && <p className="text-gray-800 mb-4">{item.summary}</p>}
      {item.link && (
        <a
          href={item.link}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-bold underline hover:opacity-80 mt-auto pt-2"
        >
          {t("read")} <ExternalLink size={16} />
        </a>
      )}
    </article>
  );
};

export const ProjectCard: React.FC<{ item: ProjectItem }> = ({ item }) => {
  const t = useTranslations("projects");
  return (
    <article className="bg-white p-6 rounded-lg shadow-md text-seth-coral flex flex-col">
      <div className="flex flex-wrap gap-2 mb-3">
        <Tag>{t(item.status)}</Tag>
        {item.tags.map((tag) => (
          <Tag key={tag}>{tag}</Tag>
        ))}
      </div>
      <h3 className="text-2xl font-semibold mb-2">{item.title}</h3>
      {item.summary && <p className="text-gray-800 mb-4">{item.summary}</p>}
      <div className="mt-auto space-y-1">
        <p className="text-gray-700">
          <span className="font-bold text-seth-coral">{t("lead")}:</span>{" "}
          {item.lead}
        </p>
        {item.members.length > 0 && (
          <p className="text-gray-700">
            <span className="font-bold text-seth-coral">{t("members")}:</span>{" "}
            {item.members.join(", ")}
          </p>
        )}
        {item.link && (
          <a
            href={item.link}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-bold underline hover:opacity-80 pt-3"
          >
            {t("view")} <ExternalLink size={16} />
          </a>
        )}
      </div>
    </article>
  );
};
