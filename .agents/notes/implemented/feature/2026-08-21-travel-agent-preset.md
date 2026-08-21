# Agent Note: Travel agent preset with a local skill drop-in

Status: implemented

English | [中文](2026-08-21-travel-agent-preset.zh.md)

## Problem

The shipped roster is four coding compositions. A travel session started from that roster still receives bash, filesystem mutation, workspace `AGENTS.md`, and project engineering skills, so the model is a software agent that happens to be asked about flights. Travel procedures the person already keeps as local skill files have no dedicated root: dropping them into `~/.dsh/skills` mixes them with coding skills, and a project `.agents/skills` tree from a software checkout pollutes a travel session started in that repo.

Paid booking, GDS, and payment APIs are not the first gap. Without a composition that withholds the coding tools and loads travel skills, those APIs would still sit behind a coding agent.

## Decision

`travel` is a fifth shipped agent preset at `apps/cli/config/agent-presets/travel/`, mounted the same way as the other roster members ([per-session agent presets](../architecture/2026-08-03-per-session-agent-presets.md)). It is an agent-plane composition: persona, skill discovery, plan mode, compaction, `ask_user_question`, `todo_write`, and `web_search`. It mounts no shell, filesystem, LSP, goal, subagent, workflow, or workspace-instruction rows. `web_fetch` stays off: the host ships no fetch provider, because that provider is still an SSRF primitive, and this composition does not add one.

Skill discovery sets `includeDefaultRoots: false` and scans two `customSkillDirs` in first-wins order: `dshHomePath('travel-skills')` (`$DSH_HOME/travel-skills`, default `~/.dsh/travel-skills`), then the preset's own `skills/` directory. A missing user directory is empty state. Symlinks work because the filesystem provider follows them. Duplicate names in the user root hide the shipped procedure of the same name. The four shipped skill bundles are `adding-travel-skills`, `itinerary-planning`, `booking-confirmation`, and `visa-and-entry`. Local rank order among custom roots is [the skill system's](2026-07-05-skill-system.md) same-rank provider-local order.

The composition does not add a booking capability seam, a payment tool, or a computer-use browser. The persona and `booking-confirmation` skill state that the agent cannot place a paid reservation and must search the live offer again before asking for confirmation. Web localizes the `travel` system id the same way it localizes `standard`, `code`, `minimal`, and `cordis`.

## Alternatives considered

**Keep travel skills on the default project and user roots.** Rejected because a travel session started from this repository would inherit engineering skills from `.agents/skills`, and a traveler's `~/.dsh/skills` dump mixes coding and travel files under one catalog.

**A settings-page file upload for `SKILL.md`.** Rejected because the filesystem provider already watches a drop-in directory and follows symlinks; a second intake path would duplicate catalog invalidation without changing discovery.

**A `ctx.travel` booking seam in the same change.** Rejected because search, skills, and a confirmation ask already cover planning; a GDS or OTA provider needs its own Service Definition, vendor Provider, and guarded Consumer, which this composition does not pretend to supply.

**A specialist subagent per city or vendor.** Rejected while a single agent with web tools and skills has not saturated the planning task; splitting catalogs would add coordination without a booking API to specialize.

**Edit `agent-loop` into a search-quote-book workflow.** Rejected because the loop already runs tools until the turn ends; travel policy belongs in the tool set, the persona, and `tools/pre-execute` once a booking tool exists.

## Consequences

Choosing Travel mode on a new session yields a travel-planning agent whose skill catalog is the user drop-in plus the four shipped procedures, not the coding skill dump. Travelers add local skills by copying or symlinking into `$DSH_HOME/travel-skills`. The composition cannot ticket, pay, or fill a vendor checkout; those remain traveler actions after confirmation.

The roster grows by one shipped id. Web goldens that enumerate built-in presets include Travel mode. Creator-mode guidance lists `travel` among the shipped installs that must not be edited in place.

## Testing

`apps/cli/tests/web-agent-presets.e2e.ts` lists `travel` among the shipped ids, asserts its tool catalog has no coding tools, and proves a project `.agents/skills` tree does not enter a travel session. `apps/cli/tests/travel-preset.spec.ts` lists the four shipped bundles and a same-name drop-in winning first. The picker menu golden includes Travel mode. No keyless ACP/headless transcript is added: this composition does not change loop, session-lifecycle, or `SessionEventMap` output.
