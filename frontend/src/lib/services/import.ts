import type { CommentExport } from '../../../../backend/src/models/index.js';

export interface ImportValidationResult {
  isValid: boolean;
  error?: string;
  data?: CommentExport;
}

/**
 * Read a file as text
 */
export function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsText(file);
  });
}

/**
 * Validate and parse an import file
 */
export async function validateImportFile(file: File): Promise<ImportValidationResult> {
  // Check file extension
  if (!file.name.endsWith('.json')) {
    return { isValid: false, error: 'File must be a JSON file' };
  }

  // Check file size (max 10MB)
  const maxSize = 10 * 1024 * 1024;
  if (file.size > maxSize) {
    return { isValid: false, error: 'File is too large (max 10MB)' };
  }

  try {
    const content = await readFileAsText(file);
    const data = JSON.parse(content);

    // Validate structure
    if (data.version !== '1.0') {
      return { isValid: false, error: 'Unsupported export version' };
    }

    if (!Array.isArray(data.comments)) {
      return { isValid: false, error: 'Invalid export format: missing comments array' };
    }

    if (!data.exportedAt) {
      return { isValid: false, error: 'Invalid export format: missing export timestamp' };
    }

    // Validate each comment has required fields
    for (let i = 0; i < data.comments.length; i++) {
      const comment = data.comments[i];
      if (!comment.filePath || !comment.content || !comment.startLine) {
        return {
          isValid: false,
          error: `Invalid comment at index ${i}: missing required fields`
        };
      }
    }

    return { isValid: true, data: data as CommentExport };
  } catch (error) {
    if (error instanceof SyntaxError) {
      return { isValid: false, error: 'Invalid JSON format' };
    }
    return {
      isValid: false,
      error: error instanceof Error ? error.message : 'Failed to parse file'
    };
  }
}

/**
 * Format import results for display
 */
export function formatImportResults(
  imported: number,
  failed: number,
  errors: Array<{ index: number; filePath: string; reason: string }>
): string {
  const parts: string[] = [];

  if (imported > 0) {
    parts.push(`${imported} comment${imported !== 1 ? 's' : ''} imported`);
  }

  if (failed > 0) {
    const fileList = errors.map(e => e.filePath).slice(0, 3).join(', ');
    const moreText = errors.length > 3 ? ` and ${errors.length - 3} more` : '';
    parts.push(`${failed} failed (${fileList}${moreText})`);
  }

  return parts.join(', ') || 'No comments to import';
}
