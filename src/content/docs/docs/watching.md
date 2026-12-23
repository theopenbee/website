---
title: Watching group chats
description: A watcher worker reads your group chats and tells you only what matters.
---

Turn on observing for a chat app, and OpenBee records group messages that don't @ the bot. Bee never answers them. A watcher worker reads them on a schedule and messages you only when something needs you, such as a customer deadline or an outage.

## Set it up

1. In **Settings → Plugins**, open the chat app's settings, turn on **Observe group messages** and save. Tell the group first.
2. Tell Bee, for example "Watch my group chats every morning at 9 and tell me what matters". Bee creates a **Watcher** worker with the **Read Observed Messages** permission and schedules it.
3. When the watcher speaks up, rate it with **Useful** or **Not useful**. It learns what to skip.

A run with nothing worth saying sends nothing. To run it now, tell Bee "run Watcher now".

| Chat app | Also needs |
| --- | --- |
| Telegram | Privacy mode off: send `/setprivacy` to @BotFather, choose **Disable**, then re-add the bot to the group. Or make the bot a group admin. |
| Discord | **Message Content Intent**, already part of the bot setup. |
| Lark / Feishu | The scope `im:message.group_msg`, which needs admin approval. Without it Feishu delivers only @mentions. |

Needs openbee 1.0.21, and Telegram 0.3.0, Discord 0.3.0 or Lark / Feishu 0.4.0.

## Good to know

- Recorded messages stay on your machine for 30 days. Only Bee and workers with **Read Observed Messages** can read them.
- Messages that @ the bot are answered as usual and are not recorded.
- Attachments are recorded by name only.
- Lark / Feishu doesn't send names, so the watcher sees people and groups by ID.
- The watcher keeps what it learned in `watch/profile.md` in its work directory. Edit it to tell it what you care about.
