import { useState, type CSSProperties } from "react";
import { Pause, Play, RotateCcw, UserRound } from "lucide-react";
import type { SiteContent } from "@/i18n/content";
import { AppAvatar } from "./AppAvatar";
import { usePlayback } from "./usePlayback";
import styles from "./Integrations.module.css";

interface Props {
  integrations: SiteContent["integrations"];
  how: SiteContent["howItWorks"];
  brand: string;
}

const cast = ["kai", "leo", undefined, "ethan", "theo", "finn", "maya", "iris", "lucas"];
const duration = 15000;
const timestamp = (t: number) => `0:${String(Math.floor(t / 1000)).padStart(2, "0")}`;

function Walkthrough({ how, integrations, brand }: Props) {
  const [started, setStarted] = useState(false);
  const { stage, time, playing, ended, toggle, seek } = usePlayback(duration);
  const { sample, steps } = how;
  const scenes = [
    { name: sample.you, text: sample.request },
    { name: sample.bee, text: sample.reply },
    { name: sample.worker, text: sample.result },
  ];
  const scene = Math.floor(time / 4500);
  const current = scenes[scene];
  const progress = Math.min(1, (time % 4500) / 2200);
  const length = Math.ceil((current?.text.length ?? 0) * progress);
  const label = !started || ended ? integrations.watch : playing ? integrations.labels.pause : integrations.labels.play;
  const PlaybackIcon = ended ? RotateCcw : playing ? Pause : Play;
  return <div ref={stage} id="walkthrough" className={styles.film} data-reveal role="region" aria-label={integrations.watch}>
    <div className={styles.screen} key={time === 0 ? "poster" : scene}>
      {current && time > 0 ? <>
        <h3>{steps[scene].title}</h3>
        <div className={styles.line}>
          {scene === 0 ? <UserRound aria-hidden="true" strokeWidth={1.25} /> :
            <AppAvatar workerId={scene === 2 ? "maya" : undefined} status={scene === 1 ? "working" : "idle"} />}
          <div><b>{current.name}</b><p aria-label={current.text}>{current.text.slice(0, length)}<span aria-hidden="true">{current.text.slice(length)}</span></p></div>
        </div>
      </> : <>
        <div className={styles.cast}>{cast.slice(1, 6).map(id => <AppAvatar key={id ?? brand} workerId={id} />)}</div>
        <h3>{brand}</h3>
      </>}
    </div>
    <div className={started ? styles.controls : undefined}>
      <button
        type="button"
        className={started ? undefined : styles.cover}
        aria-label={label}
        onClick={() => { setStarted(true); toggle(); }}
      >
        {started ? <PlaybackIcon size={18} /> : <span className="pill">
          <Play size={14} fill="currentColor" />{integrations.watch}
        </span>}
      </button>
      {started && <>
        <input type="range" min="0" max={duration} step="50" value={time} onChange={event => seek(event.currentTarget.valueAsNumber)} aria-label={integrations.seek} aria-valuetext={timestamp(time)} />
        <span>{timestamp(time)} / {timestamp(duration)}</span>
      </>}
    </div>
  </div>;
}

export default function Integrations(props: Props) {
  const { integrations } = props;
  return <section className={`section ${styles.intro}`}>
    <div className="split" data-reveal>
      <h2 className="display">{integrations.title}</h2>
      <div className="lede">
        <p><strong>{integrations.lead}</strong> {integrations.description}</p>
        <p>{integrations.detail}</p>
      </div>
    </div>
    <div className={styles.wave} aria-hidden="true">
      {cast.map((workerId, i) => <span key={workerId ?? props.brand} style={{ "--index": i } as CSSProperties}>
        <AppAvatar workerId={workerId} status={i % 3 === 1 ? "smile" : "idle"} />
      </span>)}
    </div>
    <Walkthrough {...props} />
  </section>;
}
