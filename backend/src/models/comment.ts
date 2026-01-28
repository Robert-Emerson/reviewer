export interface Comment {
  id: string;
  fileId: string;
  filePath: string;
  side: 'original' | 'modified';
  startLine: number;
  endLine: number;
  content: string;
  createdAt: string;
  modifiedAt: string | null;
  isDeleted: boolean;
}

export interface CreateCommentInput {
  fileId: string;
  filePath: string;
  side: 'original' | 'modified';
  startLine: number;
  endLine: number;
  content: string;
}

export interface UpdateCommentInput {
  content: string;
}
