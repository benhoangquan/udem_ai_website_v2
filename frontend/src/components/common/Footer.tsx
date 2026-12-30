import React from "react";
import { useLocale, useTranslations } from "next-intl";
import { SmartLink } from "@/components/ui/links";
import {
  CLUB_EMAIL,
  DISCORD_URL,
  INSTAGRAM_URL,
  LINKEDIN_URL,
} from "@/data/links";

const Footer: React.FC = () => {
  const t = useTranslations("footer");
  const locale = useLocale();

  const links = [
    { href: DISCORD_URL, label: "Discord" },
    { href: INSTAGRAM_URL, label: "Instagram" },
    { href: LINKEDIN_URL, label: "LinkedIn" },
    { href: `mailto:${CLUB_EMAIL}`, label: CLUB_EMAIL },
    { href: `/${locale}/about`, label: t("about") },
  ];

  return (
    <footer className="overflow-hidden bg-sky px-gutter pt-[clamp(40px,5vw,72px)]">
      <div className="flex flex-wrap justify-between gap-x-12 gap-y-4">
        <div className="flex flex-wrap gap-x-8 gap-y-1">
          {links.map((link) => (
            <SmartLink
              key={link.href}
              href={link.href}
              className="inline-flex min-h-11 items-center text-xl underline decoration-1 underline-offset-[5px] hover:decoration-2"
            >
              {link.label}
            </SmartLink>
          ))}
        </div>
        <p className="flex min-h-11 items-center">{t("tagline")}</p>
      </div>
      <p
        aria-hidden="true"
        className="-mb-[0.16em] -ml-[0.05em] mt-[clamp(24px,3vw,48px)] whitespace-nowrap text-[28.4vw] leading-[0.86] tracking-[-0.05em]"
      >
        UdeM AI
      </p>
    </footer>
  );
};

export default Footer;
