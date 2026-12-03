# Django — models, migrations and queries

Reference for [`../django.md`](../django.md) §2. Project rules win.

## Models

- Explicit `on_delete` chosen per relation (`PROTECT` for references that must not vanish, `CASCADE` only for
  owned children, `SET_NULL` with `null=True`).
- Strings: `CharField`/`TextField` with `blank=True` and `default=""` — never `null=True` (two empty values).
- Money: `DecimalField(max_digits=…, decimal_places=…)`, never `FloatField`. Time: `DateTimeField` with
  `USE_TZ = True`; `timezone.now()`, never naive `datetime.now()`.
- Choices: `models.TextChoices`/`IntegerChoices`; compare with the enum, not the raw string.
- Integrity in the database: `UniqueConstraint` (with `condition=` for partial uniqueness), `CheckConstraint`,
  `db_index`/`Meta.indexes` for the filters the code uses; `db_default` (5.0+) for database-side defaults.
- `__str__` on every model; `Meta.ordering` only when every query needs it (it costs on every query);
  `Meta` order and inner classes per the project's style (ruff `DJ012`).
- Primary keys: the project's `DEFAULT_AUTO_FIELD` (`BigAutoField`); UUIDs when ids are exposed and must not
  be guessable.

## Migrations

- A model change and its migration go in the **same commit**; generated with `makemigrations`, then **read**
  (renames detected as drop + add lose data — confirm with the prompt or write `RenameField`).
- Never edit or delete a migration that has been merged or deployed; fix forward with a new one. Squash only as
  its own task.
- Data migrations: `RunPython(forward, reverse)` using `apps.get_model(...)` (historical models), never
  importing the app's models or services; batch large tables.
- Zero-downtime changes on big tables: add nullable column → backfill → add constraint/NOT NULL in a later
  migration; `AddIndexConcurrently` on PostgreSQL (non-atomic migration). Removing a column: stop reading it
  first, drop it in a later release.
- Migration conflicts after a merge: `makemigrations --merge`, reviewed.
- The `migrations` gate (`manage.py makemigrations --check --dry-run`) fails when a model change has no
  migration.

## Queries

- N+1: every relation used inside a loop (code, templates, serializers) is loaded with `select_related` (FK,
  one-to-one) or `prefetch_related`/`Prefetch` (reverse FK, M2M). Test hot paths with `assertNumQueries`.
- Read only what you need: `values()`/`values_list()`/`only()` for big tables; `iterator(chunk_size=…)` for
  large scans.
- Existence and counts in the database: `.exists()`, `.count()`, `aggregate()`, `annotate()` — never
  `len(qs)` or `if qs:` to check.
- Writes: `update()`/`bulk_create()`/`bulk_update()` for batches (they skip `save()` and signals — know when that
  matters); `F()` for counters (`views=F("views") + 1`); `get_or_create`/`update_or_create` with a unique
  constraint behind them.
- Transactions: `transaction.atomic()` around multi-write operations; `select_for_update()` inside it for
  read-modify-write races; side effects with `transaction.on_commit(...)` so a rollback does not send an email
  or enqueue a task. `ATOMIC_REQUESTS` only if the project already relies on it.
- Raw SQL only when the ORM can't: `Model.objects.raw(sql, params)` / `cursor.execute(sql, params)` with
  parameters, never string formatting.

## Multi-tenancy and scoping

- Every query on user/tenant data is filtered by the owner (`Invoice.objects.filter(account=request.user.account)`)
  — fetching by primary key alone is an IDOR. Put the scoping in a selector/manager so views can't forget it.
