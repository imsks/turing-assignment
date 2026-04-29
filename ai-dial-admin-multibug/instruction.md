# AI DIAL Admin Frontend — Multi-Bug Fix Task

## Background

AI DIAL Admin is a Next.js web application for managing AI model deployments, applications, and user permissions in the DIAL platform. The frontend includes shared utility modules used across the admin panel for tasks like configuration validation, entity export, search/filtering, API response handling, and audit logging.

A recent refactoring introduced **8 independent bugs** across different utility modules in the `/workspace/src/` directory. Each bug causes specific test failures in the corresponding test file under `/workspace/tests/`.

## Task

Fix all 8 bugs in the source files so that all tests pass. Each bug is isolated to a single file and can be fixed independently.

## Source Files (Buggy)

The following files in `/workspace/src/` contain bugs:

1. **`deployment-validator.js`** — Validates Kubernetes deployment configurations for AI model serving (GPU/CPU/memory limits, naming, endpoints)
2. **`role-permission-resolver.js`** — Resolves user permissions from JWT role claims for admin panel access control
3. **`model-config-merger.js`** — Deep merges model configuration objects with user overrides for deployment settings
4. **`pagination-helper.js`** — Calculates pagination state for entity list tables (models, applications, deployments)
5. **`csv-entity-exporter.js`** — Exports entity data (models, applications) to CSV format for bulk operations
6. **`entity-search-filter.js`** — Filters and searches across entity collections with text matching
7. **`api-response-transformer.js`** — Normalizes API responses from the DIAL backend into consistent frontend format
8. **`audit-log-formatter.js`** — Formats audit log timestamps and entries for display in the admin panel

## Test Files

Each source file has a corresponding test in `/workspace/tests/`:

- `deployment-validator.test.js`
- `role-permission-resolver.test.js`
- `model-config-merger.test.js`
- `pagination-helper.test.js`
- `csv-entity-exporter.test.js`
- `entity-search-filter.test.js`
- `api-response-transformer.test.js`
- `audit-log-formatter.test.js`

Tests use Node.js built-in `assert.strict` module and can be run individually with:
```
node tests/<test-file>.test.js
```

## Success Criteria

- All 8 test files pass without errors when run with `node tests/<name>.test.js`
- Each test file prints `<module-name>: ALL TESTS PASSED` on success
- Do not modify the test files — only fix the source files in `/workspace/src/`
- Each fix should be minimal — address the specific bug without rewriting unrelated logic

## Constraints

- Runtime: Node.js 20
- No external packages required — all tests use Node.js built-in `assert` module
- Do not change file names or export signatures
- Do not modify files in `/workspace/tests/`
- Partial credit is awarded per passing test file (each worth 12.5% of total score)

## Output

Fixed source files should remain at their original paths in `/workspace/src/`. No additional output files are required.
