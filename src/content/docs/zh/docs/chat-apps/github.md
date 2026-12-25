---
title: GitHub
description: 给 GitHub issue 和 PR 打标签交给 Bee，回复会出现在评论里。
---

插件 ID `github`。Bee 处理由允许的账号打了标签的 issue 和 PR，并在评论里回复。

## 1. 准备 GitHub

1. 选一个账号作为 Bee 回复时的身份。用你自己的账号就行；单独注册一个账号邀请进仓库，可以把 Bee 的回复和你的区分开。
2. 登录这个账号，为这些仓库创建 [fine-grained 令牌](https://github.com/settings/personal-access-tokens/new)，**Issues** 和 **Pull requests** 都设为 **Read and write**。
3. 在每个仓库里创建一个给 Bee 用的标签，例如 `openbee`。

## 2. 接入 OpenBee

在 **设置 → 插件 → 插件市场** 里安装 **GitHub**，填好以下配置并启用：

| 配置项 | 填写 |
| --- | --- |
| 个人访问令牌 | 第 1 步获取 |
| 仓库 | 必填，`owner/repo`，每行一个 |
| 允许触发的账号 | 必填，GitHub 用户名，每行一个。只有他们打的标签和写的评论会交给 Bee |
| 触发标签 | 默认 `openbee` |
| 旁听仓库动态 | 选填，把其他 issue 和评论记下来，交给 [watcher 员工](/zh/docs/watching/) |

:::caution
启用时，允许的账号已经打过标签的未关闭 issue 会一次性交给 Bee。
:::

## 工作方式

- 允许的账号给未关闭的 issue 或 PR 打上标签，Bee 就会收到它和已有评论。之后这些账号的评论也会交给 Bee，不用 @。
- 其他人、issue 模板或 workflow 打的标签不算数。要接手这种 issue，把标签摘掉再打一次。
- 名单外的人的评论不会交给 Bee，有仓库写权限也一样。
- 每个 issue 或 PR 是一个对话。👀 表示 Bee 已收到，回复以令牌所属账号发出。
- 员工没法在 GitHub 评论里附带文件，只能发文字或链接。想让员工推送修复，给它配好自己的 git 凭据，插件的令牌不会交给员工。
