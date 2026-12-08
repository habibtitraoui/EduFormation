/// <reference types="vitest/config" />
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import process from "node:process";
import { gzipSync } from "node:zlib";

import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { createElement, StrictMode, type ComponentType } from "react";
import { renderToString } from "react-dom/server";
import { ar } from "./src/content/ar.ts";
import { en } from "./src/content/en.ts";
import { fr } from "./src/content/fr.ts";
import { PAGE_PATHS } from "./src/lib/routes.ts";
import { createServer, defineConfig, loadEnv, type Plugin, type ResolvedConfig } from "vite";

/**
 * A production build needs the real canonical origin for its metadata.
 */
const REQUIRED_FOR_PRODUCTION = ["VITE_SITE_URL"] as const;

const DEV_DEFAULT_SITE_URL = "http://localhost:4173";

function trimTrailingSlash(value: string): string {
  return value.replace(/\/+$/, "");
}

/** Fails the production build when a required variable is missing. */
function environment(mode: string, isBuild: boolean): Record<string, string> {
  const env = loadEnv(mode, process.cwd(), "VITE_");

  if (isBuild) {
    const missing = REQUIRED_FOR_PRODUCTION.filter((key) => !env[key]?.trim());
    if (missing.length > 0) {
      throw new Error(
        `[eduformation-landing] Missing required environment variable(s): ${missing.join(", ")}. ` +
          "Set them in your host's environment (see .env.example).",
      );
    }
    for (const key of REQUIRED_FOR_PRODUCTION) {
      let url: URL;
      try {
        url = new URL(env[key]?.trim() ?? "");
      } catch {
        throw new Error(`[eduformation-landing] ${key} must be an absolute HTTP(S) URL.`);
      }
      if (!["http:", "https:"].includes(url.protocol) || url.username || url.password || url.search || url.hash) {
        throw new Error(`[eduformation-landing] ${key} must be an HTTP(S) URL without credentials, a query, or a fragment.`);
      }
      if (key === "VITE_SITE_URL" && url.pathname !== "/") {
        throw new Error("[eduformation-landing] VITE_SITE_URL must be the site's origin, without a path.");
      }
    }
  }

  return env;
}

/**
 * Emits robots.txt and sitemap.xml from VITE_SITE_URL, and resolves any
 * `%VITE_SITE_URL%` placeholder left in index.html (dev, or a build where the
 * variable is only known to this plugin).
 */
function siteMetadata(siteUrl: string): Plugin {
  const robots = `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`;

  const sitemapUrls = Object.values(PAGE_PATHS).map((path) => `  <url><loc>${siteUrl}${path}</loc><changefreq>monthly</changefreq></url>`).join("\n");
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls}
</urlset>
`;

  return {
    name: "eduformation-site-metadata",

    transformIndexHtml: {
      order: "pre",
      handler(html) {
        return html.replaceAll("%VITE_SITE_URL%", siteUrl);
      },
    },

    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url === "/robots.txt") {
          res.setHeader("Content-Type", "text/plain; charset=utf-8");
          res.end(robots);
          return;
        }
        if (req.url === "/sitemap.xml") {
          res.setHeader("Content-Type", "application/xml; charset=utf-8");
          res.end(sitemap);
          return;
        }
        next();
      });
    },

    generateBundle() {
      this.emitFile({ type: "asset", fileName: "robots.txt", source: robots });
      this.emitFile({ type: "asset", fileName: "sitemap.xml", source: sitemap });
    },
  };
}

/**
 * Pre-render every public route in all supported languages. Arabic is the
 * crawler/no-JS default; the head's locale script selects an inert localized
 * template before paint. React hydrates that same markup when its bundle loads.
 */
function prerenderRoutes(siteUrl: string): Plugin {
  let config: ResolvedConfig;
  return {
    name: "eduformation-prerender",
    apply: "build",
    configResolved(resolved) {
      config = resolved;
    },
    async closeBundle() {
      const server = await createServer({
        configFile: config.configFile,
        mode: config.mode,
        server: { middlewareMode: true },
        appType: "custom",
        logLevel: "silent",
      });
      try {
        const loaded: unknown = await server.ssrLoadModule("/src/App.tsx");
        const { default: App } = loaded as {
          default: ComponentType<{ initialLocale?: "en" | "fr" | "ar"; initialPath?: string }>;
        };
        const locales = ["en", "fr", "ar"] as const;
        const copyByLocale = { en, fr, ar };
        const routes = Object.entries(PAGE_PATHS) as [keyof typeof PAGE_PATHS, string][];
        const baseHtml = await readFile(resolve(config.root, config.build.outDir, "index.html"), "utf8");
        const fallback = /<div id="root">[\s\S]*?<\/div>/;
        const entry = /\n\s*<script type="module"[^>]+src="[^"]+"[^>]*><\/script>/;
        const buildYear = new Date().getFullYear();

        for (const [routeName, routePath] of routes) {
          const render = (initialLocale: (typeof locales)[number]) =>
            renderToString(createElement(StrictMode, null, createElement(App, { initialLocale, initialPath: routePath })));
          const rendered = Object.fromEntries(await Promise.all(locales.map(async (locale) => [locale, render(locale)])));
          const arabic = rendered.ar;
          const pageMetadata = (locale: (typeof locales)[number]) => {
            const copy = copyByLocale[locale];
            const labels = {
              overview: copy.meta.title,
              features: copy.nav.product,
              how: copy.how.title,
              pricing: copy.nav.pricing,
              faq: copy.nav.faq,
              contact: copy.footer.contact,
            };
            return {
              title: routeName === "overview" ? copy.meta.title : `${labels[routeName]} | EduFormation | H2D.dev`,
              description: copy.meta.description,
            };
          };
          const localized = (["en", "fr"] as const).map((locale) => {
            const metadata = pageMetadata(locale);
            return `
    <template id="prerender-${routeName}-${locale}">${rendered[locale]}</template>
    <script>
      (function () {
        var html = document.documentElement;
        if (html.lang !== "${locale}") return;
        var root = document.getElementById("root");
        var template = document.getElementById("prerender-${routeName}-${locale}");
        if (root && template && template.content) root.replaceChildren(template.content.cloneNode(true));
        document.title = ${JSON.stringify(metadata.title)};
        var description = document.querySelector('meta[name="description"]');
        if (description) description.setAttribute("content", ${JSON.stringify(metadata.description)});
        var ogTitle = document.querySelector('meta[property="og:title"]');
        if (ogTitle) ogTitle.setAttribute("content", ${JSON.stringify(metadata.title)});
        var twitterTitle = document.querySelector('meta[name="twitter:title"]');
        if (twitterTitle) twitterTitle.setAttribute("content", ${JSON.stringify(metadata.title)});
        var ogDescription = document.querySelector('meta[property="og:description"]');
        if (ogDescription) ogDescription.setAttribute("content", ${JSON.stringify(metadata.description)});
        var twitterDescription = document.querySelector('meta[name="twitter:description"]');
        if (twitterDescription) twitterDescription.setAttribute("content", ${JSON.stringify(metadata.description)});
        var canonical = document.querySelector('link[rel="canonical"]');
        if (canonical) canonical.setAttribute("href", ${JSON.stringify(`${siteUrl}${routePath}`)});
        var ogUrl = document.querySelector('meta[property="og:url"]');
        if (ogUrl) ogUrl.setAttribute("content", ${JSON.stringify(`${siteUrl}${routePath}`)});
        html.dataset.localeReady = "true";
      })();
    </script>`;
          }).join("");
          const staticRoot = `<div id="root" data-prerendered="true" data-route="${routeName}" data-build-year="${buildYear}">${arabic}</div>${localized}`;
          if (!fallback.test(baseHtml)) throw new Error("Could not find the static root to pre-render.");
          let output = baseHtml.replace(fallback, () => staticRoot);
          const arabicMetadata = pageMetadata("ar");
          const canonicalUrl = `${siteUrl}${routePath}`;
          output = output
            .replace(/<title>[\s\S]*?<\/title>/, `<title>${arabicMetadata.title}</title>`)
            .replace(/(<meta name="description" content=")[^"]*("\s*\/>)/, `$1${arabicMetadata.description}$2`)
            .replace(/(<link rel="canonical" href=")[^"]*("\s*\/>)/, `$1${canonicalUrl}$2`)
            .replace(/(<meta property="og:url" content=")[^"]*("\s*\/>)/, `$1${canonicalUrl}$2`)
            .replace(/(<meta property="og:title" content=")[^"]*("\s*\/>)/, `$1${arabicMetadata.title}$2`)
            .replace(/(<meta name="twitter:title" content=")[^"]*("\s*\/>)/, `$1${arabicMetadata.title}$2`)
            .replace(/(<meta property="og:description" content=")[^"]*("\s*\/>)/, `$1${arabicMetadata.description}$2`)
            .replace(/(<meta name="twitter:description" content=")[^"]*("\s*\/>)/, `$1${arabicMetadata.description}$2`);
          // Let static HTML and CSS paint before the hydration bundle on slow links.
          const entryTag = entry.exec(output)?.[0];
          if (entryTag) output = output.replace(entryTag, "").replace("</body>", `${entryTag}\n  </body>`);

          const outputPath = routeName === "overview"
            ? resolve(config.root, config.build.outDir, "index.html")
            : resolve(config.root, config.build.outDir, routePath.slice(1), "index.html");
          await mkdir(dirname(outputPath), { recursive: true });
          await writeFile(outputPath, output);
          const raw = (Buffer.byteLength(output) / 1000).toFixed(2);
          const gzip = (gzipSync(output).length / 1000).toFixed(2);
          config.logger.info(`Pre-rendered ${routePath}: ${raw} kB | gzip: ${gzip} kB`);
        }
      } finally {
        await server.close();
      }
    },
  };
}

export default defineConfig(({ mode, command }) => {
  const env = environment(mode, command === "build");
  const siteUrl = trimTrailingSlash((env.VITE_SITE_URL?.trim() || DEV_DEFAULT_SITE_URL));

  /**
   * `npm run dev` / `npm run preview` bind to localhost by default. Set
   * SITE_PREVIEW=1 when serving through a reverse proxy (tunnels, sandboxed
   * previews) so the host header check does not reject the proxied origin.
   */
  const proxied = process.env.SITE_PREVIEW === "1";
  const served = {
    host: proxied ? "0.0.0.0" : "127.0.0.1",
    allowedHosts: proxied ? (true as const) : undefined,
  };

  return {
    plugins: [react(), tailwindcss(), siteMetadata(siteUrl), prerenderRoutes(siteUrl)],
    server: { ...served, port: 5173 },
    preview: { ...served, port: 4173 },
    build: { target: "es2022", cssCodeSplit: false },
    test: {
      environment: "node",
      include: ["src/**/*.test.ts", "src/**/*.test.tsx"],
      restoreMocks: true,
    },
  };
});
