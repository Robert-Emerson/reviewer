# Quickstart: Git Commit Review Application

**Feature**: 001-commit-review
**Date**: 2026-01-28

## Prerequisites

- **Bun** 1.x or later ([install](https://bun.sh))
- **Git** 2.x or later
- Modern web browser (Chrome, Firefox, Safari, Edge)

## Installation

```bash
# Clone and enter the project
git clone <repository-url>
cd reviewer

# Install backend dependencies
cd backend && bun install

# Install frontend dependencies
cd ../frontend && bun install
```

## Running the Application

### Development Mode

```bash
# Start backend API server (with hot reload)
cd backend && bun run dev

# In another terminal, start frontend dev server
cd frontend && bun run dev
```

Backend runs on `http://localhost:3000`
Frontend dev server runs on `http://localhost:5173`

### Production Mode

```bash
# Build frontend
cd frontend && bun run build

# Start production server (serves API + static frontend)
cd backend && bun run start
```

## Usage

### 1. Launch from Command Line

```bash
# From the backend directory, review the current repository
cd backend && bun run start

# Review a specific repository
cd backend && bun run start /path/to/git/repo

# With custom port
cd backend && PORT=8080 bun run start /path/to/repo
```

The application automatically opens your default browser.

### 2. Select Branch and Commits

1. Use the **branch dropdown** (top-left) to select a branch
2. Use the **commit selector** to choose which commits to review
   - Default: all commits on the branch relative to its base
   - Multi-select supported for reviewing specific commits

### 3. Review Files

Files appear in the **left panel**, sorted by:
1. Time of first commit (earliest first)
2. Change magnitude (largest changes first within same timestamp)

Click a file to view its diff in the **center panel**.

### 4. Navigate the Diff

- **Green lines**: Additions
- **Red lines**: Deletions
- **"..." sections**: Collapsed unchanged code
- Click collapsed sections to expand (10 → 20 → 30 lines per click)
- Each line shows its actual line number from the source file

### 5. View Commit Attribution

Click any line to see which commit(s) affected it in the **right panel**.

### 6. Leave Comments

1. **Single line**: Click the line number
2. **Multiple lines**: Click and drag, or Shift+click to select a range
3. Enter your comment in Markdown format
4. Click **Submit** to save

Comments appear as indicators on the relevant lines.

### 7. Edit or Delete Comments

- Click an existing comment indicator to view/edit
- Use the **Edit** button to modify
- Use the **Delete** button to remove (soft delete)

### 8. Export Comments

Click the **Export** button (top-right) to download a JSON file containing:
- All active comments (deleted comments excluded)
- Metadata: export timestamp, repository, branch, commits

### 9. Import Comments

1. Click **Import** button
2. Select a previously exported JSON file
3. Comments are restored to their original locations
4. Any import errors are reported in the notification area

## File Structure

```
reviewer/
├── backend/
│   ├── src/
│   │   ├── api/           # Elysia routes
│   │   ├── services/      # Git, diff, comment logic
│   │   ├── models/        # TypeScript interfaces
│   │   └── index.ts       # Entry point
│   ├── tests/             # Backend tests (Bun test)
│   └── package.json
├── frontend/
│   ├── src/
│   │   └── lib/
│   │       ├── components/  # Svelte components
│   │       └── stores/      # Svelte stores
│   ├── tests/             # Frontend tests (Vitest)
│   └── package.json
└── specs/                 # Feature specifications
```

## Configuration

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3000` | API server port |
| `HOST` | `localhost` | Server host binding |
| `OPEN_BROWSER` | `true` | Auto-open browser on start |

### Example

```bash
PORT=8080 OPEN_BROWSER=false bun run start /path/to/repo
```

## Troubleshooting

### "Not a git repository"

Ensure you're running the command from within a git repository or providing a valid path.

```bash
# Check if directory is a git repo
git -C /path/to/repo status
```

### "Port already in use"

Another process is using port 3000. Either stop it or use a different port:

```bash
PORT=3001 bun run start
```

### Comments not appearing after import

- Verify the import file matches the expected JSON schema
- Check the notification area for specific import errors
- Comments for deleted/renamed files appear on the original (left) side

### Slow performance with large repositories

- Select fewer commits to review at once
- Large files with many changes may take longer to render syntax highlighting

## Testing

```bash
# Run backend tests (Bun test)
cd backend && bun test

# Run frontend unit tests (Vitest)
cd frontend && bun run test

# Run frontend tests in watch mode
cd frontend && bun run test:watch
```

## Development Tips

- Backend hot-reloads on file changes in dev mode
- Frontend uses Vite HMR for instant updates
- API responses are logged to console in dev mode
- Svelte DevTools browser extension recommended for frontend debugging
- Run tests frequently - designed for AI code assistant validation
