---
title: Tasks
description: Run jobs now, later or on a schedule, and stop or cancel them.
---

Tell Bee what you need. Bee creates the task and picks the worker.

| Kind | Example |
| --- | --- |
| Now | "Fix the login redirect bug." |
| Once, later | "In 30 minutes, check whether the deploy finished." |
| Recurring | "Every weekday at 9:00, summarize yesterday's commits." |

Recurring tasks follow a cron schedule in the server's time zone and run until you cancel them.

## Results

- **Chat app:** in the same chat, prefixed with the worker's name.
- **Desktop app and web console:** in the worker's own chat. Open it from Bee's handoff card.

Failures and cancellations are reported in the same place. Failed tasks are not retried.

## View the process

The desktop app and the web console show each step a worker or the Bee took: its thinking, the files it read and changed, the commands it ran with their output, and the messages it sent.

| When | Where |
| --- | --- |
| Running | **View process** next to "Working" or "Thinking" at the bottom of the chat, or on the **Current run** card in the worker's profile; it updates every 2 seconds |
| Finished | Hover a worker or Bee reply and click **View process** next to its time |
| Handed off by Bee | The status row at the bottom of the handoff card |
| Failed or cancelled | **View process** on the notice |

- Needs engine plugins 0.3.0 or later (Claude Code, Codex, pi, OpenCode); every oi plugin has it. Older plugins show a hint to update them in **Settings → Plugins**.
- The top of the panel shows the tokens the run used; hover it for input, output and cache. Needs engine plugins 0.4.0 or later (Claude Code, Codex, pi, OpenCode). Codex shows it once the run ends; oi doesn't show it yet.
- Replies sent before you upgraded openbee have no link.
- Changed files show the changed lines; Codex only shows the file name.

## Queue and limits

- A worker runs one task at a time. The rest wait in line. Different workers run in parallel.
- A worker run stops after 24 hours, a Bee run after 10 minutes. Change `bee.engine.timeout.worker` and `bee.engine.timeout.bee` in `~/.openbee/config.yaml`, then run `openbee restart`.
- Tasks that run now continue the worker's earlier conversation in that chat. Later and recurring tasks start fresh.
- After a restart, unfinished tasks run again.

## Stop and cancel

| To | Do |
| --- | --- |
| Stop the current work | **Stop** in the worker's chat, or `/stop <worker>` |
| Cancel a scheduled task | `/cancel`, or tell Bee: "Cancel the daily commit summary." In Lark / Feishu, a new scheduled task comes with a **Cancel task** button. |
| See scheduled tasks | In the desktop app or web console, open the worker's profile: **Scheduled tasks** shows each one with its next and latest run. Anywhere, ask Bee: "Which recurring tasks do I have?" |
| Start over | **New conversation** or `/clear`. Scheduled tasks are kept. |
