export type FileStatus = 'added' | 'modified' | 'deleted' | 'renamed' | 'copied';

export interface FileChange {
  id: string;
  path: string;
  status: FileStatus;
  oldPath?: string;
  firstCommitHash: string;
  firstCommitTime: string;
  changeMagnitude: number;
  originalLineCount: number;
  modifiedLineCount: number;
  linesAdded: number;
  linesDeleted: number;
  isBinary: boolean;
}
