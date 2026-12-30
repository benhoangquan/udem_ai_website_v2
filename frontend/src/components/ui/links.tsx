import React from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "./icons";

// Pages of this site start with "/" or "#". PDFs also start with "/" but open
// in a new tab like any other outside link.
const isPage = (href: string) => /^[/#]/.test(href) && !href.endsWith(".pdf");

type SmartLinkProps = React.AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
};

/** Uses the Next router inside the site and a new tab outside it. */
export const SmartLink: React.FC<SmartLinkProps> = ({ href, ...props }) => {
  if (isPage(href)) return <Link href={href} {...props} />;
  if (href.startsWith("mailto:")) return <a href={href} {...props} />;
  return <a href={href} target="_blank" rel="noopener noreferrer" {...props} />;
};

export const LinkArrow: React.FC<{ href: string; size?: number }> = ({
  href,
  size,
}) =>
  isPage(href) ? <ArrowRight size={size} /> : <ArrowUpRight size={size} />;

/** Solid button. "sky" is for navy backgrounds. */
export const ButtonLink: React.FC<{
  href: string;
  tone?: "navy" | "sky";
  children: React.ReactNode;
}> = ({ href, tone = "navy", children }) => (
  <SmartLink
    href={href}
    className={`inline-flex min-h-12 items-center justify-center gap-2.5 whitespace-nowrap rounded-lg px-5 transition-opacity hover:opacity-85 ${
      tone === "navy" ? "bg-navy text-white" : "bg-sky text-navy"
    }`}
  >
    {children}
    <LinkArrow href={href} />
  </SmartLink>
);

/** Underlined text link with an arrow. */
export const TextLink: React.FC<{
  href: string;
  children: React.ReactNode;
}> = ({ href, children }) => (
  <SmartLink
    href={href}
    className="inline-flex min-h-11 items-center gap-2 underline decoration-1 underline-offset-4 hover:decoration-2"
  >
    {children}
    <LinkArrow href={href} />
  </SmartLink>
);
