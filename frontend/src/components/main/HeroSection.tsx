import React from "react";
import { useLocale, useTranslations } from "next-intl";
import { ButtonLink, TextLink } from "@/components/ui/links";
import { DISCORD_URL } from "@/data/links";
import AsciiBrain from "./AsciiBrain";

const HeroSection: React.FC = () => {
  const t = useTranslations("hero");
  const locale = useLocale();

  return (
    <section className="overflow-hidden bg-sky">
      <div className="grid grid-cols-1 items-center gap-x-8 gap-y-8 px-gutter pb-8 pt-[clamp(24px,3.5vw,48px)] lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.25fr)]">
        <div className="flex min-w-0 flex-col gap-5">
          <div>
            <h1 className="font-pixel text-page">{t("title")}</h1>
            <p className="mt-3 text-[clamp(24px,2.8vw,36px)] font-bold leading-[1.12] tracking-[-0.025em]">
              {t("subtitle")}
            </p>
          </div>
          <p className="max-w-[460px] text-xl leading-[1.45]">
            {t("description")}
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-x-6 gap-y-3">
            <ButtonLink href={DISCORD_URL}>{t("discord")}</ButtonLink>
            <TextLink href={`/${locale}/projects`}>{t("projects")}</TextLink>
          </div>
        </div>
        <div className="min-w-0 w-full">
          <AsciiBrain />
        </div>
      </div>
      <div className="relative flex flex-wrap items-center justify-between gap-x-10 gap-y-3 bg-navy px-gutter py-6 text-white">
        <p className="text-[clamp(22px,2vw,28px)] leading-tight">{t("when")}</p>
        <p className="text-[clamp(22px,2vw,28px)] leading-tight">
          {t("where")}
        </p>
        <p className="max-w-[360px] text-mist">{t("changes")}</p>
      </div>
    </section>
  );
};

export default HeroSection;
