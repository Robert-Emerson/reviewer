# Feature Specification: Git Commit Review Application

**Feature Branch**: `001-commit-review`
**Created**: 2026-01-28
**Status**: Draft
**Input**: User description: "Build an application that can help me review git commits, especially from AI code generators"

## Clarifications

### Session 2026-01-28

- Q: Is syntax highlighting required for code display? → A: Yes, syntax highlighting is required.
- Q: What is the deployment/access model? → A: Web browser UI with application running locally.
- Q: Where should imported comments display when targeting deleted files or deleted lines? → A: Comments MUST display on the original (left/before) version of the code, not the changed version.
- Q: How should the user start the application and specify the repository? → A: Command-line with optional path argument (run from repo or specify path).
- Q: Can users edit or delete comments after creation? → A: Yes, users can edit and delete their own comments.
- Q: Should deleted comments be included in exports? → A: No, deleted comments MUST NOT be included in exports.
- Q: Should the project include automated tests? → A: Yes, include tests sufficient for AI code assistant validation (not comprehensive).
- Q: Which frontend framework should be used? → A: Svelte (instead of Vue).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - View Commit Diff with Development Timeline (Priority: P1)

As a code reviewer, I want to view a side-by-side diff of changes across one or more commits, sorted by development timeline rather than alphabetically, so I can understand the thought process and progression of the code changes.

**Why this priority**: This is the core value proposition - showing the development timeline instead of alphabetical file lists is what differentiates this tool from existing review platforms.

**Independent Test**: Can be fully tested by opening any git repository with commits, selecting a branch and commits, and verifying files appear in chronological order with proper diff highlighting.

**Acceptance Scenarios**:

1. **Given** a git repository with multiple commits on a branch, **When** I select that branch and one or more commits, **Then** I see a list of changed files sorted by time of first commit (earliest first), with secondary sort by change magnitude relative to file size (largest relative change first).

2. **Given** a selected file from the file list, **When** I view the diff window, **Then** I see a side-by-side comparison with the original on the left and modified on the right, with additions highlighted in green and deletions highlighted in red, and syntax highlighting applied based on file type.

3. **Given** a file with unchanged sections, **When** viewing the diff, **Then** unchanged sections are collapsed showing "..." with only 10 lines of context on either side of each change visible by default.

4. **Given** the diff window, **When** I select a line or range of lines, **Then** the right panel shows the commit message(s) that affected those specific lines.

---

### User Story 2 - Progressive Expansion of Collapsed Code (Priority: P2)

As a code reviewer, I want to progressively expand collapsed unchanged code regions so I can see more context when needed without being overwhelmed by the full file.

**Why this priority**: Essential for usability when reviewing large files - enables focused review while allowing deeper inspection on demand.

**Independent Test**: Can be tested by opening any diff with collapsed regions and clicking to expand, verifying the expansion pattern works correctly.

**Acceptance Scenarios**:

1. **Given** a collapsed code region showing "...", **When** I click on it the first time, **Then** an additional 10 lines are revealed.

2. **Given** I have clicked on a collapsed region once, **When** I click on the same region a second time, **Then** an additional 20 lines are revealed (n*10 where n=2).

3. **Given** I have clicked on a collapsed region twice, **When** I click on the same region a third time, **Then** an additional 30 lines are revealed (n*10 where n=3).

4. **Given** an expanded region, **When** viewing line numbers, **Then** each line displays its actual line number from the source file.

---

### User Story 3 - Leave Comments on Code Lines (Priority: P3)

As a code reviewer, I want to leave markdown-formatted comments on single lines or ranges of lines so I can provide detailed feedback on specific code changes.

**Why this priority**: Core feedback mechanism - enables the actual review workflow after viewing the diff.

**Independent Test**: Can be tested by clicking a line, entering a comment, and verifying it appears associated with that line.

**Acceptance Scenarios**:

1. **Given** I am viewing a diff with visible lines, **When** I click on a single line, **Then** a comment input field appears where I can enter markdown-formatted text.

2. **Given** I am viewing a diff, **When** I select multiple lines (click and drag or shift-click), **Then** I can leave a single comment that applies to the entire range.

3. **Given** I have entered a comment, **When** I submit it, **Then** the comment is timestamped and associated with the specified line(s) and file.

4. **Given** a line with a comment, **When** I view that line, **Then** I can see an indicator that a comment exists on that line.

---

### User Story 4 - Export and Import Comments (Priority: P4)

As a code reviewer, I want to export my comments to a JSON file and import comments from a JSON file so I can share feedback or resume a review session.

**Why this priority**: Enables persistence and sharing of review feedback - important but not blocking core review workflow.

**Independent Test**: Can be tested by creating comments, exporting them, clearing the session, importing them back, and verifying all comments are restored.

**Acceptance Scenarios**:

1. **Given** I have created one or more comments, **When** I click the export button, **Then** a JSON file is downloaded containing the export timestamp (UTC) and a list of all comments.

2. **Given** an exported JSON file, **When** each comment entry is examined, **Then** it contains: file path, line number(s), comment timestamp, and full markdown text.

3. **Given** a valid JSON export file, **When** I import it, **Then** all comments are loaded and displayed on their respective lines.

4. **Given** a JSON file with some invalid comment entries, **When** I import it, **Then** valid comments are imported successfully and I am notified about which specific comments failed to import.

5. **Given** imported comments that reference deleted lines or deleted files, **When** the diff is displayed, **Then** those comments appear on the original (left) side of the diff at the referenced line numbers.

---

### User Story 5 - Branch and Commit Selection (Priority: P5)

As a code reviewer, I want to select a branch and specific commits to review so I can focus on relevant changes.

**Why this priority**: Entry point to the application - needed before any review can happen, but relatively straightforward.

**Independent Test**: Can be tested by opening any git repository and verifying branch dropdown populates and commit selection works.

**Acceptance Scenarios**:

1. **Given** I run the application command from a git repository directory (or with a path argument), **When** the browser opens to the local URL, **Then** I see a dropdown to select a branch from that repository.

2. **Given** I have selected a branch, **When** I view commit options, **Then** I can select one or more commits to review (defaulting to all commits on the branch).

3. **Given** I have selected commits, **When** the diff view loads, **Then** only changes from the selected commits are displayed.

---

### Edge Cases

- What happens when a file is renamed between commits? Display as rename with diff of content changes.
- What happens when a binary file is changed? Show indication that file changed but cannot display diff.
- What happens when a commit is empty (no file changes)? Display message "No file changes in selected commit(s)".
- What happens when importing comments for a file that no longer exists in current diff? Display comment on original (left) side with visual indicator that file was deleted.
- What happens when line numbers in imported comments don't match current file? Display comment on original (left) side at the referenced line; notify user if line no longer exists in original.
- What happens when expansion would exceed end of file? Expand only to end of file, disable further expansion for that region.

## Requirements *(mandatory)*

### Functional Requirements

**Git Integration**
- **FR-001**: System MUST read branch information from any local git repository.
- **FR-002**: System MUST read commit history for any selected branch.
- **FR-003**: System MUST compute file diffs between commits.
- **FR-004**: System MUST identify which commit(s) affected each line in a file (line-level attribution).

**File List & Sorting**
- **FR-005**: System MUST display changed files sorted by time of first commit (earliest first).
- **FR-006**: System MUST use change magnitude relative to existing file size as secondary sort criterion (larger relative change first).
- **FR-007**: For new files, change magnitude MUST be calculated as 100% (entire file is new).

**Diff Display**
- **FR-008**: System MUST display side-by-side diff with original on left and modified on right.
- **FR-009**: System MUST highlight additions in green and deletions in red.
- **FR-010**: System MUST collapse unchanged code sections by default.
- **FR-011**: System MUST show 10 lines of context on either side of each change.
- **FR-012**: Collapsed regions MUST display "..." until expanded.
- **FR-013**: Each visible line MUST display its line number from the source file.
- **FR-033**: System MUST apply syntax highlighting to code based on file type/extension.

**Expansion**
- **FR-014**: Users MUST be able to expand collapsed regions by clicking.
- **FR-015**: First click MUST reveal 10 additional lines.
- **FR-016**: Each subsequent click MUST reveal n*10 lines where n is the click count for that region.

**Comments**
- **FR-017**: Users MUST be able to click a single line to add a comment.
- **FR-018**: Users MUST be able to select multiple lines to add a single comment covering that range.
- **FR-019**: Comments MUST support markdown formatting.
- **FR-020**: Comments MUST be timestamped when created.
- **FR-034**: Comments on deleted lines or deleted files MUST display on the original (left) side of the diff.
- **FR-039**: Users MUST be able to edit existing comments.
- **FR-040**: Users MUST be able to delete existing comments.
- **FR-041**: Edited comments MUST retain original creation timestamp and record modification timestamp.

**Export/Import**
- **FR-021**: System MUST export comments to JSON with UTC export timestamp.
- **FR-022**: Each exported comment MUST include: file path, line number(s), creation timestamp, modification timestamp (if edited), and markdown text.
- **FR-023**: System MUST import comments from JSON files.
- **FR-024**: Import failures for individual comments MUST NOT prevent import of other valid comments.
- **FR-025**: System MUST notify user of any comments that fail to import.
- **FR-042**: Deleted comments MUST NOT be included in exports (only active comments are exported).

**UI Layout**
- **FR-026**: Top area MUST contain branch selector, commit selector, and export button.
- **FR-027**: Left panel MUST display the sorted file list.
- **FR-028**: Center area MUST display the side-by-side diff.
- **FR-029**: Right panel MUST display commit messages for selected line(s).
- **FR-030**: Bottom area MUST display user notifications and messages.

**Deployment**
- **FR-035**: Application MUST be accessible via web browser at a local URL.
- **FR-036**: Application MUST run locally on the user's machine (no external hosting required).
- **FR-037**: Application MUST be launchable via command-line, using current directory as repository if no path specified.
- **FR-038**: Application MUST accept an optional repository path argument to review a different repository.

**Data Persistence**
- **FR-031**: System MUST NOT require persistent storage beyond exported JSON files.
- **FR-032**: Session data (comments, selections) MAY be lost when application is closed.

### Key Entities

- **Branch**: A git branch containing commits; has name, list of commits
- **Commit**: A single git commit; has hash, message, timestamp, author, list of file changes
- **FileChange**: A file modified in one or more commits; has path, original content, modified content, list of line changes, first commit timestamp, change magnitude
- **LineChange**: A single line modification; has line number, change type (addition/deletion/unchanged), associated commit(s)
- **Comment**: User feedback on code; has target file path, line number(s), markdown content, creation timestamp, modification timestamp (if edited), side indicator (original/modified)
- **CollapsedRegion**: An expandable section of unchanged code; has start line, end line, expansion click count

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can understand the development progression of a code change by viewing files in chronological order rather than alphabetical order.
- **SC-002**: Users can identify which commit introduced any specific line change within 2 clicks (select file, select line).
- **SC-003**: Users can leave a comment on any visible line within 3 clicks (click line, type comment, submit).
- **SC-004**: Users can expand collapsed code regions progressively without losing their place in the review.
- **SC-005**: Exported comment files can be imported into a new session with 100% fidelity for valid comments.
- **SC-006**: Users receive clear notification within 2 seconds when any operation fails or requires attention.
- **SC-007**: Users can complete a review of 50 changed files within a single session without application slowdown.
- **SC-008**: Code is displayed with appropriate syntax highlighting for common programming languages.

## Assumptions

- User has git installed and accessible from command line
- User opens the application from within a valid git repository (or provides path to one)
- Git repository has at least one branch with at least one commit
- Application runs as a locally-hosted web application accessed via browser
- Standard web-safe colors for green (#00FF00 or similar) and red (#FF0000 or similar) are acceptable for diff highlighting
- Application window size is at least 1024x768 pixels
- Modern web browser with JavaScript enabled (Chrome, Firefox, Safari, Edge)
