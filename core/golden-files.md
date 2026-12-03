# Golden files

One **real example per artifact type** (model, migration, service, selector, view/viewset, form/serializer,
admin, management command, task, model test, API test, factory, …), registered in the project's
`docs/ai/golden.md`. Before writing a new artifact, the agent copies the **pattern** of the golden file of the
same type — not the one next door, which may be a 600-line view with queries in a loop.

Each entry has the path and 2–3 lines on **why** it is the pattern (boundaries, transaction, tests). If a
golden file is renamed or grows beyond an example, replace it in the same task. `aquila-init` proposes
candidates; the dev validates.
