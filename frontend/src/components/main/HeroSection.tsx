import React from "react";
import { useLocale, useTranslations } from "next-intl";
import { ButtonLink, TextLink } from "@/components/ui/links";
import { DISCORD_URL } from "@/data/links";
import AsciiGlobe from "./AsciiGlobe";

const HeroSection: React.FC = () => {
  const t = useTranslations("hero");
  const locale = useLocale();

  return (
    <section className="overflow-hidden bg-sky">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-10 px-gutter pt-[clamp(32px,4vw,56px)]">
        <div className="flex min-w-0 flex-[1_1_500px] flex-col gap-7 pb-[clamp(0px,5vw,72px)]">
          <h1 className="text-balance font-pixel text-page">{t("title")}</h1>
          <p className="max-w-[480px] text-xl leading-[1.45]">
            {t("description")}
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <ButtonLink href={DISCORD_URL}>{t("discord")}</ButtonLink>
            <TextLink href={`/${locale}/projects`}>{t("projects")}</TextLink>
          </div>
        </div>
        <div className="mx-auto mb-[clamp(-150px,-9vw,-48px)]">
          <AsciiGlobe label={t("globe")} />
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
