<script lang="ts">
  interface Props {
    initialContent?: string;
    lineInfo: string;
    onSubmit: (content: string) => void;
    onCancel: () => void;
    isLoading?: boolean;
    submitLabel?: string;
  }

  let {
    initialContent = '',
    lineInfo,
    onSubmit,
    onCancel,
    isLoading = false,
    submitLabel = 'Add Comment'
  }: Props = $props();

  let content = $state(initialContent);
  let textareaRef = $state<HTMLTextAreaElement | null>(null);

  const isValid = $derived(content.trim().length > 0);

  function handleSubmit(event: Event) {
    event.preventDefault();
    if (isValid && !isLoading) {
      onSubmit(content.trim());
    }
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      onCancel();
    } else if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      if (isValid && !isLoading) {
        onSubmit(content.trim());
      }
    }
  }

  $effect(() => {
    // Focus the textarea when component mounts
    if (textareaRef) {
      textareaRef.focus();
    }
  });
</script>

<form class="comment-form" onsubmit={handleSubmit}>
  <div class="form-header">
    <span class="line-info">{lineInfo}</span>
    <span class="format-hint">Markdown supported</span>
  </div>

  <textarea
    bind:this={textareaRef}
    bind:value={content}
    placeholder="Enter your comment... (Ctrl+Enter to submit, Escape to cancel)"
    onkeydown={handleKeyDown}
    disabled={isLoading}
    rows="4"
  ></textarea>

  <div class="form-actions">
    <button
      type="button"
      class="btn-cancel"
      onclick={onCancel}
      disabled={isLoading}
    >
      Cancel
    </button>
    <button
      type="submit"
      class="btn-submit"
      disabled={!isValid || isLoading}
    >
      {isLoading ? 'Saving...' : submitLabel}
    </button>
  </div>
</form>

<style>
  .comment-form {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 12px;
    background-color: var(--color-bg-secondary);
    border: 1px solid var(--color-border);
    border-radius: var(--border-radius);
  }

  .form-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .line-info {
    font-size: 12px;
    font-weight: 600;
    color: var(--color-primary);
  }

  .format-hint {
    font-size: 11px;
    color: var(--color-text-secondary);
  }

  textarea {
    width: 100%;
    min-height: 80px;
    resize: vertical;
    font-family: var(--font-sans);
    font-size: 13px;
    line-height: 1.5;
  }

  .form-actions {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
  }

  .btn-cancel {
    background-color: transparent;
    border-color: var(--color-border);
  }

  .btn-submit {
    background-color: var(--color-primary);
    border-color: var(--color-primary);
    color: white;
  }

  .btn-submit:hover:not(:disabled) {
    filter: brightness(1.1);
  }

  .btn-submit:disabled {
    opacity: 0.5;
  }
</style>
