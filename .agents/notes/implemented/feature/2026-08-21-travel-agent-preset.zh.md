# Agent Note: Travel agent preset with a local skill drop-in

Status: implemented

[English](2026-08-21-travel-agent-preset.md) | 中文

## 问题

随附名单里只有四套编码组装。从该名单开始的旅行会话仍会得到 bash、文件系统写入、工作区 `AGENTS.md` 和项目工程 skills，于是模型是一个被拿去问机票的软件 Agent。旅客已经写在本地的旅行流程没有专用根目录：丢进 `~/.dsh/skills` 会和编码 skills 混在一起；从软件仓库启动的旅行会话还会吃到该仓库 `.agents/skills` 里的工程技能。

付费下单、GDS 和支付 API 并不是第一道缺口。若没有一套拿掉编码工具、专门加载旅行 skills 的组装，那些 API 仍然会挂在编码 Agent 后面。

## 决策

`travel` 是第五个随附 agent preset，位于 `apps/cli/config/agent-presets/travel/`，挂载方式与名单中其他成员相同（[逐会话 agent preset](../architecture/2026-08-03-per-session-agent-presets.zh.md)）。它是 agent 平面组装：人设、skill 发现、plan mode、压缩、`ask_user_question`、`todo_write`，以及 `web_search`。它不挂载 shell、文件系统、LSP、目标、子代理、工作流或工作区指令行。`web_fetch` 保持关闭：宿主未随附 fetch 提供方，因为该提供方仍是 SSRF 原语，本组装也不额外加入。

Skill 发现设 `includeDefaultRoots: false`，并按先到先得扫描两个 `customSkillDirs`：先是 `dshHomePath('travel-skills')`（`$DSH_HOME/travel-skills`，默认 `~/.dsh/travel-skills`），然后是该 preset 自己的 `skills/` 目录。用户目录不存在表示空。文件系统提供方会跟随符号链接。用户根目录中的同名 skill 会盖掉随附流程。四份随附 skill 包是 `adding-travel-skills`、`itinerary-planning`、`booking-confirmation` 和 `visa-and-entry`。自定义根之间的同 rank 顺序是 [skill 系统](2026-07-05-skill-system.zh.md) 的提供方本地顺序。

这套组装不增加预订 capability seam、支付工具或 computer-use 浏览器。人设与 `booking-confirmation` skill 写明：Agent 不能代为下单，必须在请求确认前重新搜索实时报价。Web 对 `travel` 这个 system id 的本地化方式，与 `standard`、`code`、`minimal`、`cordis` 相同。

## 考虑过的替代方案

**把旅行 skills 放在默认的项目根与用户根。** 否决，因为从本仓库启动的旅行会话会继承 `.agents/skills` 里的工程技能，而旅客的 `~/.dsh/skills` 会把编码与旅行文件混进同一份目录。

**在设置页上传 `SKILL.md`。** 否决，因为文件系统提供方已经监视投放目录并跟随符号链接；第二条摄入路径只会重复目录失效，而不改变发现规则。

**在同一次改动里做 `ctx.travel` 预订 seam。** 否决，因为检索、skills 和确认询问已经覆盖规划；GDS 或 OTA 提供方需要自己的 Service Definition、供应商 Provider 和受防护的 Consumer，本组装并不假装提供这些。

**按城市或供应商拆专家子代理。** 否决，因为在单个 Agent 加网页工具与 skills 尚未用满规划任务之前，拆目录只会增加协同，却没有可特化的预订 API。

**把 `agent-loop` 改成搜索—报价—下单工作流。** 否决，因为循环已经在回合结束前一直调用工具；旅行策略属于工具集、人设，以及将来出现预订工具时的 `tools/pre-execute`。

## 后果

在新会话上选择旅行模式，会得到一个旅行规划 Agent：其 skill 目录是用户投放目录加上四份随附流程，而不是编码 skill 堆。旅客通过复制或符号链接到 `$DSH_HOME/travel-skills` 来加入本地 skills。该组装不能出票、支付或填写供应商结账页；这些在确认之后仍由旅客自己完成。

名单增加一个随附 id。枚举内置 preset 的 Web golden 包含旅行模式。创造模式的引导把 `travel` 列入不得原地编辑的随附安装。

## 测试

`apps/cli/tests/web-agent-presets.e2e.ts` 把 `travel` 列入随附 id，断言其工具清单不含编码工具，并证明项目 `.agents/skills` 树不会进入旅行会话。`apps/cli/tests/travel-preset.spec.ts` 列出四份随附包，并证明同名投放目录先到先得。选择器菜单 golden 包含旅行模式。没有新增无密钥 ACP/headless 转写：本组装不改变循环、会话生命周期或 `SessionEventMap` 输出。
