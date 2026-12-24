import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, Copy, Download, FileCode2 } from "lucide-react";
import type { SiteContent } from "@/i18n/content";
import type { LatestRelease } from "@/lib/release";
import { moveFocus } from "./focus";
import styles from "./QuickStart.module.css";

interface QuickStartProps {
  copy: SiteContent["getStarted"];
  release: LatestRelease;
}

const DESKTOP_BREW = "brew install --cask theopenbee/tap/openbee-desktop";
const DESKTOP_SCOOP = "scoop bucket add theopenbee https://github.com/theopenbee/scoop-bucket\nscoop install theopenbee/openbee-desktop";
const SERVER = "npm install -g @theopenbee/cli\nopenbee server -d\nopenbee plugin install claude";

function External({ href, children }: { href: string; children: string }) {
  return <a className={styles.link} href={href} target="_blank" rel="noopener noreferrer">{children}<ArrowUpRight size={14} strokeWidth={1.75} aria-hidden="true" /></a>;
}

interface InstallCommandProps {
  title: string;
  language: string;
  code: string;
  copy: QuickStartProps["copy"];
}

function copySelection(element: HTMLElement) {
  const selection = window.getSelection();
  if (!selection) return false;
  const ranges = Array.from({ length: selection.rangeCount }, (_, i) => selection.getRangeAt(i));
  try {
    selection.selectAllChildren(element);
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    selection.removeAllRanges();
    for (const range of ranges) selection.addRange(range);
  }
}

function InstallCommand({ title, language, code, copy }: InstallCommandProps) {
  const command = useRef<HTMLElement>(null);
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const copied = status === "copied";

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setStatus("idle"), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  async function copyCommand() {
    try {
      await navigator.clipboard.writeText(code);
      setStatus("copied");
    } catch {
      setStatus(command.current && copySelection(command.current) ? "copied" : "failed");
    }
  }

  return <div className={styles.command}>
    <div className={styles.toolbar}>
      <FileCode2 size={16} strokeWidth={1.5} aria-hidden="true" />
      {title}
      <span className={styles.language}>{language}</span>
      <button
        type="button"
        aria-label={copied ? copy.copiedLabel : copy.copyLabel}
        onClick={copyCommand}
      >
        {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} strokeWidth={1.6} aria-hidden="true" />}
        <span>{copied ? copy.copiedLabel : copy.copyLabel}</span>
      </button>
    </div>
    <pre tabIndex={0}><code ref={command}>{code}</code></pre>
    {status === "failed" && <p role="alert">{copy.copyFailed}</p>}
  </div>;
}

export function QuickStart({ copy, release }: QuickStartProps) {
  const [tab, setTab] = useState("desktop");
  const options = [
    { id: "desktop", label: copy.desktopTab },
    { id: "server", label: copy.serverTab },
  ];
  return <section id="get-started" className="section" aria-labelledby="get-started-title">
    <div className="section-head" data-reveal>
      <h2 id="get-started-title" className="section-title">{copy.title}</h2>
      <p className="section-description">{copy.description}</p>
    </div>
    <div className={styles.tabs}>
      <div
        className={styles.choices}
        role="tablist"
        aria-label={copy.tabsLabel}
        onKeyDown={event => moveFocus(event, "button", "horizontal")}
      >
        {options.map(({ id, label }) => <button
          key={id}
          id={`tab-${id}`}
          type="button"
          role="tab"
          aria-selected={tab === id}
          aria-controls={`install-${id}`}
          tabIndex={tab === id ? 0 : -1}
          onFocus={() => setTab(id)}
          onClick={() => setTab(id)}
        >{label}</button>)}
      </div>
      <div id="install-desktop" role="tabpanel" aria-labelledby="tab-desktop" hidden={tab !== "desktop"}>
        <div className={styles.panel}>
          <div className={styles.column}>
            <p className={styles.lead}>{copy.desktopIntro}</p>
            <ul className={styles.downloads} aria-label={copy.downloadsLabel}>
              {release.downloads.map(item => <li key={item.id}>
                <a className={styles.download} href={item.href}>
                  <span>{copy.platforms[item.id]}</span>
                  <span className={styles.file}>{item.file}<Download size={16} strokeWidth={1.75} aria-hidden="true" /></span>
                </a>
              </li>)}
            </ul>
            <p className={styles.meta}>
              {release.version && <span>{copy.version} {release.version}</span>}
              <External href={release.notesUrl}>{copy.releaseNotes}</External>
              <External href={release.notesUrl}>{copy.allDownloads}</External>
            </p>
          </div>
          <div className={styles.column}>
            <h3 className={styles.subtitle}>{copy.packageManagers}</h3>
            <InstallCommand code={DESKTOP_BREW} title="macOS" language="bash" copy={copy} />
            <InstallCommand code={DESKTOP_SCOOP} title="Windows" language="powershell" copy={copy} />
            <p className={styles.note}>{copy.desktopNote} <a className={styles.link} href={copy.firstLaunch.href}>{copy.firstLaunch.label}</a></p>
          </div>
        </div>
      </div>
      <div id="install-server" role="tabpanel" aria-labelledby="tab-server" hidden={tab !== "server"}>
        <div className={styles.panel}>
          <div className={styles.column}>
            <p className={styles.lead}>{copy.serverIntro}</p>
            <InstallCommand code={SERVER} title={copy.terminal} language="bash" copy={copy} />
          </div>
          <div className={styles.column}>
            <p className={styles.note}>{copy.serverNote} <a className={styles.link} href={copy.serverDocs.href}>{copy.serverDocs.label}</a></p>
          </div>
        </div>
      </div>
    </div>
    <div className={styles.talk}>
      <div className={styles.talkCopy}>
        <h3 className={styles.subtitle}>{copy.talkTitle}</h3>
        <p className={styles.note}>{copy.talkText}</p>
      </div>
      <blockquote className={styles.prompt}><p>{copy.talkPrompt}</p></blockquote>
    </div>
  </section>;
}

export default QuickStart;
