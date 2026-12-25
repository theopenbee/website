---
title: GitHub
description: 在 GitHub issue 和 PR 里 @ Bee，回复会出现在评论里。
---

插件 ID `github`。在 issue 或 PR 里 @ 这个账号，Bee 就会接下请求，并在评论里回复。

## 1. 准备 GitHub

1. 选一个账号作为 Bee 的身份。最清楚的做法是单独注册一个账号，邀请进仓库并给 **Write** 权限。用你自己的账号也可以，但 @ 自己很别扭，改用标签触发。
2. 登录这个账号，为这些仓库创建 [fine-grained 令牌](https://github.com/settings/personal-access-tokens/new)，**Issues** 和 **Pull requests** 都设为 **Read and write**。

## 2. 接入 OpenBee

在 **设置 → 插件 → 插件市场** 里安装 **GitHub**，填好以下配置并启用：

| 配置项 | 填写 |
| --- | --- |
| 个人访问令牌 | 第 1 步获取 |
| 仓库 | 必填，`owner/repo`，每行一个 |
| 对话标签 | 默认 `openbee` |
| 额外允许的用户 | 选填，没有写权限也能找 Bee 的用户名 |
| 旁听仓库动态 | 选填，把其他 issue 和评论记下来，交给 [watcher 员工](/zh/docs/watching/) |

:::caution
启用时，已经带这个标签的未关闭 issue 会一次性交给 Bee。
:::

## 工作方式

- 在评论或新 issue 里 @ 这个账号。带标签的未关闭 issue 里，每条评论都会交给 Bee，不用 @。
- 只有对仓库有写权限的人能找到 Bee，标签也只认这些人打的。其他人一律忽略，公开仓库里的陌生人没法给你的员工派活。
- 每个 issue 或 PR 是一个对话。👀 表示 Bee 已收到，回复以令牌所属账号发出。
- 员工没法在 GitHub 评论里附带文件，只能发文字或链接。想让员工推送修复，给它配好自己的 git 凭据，插件的令牌不会交给员工。
