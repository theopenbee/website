---
title: Workers
description: Create and manage workers, and set their engine, folder, rules and permissions.
---

A worker is an agent CLI with its own engine, working folder, rules and permissions. Bee hands each job to a worker, and several workers can run at once.

## Create

Tell Bee:

> Create a worker named Maya for backend fixes, working in ~/code/api.

Or click **+** at the top of the chat list. In the desktop app, ⌘N or Ctrl+N also works.

| Field | Notes |
| --- | --- |
| Name | Required and unique. |
| AI engine | Required. Starts on the default engine. |
| Model | Optional. Pick one the engine lists or type a name, such as `opus` or `deepseek/deepseek-flash`. Blank uses the default model from Settings, or the engine's own default. |
| Description | What the worker is for. Bee routes jobs by it, so fill it in. |
| Work constraints | Standing rules, see [Work constraints](/docs/constraints/). |
| Engine args | Extra CLI flags, such as `--effort high`. |
| Work directory | Defaults to `~/.openbee/worker/<worker id>`. Created if missing. |
| Permissions | See [Permissions](#permissions). |

The last four are under **Advanced settings**.

## Hand out work

- Tell Bee the job. Bee picks the worker by description.
- Start the message with a worker's name to skip Bee: `Maya check the login test`. This needs a name without spaces.
- In the desktop app and the web console, every worker also has its own chat.

## Status

The dot on the avatar shows **Idle**, **Working** or **Error**. A working worker queues further tasks. Error means the last run failed, for example because the engine is not installed. `/list` shows every worker's status.

## Avatar

With an avatar plugin installed, such as `mfers` from the Marketplace, every new worker gets an avatar no other worker uses yet. Existing workers keep their initials. To change it, click **Edit**, then **Change avatar**: pick one, **Random** or **Initials**, then save. Disable the plugin and workers show their initials again.

## Edit

Click the worker's name at the top of its chat, then **Edit**. The **Constraints**, **Permissions** and **Env** tabs are there too. Or tell Bee.

A worker without its own engine uses the default engine: Settings → **Default engine**, or `/engine <engine>`. Switching engines starts a fresh conversation.

## Model

- The list comes from the engine. OpenCode, pi and oi only list providers they have a key for, so add the key in **Env** first.
- Each engine keeps its own model, so switching engines does not carry the model over.
- Settings → **Models** sets a default model per engine for workers without their own, and the model Bee runs on.
- If the engine args already set a model (`--model` or `-m`), the engine args win.
- Needs engine plugins 0.2 or newer. Older ones ignore the field.

## Permissions

A worker can always message you. To let it read OpenBee data while it works, grant:

| Permission | Reads |
| --- | --- |
| Read Workers | Workers and their status |
| Read Tasks | Tasks and their runs |
| Read Messages | Message history |
| Read Observed Messages | Group messages recorded for [watching](/docs/watching/) |

New workers have none. Only Bee can create or change workers and tasks.

## Environment variables

They reach the engine on every run. Set **Global variables** and **Bee variables** in Settings → **Env**, and per-worker ones in the worker's **Env** tab. The worker's value wins on the same key.

## Delete

Open the worker's profile, choose **Delete worker** and type its name to confirm. Tick **Also delete work directory** to remove its folder. Its chat history goes too.
