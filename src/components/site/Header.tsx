import { useEffect, useState } from "react";
import { SiteHeader } from "@/components/arc/blocks/site-header/site-header";
import { docsPath, localePath } from "@/i18n/content";
import type { Locale, SiteContent } from "@/i18n/content";
import { AppAvatar } from "./AppAvatar";
import styles from "./Header.module.css";

export function headerContent(copy: SiteContent) {
  return {
    nav: copy.nav,
    products: [
      { id: "walkthrough", label: copy.integrations.watch, text: copy.integrations.lead, face: undefined },
      { id: "features", label: copy.nav.features, text: copy.features.description, face: "maya" },
      { id: "how-it-works", label: copy.nav.howItWorks, text: copy.howItWorks.description, face: "leo" },
      { id: "team", label: copy.team.label, text: copy.team.description, face: "iris" },
    ],
  };
}

type HeaderProps = ReturnType<typeof headerContent> & { locale: Locale };

export function Header({ locale, nav, products }: HeaderProps) {
  const [preview, setPreview] = useState(0);
  const [pastHero, setPastHero] = useState(false);
  useEffect(() => {
    const actions = document.querySelector("[data-hero-actions]");
    if (!actions) return;
    const observer = new IntersectionObserver(([entry]) => {
      setPastHero(!entry.isIntersecting && entry.boundingClientRect.top < 57);
    }, { rootMargin: "-57px 0px 0px" });
    observer.observe(actions);
    return () => observer.disconnect();
  }, []);

  const section = (value: string, label: string) => ({ value, label, href: localePath(locale, `#${value}`) });
  const selected = products[preview];
  return <SiteHeader
    variant="mega"
    className={`${styles.header} ${pastHero ? styles.filled : ""}`}
    label={nav.label}
    brand={{ name: "OpenBee", href: localePath(locale), mark: <img className={styles.mark} src="/logo-mark.svg" alt="" width={28} height={28} /> }}
    items={[
      {
        value: "product",
        label: nav.product,
        links: products.map((item, i) => ({
          ...section(item.id, item.label),
          icon: <AppAvatar workerId={item.face} size="sm" />,
          onPreview: () => setPreview(i),
        })),
        feature: {
          title: selected.label,
          href: localePath(locale, `#${selected.id}`),
          media: <span className={styles.preview} key={preview}>
            <AppAvatar workerId={selected.face} status="working" />
            <span className="snippet">{selected.text}</span>
          </span>,
        },
      },
      section("features", nav.features),
      section("how-it-works", nav.howItWorks),
      section("faq", nav.faq),
      { value: "docs", label: nav.docs, href: docsPath(locale) },
    ]}
    secondaryAction={{ label: nav.switchLocale.label, href: nav.switchLocale.href }}
    primaryAction={{ label: nav.download, href: localePath(locale, "#get-started") }}
  />;
}

export default Header;
