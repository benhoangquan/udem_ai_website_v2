import React from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { TextLink } from "@/components/ui/links";
import { CLUB_EMAIL, DISCORD_URL } from "@/data/links";

const JoinUsSection: React.FC = () => {
  const t = useTranslations("joinUs");
  const email = { href: `mailto:${CLUB_EMAIL}`, label: CLUB_EMAIL };
  const ways = [
    { key: "active", href: DISCORD_URL, label: t("discord") },
    { key: "executive", ...email },
    { key: "collab", ...email },
  ] as const;

  return (
    <section
      id="join"
      className="flex flex-wrap border-b border-navy/30 bg-sky"
    >
      <Image
        src="/images/home/group.jpg"
        alt={t("photo")}
        width={1800}
        height={1350}
        className="min-h-[clamp(300px,46vw,660px)] w-0 min-w-[min(100%,320px)] flex-[3_1_480px] object-cover object-[50%_70%]"
      />
      <div className="flex min-w-0 flex-[2_1_380px] flex-col justify-center gap-7 px-gutter py-[clamp(48px,5vw,80px)]">
        <h2 className="font-pixel text-section">{t("title")}</h2>
        <div>
          {ways.map((way) => (
            <div
              key={way.key}
              className="flex flex-col items-start gap-1 border-t border-navy/30 py-5"
            >
              <h3 className="text-2xl leading-tight">
                {t(`${way.key}.title`)}
              </h3>
              <p>{t(`${way.key}.description`)}</p>
              <TextLink href={way.href}>{way.label}</TextLink>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default JoinUsSection;
