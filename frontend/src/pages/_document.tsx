import { Html, Head, Main, NextScript } from "next/document";
import { DocumentProps } from "next/document";

export default function Document({ __NEXT_DATA__ }: DocumentProps) {
  // The locale is the [locale] path segment, not Next's built-in i18n routing.
  const { locale = "en" } = __NEXT_DATA__.query;

  return (
    <Html lang={String(locale)}>
      <Head />
      <body className="antialiased">
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
