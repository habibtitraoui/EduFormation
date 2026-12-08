import { ArrowUpRight } from "lucide-react";

import { useLocale } from "../lib/locale";
import { sectionNav } from "../lib/navigation";
import { routeForPath, PAGE_PATHS, type PageRoute } from "../lib/routes";

import { LocaleSwitcher } from "./LocaleSwitcher";
import { MobileMenu } from "./MobileMenu";
import { ThemeToggle } from "./ThemeToggle";
import { Wordmark } from "./Wordmark";
import { ButtonLink } from "./ui";

export function SiteHeader({ currentPage }: { currentPage: PageRoute }) {
  const { t } = useLocale();

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-panel">
      <div className="mx-auto grid min-h-18 w-full max-w-page grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-5 md:px-10 xl:grid-cols-[minmax(max-content,1fr)_auto_minmax(max-content,1fr)] xl:gap-5 xl:px-8">
        <a href={PAGE_PATHS.overview} className="w-fit rounded-control"><Wordmark /></a>

        <nav aria-label={t.nav.sectionLabel} className="hidden items-center gap-1 xl:flex">
          {sectionNav(t).map((item) => {
            const isActive = currentPage === routeForPath(item.href);
            return (
              <a
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`rounded-control px-2.5 py-2 text-body-sm font-medium transition-colors duration-150 hover:bg-accent-soft hover:text-accent ${isActive ? "bg-accent-soft text-accent" : "text-fg"}`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center justify-self-end gap-2">
          <LocaleSwitcher className="hidden md:block" />
          <ThemeToggle />
          <ButtonLink href={`${PAGE_PATHS.contact}#contact-form`} size="sm" className="hidden whitespace-nowrap sm:inline-flex">
            {t.hero.ctaPrimary}<ArrowUpRight className="size-3.5 shrink-0 rtl:-scale-x-100" aria-hidden="true" />
          </ButtonLink>
          <MobileMenu currentPage={currentPage} />
        </div>
      </div>
    </header>
  );
}
