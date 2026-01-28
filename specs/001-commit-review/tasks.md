# Tasks: Git Commit Review Application

**Input**: Design documents from `/specs/001-commit-review/`
**Prerequisites**: plan.md, spec.md, data-model.md, contracts/api.md, research.md

**Tests**: Included - sufficient for AI code assistant validation (not comprehensive TDD).

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Web app**: `backend/src/`, `frontend/src/`
- Backend: Elysia on Bun, tests with Bun test
- Frontend: Svelte 5 with Vite, tests with Vitest

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [ ] T001 Create monorepo structure with backend/ and frontend/ directories
- [ ] T002 Initialize backend Bun project with package.json in backend/package.json
- [ ] T003 [P] Initialize frontend Svelte + Vite project with package.json in frontend/package.json
- [ ] T004 [P] Install backend dependencies (elysia, simple-git, shiki, diff, uuid) in backend/
- [ ] T005 [P] Install frontend dependencies (svelte, vite, marked) in frontend/
- [ ] T006 [P] Configure TypeScript for backend in backend/tsconfig.json
- [ ] T007 [P] Configure TypeScript for frontend in frontend/tsconfig.json
- [ ] T008 [P] Configure Vitest for frontend testing in frontend/vite.config.ts
- [ ] T009 Create shared TypeScript interfaces in backend/src/models/index.ts

**Checkpoint**: Both projects initialized with dependencies and test frameworks

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

### Backend Foundation

- [ ] T010 Create Elysia app skeleton with CORS in backend/src/index.ts
- [ ] T011 [P] Implement CLI argument parsing for repository path in backend/src/cli.ts
- [ ] T012 [P] Create app state management (in-memory store) in backend/src/state.ts
- [ ] T013 Implement GitService with simple-git wrapper in backend/src/services/git.service.ts
- [ ] T014 [P] Write test for GitService.isValidRepo() in backend/tests/git.service.test.ts
- [ ] T015 [P] Implement error handling middleware in backend/src/middleware/error.ts
- [ ] T016 [P] Create API route structure in backend/src/api/index.ts

### Frontend Foundation

- [ ] T017 Create Svelte app entry point in frontend/src/main.ts
- [ ] T018 [P] Create main App.svelte layout with 4-panel structure in frontend/src/App.svelte
- [ ] T019 [P] Setup Svelte stores structure in frontend/src/lib/stores/index.ts
- [ ] T020 [P] Create API client service in frontend/src/lib/services/api.ts
- [ ] T021 [P] Create notification store in frontend/src/lib/stores/notifications.ts

**Checkpoint**: Foundation ready - user story implementation can now begin

---

## Phase 3: User Story 1 - View Commit Diff with Development Timeline (Priority: P1) 🎯 MVP

**Goal**: Display side-by-side diff of changes sorted by development timeline with syntax highlighting and commit attribution

**Independent Test**: Open any git repository, select branch and commits, verify files appear in chronological order with proper diff highlighting

### Backend for User Story 1

- [ ] T022 [P] [US1] Create Branch interface in backend/src/models/branch.ts
- [ ] T023 [P] [US1] Create Commit interface in backend/src/models/commit.ts
- [ ] T024 [P] [US1] Create FileChange interface in backend/src/models/file-change.ts
- [ ] T025 [P] [US1] Create LineDiff and DiffHunk interfaces in backend/src/models/diff.ts
- [ ] T026 [US1] Implement getBranches() in backend/src/services/git.service.ts
- [ ] T027 [US1] Write test for getBranches() in backend/tests/git.service.test.ts
- [ ] T028 [US1] Implement getCommits(branch) in backend/src/services/git.service.ts
- [ ] T029 [US1] Implement DiffService with file sorting algorithm in backend/src/services/diff.service.ts
- [ ] T030 [US1] Write test for file sorting algorithm in backend/tests/diff.service.test.ts
- [ ] T031 [US1] Implement computeDiff(commits) returning sorted FileChange[] in backend/src/services/diff.service.ts
- [ ] T032 [US1] Implement getFileDiff(fileId) with syntax highlighting via Shiki in backend/src/services/diff.service.ts
- [ ] T033 [US1] Implement getBlame(fileId, side) for line attribution in backend/src/services/git.service.ts
- [ ] T034 [US1] Create GET /api/repository endpoint in backend/src/api/repository.ts
- [ ] T035 [US1] Create GET /api/branches/:branch/commits endpoint in backend/src/api/branches.ts
- [ ] T036 [US1] Create POST /api/diff endpoint in backend/src/api/diff.ts
- [ ] T037 [US1] Create GET /api/files/:fileId/diff endpoint in backend/src/api/files.ts
- [ ] T038 [US1] Create GET /api/files/:fileId/blame endpoint in backend/src/api/files.ts

### Frontend for User Story 1

- [ ] T039 [P] [US1] Create git store with branch/commit state in frontend/src/lib/stores/git.ts
- [ ] T040 [P] [US1] Create BranchSelector component in frontend/src/lib/components/BranchSelector.svelte
- [ ] T041 [P] [US1] Create CommitSelector component in frontend/src/lib/components/CommitSelector.svelte
- [ ] T042 [US1] Create FileList component with timeline sorting display in frontend/src/lib/components/FileList.svelte
- [ ] T043 [US1] Write test for FileList sorting display in frontend/tests/FileList.test.ts
- [ ] T044 [US1] Create DiffView component with side-by-side layout in frontend/src/lib/components/DiffView.svelte
- [ ] T045 [US1] Create DiffLine component with syntax highlighting in frontend/src/lib/components/DiffLine.svelte
- [ ] T046 [US1] Create CommitPanel component showing line attribution in frontend/src/lib/components/CommitPanel.svelte
- [ ] T047 [US1] Create TopToolbar component with selectors in frontend/src/lib/components/TopToolbar.svelte
- [ ] T048 [US1] Wire up git store to API endpoints in frontend/src/lib/stores/git.ts
- [ ] T049 [US1] Implement file selection and diff loading flow in frontend/src/App.svelte

**Checkpoint**: User Story 1 complete - can view diffs sorted by timeline with syntax highlighting and commit attribution

---

## Phase 4: User Story 2 - Progressive Expansion of Collapsed Code (Priority: P2)

**Goal**: Allow users to progressively expand collapsed unchanged code regions with n*10 formula

**Independent Test**: Open any diff with collapsed regions, click to expand, verify expansion pattern (10, 20, 30...)

### Frontend for User Story 2

- [ ] T050 [P] [US2] Create CollapsedRegion interface in frontend/src/lib/models/collapsed-region.ts
- [ ] T051 [P] [US2] Create UI store for collapsed regions state in frontend/src/lib/stores/ui.ts
- [ ] T052 [US2] Create CollapsedRegion component with click handler in frontend/src/lib/components/CollapsedRegion.svelte
- [ ] T053 [US2] Write test for expansion logic (n*10 formula) in frontend/tests/expansion.test.ts
- [ ] T054 [US2] Implement expansion logic in frontend/src/lib/utils/expansion.ts
- [ ] T055 [US2] Integrate CollapsedRegion into DiffView in frontend/src/lib/components/DiffView.svelte
- [ ] T056 [US2] Add line number display for expanded lines in frontend/src/lib/components/DiffLine.svelte

**Checkpoint**: User Story 2 complete - collapsed regions expand progressively

---

## Phase 5: User Story 3 - Leave Comments on Code Lines (Priority: P3)

**Goal**: Enable users to add, edit, and delete markdown comments on single lines or ranges

**Independent Test**: Click a line, enter markdown comment, verify it appears with indicator

### Backend for User Story 3

- [ ] T057 [P] [US3] Create Comment interface in backend/src/models/comment.ts
- [ ] T058 [US3] Implement CommentService with CRUD operations in backend/src/services/comment.service.ts
- [ ] T059 [US3] Write test for CommentService CRUD in backend/tests/comment.service.test.ts
- [ ] T060 [US3] Create GET /api/comments endpoint in backend/src/api/comments.ts
- [ ] T061 [US3] Create POST /api/comments endpoint in backend/src/api/comments.ts
- [ ] T062 [US3] Create PUT /api/comments/:id endpoint in backend/src/api/comments.ts
- [ ] T063 [US3] Create DELETE /api/comments/:id endpoint (soft delete) in backend/src/api/comments.ts

### Frontend for User Story 3

- [ ] T064 [P] [US3] Create comment store in frontend/src/lib/stores/comments.ts
- [ ] T065 [P] [US3] Create CommentForm component with markdown input in frontend/src/lib/components/CommentForm.svelte
- [ ] T066 [US3] Create CommentIndicator component for line markers in frontend/src/lib/components/CommentIndicator.svelte
- [ ] T067 [US3] Create CommentDisplay component showing markdown in frontend/src/lib/components/CommentDisplay.svelte
- [ ] T068 [US3] Implement line selection (single click) in frontend/src/lib/utils/lineSelection.ts
- [ ] T069 [US3] Write test for line selection in frontend/tests/lineSelection.test.ts
- [ ] T070 [US3] Implement range selection (shift-click/drag) in frontend/src/lib/utils/lineSelection.ts
- [ ] T071 [US3] Integrate comment indicators into DiffLine in frontend/src/lib/components/DiffLine.svelte
- [ ] T072 [US3] Add edit/delete actions to CommentDisplay in frontend/src/lib/components/CommentDisplay.svelte
- [ ] T073 [US3] Wire comment store to API endpoints in frontend/src/lib/stores/comments.ts

**Checkpoint**: User Story 3 complete - users can add/edit/delete comments on lines

---

## Phase 6: User Story 4 - Export and Import Comments (Priority: P4)

**Goal**: Enable export/import of comments via JSON files for persistence and sharing

**Independent Test**: Create comments, export to JSON, clear session, import back, verify restoration

### Backend for User Story 4

- [ ] T074 [P] [US4] Create CommentExport interface in backend/src/models/comment-export.ts
- [ ] T075 [US4] Implement exportComments() excluding deleted in backend/src/services/comment.service.ts
- [ ] T076 [US4] Write test for export excluding deleted comments in backend/tests/comment.service.test.ts
- [ ] T077 [US4] Implement importComments() with error handling in backend/src/services/comment.service.ts
- [ ] T078 [US4] Write test for import with partial failures in backend/tests/comment.service.test.ts
- [ ] T079 [US4] Create GET /api/comments/export endpoint in backend/src/api/comments.ts
- [ ] T080 [US4] Create POST /api/comments/import endpoint in backend/src/api/comments.ts

### Frontend for User Story 4

- [ ] T081 [P] [US4] Create ExportButton component in frontend/src/lib/components/ExportButton.svelte
- [ ] T082 [P] [US4] Create ImportDialog component in frontend/src/lib/components/ImportDialog.svelte
- [ ] T083 [US4] Implement file download for export in frontend/src/lib/services/export.ts
- [ ] T084 [US4] Implement file upload and validation for import in frontend/src/lib/services/import.ts
- [ ] T085 [US4] Add export/import buttons to TopToolbar in frontend/src/lib/components/TopToolbar.svelte
- [ ] T086 [US4] Show import errors in notification area in frontend/src/lib/components/NotificationArea.svelte

**Checkpoint**: User Story 4 complete - comments can be exported and imported

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [ ] T087 [P] Create NotificationArea component in frontend/src/lib/components/NotificationArea.svelte
- [ ] T088 [P] Add loading states to all async operations in frontend/src/lib/stores/loading.ts
- [ ] T089 [P] Handle binary file display (show "Binary file changed" message) in frontend/src/lib/components/DiffView.svelte
- [ ] T090 [P] Handle empty commit selection (show "No file changes" message) in frontend/src/lib/components/FileList.svelte
- [ ] T091 [P] Handle renamed files display in frontend/src/lib/components/FileList.svelte
- [ ] T092 Add browser auto-open on server start in backend/src/index.ts
- [ ] T093 Configure production build (frontend served by backend) in backend/src/index.ts
- [ ] T094 Add CSS styling for diff colors (green/red) in frontend/src/app.css
- [ ] T095 Run all tests and fix any failures
- [ ] T096 Validate quickstart.md instructions work end-to-end

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3-6)**: All depend on Foundational phase completion
  - User stories should proceed in priority order (US1 → US2 → US3 → US4)
  - US2 extends US1's DiffView component
  - US3 adds commenting to US1/US2's diff display
  - US4 adds persistence to US3's comments
- **Polish (Phase 7)**: Can start after US1, incrementally as stories complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational - No dependencies on other stories
- **User Story 2 (P2)**: Depends on US1 (extends DiffView)
- **User Story 3 (P3)**: Depends on US1 (adds to DiffView), independent of US2
- **User Story 4 (P4)**: Depends on US3 (needs Comment entity and service)

### Test Strategy

- Write tests alongside implementation (not strict TDD)
- Focus on critical path validation:
  - File sorting algorithm (US1)
  - Expansion formula (US2)
  - Comment CRUD operations (US3)
  - Export/import with edge cases (US4)
- Run tests after each task to validate

### Parallel Opportunities

- All Setup tasks marked [P] can run in parallel
- All Foundational tasks marked [P] can run in parallel
- Within US1: T022-T025 (models) can run in parallel, T039-T041 can run in parallel
- Within US2: T050-T051 can run in parallel
- Within US3: T057 parallel with T064-T065
- Within US4: T074 parallel with T081-T082

---

## Parallel Example: User Story 1

```bash
# Launch all models together:
Task T022: "Create Branch interface in backend/src/models/branch.ts"
Task T023: "Create Commit interface in backend/src/models/commit.ts"
Task T024: "Create FileChange interface in backend/src/models/file-change.ts"
Task T025: "Create LineDiff and DiffHunk interfaces in backend/src/models/diff.ts"

# Launch frontend foundation together:
Task T039: "Create git store in frontend/src/lib/stores/git.ts"
Task T040: "Create BranchSelector component in frontend/src/lib/components/BranchSelector.svelte"
Task T041: "Create CommitSelector component in frontend/src/lib/components/CommitSelector.svelte"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL - blocks all stories)
3. Complete Phase 3: User Story 1
4. **STOP and VALIDATE**: Run tests, test User Story 1 independently
   - Can select branch and commits
   - Files appear sorted by timeline
   - Diff displays with syntax highlighting
   - Commit attribution shows for selected lines
5. Deploy/demo if ready

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 → Run tests → Demo (MVP!)
3. Add User Story 2 → Run tests → Demo
4. Add User Story 3 → Run tests → Demo
5. Add User Story 4 → Run tests → Demo (Feature complete!)
6. Complete Polish → Run all tests → Production ready

### Task Count Summary

| Phase | Tasks | Parallel | Tests |
|-------|-------|----------|-------|
| Setup | 9 | 7 | 0 |
| Foundational | 12 | 7 | 1 |
| US1 (P1) | 28 | 10 | 3 |
| US2 (P2) | 7 | 2 | 1 |
| US3 (P3) | 17 | 4 | 2 |
| US4 (P4) | 13 | 4 | 2 |
| Polish | 10 | 5 | 0 |
| **Total** | **96** | **39** | **9** |

---

## Notes

- [P] tasks = different files, no dependencies on incomplete tasks
- [Story] label maps task to specific user story for traceability
- Each user story should be independently testable at its checkpoint
- Run tests after completing each story phase
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
