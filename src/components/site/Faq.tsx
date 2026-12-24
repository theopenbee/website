import { useState } from "react";
import { ArrowRight, Plus } from "lucide-react";
import { ISSUES_URL } from "@/i18n/content";
import type { SiteContent } from "@/i18n/content";
import { moveFocus } from "./focus";
import styles from "./Faq.module.css";

export function Faq({ faq }: { faq: SiteContent["faq"] }) {
  const [active, setActive] = useState<string | null>(faq.items[0]?.id ?? null);

  return <section className={styles.faq} aria-labelledby="faq-title">
    <div className={styles.intro}>
      <h2 id="faq-title" className="section-title">{faq.title}</h2>
      <p>{faq.description}</p>
    </div>
    <ul onKeyDown={event => moveFocus(event, "button", "vertical")}>
      {faq.items.map(({ id, question, answer }) => {
        const expanded = active === id;
        return <li key={id}>
          <h3>
            <button
              type="button"
              aria-expanded={expanded}
              aria-controls={`answer-${id}`}
              onClick={() => setActive(expanded ? null : id)}
            >
              {question}<Plus size={18} strokeWidth={1.6} aria-hidden="true" />
            </button>
          </h3>
          <div className={styles.answer} id={`answer-${id}`} aria-hidden={!expanded}>
            <div><p>{answer}</p></div>
          </div>
        </li>;
      })}
    </ul>
    <a className={styles.contact} href={ISSUES_URL}>
      <span>{faq.contact.label}<span>{faq.contact.description}</span></span>
      <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" />
    </a>
  </section>;
}

export default Faq;
