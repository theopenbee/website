---
title: GitHub
description: Mention Bee in GitHub issues and pull requests, and get replies in comments.
---

Plugin ID `github`. Mention the account in an issue or pull request, and Bee picks up the request and replies in a comment.

## 1. Prepare GitHub

1. Pick the account Bee speaks as. A separate account invited to the repositories with **Write** access is clearest. Your own account works too, but then use the label, since mentioning yourself is awkward.
2. Signed in as that account, create a [fine-grained token](https://github.com/settings/personal-access-tokens/new) for the repositories, with **Issues** and **Pull requests** set to **Read and write**.

## 2. Connect OpenBee

Install **GitHub** from **Settings → Plugins → Marketplace**, fill in these settings and enable it:

| Setting | Value |
| --- | --- |
| Personal access token | From step 1 |
| Repositories | Required. `owner/repo`, one per line. |
| Conversation label | `openbee` by default |
| Extra allowed users | Optional. Usernames that may talk to Bee without write access. |
| Observe repository activity | Optional. Records other issues and comments for a [watcher worker](/docs/watching/). |

:::caution
On enable, open issues that already carry the label go to Bee at once.
:::

## How it works

- Mention `@<account>` in a comment or a new issue. On an open issue with the label, every comment goes to Bee, no mention needed.
- Only people with write access to the repository reach Bee, and the label only counts when one of them added it. Everyone else is ignored, so strangers on a public repository can't hand work to your workers.
- Each issue or pull request is one conversation. 👀 marks what Bee has picked up, and replies come from the token's account.
- Workers can't attach files to GitHub comments, so they send text or links. To let a worker push a fix, give it its own git credentials; the plugin's token stays with the plugin.
