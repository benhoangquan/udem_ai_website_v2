import Head from "next/head";
import { GetStaticProps, GetStaticPaths } from "next";
import { useTranslations } from "next-intl";
import { locales } from "@/i18n/config";
import { getProjects } from "@/services/contentService";
import { ProjectCard } from "@/components/research/Cards";
import { ProjectItem } from "@/types/content";

export default function ProjectsPage({
  projects,
}: {
  projects: ProjectItem[];
}) {
  const t = useTranslations("projects");

  return (
    <>
      <Head>
        <title>{`${t("title")} | UdeM AI`}</title>
        <meta name="description" content={t("description")} />
      </Head>
      <main className="min-h-screen bg-cream pt-24 text-seth-coral">
        <div className="container mx-auto px-6 max-w-5xl py-16">
          <h1 className="text-5xl font-bold mb-4">{t("title")}</h1>
          <p className="text-xl text-seth-coral/80 mb-12">{t("description")}</p>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((item) => (
              <ProjectCard key={item.slug} item={item} />
            ))}
          </div>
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
  return { props: { messages, projects: getProjects() } };
};
