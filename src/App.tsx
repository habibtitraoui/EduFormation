import { useEffect } from "react";

import type { Locale } from "./content/types";

import { SiteFooter } from "./components/SiteFooter";
import { SiteHeader } from "./components/SiteHeader";
import { ButtonLink } from "./components/ui";
import { LocaleProvider, useLocale } from "./lib/locale";
import { routeForPath } from "./lib/routes";
import { ThemeProvider } from "./lib/theme";
import { Administration } from "./sections/Administration";
import { CapabilityStrip } from "./sections/CapabilityStrip";
import { Certificates } from "./sections/Certificates";
import { Faq } from "./sections/Faq";
import { FeatureGrid } from "./sections/FeatureGrid";
import { FinalCta } from "./sections/FinalCta";
import { Hero } from "./sections/Hero";
import { HowItWorks } from "./sections/HowItWorks";
import { LiveSessions } from "./sections/LiveSessions";
import { Protection } from "./sections/Protection";
import { Pricing } from "./sections/Pricing";
import { Structure } from "./sections/Structure";
import { AudienceSection, OwnershipSection, ProblemSection, TransformationSection } from "./sections/ConversionSections";
import { MobileWhatsAppCta } from "./components/MobileWhatsAppCta";

function Page({ initialPath }: { initialPath?: string }) {
  const { t } = useLocale();
  const route = routeForPath(initialPath ?? (typeof window === "undefined" ? "/" : window.location.pathname));

  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return;
    const frame = window.requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [route]);

  const pageTitle = {
    overview: null,
    features: t.nav.product,
    how: t.how.title,
    pricing: t.pricing.title,
    faq: t.faq.title,
    contact: t.finalCta.title,
    notFound: null,
  }[route];

  let pageContent;
  switch (route) {
    case "overview":
      pageContent = <><Hero /><ProblemSection /><TransformationSection /><CapabilityStrip /><FeatureGrid /><HowItWorks /><AudienceSection /><OwnershipSection /><Pricing /><Faq /><FinalCta /></>;
      break;
    case "features":
      pageContent = <><Structure /><FeatureGrid /><Certificates /><LiveSessions /><Administration /><Protection /></>;
      break;
    case "how":
      pageContent = <HowItWorks />;
      break;
    case "pricing":
      pageContent = <Pricing />;
      break;
    case "faq":
      pageContent = <Faq />;
      break;
    case "contact":
      pageContent = <FinalCta />;
      break;
    case "notFound":
      pageContent = (
        <section className="section-shell mx-auto w-full max-w-page px-5 md:px-10 xl:px-8" aria-labelledby="not-found-title">
          <div className="section-heading">
            <h1 id="not-found-title" className="display-type section-title">{t.notFound.title}</h1>
            <p className="section-description">{t.notFound.body}</p>
            <ButtonLink href="/" className="mt-7">{t.notFound.returnHome}</ButtonLink>
          </div>
        </section>
      );
      break;
  }

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:start-5 focus:z-50 focus:rounded-control focus:bg-ink focus:px-4 focus:py-2 focus:text-ink-fg">
        {t.nav.skipToContent}
      </a>
      <SiteHeader currentPage={route} />
      <main id="main" tabIndex={-1}>
        {pageTitle ? <h1 className="sr-only">{pageTitle}</h1> : null}
        {pageContent}
      </main>
      <SiteFooter />
      <MobileWhatsAppCta />
    </>
  );
}

export default function App({ initialLocale, initialPath }: { initialLocale?: Locale; initialPath?: string } = {}) {
  return (
    <ThemeProvider>
      <LocaleProvider initialLocale={initialLocale}><Page initialPath={initialPath} /></LocaleProvider>
    </ThemeProvider>
  );
}
