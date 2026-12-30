import React from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { useLocale, useTranslations } from "next-intl";

/** Links to the same page in the other language. */
const LanguageToggle: React.FC = () => {
  const t = useTranslations("nav");
  const { asPath } = useRouter();
  const other = useLocale() === "fr" ? "en" : "fr";

  // With localePrefix "always", every path starts with /en or /fr.
  const path = asPath.replace(/^\/(en|fr)(?=[/?#]|$)/, "").replace(/^\/$/, "");

  return (
    <Link
      href={`/${other}${path}`}
      hrefLang={other}
      aria-label={t("otherLanguage")}
      className="inline-flex min-h-11 min-w-11 items-center justify-center uppercase hover:underline hover:underline-offset-[6px]"
    >
      {other}
    </Link>
  );
};

export default LanguageToggle;
