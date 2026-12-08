export const PAGE_PATHS = {
  overview: "/",
  features: "/features",
  how: "/how-it-works",
  pricing: "/pricing",
  faq: "/faq",
  contact: "/contact",
} as const;

export type PageRoute = keyof typeof PAGE_PATHS | "notFound";

export function normalizePathname(pathname: string): string {
  const normalized = pathname.replace(/\/+$/, "");
  return normalized || "/";
}

export function routeForPath(pathname: string): PageRoute {
  const path = normalizePathname(pathname);
  const entry = Object.entries(PAGE_PATHS).find(([, routePath]) => routePath === path);
  return entry ? (entry[0] as keyof typeof PAGE_PATHS) : "notFound";
}

export function currentRoute(): PageRoute {
  const pathname = (globalThis as { location?: { pathname?: string } }).location?.pathname;
  return routeForPath(pathname ?? "/");
}
