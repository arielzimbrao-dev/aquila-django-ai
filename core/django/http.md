# Django — views, URLs, forms and APIs

Reference for [`../django.md`](../django.md) §2. Project rules win; follow the style the project already uses
(function views or class-based views; DRF viewsets or APIViews; django-ninja…).

## Views

- Thin: authorize → validate (form/serializer) → call a service → respond. No queries beyond fetching the
  object (scoped to the user), no business rules, no transaction management beyond what the service does.
- Function views: decorators for method and auth (`@require_POST`, `@login_required`, `@permission_required`).
  Class-based views: mixins (`LoginRequiredMixin`, `PermissionRequiredMixin`, `UserPassesTestMixin`) first in
  the bases, generic views when they fit (don't fight `UpdateView` to make it do something else).
- `get_object_or_404(Model.objects.filter(owner=request.user), pk=pk)` — the queryset carries the scoping.
- State-changing operations only on POST/PUT/PATCH/DELETE; redirect after a successful POST.
- Responses: `render`, `redirect`, `JsonResponse`, DRF `Response` — explicit status codes for errors (404, 403,
  409, 422 per the project's convention).

## Forms

- Every input goes through a `Form`/`ModelForm`: `is_valid()`, then use `cleaned_data` only. Field-level
  `clean_<field>`, cross-field `clean()`; model invariants in the model's `clean()`/constraints too.
- `ModelForm.Meta.fields` lists fields explicitly — never `"__all__"` or `exclude` (a new model field becomes
  writable by users).

## URLs

- `path()` with converters (`<int:pk>`, `<slug:slug>`, `<uuid:id>`); `re_path` only when needed. Every URL has a
  `name`, apps use `app_name` namespaces; code uses `reverse("billing:invoice-detail", args=[pk])` and templates
  `{% url %}`.

## Django REST Framework (when the project uses it)

- Serializers declare `fields` explicitly; read-only fields (`read_only_fields`, `serializers.ReadOnlyField`) for
  ids, owners and computed values; the owner is set from `request.user` in `perform_create`, never from the
  payload.
- `validate_<field>`/`validate()` for input rules; `create()`/`update()` call services when the write has
  business logic.
- Viewsets: `permission_classes` explicit on every view (the project default may be `AllowAny`);
  `get_queryset()` scoped to the user and with `select_related`/`prefetch_related` for what the serializer
  touches; pagination and filtering (django-filter) on list endpoints; throttling for public endpoints.
- Versioning and error shape per the project; OpenAPI schema (drf-spectacular) regenerated when the API
  changes, and the API collection aligned.
- Nested writes are explicit; avoid `depth=` (unbounded queries and leaked fields).

## Errors

- Raise `Http404`/`PermissionDenied`/`ValidationError` (or DRF exceptions) at the edge; domain code raises domain
  exceptions that the view (or a DRF exception handler) maps to responses.
- Never swallow exceptions in views; log once with context (ids, not personal data); custom `handler404`/`500`
  templates without internals; `DEBUG=False` in every non-local environment.

## Middleware and context processors

- Middleware for cross-cutting request/response concerns only (correlation id, tenant resolution, security
  headers); order matters (`SecurityMiddleware` first, `CsrfViewMiddleware` before views that need it).
- Context processors stay cheap: they run for every template render.
