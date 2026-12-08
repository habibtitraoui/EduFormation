import { ArrowUpRight, Check } from "lucide-react";
import { useState } from "react";

import { ButtonLink, SectionShell } from "../components/ui";
import { fillTemplate } from "../lib/format";
import { useLocale } from "../lib/locale";
import { PAGE_PATHS } from "../lib/routes";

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
    {
      name: t.pricing.basic,
      description: t.pricing.basicDescription,
      features: t.pricing.basicFeatures,
      amountInDzd: 180_000,
      startingAt: true,
      featured: false,
      custom: false,
    },
    {
      name: t.pricing.full,
      description: t.pricing.fullDescription,
      features: t.pricing.fullFeatures,
      amountInDzd: 250_000,
      startingAt: false,
      featured: true,
      custom: false,
    },
    {
      name: t.pricing.custom,
      description: t.pricing.customDescription,
      features: t.pricing.customFeatures,
      amountInDzd: null,
      startingAt: false,
      featured: false,
      custom: true,
    },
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
        {currency !== "DZD" ? <p className="max-w-prose text-center text-meta text-muted">{t.pricing.approximateRatesNote}</p> : null}
      </div>

      <div className="mx-auto grid max-w-6xl items-stretch gap-5 md:grid-cols-3">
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
              {plan.amountInDzd === null ? (
                <>{t.pricing.customPrice}</>
              ) : (
                <>
                  {plan.startingAt ? <span className="text-label font-medium text-muted">{t.pricing.startingAt} </span> : null}
                  <bdi>{formatPrice(plan.amountInDzd)}</bdi>
                </>
              )}
            </p>
            {plan.custom ? (
              <p className="mt-1 text-body-sm text-muted">
                {fillTemplate(t.pricing.customQuoteCurrency, { currency })}
              </p>
            ) : null}
            <ul className="mt-5 grid gap-3 text-body-sm text-fg" role="list">
              {plan.features.map((feature) => (
                <li key={feature} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
            <ButtonLink
              href={`${PAGE_PATHS.contact}#contact-form`}
              variant={plan.featured ? "primary" : "secondary"}
              size="md"
              className="mt-8 w-full"
            >
              {t.pricing.choosePlan}
              <ArrowUpRight className="size-4 shrink-0 rtl:-scale-x-100" aria-hidden="true" />
            </ButtonLink>
          </article>
        ))}
      </div>
    </SectionShell>
  );
}
