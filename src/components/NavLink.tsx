"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export function NavLink({
  href,
  children,
  exact = false,
  block = false,
  chip = false,
  title,
}: {
  href: string;
  children: ReactNode;
  exact?: boolean;
  block?: boolean;
  chip?: boolean;
  title?: string;
}) {
  const path = usePathname();
  const active = exact ? path === href : path === href || path.startsWith(`${href}/`);
  const base = chip
    ? "inline-block rounded-full border px-3 py-1 font-semibold"
    : block
      ? "block rounded-lg px-3 py-1.5"
      : "inline-block whitespace-nowrap rounded-lg px-2.5 py-1.5";
  const tone = chip
    ? active
      ? "border-brand bg-brand text-brand-ink"
      : "border-line hover:border-brand"
    : active
      ? "bg-brand-soft font-semibold text-brand"
      : "hover:bg-surface-2";
  return (
    <Link href={href} title={title} aria-current={active ? "page" : undefined} className={`${base} ${tone}`}>
      {children}
    </Link>
  );
}
