import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { ArrowRight, ArrowUp, ChevronDown, ChevronLeft, Paperclip, Plus, Search, Settings, SquarePen } from "lucide-react";
import type { DemoMessage, HeroDemo as HeroDemoCopy } from "@/i18n/content";
import { AppAvatar } from "./AppAvatar";
import styles from "./HeroDemo.module.css";

const BEE = "bee";
const CLOCK_START = 19 * 60 + 45;
const BEE_DELAY = 900;
const HANDOFF_DELAY = 700;
const WORKER_DELAY = 1400;
const MAX_LENGTH = 500;
const SINGLE_LINE = 40;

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
  const [showList, setShowList] = useState(false);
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

  const workers = new Map(copy.workers.map(worker => [worker.id, worker]));
  const chat = chats[active];
  const activeWorker = workers.get(active);
  const name = activeWorker?.name ?? copy.beeName;
  const draft = drafts[active] ?? "";

  useEffect(() => () => timers.current.forEach(timer => window.clearTimeout(timer)), []);

  useLayoutEffect(() => {
    const node = field.current;
    setExpanded(!!node && draft.length > 0 && node.scrollHeight > SINGLE_LINE);
  }, [draft]);

  useEffect(() => {
    const node = log.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [active, chat.messages.length, chat.busy, showList]);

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
    setShowList(false);
    update(id, () => ({ unread: 0 }));
  }

  function send() {
    const text = draft.trim();
    if (!text) return;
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

  function rowTime(id: string) {
    const current = chats[id];
    const last = current.messages.at(-1);
    if (current.yesterday && !current.messages.some(message => message.fresh)) return copy.yesterday;
    return last?.time ?? "";
  }

  const needle = query.trim().toLowerCase();
  const rows = [BEE, ...copy.workers.map(worker => worker.id).sort((a, b) => chats[b].rank - chats[a].rank)]
    .filter(id => !needle || (workers.get(id)?.name ?? copy.beeName).toLowerCase().includes(needle));

  function status(id: string) {
    const worker = workers.get(id);
    return chats[id].busy || worker?.status === "working" ? "working" : "idle";
  }

  function avatar(id: string, size: "xs" | "sm" | "md" = "md") {
    return <AppAvatar workerId={id === BEE ? undefined : id} status={status(id)} size={size} />;
  }

  function senderOf(message: Entry) {
    if (message.from === "bee") return { name: copy.beeName, avatar: avatar(BEE, "xs") };
    return { name: activeWorker!.name, avatar: avatar(active, "xs") };
  }

  return <div className={`${styles.root} app-ui`}><div className={styles.demo} data-view={showList ? "list" : "chat"} role="region" aria-label={copy.label}>
    <aside className={styles.sidebar}>
      <div className={styles.sidebarTop}>
        <label className={styles.search}>
          <Search size={16} strokeWidth={1.75} aria-hidden="true" />
          <input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder={copy.search} aria-label={copy.search} />
        </label>
        <span className={styles.glyph} aria-hidden="true"><Plus size={18} strokeWidth={1.75} /></span>
      </div>
      <ul className={styles.list}>
        {rows.map(id => {
          const worker = workers.get(id);
          const current = chats[id];
          return <li key={id}>
            <button type="button" className={styles.row} aria-current={id === active ? "true" : undefined} onClick={() => open(id)}>
              {avatar(id)}
              <span className={styles.rowText}>
                <span className={styles.rowLine}>
                  <span className={styles.rowName}>{worker?.name ?? copy.beeName}</span>
                  <span className={styles.rowTime}>{rowTime(id)}</span>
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
        <ChevronDown size={14} strokeWidth={1.75} />
        <Settings className={styles.settings} size={18} strokeWidth={1.75} />
      </div>
    </aside>

    <section className={styles.chat} aria-label={name}>
      <header className={styles.header}>
        <button type="button" className={styles.back} onClick={() => setShowList(true)} aria-label={copy.back}>
          <ChevronLeft size={18} strokeWidth={1.75} aria-hidden="true" />
        </button>
        {avatar(active, "sm")}
        <span className={styles.headerText}>
          <span className={styles.headerName}>{name}</span>
          <span className={styles.headerSub}>
            {activeWorker ? `${activeWorker.engine} · ${activeWorker.description}` : chat.busy ? copy.working : copy.idle}
          </span>
        </span>
        <span className={styles.glyph} aria-hidden="true"><SquarePen size={18} strokeWidth={1.75} /></span>
      </header>

      <div ref={log} className={styles.log} role="log" aria-live="polite">
        <div className={styles.thread}>
          {chat.yesterday && <p className={styles.day}>{copy.yesterday}</p>}
          {chat.messages.map((message, index) => {
            const starts = chat.messages[index - 1]?.from !== message.from;
            const ends = chat.messages[index + 1]?.from !== message.from;
            const classes = [message.from === "you" ? styles.own : styles.message, starts && styles.groupStart, message.fresh && styles.fresh];
            const corners = { "data-start": starts || undefined, "data-end": ends || undefined };
            if (message.from === "you") {
              return <div key={message.id} className={classes.filter(Boolean).join(" ")}>
                {starts && <time className={styles.time}>{message.time}</time>}
                <p className={`${styles.bubble} ${styles.ink}`} {...corners}>{message.text}</p>
              </div>;
            }
            const who = senderOf(message);
            const target = message.handoff ? workers.get(message.handoff.worker) : undefined;
            return <div key={message.id} className={classes.filter(Boolean).join(" ")}>
              {starts && <span className={styles.meta}>{who.avatar}<span className={styles.sender}>{who.name}</span><time className={styles.time}>{message.time}</time></span>}
              {message.handoff && target ? <button type="button" className={styles.handoff} onClick={() => open(target.id)}>
                {avatar(target.id)}
                <span className={styles.handoffText}>
                  <span className={styles.handoffTitle}>{fill(copy.handedOffTo, { name: target.name })}<ArrowRight size={14} strokeWidth={1.75} aria-hidden="true" /></span>
                  <span className={styles.handoffTask}>{message.handoff.task}</span>
                  {message.handoff.cron && <span className={styles.schedule}><span className={styles.chip}>{copy.recurring}</span><code>{message.handoff.cron}</code></span>}
                </span>
              </button> : <p className={styles.bubble} {...corners}>{message.text}</p>}
            </div>;
          })}
        </div>
      </div>

      {chat.busy && <div className={styles.activity} role="status">
        {avatar(active, "sm")}
        <span className={styles.shimmer}>{copy.working}</span>
      </div>}

      <form className={styles.composer} onSubmit={event => { event.preventDefault(); send(); }}>
        <div className={styles.box} data-expanded={expanded || undefined}>
          <span className={styles.round} aria-hidden="true"><Paperclip size={16} strokeWidth={1.75} /></span>
          <textarea
            ref={field}
            rows={1}
            value={draft}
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
        <p className={styles.hint}>{copy.hint}</p>
      </form>
    </section>
  </div></div>;
}

export default HeroDemo;
