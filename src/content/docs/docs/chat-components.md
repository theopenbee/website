---
title: Chat components
description: Charts, checklists, forms and other components in worker and Bee replies.
---

In the desktop app, the web console and Lark / Feishu, workers and Bee can reply with components instead of plain text. Ask in your own words, for example "Show last week's signups as a chart" or "Give me a form for the trip details". They also use components on their own when one fits.

| Component | Use |
| --- | --- |
| Chart | A bar, line or pie chart of a few numbers. |
| Metrics | Key numbers with their change, such as revenue up 8%. |
| Steps | A guide you go through with **Next** and **Back**. |
| Cards | Options or places side by side, with images and links. |
| Swatches | Colors. Click one to copy its hex code. |
| Checklist | A list you tick off. |
| Form | Questions you answer with text fields, menus, sliders and switches. |

## Checklists and forms

- Ticks are saved on the server. They stay after a reload and are the same in the desktop app and the web console. The worker is not told about them.
- A form is sent once. Your answers go to the worker as your next message, and it carries on from there. Fill in the required fields first.
- In Bee's chat, answers to a worker's form go to that worker.

## In chat apps

| Chat app | What you see |
| --- | --- |
| Lark / Feishu | Native cards. Tick checklists and submit forms in the card; only the person the card answers can. Needs openbee 1.0.20 and the Lark / Feishu plugin 0.3.0. |
| Telegram and the others | Plain text: a chart becomes a list of values, a checklist a list with boxes, and a form a list of questions. Answer the form by replying with your answers. |

A reply too big for one Lark / Feishu card, such as one with more than five charts, arrives as plain text.

**Copy message** in the desktop app and the web console copies the plain text.
