import "@/styles/globals.css";
import type { AppProps } from "next/app";
import { SpeedInsights } from "@vercel/speed-insights/next";
import Navbar from "@/components/common/Navbar";
import Footer from "@/components/common/Footer";
import { useEffect } from "react";
import { useRouter } from "next/router";
import { IntlProvider } from "next-intl";
import enMessages from "@/messages/en.json";
import frMessages from "@/messages/fr.json";
import { Locale, locales } from "@/i18n/config";
const staticMessages: Record<Locale, typeof enMessages> = {
  en: enMessages,
  fr: frMessages,
};

export default function App({ Component, pageProps }: AppProps) {
  const router = useRouter();

  // Every page lives under /[locale]. The 404 page does not, so it reads the
  // first path segment instead, without any "#section" or "?query" after it.
  const segment = router.query.locale ?? router.asPath.split(/[/?#]/)[1];
  const locale: Locale =
    locales.find((candidate) => candidate === segment) ?? "en";

  const messages = pageProps.messages ?? staticMessages[locale];

  // The server sets <html lang>; keep it right when the language changes
  // without a page load.
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  useEffect(() => {
    // Add smooth scrolling for internal hash links
    const handleHashLinkClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      const link = target.closest("a");

      if (
        link &&
        link.href.includes("#") &&
        link.href.startsWith(window.location.origin)
      ) {
        const hash = link.href.split("#")[1];
        const element = document.getElementById(hash);

        if (element) {
          event.preventDefault();
          element.scrollIntoView({ behavior: "smooth" });

          // Update URL without full page reload
          window.history.pushState(
            null,
            "",
            `${window.location.pathname}#${hash}`,
          );
        }
      }
    };

    document.addEventListener("click", handleHashLinkClick);

    // Handle initial page load with hash
    if (router.asPath.includes("#")) {
      const hash = router.asPath.split("#")[1];
      setTimeout(() => {
        const element = document.getElementById(hash);
        if (element) {
          element.scrollIntoView({ behavior: "smooth" });
        }
      }, 100);
    }

    return () => {
      document.removeEventListener("click", handleHashLinkClick);
    };
  }, [router.asPath]);

  return (
    <IntlProvider
      messages={messages}
      locale={locale}
      timeZone="America/Toronto"
    >
      <Navbar />
      <main>
        <Component {...pageProps} />
      </main>
      <Footer />
      <SpeedInsights />
    </IntlProvider>
  );
}
