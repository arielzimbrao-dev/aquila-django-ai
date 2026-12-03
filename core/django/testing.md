# Django — testing

Reference for [`../django.md`](../django.md) §2 and the cases in [`../workflow.md`](../workflow.md) §2.
The project's runner (pytest-django or `manage.py test`) and its golden test files win.

## Runner and layout

- pytest-django: `DJANGO_SETTINGS_MODULE` in `pytest.ini`/`pyproject.toml`; database access only in tests that
  ask for it (`@pytest.mark.django_db` / `db` fixture). `manage.py test`: `django.test.TestCase` subclasses.
- Tests per app (`<app>/tests/test_<module>.py`), mirroring services, selectors, views and models.
- Test data with factories (factory_boy, model_bakery) or small builder functions — never fixtures dumped from a
  real database, never production data.

## Database

- `TestCase` (and pytest-django's `db`) wrap each test in a transaction rolled back at the end: fast and
  isolated. `TransactionTestCase`/`transactional_db` only when the test needs real commits
  (`select_for_update`, `on_commit` without capture, multiple connections).
- `transaction.on_commit` callbacks do not run inside `TestCase`: use
  `self.captureOnCommitCallbacks(execute=True)` (or `django_capture_on_commit_callbacks`) and assert the effect.
- Query counts: `self.assertNumQueries(n)` / `django_assert_num_queries(n)` around views and selectors on hot
  paths — the test that proves there is no N+1.
- Tests run against the same database engine as production when behavior depends on it (PostgreSQL JSON,
  constraints, `select_for_update`): declare the service in `ci.services` and `ci.env`.

## Views and APIs

- `self.client` / `client` fixture (`Client`) for server-rendered views: assert status, template used
  (`assertTemplateUsed`), context and the database state after the request.
- DRF: `APIClient` with `force_authenticate(user)` (or a real login when auth is under test); assert status, the
  exact response body and the database state.
- Authorization cases for every endpoint touched: anonymous, authenticated without permission, another
  tenant's object (404/403), owner (success).
- Forms and serializers tested directly for their validation rules (valid, each invalid case with the error
  key/message).

## Doubles and settings

- `override_settings(...)` / pytest-django `settings` fixture — never assign to `django.conf.settings`.
- Email: `django.core.mail.outbox` (locmem backend in tests); assert recipients, subject and body.
- Time: `freezegun`/`time-machine` (or an injected clock) for anything with `timezone.now()`.
- External HTTP: mock at the client the code owns (`responses`, `respx`) — no network in tests.
- Celery/tasks: assert the task was enqueued with the exact arguments (or run eagerly in a dedicated test); test
  the task body as a plain function calling the service.
- Signals: test the receiver's effect, and that the sender triggers it, without mocking Django internals.

## Migrations

- The `migrations` gate (`makemigrations --check --dry-run`) covers "no model change without a migration".
- Data migrations with non-trivial logic get a test (django-test-migrations or by calling the forward function
  with historical models).

## Red flags

- A test without asserts on the response body or the database state (status only).
- Tests that depend on order, on IDs (`pk=1`) or on data created by another test.
- `TransactionTestCase` everywhere (slow) or `TestCase` where commit behavior is the point.
- Mutating `settings` directly; real network or real email backends.
