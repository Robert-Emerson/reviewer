<script lang="ts">
  interface Props {
    startLine: number;
    endLine: number;
    side: 'original' | 'modified' | 'both';
    clickCount: number;
    onExpand: () => void;
  }

  let { startLine, endLine, side, clickCount, onExpand }: Props = $props();

  const hiddenLineCount = $derived(endLine - startLine + 1);
  const nextExpansion = $derived((clickCount + 1) * 10);
</script>

<button
  class="collapsed-region"
  onclick={onExpand}
  title="Click to expand {nextExpansion} more lines"
>
  <span class="ellipsis">...</span>
  <span class="info">
    {hiddenLineCount} lines hidden (lines {startLine}-{endLine})
  </span>
  <span class="hint">Click to expand +{nextExpansion} lines</span>
</button>

<style>
  .collapsed-region {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    width: 100%;
    padding: 8px 16px;
    background-color: var(--color-bg-tertiary);
    border: none;
    border-top: 1px dashed var(--color-border);
    border-bottom: 1px dashed var(--color-border);
    cursor: pointer;
    font-family: var(--font-mono);
    font-size: 12px;
    color: var(--color-text-secondary);
    transition: background-color 0.15s, color 0.15s;
  }

  .collapsed-region:hover {
    background-color: var(--color-bg-secondary);
    color: var(--color-text);
  }

  .ellipsis {
    font-size: 16px;
    letter-spacing: 2px;
  }

  .info {
    color: var(--color-text-secondary);
  }

  .hint {
    color: var(--color-primary);
    opacity: 0;
    transition: opacity 0.15s;
  }

  .collapsed-region:hover .hint {
    opacity: 1;
  }
</style>
