# Django — settings, security and operations

Reference for [`../django.md`](../django.md) §2. Project rules win.

## Settings

- One source per environment: `settings.py` reading env, or `settings/{base,local,production,test}.py` — the
  project's layout. `DJANGO_SETTINGS_MODULE` selects it (CI sets it in `ci.env` when not the default).
- `os.environ`/`django-environ`/`pydantic-settings` **only** in the settings modules
  (`lint.options.configPaths`); the rest of the code reads `django.conf.settings`.
- No default for secrets (`SECRET_KEY`, database password, API keys): missing → fail at startup. `.env` stays
  out of git; `.env.example` documents the keys.
- Tests use the test settings (or `override_settings`/`settings` fixture), never mutate `settings` directly.

## Production checklist

- `DEBUG = False`, `ALLOWED_HOSTS` explicit, `CSRF_TRUSTED_ORIGINS` for the real origins.
- HTTPS: `SECURE_SSL_REDIRECT`, `SECURE_PROXY_SSL_HEADER` (behind a proxy), `SESSION_COOKIE_SECURE`,
  `CSRF_COOKIE_SECURE`, `SECURE_HSTS_SECONDS` (+ `INCLUDE_SUBDOMAINS`/`PRELOAD` deliberately).
- `SECURE_CONTENT_TYPE_NOSNIFF`, `X_FRAME_OPTIONS = "DENY"`, `SECURE_REFERRER_POLICY`; Content Security Policy
  (`django.middleware.csp` + `SECURE_CSP` on 6.0+, or django-csp before).
- `python manage.py check --deploy` clean (or each warning justified in an ADR).

## Common vulnerabilities

- **XSS:** templates auto-escape; never `mark_safe`, `|safe`, `format_html` misuse or `{% autoescape off %}` on
  user content. JSON into templates via `json_script`.
- **SQL injection:** ORM, or `raw()`/`cursor.execute()` with params. `extra()` and `RawSQL` only with params, and
  only when the ORM can't.
- **IDOR/authorization:** querysets scoped to the user/tenant in every view and API; object permissions checked
  for update/delete; staff-only views with `staff_member_required`/permissions.
- **CSRF:** `CsrfViewMiddleware` on; `@csrf_exempt` only for webhooks that verify a signature instead.
- **Mass assignment:** explicit `fields` in forms/serializers; owner and status never from the payload.
- **Uploads:** validate type and size (`FileExtensionValidator`, size checks), store via the storage backend with
  generated names, never execute or serve them from the code tree.
- **Passwords and auth:** Django's hashers (`PASSWORD_HASHERS` with Argon2/PBKDF2), `AUTH_PASSWORD_VALIDATORS`,
  rate limiting on login/reset (django-axes, a throttle), session invalidation on password change.
- **Open redirects:** `url_has_allowed_host_and_scheme` for `next=` parameters.
- **Secrets in logs/errors:** `sensitive_variables`/`sensitive_post_parameters` on views handling secrets; error
  reports without request bodies.

## Operations

- `LOGGING` configured once (JSON in production when logs go to a collector); `logging.getLogger(__name__)`; no
  `print`. Correlation id from a middleware into the log context when the project has one.
- Health check endpoint (DB reachable) without auth and without data.
- Static files: `collectstatic` in the build, served by the web server/CDN or WhiteNoise — not by `runserver`.
- Database: connection pooling (`CONN_MAX_AGE`, pgbouncer, or Django 5.1+ PostgreSQL `pool` option);
  migrations run as a release step, never at web-process startup.
- Background workers (Celery, RQ, Django Tasks) share the settings; tasks are idempotent, bounded retries,
  enqueued in `transaction.on_commit`.
- Dependency audit (`pip-audit` or the project's scanner) and Django security releases applied promptly
  (subscribe to the announcements).
