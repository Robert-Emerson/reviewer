<script lang="ts">
  import { marked } from 'marked';
  import type { Comment } from '../../../../../backend/src/models/index.js';

  interface Props {
    comment: Comment;
    isEditing?: boolean;
    onEdit: () => void;
    onDelete: () => void;
    onSaveEdit: (content: string) => void;
    onCancelEdit: () => void;
  }

  let {
    comment,
    isEditing = false,
    onEdit,
    onDelete,
    onSaveEdit,
    onCancelEdit
  }: Props = $props();

  let editContent = $state(comment.content);

  const renderedContent = $derived(marked(comment.content) as string);

  function formatDate(timestamp: string): string {
    const date = new Date(timestamp);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  }

  function handleSave() {
    if (editContent.trim()) {
      onSaveEdit(editContent.trim());
    }
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      onCancelEdit();
    } else if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      handleSave();
    }
  }
</script>

<div class="comment-display">
  <div class="comment-header">
    <div class="comment-meta">
      <span class="line-range">
        {comment.side === 'original' ? 'L' : 'R'}
        {comment.startLine}{comment.endLine !== comment.startLine ? `-${comment.endLine}` : ''}
      </span>
      <span class="timestamp">{formatDate(comment.createdAt)}</span>
      {#if comment.modifiedAt}
        <span class="edited">(edited)</span>
      {/if}
    </div>
    <div class="comment-actions">
      <button class="btn-icon" onclick={onEdit} title="Edit comment">
        ✏️
      </button>
      <button class="btn-icon btn-delete" onclick={onDelete} title="Delete comment">
        🗑️
      </button>
    </div>
  </div>

  {#if isEditing}
    <div class="edit-mode">
      <textarea
        bind:value={editContent}
        onkeydown={handleKeyDown}
        rows="4"
      ></textarea>
      <div class="edit-actions">
        <button class="btn-cancel" onclick={onCancelEdit}>Cancel</button>
        <button
          class="btn-save"
          onclick={handleSave}
          disabled={!editContent.trim()}
        >
          Save
        </button>
      </div>
    </div>
  {:else}
    <div class="comment-content">
      {@html renderedContent}
    </div>
  {/if}
</div>

<style>
  .comment-display {
    padding: 12px;
    background-color: var(--color-bg);
    border: 1px solid var(--color-border);
    border-radius: var(--border-radius);
    margin-bottom: 8px;
  }

  .comment-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 8px;
  }

  .comment-meta {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 12px;
  }

  .line-range {
    font-family: var(--font-mono);
    color: var(--color-primary);
    font-weight: 600;
  }

  .timestamp {
    color: var(--color-text-secondary);
  }

  .edited {
    color: var(--color-text-secondary);
    font-style: italic;
  }

  .comment-actions {
    display: flex;
    gap: 4px;
  }

  .btn-icon {
    background: none;
    border: none;
    padding: 4px;
    cursor: pointer;
    font-size: 12px;
    opacity: 0.6;
  }

  .btn-icon:hover {
    opacity: 1;
  }

  .btn-delete:hover {
    color: var(--color-error);
  }

  .comment-content {
    font-size: 13px;
    line-height: 1.5;
  }

  .comment-content :global(p) {
    margin: 0 0 8px 0;
  }

  .comment-content :global(p:last-child) {
    margin-bottom: 0;
  }

  .comment-content :global(code) {
    font-family: var(--font-mono);
    font-size: 12px;
    background-color: var(--color-bg-secondary);
    padding: 2px 4px;
    border-radius: 3px;
  }

  .comment-content :global(pre) {
    background-color: var(--color-bg-secondary);
    padding: 8px;
    border-radius: var(--border-radius);
    overflow-x: auto;
  }

  .edit-mode {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .edit-mode textarea {
    width: 100%;
    font-family: var(--font-sans);
    font-size: 13px;
    resize: vertical;
  }

  .edit-actions {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
  }

  .btn-cancel, .btn-save {
    padding: 4px 12px;
    font-size: 12px;
  }

  .btn-save {
    background-color: var(--color-primary);
    border-color: var(--color-primary);
    color: white;
  }

  .btn-save:disabled {
    opacity: 0.5;
  }
</style>
