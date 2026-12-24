import type { CSSProperties } from "react";
import parts from "./avatars.json";
import styles from "./AppAvatar.module.css";

const AVATAR_COLORS = 8;

export type AppAvatarSize = "xs" | "sm" | "md";
export type AppAvatarStatus = "idle" | "working" | "smile";

function avatarHash(id: string) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < id.length; i++) {
    hash ^= id.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash;
}

export function AppAvatar({ workerId, status = "idle", size = "md" }: { workerId?: string; status?: AppAvatarStatus; size?: AppAvatarSize }) {
  const bee = workerId === undefined;
  const hash = avatarHash(workerId ?? "bee");
  const fill = bee ? "var(--brand)" : `var(--avatar-${hash % AVATAR_COLORS + 1})`;
  const antennae = parts.antennae[bee ? 0 : 1 + ((hash >>> 8) % (parts.antennae.length - 1))];

  return <svg
    aria-hidden="true"
    viewBox="0 0 100 100"
    className={[styles.face, styles[size]].join(" ")}
    data-expression={status}
    style={{ "--phase": `-${(hash >>> 16) % 5400}ms` } as CSSProperties}
    fill="none"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d={parts.head} fill={fill} />
    <path className={styles.antennae} d={antennae} stroke={fill} strokeWidth={9} />
    <g transform="translate(0 7)">
      <path
        className={styles.eyes}
        d={parts.eyes[status]}
        stroke={bee ? "var(--bee-foreground)" : "var(--avatar-foreground)"}
        strokeWidth={status === "idle" ? 10 : 8}
      />
    </g>
  </svg>;
}

export default AppAvatar;
