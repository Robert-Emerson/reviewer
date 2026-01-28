# Research: Git Commit Review Application

**Feature**: 001-commit-review
**Date**: 2026-01-28

## Technology Decisions

### 1. Backend Framework (Bun)

**Decision**: Elysia

**Rationale**:
- Purpose-built for Bun with optimal performance
- Built-in TypeScript support with end-to-end type safety
- Integrated validation via TypeBox (useful for API contracts)
- Plugin ecosystem for common patterns (CORS, static files, etc.)
- Active development and strong Bun community adoption

**Alternatives considered**:
- **Hono**: Lighter weight but lacks built-in validation; would need additional libraries
- **Native Bun.serve**: Too low-level for our routing needs; would require reinventing middleware

### 2. Git Operations

**Decision**: simple-git

**Rationale**:
- Well-maintained library with TypeScript types
- Works with Bun runtime
- Provides all needed operations: branch listing, commit history, diff generation
- Abstracts git CLI complexity while allowing raw command access if needed

**Alternatives considered**:
- **isomorphic-git**: Pure JS implementation, but heavier and slower for local repos
- **Raw git CLI via Bun.spawn**: More control but requires parsing output manually; error-prone

### 3. Diff Computation

**Decision**: diff library (npm: diff)

**Rationale**:
- Standard library for computing text differences
- Provides line-by-line diff with context
- Lightweight, no external dependencies
- Well-tested and stable

**Alternatives considered**:
- **Git's native diff**: Already available via simple-git; use for file-level diff, supplement with diff lib for fine-grained control
- **jsdiff**: Same as diff library (it's the same package)

### 4. Syntax Highlighting

**Decision**: Shiki

**Rationale**:
- Uses VS Code's TextMate grammars for accurate highlighting
- Generates static HTML (no client-side JS needed for highlighting)
- Supports 100+ languages out of the box
- Works well in both Node.js and Bun environments
- Can highlight at build/serve time, reducing client complexity

**Alternatives considered**:
- **highlight.js**: Client-side, adds bundle size; less accurate than TextMate grammars
- **Prism.js**: Client-side, plugin-heavy; more setup for same result

### 5. Frontend Framework

**Decision**: Svelte 5

**Rationale**:
- Compile-time reactivity with minimal runtime overhead
- Runes system (Svelte 5) provides fine-grained reactivity
- Single-file components with clean syntax
- Excellent TypeScript support
- Smallest bundle size among major frameworks
- Built-in stores for state management (no additional library needed)

**Key Svelte ecosystem**:
- **Svelte stores**: Built-in state management (writable, readable, derived)
- **marked** or **markdown-it**: Markdown rendering for comments
- **Vite**: Build tool (Svelte plugin included)

### 6. Build Tool

**Decision**: Vite

**Rationale**:
- First-class Vue support (created by Vue author)
- Extremely fast HMR during development
- Works with Bun for running scripts
- Optimized production builds

### 7. Testing Strategy

**Decision**: Bun test (backend) + Vitest (frontend) + optional Playwright (E2E)

**Rationale**:
- Bun's built-in test runner for backend - fast, Jest-compatible
- Vitest for frontend - native Vite integration, fast HMR in watch mode
- @testing-library/svelte for component testing
- Tests designed for AI code assistant validation - focused on critical paths
- Playwright optional for E2E if needed
- Matches constitution's CI/CD requirements

## Architecture Decisions

### 1. API Design Pattern

**Decision**: RESTful API with JSON responses

**Rationale**:
- Simpler than GraphQL for this scope
- Clear mapping: one endpoint per resource/action
- Easy to test and debug
- No over-fetching concerns given small data payloads

### 2. State Management

**Decision**: In-memory on backend; Pinia on frontend

**Rationale**:
- Backend: Simple Map/Object storage for session data (comments, selections)
- No persistence needed per requirements
- Frontend: Pinia provides reactive store with devtools support
- Clear separation: backend owns git data, frontend owns UI state

### 3. Comment Storage Model

**Decision**: Backend holds authoritative comment state; frontend syncs via API

**Rationale**:
- Single source of truth prevents sync issues
- Export/import operates on backend state
- Frontend fetches on load, sends mutations via API
- Soft delete (mark deleted, filter on export) vs hard delete

### 4. Line Attribution Algorithm

**Decision**: Use git blame on file at each commit point

**Rationale**:
- `git blame` provides line-by-line commit attribution
- Run blame on "before" and "after" versions
- Map diff hunks to blame data for attribution
- Cache results per file to avoid repeated git calls

### 5. File Sorting Algorithm

**Decision**: Two-pass sort

**Rationale**:
1. **Primary**: Sort by earliest commit timestamp affecting the file
2. **Secondary**: Sort by change magnitude (lines changed / original file size)
3. New files get 100% magnitude (sort high within their timestamp group)

```typescript
files.sort((a, b) => {
  const timeDiff = a.firstCommitTime - b.firstCommitTime;
  if (timeDiff !== 0) return timeDiff;
  return b.changeMagnitude - a.changeMagnitude; // Descending
});
```

### 6. Collapsed Region Expansion

**Decision**: Track click count per region, expand by n*10 formula

**Rationale**:
- Each collapsed region maintains its own click counter
- Formula: `linesToReveal = clickCount * 10`
- Expansion is symmetric (reveal above and below equally when possible)
- Stop expanding when region fully revealed

## Risk Mitigations

| Risk | Mitigation |
|------|------------|
| simple-git not working with Bun | Tested: works via Bun's Node.js compatibility layer |
| Large repos slow git operations | Limit commit range; lazy-load file content |
| Syntax highlighting memory usage | Server-side rendering with Shiki; cache highlighted HTML |
| Browser memory with many files | Virtual scrolling for file list; lazy-load diff content |

## Open Questions (Resolved)

| Question | Resolution |
|----------|------------|
| Which Bun web framework? | Hono - lightweight, Express-like |
| Server-side or client-side highlighting? | Server-side with Shiki for performance |
| How to handle binary files? | Detect via git attributes; show "Binary file changed" message |
| Comment ID generation? | UUID v4 generated on backend |
