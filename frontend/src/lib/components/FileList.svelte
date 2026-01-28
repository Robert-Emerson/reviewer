<script lang="ts">
  import type { FileChange } from '../../../../../backend/src/models/index.js';

  interface Props {
    files: FileChange[];
    selectedFileId: string | null;
    onSelect: (fileId: string) => void;
  }

  let { files, selectedFileId, onSelect }: Props = $props();

  function getStatusIcon(status: string): string {
    switch (status) {
      case 'added': return '+';
      case 'deleted': return '-';
      case 'modified': return '~';
      case 'renamed': return '→';
      case 'copied': return '⊕';
      default: return '?';
    }
  }

  function getStatusClass(status: string): string {
    switch (status) {
      case 'added': return 'status-added';
      case 'deleted': return 'status-deleted';
      case 'modified': return 'status-modified';
      case 'renamed': return 'status-renamed';
      default: return '';
    }
  }

  function formatPath(path: string): { dir: string; name: string } {
    const lastSlash = path.lastIndexOf('/');
    if (lastSlash === -1) {
      return { dir: '', name: path };
    }
    return {
      dir: path.substring(0, lastSlash + 1),
      name: path.substring(lastSlash + 1)
    };
  }

  function formatChangeStats(file: FileChange): string {
    if (file.isBinary) return 'binary';
    const added = file.linesAdded > 0 ? `+${file.linesAdded}` : '';
    const deleted = file.linesDeleted > 0 ? `-${file.linesDeleted}` : '';
    return [added, deleted].filter(Boolean).join(' ');
  }

  function formatTime(timestamp: string): string {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
</script>

<div class="file-list">
  {#if files.length === 0}
    <p class="empty-message">No file changes in selected commit(s)</p>
  {:else}
    <div class="file-count">{files.length} files changed</div>
    {#each files as file (file.id)}
      {@const { dir, name } = formatPath(file.path)}
      <div
        class="file-item"
        class:selected={file.id === selectedFileId}
        onclick={() => onSelect(file.id)}
        role="button"
        tabindex="0"
        onkeydown={(e) => e.key === 'Enter' && onSelect(file.id)}
      >
        <span class="status-icon {getStatusClass(file.status)}" title={file.status}>
          {getStatusIcon(file.status)}
        </span>
        <div class="file-path">
          {#if file.status === 'renamed' && file.oldPath}
            <span class="old-path">{file.oldPath}</span>
            <span class="rename-arrow">→</span>
          {/if}
          {#if dir}
            <span class="dir">{dir}</span>
          {/if}
          <span class="name">{name}</span>
        </div>
        <div class="file-meta">
          <span class="change-stats">
            {#if file.linesAdded > 0}
              <span class="added">+{file.linesAdded}</span>
            {/if}
            {#if file.linesDeleted > 0}
              <span class="deleted">-{file.linesDeleted}</span>
            {/if}
            {#if file.isBinary}
              <span class="binary">binary</span>
            {/if}
          </span>
          <span class="time" title="First modified">{formatTime(file.firstCommitTime)}</span>
        </div>
      </div>
    {/each}
  {/if}
</div>

<style>
  .file-list {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .file-count {
    font-size: 12px;
    color: var(--color-text-secondary);
    padding: 4px 0;
    margin-bottom: 4px;
  }

  .empty-message {
    color: var(--color-text-secondary);
    font-style: italic;
    text-align: center;
    padding: 20px;
  }

  .file-item {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 6px 8px;
    cursor: pointer;
    border-radius: var(--border-radius);
    transition: background-color 0.15s;
  }

  .file-item:hover {
    background-color: var(--color-bg-secondary);
  }

  .file-item.selected {
    background-color: rgba(86, 156, 214, 0.2);
  }

  .status-icon {
    font-family: var(--font-mono);
    font-size: 14px;
    font-weight: bold;
    width: 16px;
    text-align: center;
    flex-shrink: 0;
  }

  .status-added {
    color: var(--color-added);
  }

  .status-deleted {
    color: var(--color-deleted);
  }

  .status-modified {
    color: var(--color-warning);
  }

  .status-renamed {
    color: var(--color-primary);
  }

  .file-path {
    flex: 1;
    font-family: var(--font-mono);
    font-size: 13px;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .dir {
    color: var(--color-text-secondary);
  }

  .name {
    color: var(--color-text);
  }

  .old-path {
    color: var(--color-text-secondary);
    text-decoration: line-through;
    opacity: 0.7;
  }

  .rename-arrow {
    color: var(--color-primary);
    margin: 0 4px;
    font-weight: bold;
  }

  .file-meta {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
  }

  .change-stats {
    font-family: var(--font-mono);
    font-size: 11px;
    display: flex;
    gap: 4px;
  }

  .change-stats .added {
    color: var(--color-added);
  }

  .change-stats .deleted {
    color: var(--color-deleted);
  }

  .change-stats .binary {
    color: var(--color-text-secondary);
    font-style: italic;
  }

  .time {
    font-size: 11px;
    color: var(--color-text-secondary);
  }
</style>
