import React from "react";

const Icon: React.FC<{ path: string; size?: number }> = ({
  path,
  size = 18,
}) => (
  <svg
    aria-hidden="true"
    width={size}
    height={size}
    viewBox="0 0 20 20"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    className="flex-none"
  >
    <path d={path} />
  </svg>
);

/** Leads to another page of this site. */
export const ArrowRight: React.FC<{ size?: number }> = ({ size }) => (
  <Icon path="M4 10h12M11 5l5 5-5 5" size={size} />
);

/** Leads off this site, or to a file. */
export const ArrowUpRight: React.FC<{ size?: number }> = ({ size }) => (
  <Icon path="M6 14 14 6M7 6h7v7" size={size} />
);

export const ArrowLeft: React.FC<{ size?: number }> = ({ size }) => (
  <Icon path="M16 10H4M9 5l-5 5 5 5" size={size} />
);
