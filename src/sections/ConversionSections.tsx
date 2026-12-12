import { Building2, GraduationCap, UserRound, ArrowLeftRight, ShieldCheck, Sparkles } from "lucide-react";
import { SectionShell } from "../components/ui";
import { useLocale } from "../lib/locale";
import { WhatsAppLink } from "../components/WhatsAppLink";

const copy = {
 ar: { eyebrow:"EduFormation", problem:"هل التدريب موزّع بين أدوات كثيرة؟", problemBody:"ملفات متفرقة، متابعة يدوية، وتجربة لا تعكس قيمة مؤسستك. عندما يكبر التدريب، يصبح تنظيمه أصعب.", before:"قبل: أدوات متفرقة وتجربة عامة", after:"بعد: بيئة تعليمية تحمل هويتك وتجمع الإدارة والتعلّم في مكان واحد", showcase:"تجربة تعليمية مصممة لتكون لك", showcaseBody:"مسارات ودورات ودروس، متابعة للتقدم، موارد وشهادات — ضمن منصة ويب متجاوبة قابلة للتخصيص.", audiences:"منصة واحدة، لأعمال تعليمية مختلفة", audienceBody:"تكيّف مع طريقة عملك واحتياجات متدربيك.", audience:["أكاديميات ومدارس","مدربون مستقلون","صنّاع الدورات","مراكز التدريب","تدريب الشركات"], own:"منصتك التعليمية الخاصة. بهويتك. وملكك.", ownBody:"شراء برمجي لمرة واحدة يمنحك نسخة مخصصة من EduFormation. يُتفق على النطاق والتخصيص والنشر قبل بدء العمل؛ وتبقى تكاليف الاستضافة والنطاق والصيانة والخدمات الخارجية منفصلة." },
 en: { eyebrow:"EduFormation", problem:"Training spread across too many tools?", problemBody:"Scattered files, manual follow-up and an experience that does not reflect your institution. Growth makes coordination harder.", before:"Before: disconnected tools and a generic experience", after:"After: a branded learning environment that brings learning and management together", showcase:"A learning experience made yours", showcaseBody:"Paths, courses, lessons, progress, resources and certificates in a customizable responsive web platform.", audiences:"One platform, many training businesses", audienceBody:"Adapt the experience to how you work and teach.", audience:["Academies & schools","Independent trainers","Course creators","Training centers","Corporate training"], own:"Your learning platform. Your identity. Yours to own.", ownBody:"A one-time software purchase gives you a customized EduFormation instance. Scope, customization and deployment are agreed before work begins; hosting, domain, maintenance and third-party services are separate." },
 fr: { eyebrow:"EduFormation", problem:"La formation est-elle dispersée entre trop d’outils ?", problemBody:"Fichiers éparpillés, suivi manuel et expérience qui ne reflète pas votre établissement. La croissance complique la coordination.", before:"Avant : outils séparés et expérience générique", after:"Après : un espace à votre image qui rassemble apprentissage et gestion", showcase:"Une expérience d’apprentissage à votre image", showcaseBody:"Parcours, cours, leçons, progression, ressources et certificats dans une plateforme web responsive personnalisable.", audiences:"Une plateforme, plusieurs métiers de la formation", audienceBody:"Adaptez l’expérience à votre façon de travailler.", audience:["Académies et écoles","Formateurs indépendants","Créateurs de cours","Centres de formation","Formation en entreprise"], own:"Votre plateforme. Votre identité. Votre propriété.", ownBody:"Un achat logiciel unique vous donne une instance EduFormation personnalisée. Le périmètre, la personnalisation et le déploiement sont convenus avant le démarrage ; hébergement, domaine, maintenance et services tiers sont séparés." }
} as const;

export function ProblemSection() {
 const { locale } = useLocale(); const c=copy[locale];
 return <SectionShell id="problem" title={c.problem} description={c.problemBody} className="problem-section"><div className="problem-callout"><span className="icon-tile"><ArrowLeftRight className="size-5"/></span><p>{c.before}</p></div></SectionShell>;
}
export function TransformationSection() {
 const { locale } = useLocale(); const c=copy[locale];
 return <SectionShell id="transformation" eyebrow={c.eyebrow} title={c.after}><div className="showcase-frame transformation-frame"><img className="real-product-shot" src="/features/overview.jpg" alt={c.showcase} width="1200" height="800" loading="lazy" decoding="async" /><p className="mt-4 text-center text-meta text-muted">{c.showcase}{" — "}{c.showcaseBody}</p></div></SectionShell>;
}
export function AudienceSection() {
 const { locale }=useLocale(); const c=copy[locale]; const icons=[Building2,UserRound,GraduationCap,Building2,ShieldCheck];
 return <SectionShell id="audiences" title={c.audiences} description={c.audienceBody}><div className="audience-grid">{c.audience.map((label,i)=>{const Icon=icons[i] ?? Building2;return <article className="audience-card" key={label}><Icon className="size-5" aria-hidden="true"/><h3>{label}</h3></article>})}</div></SectionShell>;
}
export function OwnershipSection() {
 const { locale }=useLocale(); const c=copy[locale]; const cta={ar:"اسأل عن منصتك على واتساب",en:"Discuss your platform on WhatsApp",fr:"Parlons de votre plateforme sur WhatsApp"}[locale];
 return <SectionShell id="ownership" title={c.own} description={c.ownBody} className="ownership-section"><Sparkles className="ownership-icon size-8" aria-hidden="true"/><WhatsAppLink message={cta} eventName="ownership_whatsapp_click" fallbackHref="/contact#contact-form" className="ownership-link">{cta}</WhatsAppLink></SectionShell>;
}
