import React from "react";
import Head from "next/head";

const Seo: React.FC<{ title: string; description?: string }> = ({
  title,
  description,
}) => (
  <Head>
    <title>{`${title} | UdeM AI`}</title>
    {description && <meta name="description" content={description} />}
  </Head>
);

export default Seo;
