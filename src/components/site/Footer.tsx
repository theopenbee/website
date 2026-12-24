import { ArrowUpRight } from "lucide-react";
import { ISSUES_URL, RELEASES_URL, REPO_URL, X_URL, docsPath, localePath } from "@/i18n/content";
import type { Locale, SiteContent } from "@/i18n/content";
import styles from "./Footer.module.css";

interface FooterProps {
  locale: Locale;
  footer: SiteContent["footer"];
  year: number;
}

const blob = (path: string) => `${REPO_URL}/blob/main/${path}`;

function FooterLink({ href, label }: { href: string; label: string }) {
  if (!href.startsWith("https://")) return <a href={href}>{label}</a>;
  return <a href={href} target="_blank" rel="noopener noreferrer">
    {label}<ArrowUpRight size={13} aria-hidden="true" />
  </a>;
}

export function Footer({ locale, footer, year }: FooterProps) {
  const columns = [
    { title: footer.product, links: [
      { label: footer.download, href: RELEASES_URL },
      { label: footer.docs, href: docsPath(locale) },
      { label: footer.plugins, href: docsPath(locale, "plugins") },
      { label: footer.changelog, href: blob("CHANGELOG.md") },
    ] },
    { title: footer.developers, links: [
      { label: footer.channelProtocol, href: docsPath(locale, "channel-plugin-protocol") },
      { label: footer.engineProtocol, href: docsPath(locale, "engine-plugin-protocol") },
      { label: footer.contributing, href: blob("CONTRIBUTING.md") },
      { label: footer.issues, href: ISSUES_URL },
    ] },
    { title: footer.language, links: [
      { label: "English", href: localePath("en") },
      { label: "中文", href: localePath("zh") },
    ] },
  ];

  return <footer className={`wrap ${styles.footer}`}>
    <div className={styles.top}>
      <div className={styles.intro}>
        <a href={localePath(locale)}><img src="/logo-mark.svg" alt="" width={24} height={24} />OpenBee</a>
        <p>{footer.tagline}</p>
      </div>
      <div className={styles.columns}>
        {columns.map(({ title, links }) => <div key={title}>
          <h2>{title}</h2>
          <ul>
            {links.map(link => <li key={link.href}><FooterLink {...link} /></li>)}
          </ul>
        </div>)}
      </div>
    </div>
    <div className={styles.bottom}>
      <div>
        <span>© {year} OpenBee</span>
        <FooterLink href={blob("LICENSE")} label={footer.license} />
      </div>
      <div>
        <FooterLink href={REPO_URL} label={footer.github} />
        <FooterLink href={X_URL} label="X" />
      </div>
    </div>
  </footer>;
}

export default Footer;
