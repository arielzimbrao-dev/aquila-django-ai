# Django conventions

How agents write Django code under aquila-django-ai. Project rules win (`docs/ai/`, `.github/instructions/`,
golden files — [`golden-files.md`](golden-files.md)); this file is the default when the project is silent.
Open a reference file only for the area the task touches.

## 1. Version first

1. Read the installed major: `django` in the venv, else the lockfile (`uv.lock`, `poetry.lock`), else the pin
   in `requirements*.txt`/`pyproject.toml`. The generated `AGENTS.md` states it (`Django <major>`, refreshed by
   `node .aquila/bin/aquila.mjs sync`); the installed package still wins on conflict ([`precedence.md`](precedence.md)).
2. Apply the rules of that version from [`django/versions.md`](django/versions.md). Never use an API newer than
   the project's Django; never "upgrade while passing by" — a Django upgrade is its own task (ADR + plan,
   deprecation warnings fixed first).
3. Python: the project's Python version limits the syntax too — [`python/versions.md`](python/versions.md);
   dependencies through the manifest and the lockfile — [`python/packaging.md`](python/packaging.md).
4. Third-party apps (DRF, Celery, django-filter, allauth…): the version the lockfile pins; read its docs for
   that version.

## 2. Checklist (default rules)

**Apps & layout** — [`django/architecture.md`](django/architecture.md)
- One app per bounded domain area (`billing`, `accounts`), each with `models.py` (or `models/`), `admin.py`,
  `apps.py`, `urls.py`, `views.py`, `tests/`, `migrations/`; business logic in `services.py`/`selectors.py` (or
  the project's convention), not in views, serializers or signals.
- Apps depend in one direction; cross-app access goes through the other app's services/selectors, not its
  models' internals. Reference the user model with `settings.AUTH_USER_MODEL` / `get_user_model()`.

**Models & data** — [`django/data.md`](django/data.md)
- Every schema change ships with its migration (`makemigrations`, reviewed, committed); the `migrations` gate
  fails when one is missing. Never edit a migration that has been merged/deployed; data migrations with
  `RunPython` and a reverse function.
- Constraints in the database (`UniqueConstraint`, `CheckConstraint`, `null`/`blank` deliberate, `on_delete`
  chosen) — not only in forms. String fields: `blank=True`, never `null=True` (empty string is the empty value).
- Querysets: `select_related`/`prefetch_related` for every relation the code touches in a loop; `only()`/
  `values()` for large reads; `exists()`/`count()` instead of loading; `bulk_create`/`update()` for batches;
  pagination for lists. N+1 is a bug.
- Writes that must be all-or-nothing in `transaction.atomic()`; side effects (emails, tasks, webhooks) in
  `transaction.on_commit(...)`; races with `select_for_update()` or `F()` expressions, uniqueness by constraint.

**Views, URLs & APIs** — [`django/http.md`](django/http.md)
- Views are thin: validate input (form/serializer) → call one service → render/return. Every input is validated
  by a `Form`/`ModelForm` or a DRF serializer; never trust `request.POST`/`request.data` raw.
- Authorization on every view (`LoginRequiredMixin`/`@login_required`, permissions, object-level checks —
  filter querysets by the user/tenant, never fetch by id alone). DRF: `permission_classes` explicit.
- URLs named (`name=`), reversed (`reverse`, `{% url %}`), never hard-coded; `get_object_or_404`.
- Responses never leak internals: explicit serializer fields (no `fields = "__all__"`), no model with secrets
  returned as-is.

**Settings, security, ops** — [`django/security-config.md`](django/security-config.md)
- Settings read env once (`settings.py` or `settings/` per environment); secrets from env, never committed;
  `DEBUG=False`, `ALLOWED_HOSTS`, `SECURE_*` and `CSRF_TRUSTED_ORIGINS` set for production;
  `manage.py check --deploy` clean.
- No `mark_safe`/`|safe` on user content, no raw SQL with interpolation (`raw()`/`RawSQL`/`extra()` with
  params only), CSRF on, file uploads validated, passwords via Django's hashers.
- Logging through `logging.getLogger(__name__)` configured in `LOGGING`; no `print`.

**Async & background work**
- Async views only when the stack is async end to end (ASGI); ORM in async code via the `a*` methods
  (`aget`, `acreate`…) or `sync_to_async`. Long work goes to the task queue (Celery/RQ/Django Tasks per the
  project), enqueued in `on_commit`, idempotent and retry-safe.

**Testing** — [`django/testing.md`](django/testing.md)
- `TestCase` (or pytest-django `db`) per behavior; the test client or DRF `APIClient` for views; factories for
  data; `assertNumQueries`/`django_assert_num_queries` on hot paths; `captureOnCommitCallbacks` for on_commit
  effects; `override_settings` instead of editing settings.
- Tests come first (failing) per [`workflow.md`](workflow.md).

## 3. Review red flags

- API newer than the project's Django; a model change without its migration; an edited merged migration.
- Business logic in views, serializers, templates or signals; a view without authorization or fetching by id
  without scoping to the user/tenant.
- Query in a loop (N+1), `len(queryset)`/`queryset` truthiness to check existence, unbounded list endpoint.
- `null=True` on a `CharField`/`TextField`; `fields = "__all__"`/`exclude` in a ModelForm or serializer.
- Side effect outside `on_commit` inside a transaction; `save()` race on counters instead of `F()`.
- `mark_safe` on input, SQL with f-strings, `DEBUG`/`SECRET_KEY` hard-coded, `os.environ` read outside settings.
- Test without an assert, a test hitting the network, `settings` mutated instead of `override_settings`.
