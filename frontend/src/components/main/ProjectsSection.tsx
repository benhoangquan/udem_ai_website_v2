import React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { ProjectCard, ResearchCard } from "@/components/research/Cards";
import { PostMeta, ProjectItem, ResearchItem } from "@/types/content";

interface Props {
  locale: string;
  research: ResearchItem[];
  projects: ProjectItem[];
  posts: PostMeta[];
}

// Homepage preview of the research, projects, and blog pages.
const ProjectsSection: React.FC<Props> = ({
  locale,
  research,
  projects,
  posts,
}) => {
  const tr = useTranslations("research");
  const tp = useTranslations("projects");
  const tb = useTranslations("blog");

  return (
    <div id="projects" className="bg-cream py-16 text-seth-coral scroll-mt-24">
      <div className="container mx-auto px-6 max-w-5xl space-y-16">
        <section>
          <h2 className="text-4xl font-bold mb-8">{tr("title")}</h2>
          {research.length === 0 ? (
            <p className="text-xl italic text-gray-600">{tr("empty")}</p>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              {research.slice(0, 4).map((item) => (
                <ResearchCard key={item.slug} item={item} />
              ))}
            </div>
          )}
          <Link
            href={`/${locale}/research`}
            className="inline-block mt-6 font-bold underline hover:opacity-80"
          >
            {tr("seeAll")}
          </Link>
        </section>

        <section>
          <h2 className="text-4xl font-bold mb-8">{tp("title")}</h2>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {projects.slice(0, 6).map((item) => (
              <ProjectCard key={item.slug} item={item} />
            ))}
          </div>
          <Link
            href={`/${locale}/projects`}
            className="inline-block mt-6 font-bold underline hover:opacity-80"
          >
            {tp("seeAll")}
          </Link>
        </section>

        <section>
          <h2 className="text-4xl font-bold mb-8">{tb("title")}</h2>
          {posts.length === 0 ? (
            <p className="text-xl italic text-gray-600">{tb("empty")}</p>
          ) : (
            <div className="grid gap-6">
              {posts.slice(0, 3).map((post) => (
                <Link
                  key={post.slug}
                  href={`/${locale}/blog/${post.slug}`}
                  className="block bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow"
                >
                  <p className="text-sm text-gray-600 mb-1">
                    {post.date} · {post.author}
                  </p>
                  <h3 className="text-2xl font-semibold mb-2">{post.title}</h3>
                  {post.summary && (
                    <p className="text-gray-800">{post.summary}</p>
                  )}
                </Link>
              ))}
            </div>
          )}
          <Link
            href={`/${locale}/blog`}
            className="inline-block mt-6 font-bold underline hover:opacity-80"
          >
            {tb("seeAll")}
          </Link>
        </section>
      </div>
    </div>
  );
};

export default ProjectsSection;
