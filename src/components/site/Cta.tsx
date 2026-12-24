import { docsPath } from "@/i18n/content";
import type { Locale, SiteContent } from "@/i18n/content";
import styles from "./Cta.module.css";

interface CtaProps {
  locale: Locale;
  cta: SiteContent["cta"];
  downloadHref: string;
}

export default function Cta({ locale, cta, downloadHref }: CtaProps) {
  return <section className={`section ${styles.cta}`}>
    <div data-reveal>
      <h2 className="display">{cta.title}</h2>
      <p className="section-description">{cta.description}</p>
    </div>
    <div className="pills" data-reveal>
      <a className="pill solid" href={downloadHref}>{cta.primary}</a>
      <a className="pill" href={docsPath(locale)}>{cta.secondary}</a>
    </div>
  </section>;
}
