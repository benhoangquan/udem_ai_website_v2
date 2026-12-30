import React from "react";
import Link from "next/link";
import type { NavItem } from "./Navbar";

interface Props {
  id: string;
  label: string;
  items: NavItem[];
  onNavigate: () => void;
}

/** Full-width list that opens under the header on small screens. */
const MobileMenu: React.FC<Props> = ({ id, label, items, onNavigate }) => (
  <nav
    id={id}
    aria-label={label}
    className="flex flex-col px-gutter pb-8 pt-2 nav:hidden"
  >
    {items.map((item) => (
      <Link
        key={item.href}
        href={item.href}
        aria-current={item.current ? "page" : undefined}
        onClick={onNavigate}
        className="flex min-h-14 items-center border-b border-navy/20 text-[32px] aria-[current]:underline aria-[current]:decoration-2 aria-[current]:underline-offset-8"
      >
        {item.label}
      </Link>
    ))}
  </nav>
);

export default MobileMenu;
