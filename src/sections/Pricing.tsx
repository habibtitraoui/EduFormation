import { ArrowUpRight, Check } from "lucide-react";
import { useState } from "react";

import { SectionShell } from "../components/ui";
import { WhatsAppLink } from "../components/WhatsAppLink";
import { useLocale } from "../lib/locale";

type Currency = "DZD" | "EUR" | "USD";

// Indicative official-reference conversions; final pricing can vary with FX.
const DZD_PER_CURRENCY: Record<Currency, number> = {
  DZD: 1,
  EUR: 150.57,
  USD: 138.59,
};

export function Pricing() {
  const { t, locale } = useLocale();
  const [currency, setCurrency] = useState<Currency>("DZD");
  const currencyOptions: { code: Currency; label: string }[] = [
    { code: "DZD", label: t.pricing.currencyDzd },
    { code: "EUR", label: t.pricing.currencyEur },
    { code: "USD", label: t.pricing.currencyUsd },
  ];

  function formatPrice(amountInDzd: number) {
    if (currency === "DZD") {
      const amount = new Intl.NumberFormat(locale, { numberingSystem: "latn", maximumFractionDigits: 0 }).format(amountInDzd);
      return `${amount} ${t.pricing.priceCurrency}`;
    }

    // Round converted prices to the nearest ten for clear, indicative pricing.
    const converted = Math.round((amountInDzd / DZD_PER_CURRENCY[currency]) / 10) * 10;
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      numberingSystem: "latn",
      maximumFractionDigits: 0,
    }).format(converted);
  }

  const plans = [
    { name: t.pricing.starter, description: t.pricing.starterDescription, features: t.pricing.starterFeatures, amountInDzd: 220_000, featured: false },
    { name: t.pricing.professional, description: t.pricing.professionalDescription, features: t.pricing.professionalFeatures, amountInDzd: 350_000, featured: true },
    { name: t.pricing.business, description: t.pricing.businessDescription, features: t.pricing.businessFeatures, amountInDzd: 500_000, featured: false },
    { name: t.pricing.enterprise, description: t.pricing.enterpriseDescription, features: t.pricing.enterpriseFeatures, amountInDzd: 700_000, featured: false },
  ];

  return (
    <SectionShell id="pricing" title={t.pricing.title} description={t.pricing.body} eyebrow={t.nav.pricing} className="border-y border-line bg-inset/55">
      <div className="mx-auto mb-8 flex w-fit max-w-full flex-col items-center gap-2">
        <p id="pricing-currency-label" className="text-label font-medium text-muted">{t.pricing.currencyLabel}</p>
        <div role="group" aria-labelledby="pricing-currency-label" className="flex flex-wrap justify-center gap-2">
          {currencyOptions.map((option) => (
            <button
              key={option.code}
              type="button"
              aria-pressed={currency === option.code}
              onClick={() => setCurrency(option.code)}
              className={`min-h-10 rounded-control border px-4 py-2 text-label font-semibold transition-colors duration-150 ${
                currency === option.code
                  ? "border-accent bg-accent-soft text-accent"
                  : "border-line bg-panel text-muted hover:border-accent/55 hover:text-fg"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
        {currency !== "DZD" && locale !== "ar" ? <p className="max-w-prose text-center text-meta text-muted">{t.pricing.approximateRatesNote}</p> : null}
      </div>

      <div className="mx-auto grid max-w-7xl items-stretch gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {plans.map((plan) => (
          <article
            key={plan.name}
            className={`relative flex min-w-0 flex-col rounded-overlay border p-6 sm:p-8 ${
              plan.featured
                ? "border-accent bg-panel shadow-feature md:-translate-y-2"
                : "border-line bg-panel shadow-card"
            }`}
          >
            <h3 className="display-type text-title">{plan.name}</h3>
            <p className="mt-2 min-h-12 text-body-sm text-muted">{plan.description}</p>
            <p className="mt-7 min-h-14 text-[clamp(1.35rem,2.5vw,1.8rem)] font-semibold leading-tight text-fg">
              <>
                {plan.amountInDzd === 700_000 ? <span className="text-label font-medium text-muted">{t.pricing.startingAt} </span> : null}
                <bdi>{formatPrice(plan.amountInDzd)}</bdi>{plan.amountInDzd === 700_000 ? "+" : null}
              </>
            </p>
            <ul className="mt-5 grid gap-3 text-body-sm text-fg" role="list">
              {plan.features.map((feature) => (
                <li key={feature} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
            <WhatsAppLink
              message={`${t.pricing.choosePlan}: ${plan.name}`}
              eventName="pricing_whatsapp_click"
              fallbackHref="/contact#contact-form"
              className={`mt-8 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-control border px-4 py-2 text-label font-semibold transition hover:-translate-y-0.5 ${plan.featured ? "border-accent bg-accent text-white" : "border-line bg-panel text-fg hover:border-accent"}`}
            >
              {t.pricing.choosePlan}
              <ArrowUpRight className="size-4 shrink-0 rtl:-scale-x-100" aria-hidden="true" />
            </WhatsAppLink>
          </article>
        ))}
      </div>
      <p className="mx-auto mt-8 max-w-4xl text-center text-meta text-muted">{t.pricing.pricingCaveat}</p>
    </SectionShell>
  );
}
