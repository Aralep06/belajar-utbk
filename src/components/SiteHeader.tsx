import Link from "next/link";
import { SITE_NAME } from "@/config/site";
import { SUBTESTS } from "@/config/subtests";
import { NavLink } from "@/components/NavLink";
import { UserMenu } from "@/auth/components/UserMenu";

const MAIN_NAV = [
  { href: "/", label: "Beranda" },
  { href: "/tryout", label: "Tryout" },
  { href: "/soal-snbt", label: "Soal SNBT" },
  { href: "/informasi", label: "Informasi" },
  { href: "/rencana", label: "Rencana" },
  { href: "/bank-kesalahan", label: "Bank kesalahan" },
  { href: "/bookmark", label: "Bookmark" },
  { href: "/pengaturan", label: "Pengaturan" },
];

export function SiteHeader() {
  return (
    <header className="site-chrome no-print sticky top-0 z-30 border-b border-line bg-paper/90 backdrop-blur">
      <a href="#konten" className="sr-only focus:not-sr-only focus:absolute focus:m-2 focus:rounded focus:bg-surface focus:p-2">
        Lewati ke konten
      </a>
      <div className="mx-auto flex max-w-5xl items-center gap-4 px-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-bold tracking-tight">
          <span aria-hidden className="grid size-8 place-items-center rounded-lg bg-brand font-serif text-lg text-brand-ink">
            B
          </span>
          <span className="whitespace-nowrap text-lg">{SITE_NAME}</span>
        </Link>
        <nav aria-label="Menu utama" className="ml-auto hidden lg:block">
          <ul className="flex gap-0.5 text-sm">
            {MAIN_NAV.map((n) => (
              <li key={n.href}>
                <NavLink href={n.href} exact={n.href === "/"}>
                  {n.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <details className="relative ml-auto lg:hidden">
          <summary className="cursor-pointer list-none rounded-lg border border-line px-3 py-1.5 text-sm font-semibold">
            Menu
          </summary>
          <nav aria-label="Menu utama" className="absolute right-0 mt-2 w-52 rounded-xl border border-line bg-surface p-2 shadow-lg">
            <ul className="flex flex-col text-sm">
              {MAIN_NAV.map((n) => (
                <li key={n.href}>
                  <NavLink href={n.href} exact={n.href === "/"} block>
                    {n.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        </details>
        <UserMenu />
      </div>
      <nav aria-label="Subtes" className="mx-auto max-w-5xl overflow-x-auto px-4 pb-2">
        <ul className="flex gap-1.5 text-sm">
          {SUBTESTS.map((s) => (
            <li key={s.id}>
              <NavLink href={`/subtes/${s.id}`} chip title={s.name}>
                {s.shortName}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
