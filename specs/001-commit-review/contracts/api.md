# API Contracts: Git Commit Review Application

**Feature**: 001-commit-review
**Date**: 2026-01-28
**Base URL**: `http://localhost:3000/api`

## Overview

RESTful JSON API served by Elysia on Bun runtime. All timestamps are ISO 8601 UTC.

---

## Endpoints

### Repository & Git Data

#### GET /repository

Get repository information and available branches.

**Response 200**:
```json
{
  "path": "/path/to/repo",
  "name": "my-project",
  "branches": [
    {
      "name": "main",
      "isHead": true,
      "commitCount": 142
    },
    {
      "name": "feature/add-auth",
      "isHead": false,
      "commitCount": 5
    }
  ]
}
```

**Response 500** (not a git repository):
```json
{
  "error": "NOT_GIT_REPOSITORY",
  "message": "The specified path is not a git repository"
}
```

---

#### GET /branches/:branch/commits

Get commits for a specific branch.

**Parameters**:
- `branch` (path): Branch name (URL encoded)
- `limit` (query, optional): Max commits to return (default: 100)
- `offset` (query, optional): Skip first N commits (default: 0)

**Response 200**:
```json
{
  "branch": "main",
  "commits": [
    {
      "hash": "abc123def456789...",
      "shortHash": "abc123d",
      "message": "Add user authentication\n\nImplements JWT-based auth flow",
      "summary": "Add user authentication",
      "author": "Jane Developer",
      "authorEmail": "jane@example.com",
      "timestamp": "2026-01-28T10:30:00Z",
      "parentHashes": ["def456..."]
    }
  ],
  "total": 142,
  "hasMore": true
}
```

---

#### POST /diff

Compute diff for selected commits.

**Request**:
```json
{
  "branch": "main",
  "commitHashes": ["abc123...", "def456..."]
}
```

**Response 200**:
```json
{
  "baseCommit": "parent-of-first-selected",
  "targetCommit": "last-selected",
  "files": [
    {
      "id": "uuid-1",
      "path": "src/auth/login.ts",
      "status": "modified",
      "firstCommitHash": "abc123...",
      "firstCommitTime": "2026-01-28T09:00:00Z",
      "changeMagnitude": 0.35,
      "originalLineCount": 120,
      "modifiedLineCount": 145,
      "linesAdded": 30,
      "linesDeleted": 5,
      "isBinary": false
    },
    {
      "id": "uuid-2",
      "path": "src/auth/types.ts",
      "status": "added",
      "firstCommitHash": "abc123...",
      "firstCommitTime": "2026-01-28T09:00:00Z",
      "changeMagnitude": 1.0,
      "originalLineCount": 0,
      "modifiedLineCount": 50,
      "linesAdded": 50,
      "linesDeleted": 0,
      "isBinary": false
    }
  ]
}
```

Files are returned sorted by `firstCommitTime` (ascending), then `changeMagnitude` (descending).

---

#### GET /files/:fileId/diff

Get detailed diff for a specific file.

**Parameters**:
- `fileId` (path): File UUID from POST /diff response

**Response 200**:
```json
{
  "fileId": "uuid-1",
  "path": "src/auth/login.ts",
  "language": "typescript",
  "hunks": [
    {
      "originalStart": 10,
      "originalCount": 5,
      "modifiedStart": 10,
      "modifiedCount": 8,
      "lines": [
        {
          "type": "unchanged",
          "originalLineNumber": 10,
          "modifiedLineNumber": 10,
          "content": "import { User } from './types';",
          "highlightedContent": "<span class=\"keyword\">import</span>..."
        },
        {
          "type": "deleted",
          "originalLineNumber": 11,
          "modifiedLineNumber": null,
          "content": "const oldAuth = require('old-auth');",
          "highlightedContent": "...",
          "commitHash": "abc123..."
        },
        {
          "type": "added",
          "originalLineNumber": null,
          "modifiedLineNumber": 11,
          "content": "import { authenticate } from './auth';",
          "highlightedContent": "...",
          "commitHash": "abc123..."
        }
      ]
    }
  ]
}
```

---

#### GET /files/:fileId/blame

Get line-by-line commit attribution.

**Parameters**:
- `fileId` (path): File UUID
- `side` (query): `original` or `modified`

**Response 200**:
```json
{
  "fileId": "uuid-1",
  "side": "modified",
  "lines": [
    {
      "lineNumber": 1,
      "commitHash": "abc123...",
      "commitSummary": "Add user authentication",
      "author": "Jane Developer",
      "timestamp": "2026-01-28T09:00:00Z"
    }
  ]
}
```

---

### Comments

#### GET /comments

Get all active comments for current diff session.

**Response 200**:
```json
{
  "comments": [
    {
      "id": "comment-uuid-1",
      "fileId": "file-uuid-1",
      "filePath": "src/auth/login.ts",
      "side": "modified",
      "startLine": 15,
      "endLine": 18,
      "content": "Consider using `async/await` here for readability.",
      "createdAt": "2026-01-28T11:00:00Z",
      "modifiedAt": null,
      "isDeleted": false
    }
  ]
}
```

---

#### POST /comments

Create a new comment.

**Request**:
```json
{
  "fileId": "file-uuid-1",
  "filePath": "src/auth/login.ts",
  "side": "modified",
  "startLine": 15,
  "endLine": 18,
  "content": "Consider using `async/await` here for readability."
}
```

**Response 201**:
```json
{
  "id": "comment-uuid-1",
  "fileId": "file-uuid-1",
  "filePath": "src/auth/login.ts",
  "side": "modified",
  "startLine": 15,
  "endLine": 18,
  "content": "Consider using `async/await` here for readability.",
  "createdAt": "2026-01-28T11:00:00Z",
  "modifiedAt": null,
  "isDeleted": false
}
```

**Response 400** (validation error):
```json
{
  "error": "VALIDATION_ERROR",
  "message": "Comment content is required",
  "field": "content"
}
```

---

#### PUT /comments/:id

Update an existing comment.

**Request**:
```json
{
  "content": "Updated comment text with more detail."
}
```

**Response 200**:
```json
{
  "id": "comment-uuid-1",
  "fileId": "file-uuid-1",
  "filePath": "src/auth/login.ts",
  "side": "modified",
  "startLine": 15,
  "endLine": 18,
  "content": "Updated comment text with more detail.",
  "createdAt": "2026-01-28T11:00:00Z",
  "modifiedAt": "2026-01-28T11:30:00Z",
  "isDeleted": false
}
```

**Response 404**:
```json
{
  "error": "NOT_FOUND",
  "message": "Comment not found"
}
```

---

#### DELETE /comments/:id

Soft-delete a comment.

**Response 204**: No content (success)

**Response 404**:
```json
{
  "error": "NOT_FOUND",
  "message": "Comment not found"
}
```

---

### Export/Import

#### GET /comments/export

Export all active comments as JSON file.

**Response 200** (Content-Type: application/json, Content-Disposition: attachment):
```json
{
  "version": "1.0",
  "exportedAt": "2026-01-28T12:00:00Z",
  "repository": "my-project",
  "branch": "main",
  "commits": ["abc123...", "def456..."],
  "comments": [
    {
      "filePath": "src/auth/login.ts",
      "side": "modified",
      "startLine": 15,
      "endLine": 18,
      "content": "Consider using `async/await` here.",
      "createdAt": "2026-01-28T11:00:00Z",
      "modifiedAt": "2026-01-28T11:30:00Z"
    }
  ]
}
```

Note: Deleted comments are excluded from export.

---

#### POST /comments/import

Import comments from JSON file.

**Request** (Content-Type: multipart/form-data):
- `file`: JSON file conforming to export schema

**Response 200**:
```json
{
  "imported": 5,
  "failed": 1,
  "errors": [
    {
      "index": 3,
      "filePath": "src/deleted-file.ts",
      "reason": "File not found in current diff"
    }
  ]
}
```

**Response 400** (invalid format):
```json
{
  "error": "INVALID_FORMAT",
  "message": "Invalid export file format or version"
}
```

---

## Error Response Format

All errors follow this structure:

```json
{
  "error": "ERROR_CODE",
  "message": "Human-readable description",
  "field": "optional_field_name",
  "details": {}
}
```

### Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| `NOT_GIT_REPOSITORY` | 500 | Path is not a git repository |
| `BRANCH_NOT_FOUND` | 404 | Specified branch doesn't exist |
| `COMMIT_NOT_FOUND` | 404 | Specified commit hash not found |
| `FILE_NOT_FOUND` | 404 | File ID not in current diff |
| `COMMENT_NOT_FOUND` | 404 | Comment ID doesn't exist |
| `VALIDATION_ERROR` | 400 | Request body validation failed |
| `INVALID_FORMAT` | 400 | Import file format invalid |
| `GIT_ERROR` | 500 | Git operation failed |

---

## WebSocket Events (Optional Future Enhancement)

For real-time updates if needed:

```
ws://localhost:3000/ws

Events:
- comment:created { comment }
- comment:updated { comment }
- comment:deleted { id }
- notification { type, message }
```

Not implemented in MVP - polling or request-response sufficient for single user.
