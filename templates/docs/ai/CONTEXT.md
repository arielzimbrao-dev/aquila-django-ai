# CONTEXT.md — project rules and map

> Project knowledge for AI agents (method: `aquila-django-ai`). **(to fill in)** — the `aquila-docs` skill
> fills it from the code; the dev validates. Precedence: `.aquila/core/precedence.md` — real code wins.
> Budget: ≤ 14.5 KB. Long detail goes to `docs/`; only the pointer stays here.

## 1. Overview

<5 lines: what the system does, for whom, main inputs and outputs.>

**Stack:** Django <version> · Python <version> · <database · DRF? · task queue · cache · cloud> (versions:
the lockfile / requirements).

## 2. Map: problem → where to look

Start here and at [`docs/c4/`](../c4/README.md); **then** confirm in the code. No broad sweeps.

- <Area/problem> → `<real path>` (<key file>) · doc: <link>
- Task from a track → [`docs/tracks/README.md`](../tracks/README.md)
- Per-folder rules → [`.github/instructions/`](../../.github/instructions/) (`applyTo`)
- Build/change (recipes, API, events, conventions) → [`docs/reference/`](../reference/README.md) ·
  operate (diagnosis, replay, rollout) → [`docs/runbooks/`](../runbooks/README.md)

## 3. Layers

<Apps and what each owns; inside an app: urls → views/serializers → services/selectors → models; tasks and
signals; what each may import. Business logic in a view, serializer or signal is a bug.>

## 4. Invariants (always preserve)

- <e.g.: every queryset on customer data is scoped to the request's account>
- <e.g.: output only via outbox; idempotent input; schema only via migration>

## 5. Large docs (read by section only)

- <file> — <which section to open for what>

## 6. Git and deploy

- Branches: <convention> · PR to <branch> · deploy: <CI/CD only?>
