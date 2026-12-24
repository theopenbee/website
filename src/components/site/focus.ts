import type { KeyboardEvent } from "react";

export function moveFocus(event: KeyboardEvent, selector: string, axis: "vertical" | "horizontal") {
  const [prev, next] = axis === "vertical" ? ["ArrowUp", "ArrowDown"] : ["ArrowLeft", "ArrowRight"];
  if (![prev, next, "Home", "End"].includes(event.key)) return;
  const items = Array.from(event.currentTarget.querySelectorAll<HTMLElement>(selector));
  const index = items.indexOf(event.target as HTMLElement);
  if (index < 0) return;
  event.preventDefault();
  const step = event.key === prev ? -1 : 1;
  const target = event.key === "Home" ? 0 : event.key === "End" ? items.length - 1 : (index + step + items.length) % items.length;
  items[target].focus();
}
