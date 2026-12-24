import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronDown, Menu, X } from "lucide-react";
import { docsPath, localePath } from "@/i18n/content";
import type { Locale, SiteContent } from "@/i18n/content";
import { AppAvatar } from "./AppAvatar";
import { moveFocus } from "./focus";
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
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [productOpen, setProductOpen] = useState(false);
  const [hash, setHash] = useState("");
  const menuButton = useRef<HTMLButtonElement>(null);
  const productButton = useRef<HTMLButtonElement>(null);
  const productPanel = useRef<HTMLDivElement>(null);
  const header = useRef<HTMLElement>(null);
  const timer = useRef<number>(undefined);

  function closeMenu() {
    window.clearTimeout(timer.current);
    setProductOpen(false);
    setMenuOpen(false);
  }

  useEffect(() => {
    const actions = document.querySelector("[data-hero-actions]");
    if (!actions) return;
    const observer = new IntersectionObserver(([entry]) => {
      setPastHero(!entry.isIntersecting && entry.boundingClientRect.top < 57);
    }, { rootMargin: "-57px 0px 0px" });
    observer.observe(actions);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const breakpoint = matchMedia("(min-width: 760px)");
    const onScroll = () => setScrolled(window.scrollY > 8);
    const onHash = () => setHash(location.hash);
    function dismiss(event: Event) {
      if (!header.current?.contains(event.target as Node)) closeMenu();
    }
    onScroll();
    onHash();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("hashchange", onHash);
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    breakpoint.addEventListener("change", closeMenu);
    return () => {
      window.clearTimeout(timer.current);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("hashchange", onHash);
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
      breakpoint.removeEventListener("change", closeMenu);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen && !productOpen) return;
    function onEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      if (productOpen) {
        window.clearTimeout(timer.current);
        setProductOpen(false);
        productButton.current?.focus();
      } else {
        closeMenu();
        menuButton.current?.focus();
      }
    }
    document.addEventListener("keydown", onEscape);
    return () => document.removeEventListener("keydown", onEscape);
  }, [productOpen, menuOpen]);

  function hoverProduct(pointer: string, open: boolean) {
    if (pointer !== "mouse" || menuOpen) return;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setProductOpen(open), open ? 70 : 180);
  }

  const selected = products[preview];
  const links = [
    { hash: "#features", label: nav.features },
    { hash: "#how-it-works", label: nav.howItWorks },
    { hash: "#faq", label: nav.faq },
  ];
  const actions = <>
    <a className={styles.language} href={nav.switchLocale.href}>{nav.switchLocale.label}</a>
    <a className={pastHero ? "pill solid" : "pill"} href={localePath(locale, "#get-started")}>{nav.download}</a>
  </>;

  return <header
    ref={header}
    className={styles.header}
    data-divided={scrolled || productOpen || menuOpen}
    onClick={event => { if ((event.target as Element).closest("a")) closeMenu(); }}
  >
    <a className={styles.brand} href={localePath(locale)}><img src="/logo-mark.svg" alt="OpenBee" width={28} height={28} /></a>
    <button
      className={styles.toggle}
      type="button"
      ref={menuButton}
      aria-expanded={menuOpen}
      aria-controls="main-navigation"
      aria-label={menuOpen ? nav.closeMenu : nav.openMenu}
      onClick={() => menuOpen ? closeMenu() : setMenuOpen(true)}
    >
      {menuOpen ? <X size={20} /> : <Menu size={20} />}
    </button>
    {menuOpen && <div className={styles.scrim} aria-hidden="true" onClick={closeMenu} />}
    <nav
      id="main-navigation"
      aria-label={nav.label}
      className={styles.nav}
      data-open={menuOpen}
      onKeyDown={event => moveFocus(event, `.${styles.item}`, menuOpen ? "vertical" : "horizontal")}
    >
      <div
        className={styles.product}
        onPointerEnter={event => hoverProduct(event.pointerType, true)}
        onPointerLeave={event => hoverProduct(event.pointerType, false)}
        onBlur={event => {
          if (!menuOpen && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setProductOpen(false);
        }}
      >
        <button
          className={styles.item}
          type="button"
          ref={productButton}
          aria-expanded={productOpen}
          aria-controls="product-links"
          onClick={() => {
            window.clearTimeout(timer.current);
            setProductOpen(!productOpen);
          }}
          onKeyDown={event => {
            if (event.key !== "ArrowDown" || menuOpen) return;
            event.preventDefault();
            setProductOpen(true);
            requestAnimationFrame(() => productPanel.current?.querySelector("a")?.focus());
          }}
        >
          {nav.product}<ChevronDown size={16} aria-hidden="true" />
        </button>
        <div
          ref={productPanel}
          id="product-links"
          role="region"
          aria-label={nav.product}
          className={styles.panel}
          hidden={!productOpen}
          onKeyDown={event => moveFocus(event, "a", "vertical")}
        >
          <div className={styles.options}>
            {products.map((item, index) => <a
              key={item.id}
              href={localePath(locale, `#${item.id}`)}
              onFocus={() => setPreview(index)}
              onPointerEnter={() => setPreview(index)}
            >
              <AppAvatar workerId={item.face} size="sm" />{item.label}
            </a>)}
          </div>
          {!menuOpen && <a className={styles.feature} href={localePath(locale, `#${selected.id}`)}>
            <span className={styles.preview} key={preview}>
              <AppAvatar workerId={selected.face} status="working" />
              <span className="snippet">{selected.text}</span>
            </span>
            <span>{selected.label}<ArrowRight size={14} aria-hidden="true" /></span>
          </a>}
        </div>
      </div>
      {links.map(link => <a
        key={link.hash}
        className={styles.item}
        href={localePath(locale, link.hash)}
        aria-current={hash === link.hash ? "location" : undefined}
      >{link.label}</a>)}
      <a className={styles.item} href={docsPath(locale)}>{nav.docs}</a>
      {menuOpen && <div className={styles.mobileActions}>{actions}</div>}
    </nav>
    <div className={styles.actions}>{actions}</div>
  </header>;
}

export default Header;
