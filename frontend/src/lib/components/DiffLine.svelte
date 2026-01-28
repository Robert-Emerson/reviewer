<script lang="ts">
  import type { LineDiff } from '../../../../../backend/src/models/index.js';

  interface Props {
    line: LineDiff;
    side: 'original' | 'modified';
    isSelected?: boolean;
    onClick?: (lineNumber: number, side: 'original' | 'modified') => void;
  }

  let { line, side, isSelected = false, onClick }: Props = $props();

  const lineNumber = $derived(
    side === 'original' ? line.originalLineNumber : line.modifiedLineNumber
  );

  const showLine = $derived(() => {
    if (side === 'original') {
      return line.type !== 'added';
    } else {
      return line.type !== 'deleted';
    }
  });

  function getLineClass(): string {
    const classes = ['diff-line'];
    if (line.type === 'added') classes.push('line-added');
    if (line.type === 'deleted') classes.push('line-deleted');
    if (isSelected) classes.push('line-selected');
    return classes.join(' ');
  }

  function handleClick() {
    if (onClick && lineNumber) {
      onClick(lineNumber, side);
    }
  }
</script>

{#if showLine()}
  <div
    class={getLineClass()}
    onclick={handleClick}
    role="button"
    tabindex="0"
    onkeydown={(e) => e.key === 'Enter' && handleClick()}
  >
    <span class="line-number" title="Line {lineNumber}">
      {lineNumber ?? ''}
    </span>
    <span class="line-sign">
      {#if line.type === 'added'}
        +
      {:else if line.type === 'deleted'}
        -
      {:else}
        &nbsp;
      {/if}
    </span>
    <span class="line-content">
      {@html line.highlightedContent || line.content || '&nbsp;'}
    </span>
  </div>
{:else}
  <div class="diff-line line-empty">
    <span class="line-number"></span>
    <span class="line-sign"></span>
    <span class="line-content">&nbsp;</span>
  </div>
{/if}

<style>
  .diff-line {
    display: flex;
    font-family: var(--font-mono);
    font-size: 13px;
    line-height: 1.5;
    min-height: 1.5em;
    cursor: pointer;
  }

  .diff-line:hover {
    background-color: rgba(255, 255, 255, 0.05);
  }

  .line-added {
    background-color: var(--color-added-bg);
  }

  .line-deleted {
    background-color: var(--color-deleted-bg);
  }

  .line-selected {
    background-color: rgba(86, 156, 214, 0.3) !important;
  }

  .line-empty {
    background-color: var(--color-bg-tertiary);
    cursor: default;
  }

  .line-number {
    width: 50px;
    padding: 0 8px;
    text-align: right;
    color: var(--color-text-secondary);
    background-color: rgba(0, 0, 0, 0.15);
    user-select: none;
    flex-shrink: 0;
  }

  .line-sign {
    width: 20px;
    text-align: center;
    flex-shrink: 0;
  }

  .line-added .line-sign {
    color: var(--color-added);
    font-weight: bold;
  }

  .line-deleted .line-sign {
    color: var(--color-deleted);
    font-weight: bold;
  }

  .line-content {
    flex: 1;
    padding-left: 8px;
    white-space: pre;
    overflow-x: auto;
  }

  .line-content :global(span) {
    white-space: pre;
  }
</style>
