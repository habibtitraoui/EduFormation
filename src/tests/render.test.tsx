import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import App from "../App";
import { cn } from "../lib/cn";
import { contact } from "../lib/config";
import { fillTemplate, formatDuration, formatNumber } from "../lib/format";

describe("static rendering", () => {
  const html = renderToStaticMarkup(<App />);

  it("renders one heading, landmarks and sections in the specified order", () => {
    expect(html.match(/<h1\b/g)).toHaveLength(1);
    expect(html).toContain('<a href="#main"');
    expect(html).toContain('<main id="main"');
    expect(html).toContain("<header");
    expect(html).toContain("<footer");
    const ids = ["hero", "capabilities"];
    const positions = ids.map((id) => html.indexOf(`<section id="${id}"`));
    expect(positions.every((position) => position >= 0)).toBe(true);
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
    expect(html).toContain("H2D.dev");
    expect(html).toContain('href="/contact#contact-form"');
    const englishHome = renderToStaticMarkup(<App initialLocale="en" />);
    expect(englishHome).toContain('href="/pricing"');
    expect(englishHome).toContain("View pricing plans");
    expect(englishHome).toContain("one-time software purchase");
    expect(englishHome).toContain("dedicated, independently deployed EduFormation platform");
  });

  it("links to footer contacts without rendering the owner's email", () => {
    const contactHtml = renderToStaticMarkup(<App initialLocale="en" initialPath="/contact" />);
    expect(contactHtml).toContain('href="#footer-contact"');
    expect(contactHtml).toContain('id="footer-contact"');
    expect(contactHtml).not.toContain('href="mailto:');
    expect(contactHtml).not.toContain(contact.email);
  });

  it("renders formatted certificate specifications rather than template placeholders", () => {
    const englishHtml = renderToStaticMarkup(<App initialLocale="en" initialPath="/features" />);
    expect(englishHtml).toContain("3508 px PNG (300 DPI)");
    expect(englishHtml).toContain("297 × 210 mm");
    expect(englishHtml).not.toContain("{pixels}");
    expect(englishHtml).not.toContain("{dpi}");
  });

  it("shows the four pricing tiers, prices, and supported currencies", () => {
    const englishHtml = renderToStaticMarkup(<App initialLocale="en" initialPath="/pricing" />);
    expect(englishHtml).toContain("Starting at");
    expect(englishHtml).toContain("220,000 DA");
    expect(englishHtml).toContain("350,000 DA");
    expect(englishHtml).toContain("500,000 DA");
    expect(englishHtml).toContain("700,000 DA");
    expect(englishHtml).toContain("Enterprise");
    expect(englishHtml).toContain("DZD");
    expect(englishHtml).toContain("EUR");
    expect(englishHtml).toContain("USD");
    expect(englishHtml).toContain("Basic progress tracking and dashboard");
    expect(englishHtml).toContain("Live learning events and live chat");
    expect(englishHtml).toContain('id="pricing"');
  });

  it("renders eight native, mutually exclusive FAQ disclosures", () => {
    const faqHtml = renderToStaticMarkup(<App initialLocale="en" initialPath="/faq" />);
    expect(faqHtml.match(/<details\b/g)).toHaveLength(8);
    expect(faqHtml.match(/<details[^>]* name="faq"/g)).toHaveLength(8);
    expect(faqHtml.match(/<details[^>]* open=""/g)).toHaveLength(1);
    expect(faqHtml).not.toContain('role="menu"');
  });
});

describe("design helpers", () => {
  it("preserves custom type and colour utilities when merging", () => {
    expect(cn("bg-ink text-ink-fg", "text-body-sm")).toContain("text-ink-fg");
    expect(cn("text-card text-fg")).toBe("text-card text-fg");
    expect(cn("text-muted", "text-fg")).toBe("text-fg");
  });

  it("formats illustrative values through Intl and interpolates copy", () => {
    expect(formatNumber(12, "ar")).toBe("12");
    expect(formatDuration(12, "en", "min")).toBe("12 min");
    expect(fillTemplate("Reply to {email}", { email: "name@example.org" })).toBe("Reply to name@example.org");
  });
});
