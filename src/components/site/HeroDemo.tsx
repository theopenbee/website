import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { ArrowRight, ArrowUp, ChevronLeft, Pause, Play, Plus, RotateCcw, Search, X } from "lucide-react";
import type { DemoMessage, HeroDemo as HeroDemoCopy } from "@/i18n/content";
import { AppAvatar } from "./AppAvatar";
import { usePlayback } from "./usePlayback";
import styles from "./HeroDemo.module.css";

const BEE = "bee";
const CLOCK_START = 19 * 60 + 45;
const BEE_DELAY = 900;
const HANDOFF_DELAY = 700;
const WORKER_DELAY = 1400;
const MAX_LENGTH = 500;
const SINGLE_LINE = 40;
const TIMELINE = [0, 2200, 4900, 6600, 8050, 9500];
const DURATION = 10500;

interface Entry extends DemoMessage {
  id: number;
  fresh?: boolean;
}

interface Chat {
  messages: Entry[];
  unread: number;
  busy: boolean;
  rank: number;
  yesterday: boolean;
}

type Chats = Record<string, Chat>;

function fill(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ""));
}

function formatClock(minutes: number) {
  const hours = Math.floor(minutes / 60) % 24;
  return `${String(hours).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}

function initialChats(copy: HeroDemoCopy): Chats {
  let id = 0;
  const entries = (messages: DemoMessage[]) => messages.map(message => ({ ...message, id: id++ }));
  const chats: Chats = { [BEE]: { messages: entries(copy.bee), unread: 0, busy: false, rank: 0, yesterday: false } };
  copy.workers.forEach((worker, index) => {
    chats[worker.id] = { messages: entries(worker.messages), unread: worker.unread, busy: false, rank: -index, yesterday: !!worker.yesterday };
  });
  return chats;
}

export function HeroDemo({ copy }: { copy: HeroDemoCopy }) {
  const [chats, setChats] = useState<Chats>(() => initialChats(copy));
  const [active, setActive] = useState(BEE);
  const [searching, setSearching] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const playback = usePlayback(DURATION, true);
  const [query, setQuery] = useState("");
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const activeRef = useRef(active);
  const nextId = useRef(1000);
  const clock = useRef(CLOCK_START);
  const rank = useRef(1);
  const timers = useRef<number[]>([]);
  const log = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const composing = useRef(false);
  const [expanded, setExpanded] = useState(false);

  const workers = useMemo(() => new Map(copy.workers.map(worker => [worker.id, worker])), [copy.workers]);
  const chat = chats[active];
  const activeWorker = workers.get(active);
  const name = activeWorker?.name ?? copy.beeName;
  const previewing = !playback.ended && active === BEE;
  const prompt = copy.bee[1].text ?? "";
  const typing = previewing && playback.time >= 700 && playback.time < TIMELINE[1];
  const typed = typing ? prompt.slice(0, Math.ceil((playback.time - 700) / 1400 * prompt.length)) : "";
  const draft = drafts[active] ?? "";
  const messages = previewing ? chat.messages.filter((_, i) => playback.time >= TIMELINE[i]) : chat.messages;
  const phase = previewing && messages.length > 1 && messages.length < copy.bee.length
    ? messages.length === 2 ? copy.thinking : copy.assigning
    : chat.busy ? copy.working : "";
  const canReplay = active === BEE && chat.messages.length === copy.bee.length && !draft;

  useEffect(() => () => timers.current.forEach(timer => window.clearTimeout(timer)), []);

  useLayoutEffect(() => {
    const node = field.current;
    setExpanded(!!node && node.value.length > 0 && node.scrollHeight > SINGLE_LINE);
  }, [draft, typed]);

  useEffect(() => {
    const node = log.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [active, messages.length, phase, searching]);

  function later(delay: number, run: () => void) {
    timers.current.push(window.setTimeout(run, delay));
  }

  function update(id: string, change: (chat: Chat) => Partial<Chat>) {
    setChats(current => ({ ...current, [id]: { ...current[id], ...change(current[id]) } }));
  }

  function post(id: string, message: DemoMessage, busy = false) {
    const entry: Entry = { ...message, id: nextId.current++, fresh: true };
    const bump = id === BEE ? 0 : rank.current++;
    update(id, current => ({
      messages: [...current.messages, entry],
      unread: id === activeRef.current || message.from === "you" ? current.unread : current.unread + 1,
      busy,
      rank: id === BEE ? current.rank : bump,
    }));
  }

  function open(id: string) {
    activeRef.current = id;
    setActive(id);
    playback.finish();
    setSearching(false);
    setQuery("");
    update(id, () => ({ unread: 0 }));
  }

  function send() {
    const text = draft.trim();
    if (!text) return;
    playback.finish();
    const target = active;
    const time = formatClock(clock.current++);
    setDrafts(current => ({ ...current, [target]: "" }));
    post(target, { from: "you", time, text }, true);
    if (target !== BEE) {
      later(WORKER_DELAY, () => post(target, { from: "worker", time, text: copy.workerReply }));
      return;
    }
    const helper = copy.handoffWorker;
    const helperName = workers.get(helper)?.name ?? "";
    later(BEE_DELAY, () => post(BEE, { from: "bee", time, text: fill(copy.beeReply, { name: helperName }) }, true));
    later(BEE_DELAY + HANDOFF_DELAY, () => {
      post(BEE, { from: "bee", time, handoff: { worker: helper, task: text } });
      post(helper, { from: "bee", time, text }, true);
    });
    later(BEE_DELAY + HANDOFF_DELAY + WORKER_DELAY, () => post(helper, { from: "worker", time, text: copy.workerReply }));
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing || composing.current) return;
    event.preventDefault();
    send();
  }

  function preview(id: string) {
    const last = chats[id].messages.at(-1);
    if (!last) return "";
    if (last.handoff) return fill(copy.handedOffTo, { name: workers.get(last.handoff.worker)?.name ?? "" });
    return last.text ?? "";
  }

  const needle = query.trim().toLowerCase();
  const rows = [BEE, ...copy.workers.map(worker => worker.id).sort((a, b) => chats[b].rank - chats[a].rank)]
    .filter(id => !needle || (workers.get(id)?.name ?? copy.beeName).toLowerCase().includes(needle));
  let visibleRows = rows;
  if (!searching && !showAll) {
    visibleRows = rows.slice(0, 6);
    if (!visibleRows.includes(active)) visibleRows[visibleRows.length - 1] = active;
  }

  function status(id: string) {
    if (id === BEE && phase) return "working";
    const worker = workers.get(id);
    return chats[id].busy || worker?.status === "working" ? "working" : "idle";
  }

  function avatar(id: string, size: "xs" | "sm" | "md" = "md") {
    return <AppAvatar workerId={id === BEE ? undefined : id} status={status(id)} size={size} />;
  }

  function closeSearch() {
    setSearching(false);
    setQuery("");
  }

  return <div ref={playback.stage} className={styles.root}><div className={styles.demo} data-searching={searching || undefined} role="region" aria-label={copy.label}>
    <aside className={styles.sidebar}>
      <div className={styles.sidebarTop}>
        {searching ? <>
          <label className={styles.search}>
            <Search size={16} aria-hidden="true" />
            <input type="search" autoFocus value={query} onChange={event => setQuery(event.target.value)}
              onKeyDown={event => { if (event.key === "Escape") closeSearch(); }}
              placeholder={copy.search} aria-label={copy.search} />
          </label>
          <button type="button" className={styles.tool} onClick={closeSearch} aria-label={copy.back}><X size={16} /></button>
        </> : <>
          <span className={styles.lights} aria-hidden="true"><i /><i /><i /></span>
          <button type="button" className={styles.tool} onClick={() => setSearching(true)} aria-label={copy.search}><Search size={16} /></button>
          <button type="button" className={styles.tool} aria-label={copy.workersLabel} aria-expanded={showAll} onClick={() => setShowAll(!showAll)}>
            {showAll ? <X size={18} /> : <Plus size={18} />}
          </button>
        </>}
      </div>
      <ul className={styles.list}>
        {visibleRows.map((id, index) => {
          const worker = workers.get(id);
          const current = chats[id];
          return <li key={id} data-pinned={!searching && index < 3 || undefined}>
            <button type="button" className={styles.row} aria-label={worker?.name ?? copy.beeName} aria-current={id === active ? "true" : undefined} onClick={() => open(id)}>
              {avatar(id)}
              <span className={styles.rowText}>
                <span className={styles.rowLine}>
                  <span className={styles.rowName}>{worker?.name ?? copy.beeName}</span>
                </span>
                <span className={styles.rowLine}>
                  <span className={styles.rowPreview}>{preview(id)}</span>
                  {current.unread > 0 && <span className={styles.badge} aria-label={fill(copy.unread, { count: current.unread })}>{current.unread}</span>}
                </span>
              </span>
            </button>
          </li>;
        })}
        {rows.length === 0 && <li className={styles.empty}>{copy.noResults}</li>}
      </ul>
      <div className={styles.account} aria-hidden="true">
        <span className={styles.accountAvatar}>{copy.account.slice(0, 1).toUpperCase()}</span>
        <span className={styles.accountName}>{copy.account}</span>
      </div>
    </aside>

    <section className={styles.chat} aria-label={name}>
      <header className={styles.header}>
        <button type="button" className={styles.back} onClick={() => setSearching(true)} aria-label={copy.search}>
          <ChevronLeft size={18} aria-hidden="true" />
        </button>
        <span className={styles.headerName} title={activeWorker?.description}>{avatar(active, "xs")}{name}</span>
        {canReplay && <button type="button" className={styles.playback} onClick={playback.toggle}
          aria-label={playback.ended ? copy.replay : playback.playing ? copy.pause : copy.resume}>
          {playback.ended ? <RotateCcw size={14} /> : playback.playing ? <Pause size={14} /> : <Play size={14} />}
        </button>}
      </header>

      <div ref={log} className={styles.log} role="log" aria-live={previewing ? "off" : "polite"}>
        <div className={styles.thread}>
          <p className={styles.day}>{chat.yesterday && copy.yesterday} {messages[0]?.time}</p>
          {messages.map((message, index) => {
            const starts = messages[index - 1]?.from !== message.from;
            const classes = [message.from === "you" ? styles.own : styles.message, starts && styles.groupStart, (message.fresh || previewing) && styles.fresh];
            if (message.from === "you") {
              return <div key={message.id} className={classes.filter(Boolean).join(" ")}>
                <p className={`${styles.bubble} ${styles.ink}`}>{message.text}</p>
              </div>;
            }
            const target = message.handoff ? workers.get(message.handoff.worker) : undefined;
            return <div key={message.id} className={classes.filter(Boolean).join(" ")}>
              {message.handoff && target ? <button type="button" className={styles.handoff} onClick={() => open(target.id)}>
                {avatar(target.id)}
                <span className={styles.handoffText}>
                  <span className={styles.handoffTitle}>{fill(copy.handedOffTo, { name: target.name })}<ArrowRight size={14} strokeWidth={1.75} aria-hidden="true" /></span>
                  <span className={styles.handoffTask}>{message.handoff.task}</span>
                  {message.handoff.cron && <span className={styles.schedule}><span className={styles.chip}>{copy.recurring}</span><code>{message.handoff.cron}</code></span>}
                </span>
              </button> : <p className={styles.bubble}>{message.text}</p>}
            </div>;
          })}
          {phase && <div className={styles.activity} role="status">
            {avatar(active, "sm")}<span className={styles.shimmer}>{phase}</span>
          </div>}
        </div>
      </div>

      <form className={styles.composer} onSubmit={event => { event.preventDefault(); send(); }}>
        <div className={styles.box} data-expanded={expanded || undefined}>
          <span className={styles.round} aria-hidden="true"><Plus size={16} strokeWidth={1.75} /></span>
          <textarea
            ref={field}
            rows={1}
            value={typed || draft}
            onFocus={playback.finish}
            maxLength={MAX_LENGTH}
            placeholder={fill(copy.placeholder, { name })}
            aria-label={fill(copy.placeholder, { name })}
            onChange={event => setDrafts(current => ({ ...current, [active]: event.target.value }))}
            onKeyDown={onKeyDown}
            onCompositionStart={() => { composing.current = true; }}
            onCompositionEnd={() => later(0, () => { composing.current = false; })}
          />
          <button type="submit" className={`${styles.round} ${styles.send}`} disabled={!draft.trim()} aria-label={copy.send}>
            <ArrowUp size={16} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>
      </form>
    </section>
  </div></div>;
}

export default HeroDemo;
