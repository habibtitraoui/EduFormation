import type { ReactNode } from "react";

const number = import.meta.env.VITE_WHATSAPP_NUMBER?.replace(/\D/g, "") ?? "";

export function whatsappUrl(message: string): string | null {
  if (!number) return null;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export function WhatsAppLink({ message, children, className = "", eventName = "whatsapp_inquiry" }: { message: string; children: ReactNode; className?: string; eventName?: string }) {
  const href = whatsappUrl(message);
  if (!href) return <span className={className}>{children}</span>;

  return <a className={className} href={href} target="_blank" rel="noopener noreferrer" onClick={() => {
    const gtag = (window as Window & { gtag?: (...args: unknown[]) => void }).gtag;
    gtag?.("event", eventName, { event_category: "conversion", channel: "whatsapp" });
  }}>{children}</a>;
}
