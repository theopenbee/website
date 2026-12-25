---
title: GitHub
description: Label GitHub issues and pull requests for Bee, and get replies in comments.
---

Plugin ID `github`. Bee works on issues and pull requests that an allowed account labels, and replies in comments.

## 1. Prepare GitHub

1. Pick the account Bee replies as. Your own account works; a separate account invited to the repositories keeps Bee's replies apart from yours.
2. Signed in as that account, create a [fine-grained token](https://github.com/settings/personal-access-tokens/new) for the repositories, with **Issues** and **Pull requests** set to **Read and write**.
3. Create a label for Bee in each repository, such as `openbee`.

## 2. Connect OpenBee

Install **GitHub** from **Settings → Plugins → Marketplace**, fill in these settings and enable it:

| Setting | Value |
| --- | --- |
| Personal access token | From step 1 |
| Repositories | Required. `owner/repo`, one per line. |
| Allowed accounts | Required. GitHub usernames, one per line. Only their labels and comments reach Bee. |
| Trigger label | `openbee` by default |
| Observe repository activity | Optional. Records other issues and comments for a [watcher worker](/docs/watching/). |

:::caution
On enable, open issues that an allowed account already labelled go to Bee at once.
:::

## How it works

- An allowed account adds the label to an open issue or pull request, and Bee gets it with its comments. After that, their comments go to Bee too, no @mention needed.
- A label added by anyone else, an issue template or a workflow doesn't count. To take such an issue, remove the label and add it again.
- Comments from accounts outside the list never reach Bee, even from people with write access.
- Each issue or pull request is one conversation. 👀 marks what Bee has picked up, and replies come from the token's account.
- Workers can't attach files to GitHub comments, so they send text or links. To let a worker push a fix, give it its own git credentials; the plugin's token stays with the plugin.
