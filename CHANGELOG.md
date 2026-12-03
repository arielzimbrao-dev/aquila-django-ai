# Changelog

## 0.7.0 — 2026-12-03

First release of **aquila-django-ai**: the aquila method (plan → tests → implement → review, gates, docs, adapters for
Claude Code, GitHub Copilot and Codex) for Django projects (with or without Django REST Framework), generated from the same core as aquila-ai, aquila-react-ai
and aquila-next-ai.

- **No `package.json` in the project:** `npx -y aquila-django-ai@latest init` vendors the CLI in `.aquila/bin`; hooks and
  CI run `node .aquila/bin/aquila.mjs` (pinned, offline). The shared hook dispatcher (`# aquila-hooks v3`) finds
  it, so a Python backend and a Node frontend share one `.aquila-hooks/`.
- **Detection from Python manifests:** pyproject.toml, setup.cfg/setup.py, Pipfile, requirements*.txt and the uv,
  poetry and pdm lockfiles: gates (pytest/unittest, ruff/flake8/pylint, ruff format/black, mypy/pyright,
  coverage) through the project's runner, the CI install command, `ci.python-version`, coverage `fail_under`.
- **Lint engine: ruff** — the catalog's codes run with `ruff check --isolated`; `lint --baseline` uses
  `--add-noqa`; `--target-version` follows the project's Python.
- **Django conventions** in `core/django.md` and `core/django/`.
