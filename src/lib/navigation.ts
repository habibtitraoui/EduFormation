import type { Copy } from "../content/types";
import { PAGE_PATHS } from "./routes";

export type NavItem = {
  label: string;
  href: string;
};

/** Main destinations shared by the desktop and mobile navigation. */
export function sectionNav(t: Copy): NavItem[] {
  return [
    { label: t.nav.overview, href: PAGE_PATHS.overview },
    { label: t.nav.product, href: PAGE_PATHS.features },
    { label: t.how.title, href: PAGE_PATHS.how },
    { label: t.nav.pricing, href: PAGE_PATHS.pricing },
    { label: t.nav.faq, href: PAGE_PATHS.faq },
  ];
}
