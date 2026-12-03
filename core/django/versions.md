# Django — what each version allows

Reference for [`../django.md`](../django.md) §1. Use only what the project's installed Django has. Before using
anything not listed here, read that version's release notes (<https://docs.djangoproject.com/en/stable/releases/>)
and the supported Python versions table (<https://docs.djangoproject.com/en/stable/faq/install/>).
Docs per version: `https://docs.djangoproject.com/en/<major.minor>/`.

| Version | Support (late 2026) | Use from this version on |
|---|---|---|
| 3.2 LTS and older | end of life | — upgrade first; nothing new targets them |
| 4.2 LTS | end of life since Apr 2026 | psycopg 3; `STORAGES` setting; `db_comment` on fields and tables; async `Model` methods (`asave`, `adelete`…) next to the async QuerySet API of 4.1 (`aget`, `acreate`, `async for`) |
| 5.0 | end of life | Python ≥ 3.10; `Field.db_default`; `GeneratedField`; `choices` accepts enums/mappings directly; `{{ field.as_field_group }}`; admin facet filters; `USE_TZ` defaults to `True` |
| 5.1 | end of life | `{% querystring %}`; `LoginRequiredMiddleware` (+ `@login_not_required`); PostgreSQL connection pool (`OPTIONS["pool"]`); SQLite `init_command`/transaction mode options |
| 5.2 LTS | security fixes until Apr 2028 | composite primary keys (`CompositePrimaryKey`); `shell` auto-imports models; `BoundField` customization (`BaseRenderer.bound_field_class`); `JSONArray`; async auth backends |
| 6.0 | supported | Python ≥ 3.12; background **Tasks** framework (`django.tasks`, `@task`, `.enqueue()`; a backend is still needed for real workers); built-in **Content Security Policy** (`ContentSecurityPolicyMiddleware`, `SECURE_CSP`); template partials (`{% partialdef %}`/`{% partial %}`); the modern email API (`email.message.EmailMessage`); `DEFAULT_AUTO_FIELD` defaults to `BigAutoField` |
| 6.1 and later | newest | read the release notes before using anything new; don't adopt APIs from a version the project doesn't run |

## Rules

- **LTS first** for applications that upgrade rarely (4.2 → 5.2 → the next LTS); every release removes what the
  previous one deprecated: run tests with `-W error::DeprecationWarning` (or `python -Wd manage.py test`) and fix
  the warnings **before** upgrading.
- Upgrading Django is its own task: one feature release at a time, third-party apps checked for support, the
  release notes' "backwards incompatible changes" read, then the code.
- A reusable app (library) supports a range of Django versions: write for the lowest, test the matrix (tox/nox).
- The Python version limits Django too (6.0 needs Python ≥ 3.12; 5.x needs ≥ 3.10): see
  [`../python/versions.md`](../python/versions.md).
- Third-party apps (DRF, Celery, django-filter, allauth, channels…) have their own support matrix per Django
  version: check it before using a Django API they wrap.
