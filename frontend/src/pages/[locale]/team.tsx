import React from "react";
import Image from "next/image";
import { GetStaticProps, GetStaticPaths } from "next";
import { useTranslations } from "next-intl";
import { locales } from "@/i18n/config";
import { activeMembers, advisors, teamMembers } from "@/data/team";
import { ArrowUpRight } from "@/components/ui/icons";
import { SmartLink } from "@/components/ui/links";
import Seo from "@/components/ui/Seo";

const PeopleList: React.FC<{
  title: string;
  people: { name: string; linkedin: string }[];
}> = ({ title, people }) => {
  const t = useTranslations("members");
  return (
    <div className="min-w-0 flex-[1_1_320px]">
      <h2 className="mb-5 font-pixel text-[38px] leading-[1.1]">{title}</h2>
      <ul className="divide-y divide-navy/20 border-y border-navy/20">
        {people.map((person) => (
          <li key={person.name}>
            <SmartLink
              href={person.linkedin}
              aria-label={t("onLinkedIn", { name: person.name })}
              className="row flex min-h-14 items-center justify-between gap-4 text-xl"
            >
              {person.name}
              <ArrowUpRight />
            </SmartLink>
          </li>
        ))}
      </ul>
    </div>
  );
};

const TeamPage: React.FC = () => {
  const t = useTranslations("members");
  const tGroup = useTranslations("groups");
  const tDuty = useTranslations("duties");
  const tPhoto = useTranslations("joinUs");

  return (
    <>
      <Seo title={t("pageTitle")} description={t("metaDescription")} />

      <div className="flex flex-wrap items-stretch gap-y-8 bg-sky">
        <div className="flex min-w-0 flex-[1_1_480px] flex-col justify-end gap-6 px-gutter py-[clamp(40px,6vw,88px)]">
          <h1 className="text-balance font-pixel text-page">{t("title")}</h1>
          <p className="max-w-[460px] text-xl leading-[1.45]">
            {t("description")}
          </p>
        </div>
        <Image
          src="/images/home/group.jpg"
          alt={tPhoto("photo")}
          width={1800}
          height={1350}
          priority
          className="min-h-[clamp(280px,38vw,540px)] w-0 min-w-[min(100%,320px)] flex-[1_1_480px] object-cover object-[50%_74%]"
        />
      </div>

      <div className="px-gutter py-section">
        <ul className="divide-y divide-navy/20 border-y border-navy/20">
          {teamMembers.map((member) => (
            <li
              key={member.name}
              className="row flex flex-wrap items-center gap-x-8 gap-y-2 py-6"
            >
              <h2 className="min-w-0 flex-[3_1_420px] text-name">
                {member.name}
              </h2>
              <div className="min-w-0 flex-[2_1_260px]">
                <p className="text-xl leading-[1.35]">
                  {t(member.coPresident ? "coPresident" : "leadResearcher")}
                </p>
                <p className="text-slate">
                  {[
                    ...member.leads.map((key) => tGroup(key)),
                    ...member.duties.map((key) => tDuty(key)),
                  ].join(", ")}
                </p>
              </div>
              <div className="flex gap-5">
                <SmartLink
                  href={member.linkedin}
                  aria-label={t("onLinkedIn", { name: member.name })}
                  className="inline-flex min-h-11 items-center underline decoration-1 underline-offset-4 hover:decoration-2"
                >
                  LinkedIn
                </SmartLink>
                <SmartLink
                  href={member.github}
                  aria-label={t("onGitHub", { name: member.name })}
                  className="inline-flex min-h-11 items-center underline decoration-1 underline-offset-4 hover:decoration-2"
                >
                  GitHub
                </SmartLink>
              </div>
            </li>
          ))}
        </ul>

        <div className="flex flex-wrap gap-x-16 gap-y-14 pt-[clamp(56px,7vw,104px)]">
          <PeopleList title={t("activeTitle")} people={activeMembers} />
          <PeopleList title={t("advisorsTitle")} people={advisors} />
        </div>
      </div>
    </>
  );
};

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

export default TeamPage;
