import type { ReactNode } from "react";

const number = import.meta.env.VITE_WHATSAPP_NUMBER?.replace(/\D/g, "") ?? "";
export const isWhatsAppConfigured = Boolean(number);

export function whatsappUrl(message: string): string | null {
  if (!number) return null;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export function WhatsAppLink({ message, children, className = "", eventName = "whatsapp_inquiry", fallbackHref }: { message: string; children: ReactNode; className?: string; eventName?: string; fallbackHref?: string }) {
  const href = whatsappUrl(message);
  if (!href && !fallbackHref) return <span className={className}>{children}</span>;
  const destination = href ?? fallbackHref;
  if (!destination) return null;

  return <a className={className} href={destination} target={href ? "_blank" : undefined} rel={href ? "noopener noreferrer" : undefined} onClick={() => {
    const gtag = (window as Window & { gtag?: (...args: unknown[]) => void }).gtag;
    gtag?.("event", eventName, { event_category: "conversion", channel: "whatsapp" });
  }}>{children}</a>;
}
