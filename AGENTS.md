# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this repo is

A **pi package** (the `pi` coding agent from `@earendil-works/pi-coding-agent`) that ships extensions, skills, and prompt templates. It is not an application and has no build output.

`package.json` has no `scripts` and no `dependencies` — the `"keywords": ["pi-package"]` entry is what marks the directory as an installable pi package. There is **nothing to build, lint, or test**; pi loads the TypeScript directly via jiti at runtime.

## Development loop

```bash
pi install -l ../pi-extensions   # register in a project's .pi/settings.json
pi install ~/Working/grinder/pi-extensions   # or globally, in ~/.pi/agent/settings.json
pi -e ./extensions/ntfy/index.ts             # load one extension for a throwaway run
```

Iterate by editing a file and running `/reload` inside pi — extensions, skills, prompts and themes hot-reload with no restart. Verify a tool registered with `pi list` / `pi config`; watch the TUI for load errors. The only way to "test" a change is to exercise the tool in a pi session.

## Layout conventions (auto-discovery)

Pi discovers resources by path, so directory shape is load-bearing:

- `extensions/*.ts` or `extensions/<name>/index.ts` — an extension module. Default-exports `function (pi: ExtensionAPI)` and calls `pi.registerTool(...)` / `pi.on(...)` / `pi.registerCommand(...)`.
- `skills/<name>/SKILL.md` — a skill. **Must** be a directory containing `SKILL.md`; a flat `skills/foo.md` is not discovered.
- `prompts/<name>.md` — a prompt template, invoked as `/name` (e.g. `prompts/plan.md` → `/plan`). Filename becomes the command name; `description` + optional `argument-hint` frontmatter drive autocomplete; `$@`/`${@:-default}` substitute arguments.

Frontmatter drives behaviour: `name` + `description` are required, and `disable-model-invocation: true` makes a skill user-invoked only (`/handoff`, `/grill-me`) rather than something the model reaches for on its own.

## Extension ↔ skill pairing

The pattern here is that an extension and a skill of the same name are two halves of one feature:

- `extensions/loop/index.ts` registers `/loop`, `/research`, and the checkpoint/completion tools.
- `skills/research/SKILL.md` + `skills/research/program.md` carry the *judgment* — the research methodology, role contracts, and verification rubric. None of that belongs in a tool description.

When adding a feature, decide which half it needs. Guidance-only additions (`customize-pi`, `handoff`, `grill-me`) are skills with no extension.

## Research invocation guard

Research only ever starts or resumes on explicit user invocation — never by the model or by session-restart hooks:

- `/research` (start/resume/loop) are user-typed slash commands; `skills/research/SKILL.md` has `disable-model-invocation: true`.
- `research_checkpoint` is only **exposed** while a user-started research loop is active (`syncLoopTools` in `extensions/loop/engine.ts` / `index.ts`) and **refuses to execute** otherwise (`commandName !== "research"` guard in the tool's execute).
- `session_start` pauses any restored active loop for any reason and tells the user to type `/research resume`; it also pauses the retained workspace lifecycle so the resume path is resumable. A restored loop never auto-continues and never queues a continuation.
- The only way back is the user-typed `/research resume`: it resumes the workspace *and* re-activates the loop engine (`engine.resumeState` + `engine.persist`), which re-exposes the research tools.
- `routeResearchWorkspaceCommand` takes `pi` so the resume path can persist the re-activated loop state — don't drop that parameter.

Invariant tests live in `tests/research-invocation-guard.test.ts` (restore → paused/no-tools/no-continuation, explicit resume → active/tools/continuation, checkpoint refuses outside a run).

## `.pi/` in this repo

`.pi/settings.json` is this workspace's own pi config and includes `".."` — the repo installs itself so the extensions and skills under development are live while working here. It also pulls `git:github.com/obra/superpowers` and the `pi-hashline-edit` / `pi-lens` / `pi-lean-ctx` npm packages.

`.pi/git/` and `.pi/npm/` are pi's local package caches (each self-ignores via its own `.gitignore`). Don't commit `.pi/` contents or treat vendored code under `.pi/git/` as part of this project.

<!-- lean-ctx -->
## lean-ctx

lean-ctx is active — the MCP tools replace native equivalents.
Full rules: LEAN-CTX.md (open on demand — do not auto-load).
<!-- /lean-ctx -->
<!-- /lean-ctx -->
