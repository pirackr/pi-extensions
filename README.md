# Pi Extensions

A Pi package of production extensions, skills, and a planning prompt. It adds
autonomous research loops and completion notifications.

> Extensions execute with your user permissions. Review this package and only
> install sources you trust.

## Install

```sh
# Install globally (default): ~/.pi/agent/settings.json
pi install /absolute/path/to/pi-extensions

# Install for one trusted project: .pi/settings.json
cd /path/to/project
pi install -l /absolute/path/to/pi-extensions

# Try a single extension without installing the package
pi -e /absolute/path/to/pi-extensions/extensions/ntfy/index.ts
```

Pi auto-discovers `extensions/`, `skills/`, and `prompts/`. After changing a
local installation, run `/reload` in Pi. Git and npm package installs resolve
runtime dependencies automatically; for repository development, install them
with `npm install`.

## Included resources

| Resource | What it provides |
| --- | --- |
| `extensions/loop` (with research modules) | `/loop` for general autonomous programs and `/research` for retained, evidence-driven research runs. |
| `extensions/ntfy` | Opt-in session completion notifications via `/ntfy`. |
| `skills/` | `customize-pi`, `grill-me`, `handoff`, `org2pdf`, `research`. |
| `prompts/plan.md` | The `/plan` implementation-planning prompt. |

## Autonomous loops and research

`/loop` runs a mission against a program file until its completion condition,
round limit, token budget, or no-progress limit is reached:

```text
/loop [--program <path>] [--max-rounds N] [--tokens N] [--no-progress N|off] <mission>
```

Use `/loop status`, `/loop pause`, `/loop resume`, or `/loop clear` to manage
the active loop. `complete_loop` is available to the model only for marking a
run complete after the program's completion condition is actually satisfied.

`/research` applies the bundled research program, delegates every role to a
subagent provider (supplied by an external package), and creates a retained
workspace under the project
root's `.research/` directory:

```text
/research --profile standard "Compare N100 and Ryzen 7 7730U for a homelab"
```

Research profiles are `quick`, `standard`, `intermediate`, `deep`, and
`open-ended`; they set source, round, and dispatch limits in
`config/research.json`. A research workspace stores its immutable manifest,
mutable state, sources and notes, intermediate reports, verification evidence,
and final cited `report.org`. Use `/research list`, `status`, `pause`,
`resume`, or `clear` to operate on retained workspaces.

Research never resumes automatically after a session restart. Resume it only
with the explicit `/research resume` command. The `research_checkpoint` tool
is exposed only during an active user-started research run.

## Notifications

The ntfy extension sends `Task finished` only after you enable it for the
current session:

```text
/ntfy          # show status
/ntfy on       # enable completion notifications
/ntfy off      # disable them
/ntfy test     # send a test notification
```

Configure a topic in `$PI_AGENT_DIR/ntfy/config.json` (normally
`~/.pi/agent/ntfy/config.json`):

```json
{
  "server": "https://ntfy.sh",
  "topic": "your-private-topic",
  "token": "optional-access-token"
}
```

`NTFY_SERVER`, `NTFY_TOPIC`, and `NTFY_TOKEN` override that file. No
project-local ntfy configuration is read.

## Develop and verify

```sh
npm install
npm test

# Register this checkout in the current project's Pi settings.
pi install -l /absolute/path/to/pi-extensions
# Then use /reload in Pi after editing a resource.
```

TypeScript is loaded directly by Pi through jiti; there is no build step.
Tests use Vitest and live under `tests/`.

## Repository layout

```text
config/       Packaged defaults for extensions
extensions/   Pi extension entry points and implementation
skills/       Auto-discovered SKILL.md guidance
prompts/      Auto-discovered prompt templates
docs/         Design notes and historical plans
tests/        Vitest unit, integration, and smoke tests
types/        Local TypeScript declarations
```

For Pi package installation, resource filtering, and security details, see the
[Pi package documentation](https://pi.dev/docs/latest/packages).
