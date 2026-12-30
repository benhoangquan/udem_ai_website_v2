import React from "react";

/** Blue band under the navigation, with the page title in the pixel font. */
const PageHero: React.FC<{
  title: string;
  description?: string;
  /** Shown above the title, for example a link back. */
  before?: React.ReactNode;
  /** Use for long titles, such as an article's. */
  long?: boolean;
  children?: React.ReactNode;
}> = ({ title, description, before, long = false, children }) => (
  <div className="flex flex-col items-start gap-6 bg-sky px-gutter pb-10 pt-[clamp(40px,6vw,88px)] md:pb-14">
    {before}
    <h1
      className={`max-w-[1000px] text-balance font-pixel ${long ? "text-section" : "text-page"}`}
    >
      {title}
    </h1>
    {description && (
      <p className="max-w-[600px] text-xl leading-[1.45]">{description}</p>
    )}
    {children}
  </div>
);

export default PageHero;
