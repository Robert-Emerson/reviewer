# reviewer Development Guidelines

Auto-generated from all feature plans. Last updated: 2026-01-28

## Active Technologies

- TypeScript 5.x (frontend + backend), Bun 1.x runtime
- Svelte 5 (UI), Elysia (API server)
- simple-git (git operations), Shiki (syntax highlighting), diff library

## Project Structure

```text
backend/
├── src/
│   ├── api/             # Elysia routes
│   ├── services/        # Git, diff, comment logic
│   ├── models/          # TypeScript interfaces
│   └── index.ts         # Entry point with CLI
└── tests/

frontend/
├── src/
│   └── lib/
│       ├── components/  # Svelte components
│       └── stores/      # Svelte stores
└── tests/

specs/                   # Feature specifications
```

## Commands

```bash
# Install dependencies
bun install

# Development
cd backend && bun run dev
cd frontend && bun run dev

# Testing
cd backend && bun test
cd frontend && bun run test

# Production
cd frontend && bun run build
cd backend && bun run start
```

## Code Style

- TypeScript strict mode enabled
- Svelte 5 with runes ($state, $derived, $effect)
- Elysia for backend routing with TypeBox validation
- Svelte stores for frontend state management

## Recent Changes

- 001-commit-review: Git commit review application with Svelte + Bun stack

<!-- MANUAL ADDITIONS START -->
<!-- MANUAL ADDITIONS END -->
