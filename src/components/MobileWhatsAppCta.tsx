import { MessageCircle } from "lucide-react";
import { useLocale } from "../lib/locale";
import { isWhatsAppConfigured, WhatsAppLink } from "./WhatsAppLink";

export function MobileWhatsAppCta(){const {locale}=useLocale();if(!isWhatsAppConfigured)return null;const labels={ar:"تواصل معنا على واتساب",en:"Chat with us on WhatsApp",fr:"Écrivez-nous sur WhatsApp"};return <WhatsAppLink message={labels[locale]} eventName="mobile_whatsapp_click" className="mobile-whatsapp"><MessageCircle size={18} aria-hidden="true"/>{labels[locale]}</WhatsAppLink>}
