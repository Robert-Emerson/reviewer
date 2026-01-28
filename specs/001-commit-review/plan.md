# Implementation Plan: Git Commit Review Application

**Branch**: `001-commit-review` | **Date**: 2026-01-28 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-commit-review/spec.md`

## Summary

Build a locally-hosted web application for reviewing git commits with a focus on understanding the development timeline rather than alphabetical file ordering. The application displays side-by-side diffs with syntax highlighting, allows line-level comments in markdown format, supports comment export/import via JSON, and shows which commits affected each line. Key differentiator: files are sorted by time of first commit and change magnitude to reveal the thought process behind code changes.

## Technical Context

**Language/Version**: TypeScript 5.x (frontend + backend), Bun 1.x runtime
**Primary Dependencies**: Svelte 5 (UI), Elysia (API server on Bun), simple-git (git operations), Shiki (syntax highlighting), diff library (file diffing)
**Storage**: In-memory only (session state); JSON file export for persistence
**Testing**: Bun test (backend unit/integration), Vitest + Testing Library (frontend), Playwright (E2E - optional)
**Target Platform**: Local web server, cross-platform (Windows, macOS, Linux)
**Project Type**: Web application (frontend + backend)
**Performance Goals**: Render 50 changed files without UI slowdown; notifications within 2 seconds
**Constraints**: Single user, no authentication, no external database, runs locally only
**Scale/Scope**: Single repository review at a time; typical PR size (1-100 files)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Requirement | Status | Notes |
|-----------|-------------|--------|-------|
| **I. Working Software First** | Every commit leaves codebase working | ✅ PASS | Incremental delivery via user stories |
| | Features demonstrable before complete | ✅ PASS | Each user story is independently testable |
| **II. Continuous Delivery** | Changes small enough for single review | ✅ PASS | User stories decompose into small tasks |
| | Main branch always deployable | ✅ PASS | Will use feature flags if needed |
| | Avoid long-lived branches (>3 days) | ✅ PASS | MVP first, iterate |
| **III. Simplicity (YAGNI)** | Build only what's needed now | ✅ PASS | No auth, no multi-user, no cloud |
| | Simplest approach for requirements | ✅ PASS | In-memory state, JSON export |
| | No premature abstractions | ✅ PASS | Direct implementation, no repository pattern |
| **Technology Constraints** | Established tooling | ✅ PASS | Svelte/Bun/TypeScript are mature |
| | Automated testing/deployment | ✅ PASS | Vitest + Playwright pipeline |
| **Development Workflow** | Short-lived branches | ✅ PASS | User story per PR |
| | Small focused PRs | ✅ PASS | Task-level commits |

**Gate Status: PASSED** - No violations requiring justification.

## Project Structure

### Documentation (this feature)

```text
specs/001-commit-review/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output (API contracts)
└── tasks.md             # Phase 2 output (/speckit.tasks)
```

### Source Code (repository root)

```text
backend/
├── src/
│   ├── models/          # TypeScript interfaces for entities
│   ├── services/        # Git operations, diff computation, comment management
│   ├── api/             # Elysia routes and handlers
│   └── index.ts         # Server entry point with CLI handling
├── package.json
└── tests/
    ├── unit/
    └── integration/

frontend/
├── src/
│   ├── lib/
│   │   ├── components/  # Svelte components (DiffView, FileList, CommentPanel, etc.)
│   │   └── stores/      # Svelte stores (state management)
│   ├── routes/          # SvelteKit routes (if using SvelteKit) or pages
│   └── app.html
├── package.json
└── tests/
    ├── unit/
    └── e2e/
```

**Structure Decision**: Web application structure with separate frontend (Svelte SPA) and backend (Elysia on Bun). This separation allows:
- Independent development of UI and git integration logic
- Clear API contract between layers
- Backend can be invoked via CLI to start the server
- Frontend served by backend in production mode

## Complexity Tracking

> **No violations to justify** - All constitution checks passed.

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| (none) | - | - |

## Acceptance Criteria

1. User can launch application from command line with optional repository path
2. Application opens browser to local URL showing branch/commit selection
3. Changed files display in chronological order (first commit time, then change magnitude)
4. Side-by-side diff shows syntax-highlighted code with green/red highlighting
5. Unchanged code collapses with progressive expansion (10, 20, 30... lines per click)
6. Users can add/edit/delete markdown comments on single lines or ranges
7. Line selection shows associated commit messages in right panel
8. Comments export to JSON (excluding deleted); import restores with error handling
9. Notifications appear in bottom panel within 2 seconds of any operation
10. Application handles 50+ changed files without UI degradation
