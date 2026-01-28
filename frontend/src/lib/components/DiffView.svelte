<script lang="ts">
  import type { FileDiff, LineDiff } from '../../../../../backend/src/models/index.js';
  import DiffLine from './DiffLine.svelte';

  interface Props {
    fileDiff: FileDiff | null;
    selectedLine?: { lineNumber: number; side: 'original' | 'modified' } | null;
    onLineClick?: (lineNumber: number, side: 'original' | 'modified') => void;
  }

  let { fileDiff, selectedLine = null, onLineClick }: Props = $props();

  // Pair up lines for side-by-side display
  interface LinePair {
    original: LineDiff | null;
    modified: LineDiff | null;
    key: string;
  }

  const linePairs = $derived(() => {
    if (!fileDiff || fileDiff.hunks.length === 0) {
      return [];
    }

    const pairs: LinePair[] = [];
    let pairIndex = 0;

    for (const hunk of fileDiff.hunks) {
      let i = 0;
      while (i < hunk.lines.length) {
        const line = hunk.lines[i];

        if (line.type === 'unchanged') {
          pairs.push({
            original: line,
            modified: line,
            key: `pair-${pairIndex++}`
          });
          i++;
        } else if (line.type === 'deleted') {
          // Check if next line is added (for side-by-side pairing)
          const nextLine = hunk.lines[i + 1];
          if (nextLine && nextLine.type === 'added') {
            pairs.push({
              original: line,
              modified: nextLine,
              key: `pair-${pairIndex++}`
            });
            i += 2;
          } else {
            pairs.push({
              original: line,
              modified: null,
              key: `pair-${pairIndex++}`
            });
            i++;
          }
        } else if (line.type === 'added') {
          pairs.push({
            original: null,
            modified: line,
            key: `pair-${pairIndex++}`
          });
          i++;
        } else {
          i++;
        }
      }
    }

    return pairs;
  });

  function isLineSelected(lineNumber: number | null, side: 'original' | 'modified'): boolean {
    if (!selectedLine || !lineNumber) return false;
    return selectedLine.lineNumber === lineNumber && selectedLine.side === side;
  }
</script>

<div class="diff-view">
  {#if !fileDiff}
    <div class="placeholder">
      <p>Select a file to view its diff</p>
    </div>
  {:else if fileDiff.isBinary}
    <div class="placeholder binary-file">
      <div class="binary-icon">📄</div>
      <p>Binary file changed</p>
      <span class="binary-hint">{fileDiff.path}</span>
    </div>
  {:else if fileDiff.hunks.length === 0}
    <div class="placeholder">
      <p>No changes to display</p>
    </div>
  {:else}
    <div class="diff-header">
      <span class="file-path">{fileDiff.path}</span>
      <span class="language">{fileDiff.language}</span>
    </div>
    <div class="diff-content">
      <div class="diff-columns">
        <!-- Original (left) side -->
        <div class="diff-column original">
          <div class="column-header">Original</div>
          <div class="column-content scrollable">
            {#each linePairs() as pair (pair.key + '-orig')}
              {#if pair.original}
                <DiffLine
                  line={pair.original}
                  side="original"
                  isSelected={isLineSelected(pair.original.originalLineNumber, 'original')}
                  onClick={onLineClick}
                />
              {:else}
                <div class="empty-line"></div>
              {/if}
            {/each}
          </div>
        </div>

        <!-- Modified (right) side -->
        <div class="diff-column modified">
          <div class="column-header">Modified</div>
          <div class="column-content scrollable">
            {#each linePairs() as pair (pair.key + '-mod')}
              {#if pair.modified}
                <DiffLine
                  line={pair.modified}
                  side="modified"
                  isSelected={isLineSelected(pair.modified.modifiedLineNumber, 'modified')}
                  onClick={onLineClick}
                />
              {:else}
                <div class="empty-line"></div>
              {/if}
            {/each}
          </div>
        </div>
      </div>
    </div>
  {/if}
</div>

<style>
  .diff-view {
    display: flex;
    flex-direction: column;
    height: 100%;
  }

  .placeholder {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100%;
    color: var(--color-text-secondary);
    font-style: italic;
  }

  .placeholder.binary-file {
    flex-direction: column;
    gap: 8px;
  }

  .binary-icon {
    font-size: 48px;
    font-style: normal;
  }

  .binary-hint {
    font-size: 12px;
    font-family: var(--font-mono);
    opacity: 0.7;
  }

  .diff-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 8px 12px;
    background-color: var(--color-bg-tertiary);
    border-bottom: 1px solid var(--color-border);
    flex-shrink: 0;
  }

  .file-path {
    font-family: var(--font-mono);
    font-size: 13px;
  }

  .language {
    font-size: 12px;
    color: var(--color-text-secondary);
    padding: 2px 8px;
    background-color: var(--color-bg-secondary);
    border-radius: var(--border-radius);
  }

  .diff-content {
    flex: 1;
    min-height: 0;
    overflow: hidden;
  }

  .diff-columns {
    display: flex;
    height: 100%;
  }

  .diff-column {
    flex: 1;
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  .diff-column.original {
    border-right: 1px solid var(--color-border);
  }

  .column-header {
    padding: 4px 12px;
    font-size: 11px;
    font-weight: 600;
    text-transform: uppercase;
    color: var(--color-text-secondary);
    background-color: var(--color-bg-secondary);
    border-bottom: 1px solid var(--color-border);
    flex-shrink: 0;
  }

  .column-content {
    flex: 1;
    overflow-y: auto;
    overflow-x: hidden;
  }

  .empty-line {
    height: 1.5em;
    background-color: var(--color-bg-tertiary);
  }
</style>
