import { useRef, useState } from "react";
import { ArrowUpRight, Check, ChevronLeft, Monitor, Plus, Send } from "lucide-react";
import type { DemoWorker, SiteContent } from "@/i18n/content";
import { AppAvatar } from "./AppAvatar";
import styles from "./Team.module.css";

interface Props {
  team: SiteContent["team"];
  workers: DemoWorker[];
  placeholder: string;
  href: string;
}

export default function Team({ team, workers, placeholder, href }: Props) {
  const [selected, setSelected] = useState(0);
  const preview = useRef<HTMLDivElement>(null);
  const worker = workers[selected];
  function select(index: number) {
    setSelected(index);
    if (window.innerWidth < 1024) preview.current?.scrollIntoView({ block: "center" });
  }

  return <section className="section" id="team" aria-labelledby="team-title">
    <div className="section-head" data-reveal>
      <p className="section-label">{team.label}</p>
      <div className={styles.title}>
        <h2 className="section-title" id="team-title">{team.title}</h2>
        <a href={href}>{workers.slice(0, 3).map(({ id }) => <AppAvatar workerId={id} key={id} size="xs" />)}
          <span>{team.link}</span><ArrowUpRight size={15} />
        </a>
      </div>
      <p className="section-description">{team.description}</p>
    </div>
    <div className={styles.stage}>
      <div className={styles.grid}>
        {workers.map(({ id, description, messages, name, engine }, index) => (
          <button type="button" className={`card ${styles.job}`} key={id} aria-pressed={index === selected}
            onClick={() => select(index)} onFocus={() => setSelected(index)}
            onPointerEnter={event => { if (event.pointerType === "mouse") setSelected(index); }}>
            <span className="card-title">{description}<AppAvatar workerId={id} /></span>
            <span className="card-copy">{messages[0].text}</span>
            <span className={`snippet ${styles.details}`}>
              <small>{name} · {engine}</small>
              {team.examples[id].map(line => <span key={line} className="snippet-row"><Check size={14} />{line}</span>)}
            </span>
            <span className={`snippet ${styles.reply}`}>{messages.at(-1)?.text}</span>
          </button>
        ))}
      </div>
      <div className={styles.preview} ref={preview}>
        <div className={styles.phone}>
          <div className={styles.bar}><ChevronLeft size={16} />
            <b><AppAvatar workerId={worker.id} size="xs" />{worker.name}</b><Monitor size={16} />
          </div>
          <div key={worker.id} className={styles.thread} aria-live="polite">
            {worker.messages.map(({ text, time }) => <div key={time}>
              <time>{time}</time><p>{text}</p>
            </div>)}
          </div>
          <div className={styles.input} aria-hidden="true">
            <Plus size={18} /><span>{placeholder.replace("{name}", worker.name)}</span><Send size={14} />
          </div>
        </div>
        <p>{worker.name} · {worker.description}</p>
      </div>
    </div>
  </section>;
}
