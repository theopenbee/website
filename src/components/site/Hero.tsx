import { REPO_URL } from "@/i18n/content";
import type { SiteContent } from "@/i18n/content";
import { HeroDemo } from "./HeroDemo";
import styles from "./Hero.module.css";

interface HeroProps {
  hero: SiteContent["hero"];
  downloadHref: string;
}

export function Hero({ hero, downloadHref }: HeroProps) {
  return <header className={`wrap ${styles.hero}`}>
    <div className={styles.brand}><b>{hero.brand}</b><span>{hero.tagline}</span></div>
    <div className="split">
      <h1 className="display">{hero.title}</h1>
      <p className="lede"><strong>{hero.lead}</strong> {hero.description}</p>
      <div className={`pills ${styles.actions}`} data-hero-actions>
        <a className="pill solid" href={downloadHref}>{hero.primary}</a>
        <a className="pill" href={REPO_URL} target="_blank" rel="noopener noreferrer">{hero.secondary}</a>
      </div>
    </div>
    <div className={styles.frame} id="demo"><HeroDemo copy={hero.demo} /></div>
  </header>;
}

export default Hero;
