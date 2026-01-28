import type {
  Branch,
  Commit,
  FileChange,
  FileDiff,
  Comment,
  CommentExport,
  BlameLine,
  ApiError
} from '../../../../backend/src/models/index.js';

const API_BASE = '/api';

class ApiError extends Error {
  constructor(
    public code: string,
    message: string,
    public statusCode: number,
    public field?: string,
    public details?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const error = await response.json().catch(() => ({
      error: 'UNKNOWN_ERROR',
      message: 'An unknown error occurred'
    }));
    throw new ApiError(
      error.error || 'UNKNOWN_ERROR',
      error.message || 'An unknown error occurred',
      response.status,
      error.field,
      error.details
    );
  }
  return response.json();
}

// Repository API
export async function getRepository(): Promise<{
  path: string;
  name: string;
  branches: Branch[];
}> {
  const response = await fetch(`${API_BASE}/repository`);
  return handleResponse(response);
}

// Branch API
export async function getCommits(
  branch: string,
  limit: number = 100,
  offset: number = 0
): Promise<{
  branch: string;
  commits: Commit[];
  total: number;
  hasMore: boolean;
}> {
  const params = new URLSearchParams({
    limit: limit.toString(),
    offset: offset.toString()
  });
  const response = await fetch(
    `${API_BASE}/branches/${encodeURIComponent(branch)}/commits?${params}`
  );
  return handleResponse(response);
}

// Diff API
export async function computeDiff(
  branch: string,
  commitHashes: string[]
): Promise<{
  baseCommit: string;
  targetCommit: string;
  files: FileChange[];
}> {
  const response = await fetch(`${API_BASE}/diff`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ branch, commitHashes })
  });
  return handleResponse(response);
}

export async function getFileDiff(fileId: string): Promise<FileDiff> {
  const response = await fetch(`${API_BASE}/files/${fileId}/diff`);
  return handleResponse(response);
}

export async function getFileBlame(
  fileId: string,
  side: 'original' | 'modified'
): Promise<{
  fileId: string;
  side: 'original' | 'modified';
  lines: BlameLine[];
}> {
  const response = await fetch(`${API_BASE}/files/${fileId}/blame?side=${side}`);
  return handleResponse(response);
}

// Comments API
export async function getComments(): Promise<{ comments: Comment[] }> {
  const response = await fetch(`${API_BASE}/comments`);
  return handleResponse(response);
}

export async function createComment(comment: {
  fileId: string;
  filePath: string;
  side: 'original' | 'modified';
  startLine: number;
  endLine: number;
  content: string;
}): Promise<Comment> {
  const response = await fetch(`${API_BASE}/comments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(comment)
  });
  return handleResponse(response);
}

export async function updateComment(
  id: string,
  content: string
): Promise<Comment> {
  const response = await fetch(`${API_BASE}/comments/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ content })
  });
  return handleResponse(response);
}

export async function deleteComment(id: string): Promise<void> {
  const response = await fetch(`${API_BASE}/comments/${id}`, {
    method: 'DELETE'
  });
  if (!response.ok && response.status !== 204) {
    const error = await response.json().catch(() => ({
      error: 'UNKNOWN_ERROR',
      message: 'An unknown error occurred'
    }));
    throw new ApiError(
      error.error,
      error.message,
      response.status
    );
  }
}

// Export/Import API
export async function exportComments(): Promise<Blob> {
  const response = await fetch(`${API_BASE}/comments/export`);
  if (!response.ok) {
    const error = await response.json().catch(() => ({
      error: 'UNKNOWN_ERROR',
      message: 'An unknown error occurred'
    }));
    throw new ApiError(error.error, error.message, response.status);
  }
  return response.blob();
}

export async function importComments(file: File): Promise<{
  imported: number;
  failed: number;
  errors: Array<{ index: number; filePath: string; reason: string }>;
}> {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(`${API_BASE}/comments/import`, {
    method: 'POST',
    body: formData
  });
  return handleResponse(response);
}

// Health check
export async function healthCheck(): Promise<{ status: string; timestamp: string }> {
  const response = await fetch(`${API_BASE}/health`);
  return handleResponse(response);
}
