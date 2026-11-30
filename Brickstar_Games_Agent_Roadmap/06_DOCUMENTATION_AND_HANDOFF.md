# Documentation requirements

Create/update these files in the website repository:
- `README.md`: purpose, prerequisites, installation, local run, build, tests.
- `docs/architecture.md`: framework, route structure, data flow, boundaries.
- `docs/design-system.md`: tokens, component inventory, variants, accessibility.
- `docs/components.md`: each reusable component's props, usage examples, constraints.
- `docs/content-guide.md`: how to add/edit games, news, imagery, drafts and metadata.
- `docs/deployment.md`: build, environment variables, hosting, domain/DNS guidance (no unauthorized actions), rollback.
- `docs/security-privacy.md`: data collection, forms, validation, dependencies and known risks.
- `docs/implementation-log.md`: per-phase changed files, rationale, decisions.
- `docs/test-results.md`: exact commands, results, warnings and remediation.
- `docs/decisions.md`: ADR-style decisions and alternatives.
- `docs/handoff.md`: current status, limitations, open tasks, branch/commits and review checklist.

## API documentation
For each public component, helper or content schema, document name, purpose, inputs/props, outputs, example, error states and extension points. For APIs not yet built, document as future scope, not implemented functionality.

## Agent handoff format
Phase; files changed; functionality; API/contracts; testing commands/results; warnings; breaking changes; manual verification steps; blockers; next phase. Update docs continuously rather than retrospectively.
