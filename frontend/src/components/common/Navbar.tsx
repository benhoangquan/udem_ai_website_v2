import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { useLocale, useTranslations } from "next-intl";
import { useMenuToggle } from "@/hooks/useMenuToggle";
import { SmartLink } from "@/components/ui/links";
import { DISCORD_URL } from "@/data/links";
import MobileMenu from "./MobileMenu";
import LanguageToggle from "./LanguageToggle";

export interface NavItem {
  href: string;
  label: string;
  current: boolean;
}

const MENU_ID = "mobile-menu";

const Navbar: React.FC = () => {
  const t = useTranslations("nav");
  const locale = useLocale();
  const { pathname } = useRouter();
  const { isOpen, toggleMenu, closeMenu } = useMenuToggle();
  const menuButton = useRef<HTMLButtonElement>(null);

  const items: NavItem[] = (
    [
      ["projects", "/projects"],
      ["research", "/research"],
      ["team", "/team"],
      ["reading", "#resources"],
      ["meetings", "#meetings"],
      ["blog", "/blog"],
    ] as const
  ).map(([key, path]) => ({
    href: `/${locale}${path}`,
    label: t(key),
    current: pathname.startsWith(`/[locale]${path}`),
  }));

  useEffect(() => {
    if (!isOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      closeMenu();
      menuButton.current?.focus();
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [isOpen, closeMenu]);

  return (
    <div className="bg-sky">
      <header className="flex items-center justify-between gap-6 px-gutter py-4">
        <Link
          href={`/${locale}`}
          onClick={closeMenu}
          className="inline-flex min-h-11 items-center text-2xl tracking-[-0.01em]"
        >
          UdeM AI
        </Link>

        <nav aria-label={t("main")} className="hidden gap-7 nav:flex">
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={item.current ? "page" : undefined}
              className="inline-flex min-h-11 items-center underline-offset-[6px] hover:underline aria-[current]:underline"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <LanguageToggle />
          <SmartLink
            href={DISCORD_URL}
            className="hidden min-h-11 items-center whitespace-nowrap rounded-lg bg-navy px-[18px] text-white transition-opacity hover:opacity-85 nav:inline-flex"
          >
            {t("discord")}
          </SmartLink>
          <button
            ref={menuButton}
            type="button"
            onClick={toggleMenu}
            aria-expanded={isOpen}
            aria-controls={MENU_ID}
            className="inline-flex min-h-11 items-center rounded-lg bg-navy px-4 text-white nav:hidden"
          >
            {t("menu")}
          </button>
        </div>
      </header>

      {isOpen && (
        <MobileMenu
          id={MENU_ID}
          label={t("menu")}
          items={items}
          onNavigate={closeMenu}
        />
      )}
    </div>
  );
};

export default Navbar;
