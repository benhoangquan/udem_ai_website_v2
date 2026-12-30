import React from "react";
import { GetStaticProps, GetStaticPaths } from "next";
import { useTranslations } from "next-intl";
import { locales } from "@/i18n/config";
import { DISCORD_URL, INSTAGRAM_URL, LINKEDIN_URL } from "@/data/links";
import { LinkArrow, SmartLink, TextLink } from "@/components/ui/links";
import PageHero from "@/components/ui/PageHero";
import Seo from "@/components/ui/Seo";

const CONTACT_EMAIL = "anas.el-ghoudane@umontreal.ca";

const AboutPage: React.FC = () => {
  const t = useTranslations("about");
  const links = [
    { href: LINKEDIN_URL, label: t("linkedin") },
    { href: INSTAGRAM_URL, label: t("instagram") },
    { href: DISCORD_URL, label: t("discord") },
  ];

  return (
    <>
      <Seo title={t("title")} description={t("description1")} />
      <PageHero title={t("title")} description={t("description1")} />

      <div className="flex flex-wrap gap-x-16 gap-y-14 px-gutter py-section">
        <section className="min-w-0 flex-[1_1_320px]">
          <h2 className="mb-6 font-pixel text-section">{t("description2")}</h2>
          <ul className="divide-y divide-navy/20 border-y border-navy/20">
            {links.map((link) => (
              <li key={link.href}>
                <SmartLink
                  href={link.href}
                  className="row flex min-h-16 items-center justify-between gap-4 text-2xl"
                >
                  {link.label}
                  <LinkArrow href={link.href} />
                </SmartLink>
              </li>
            ))}
          </ul>
        </section>
        <section className="flex min-w-0 flex-[1_1_320px] flex-col items-start gap-4">
          <h2 className="font-pixel text-section">{t("contactTitle")}</h2>
          <p className="max-w-[480px] text-xl leading-[1.45]">
            {t("contactMessage")}
          </p>
          <TextLink href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</TextLink>
        </section>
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

export default AboutPage;
