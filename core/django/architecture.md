# Django — apps and architecture

Reference for [`../django.md`](../django.md) §2. Project rules (`docs/ai/CONTEXT.md`, golden files) win.

## Project layout

- The **project package** (where `settings`, root `urls.py`, `wsgi.py`/`asgi.py` live) holds configuration
  only — no models or business logic.
- **Apps** hold the domain: one per bounded area, named after it (`billing`, `catalog`), not after a technical
  layer (`models_app`, `api`). An app that every other app imports is a smell (split it or make it a library).
- Create apps the project's way (`manage.py startapp`, a cookiecutter, an `apps/` folder); register them in
  `INSTALLED_APPS` with their `AppConfig`.
- Large apps split modules into packages (`models/__init__.py` re-exporting, `views/`, `services/`) instead of
  2,000-line files.

## Layers inside an app

| Layer | Holds | Calls |
|---|---|---|
| `urls.py` | routes → views (named) | views |
| Views / viewsets | HTTP: parse/validate (form, serializer), authorize, call a service, respond | services, selectors |
| Forms / serializers | input validation and output shape | models (read), validators |
| `services.py` | business operations that **write** (create, transition, cancel), transactions, side effects | models, other apps' services, tasks |
| `selectors.py` (or manager/queryset methods) | business **reads** (filtered, annotated querysets) | models |
| Models | fields, constraints, small invariants on the instance (`clean`, properties) | — |
| Tasks | background work, retries; thin wrappers calling services | services |

- Follow the project's existing split (some projects use fat models or custom managers instead of services):
  consistency beats the textbook.
- **Signals** only to decouple apps that must not import each other, or for third-party models; never as the
  main path of a business flow (they hide control flow and run inside the sender's transaction). Prefer an
  explicit service call.
- Custom `QuerySet`/`Manager` methods (`Order.objects.pending_for(user)`) for reusable filters.

## Boundaries between apps

- An app uses another app through its services/selectors and public models, never by reaching into its
  internals or duplicating its queries.
- Foreign keys across apps are fine; circular imports between `models.py` files → use string references
  (`"billing.Invoice"`) and move shared logic out.
- The user model: `settings.AUTH_USER_MODEL` in relations, `get_user_model()` in code — never import
  `django.contrib.auth.models.User` directly when the project has a custom user.

## Admin

- `admin.py` per app; `list_select_related`/`list_prefetch_related` (or `get_queryset`) to avoid N+1 in the
  change list; `readonly_fields` for computed/sensitive data; `raw_id_fields`/`autocomplete_fields` for large FK
  tables. Admin actions call services, not raw updates.

## Management commands and scripts

- One-off or scheduled operations as management commands (`<app>/management/commands/<name>.py`) calling
  services; idempotent, with `--dry-run` when they write; output through `self.stdout`/`self.stderr`.

## Templates and static files (server-rendered projects)

- Logic in views/template tags, not templates; template inheritance (`{% extends %}`/`{% block %}`), and partials
  (`{% include %}`, or `{% partialdef %}` on Django 6.0+) instead of copy-paste.
- Static files through `{% static %}` and `STORAGES`; user uploads through the media storage, never served from
  the code tree.
