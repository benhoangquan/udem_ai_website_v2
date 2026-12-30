import React from "react";
import Head from "next/head";
import { GetStaticProps, GetStaticPaths } from "next";
import { useTranslations } from "next-intl";
import HeroSection from "@/components/main/HeroSection";
import MeetingsSection from "@/components/main/MeetingsSection";
import PhotoStrip from "@/components/main/PhotoStrip";
import ResearchGroupsSection from "@/components/main/ResearchGroupsSection";
import ProjectsSection from "@/components/main/ProjectsSection";
import ReadingSection from "@/components/main/ReadingSection";
import BlogSection from "@/components/main/BlogSection";
import JoinUsSection from "@/components/main/JoinUsSection";
import { TextLink } from "@/components/ui/links";
import {
  getMeetingNotes,
  getPosts,
  getProjects,
  getResearch,
} from "@/services/contentService";
import { MeetingNoteMeta, PostMeta, ProjectItem } from "@/types/content";
import { locales } from "@/i18n/config";

interface HomeProps {
  locale: string;
  hasResearch: boolean;
  notes: MeetingNoteMeta[];
  projects: ProjectItem[];
  latestPost: PostMeta | null;
}

export default function Home({
  locale,
  hasResearch,
  notes,
  projects,
  latestPost,
}: HomeProps) {
  const t = useTranslations("hero");
  const tResearch = useTranslations("research");

  return (
    <>
      <Head>
        <title>UdeM AI Club</title>
        <meta name="description" content={t("description")} />
        <meta property="og:title" content="UdeM AI Club" />
        <meta property="og:description" content={t("description")} />
        <meta
          name="keywords"
          content="UdeM, AI, Artificial Intelligence, Club, University of Montreal, Machine Learning, Deep Learning, Student Community, Montreal, Technology, Workshops, Events"
        />
      </Head>
      <HeroSection />
      <MeetingsSection notes={notes} />
      <PhotoStrip />
      <ResearchGroupsSection
        aside={
          hasResearch ? (
            <TextLink href={`/${locale}/research`}>{tResearch("all")}</TextLink>
          ) : (
            tResearch("empty")
          )
        }
      />
      <ProjectsSection projects={projects} />
      <ReadingSection />
      <BlogSection post={latestPost ?? undefined} />
      <JoinUsSection />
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
      locale,
      hasResearch: getResearch().length > 0,
      notes: getMeetingNotes(),
      projects: getProjects(locale).filter((p) => p.status === "active"),
      latestPost: getPosts(locale)[0] ?? null,
      messages,
    },
    revalidate: 60,
  };
};
