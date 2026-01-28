<script lang="ts">
  import type { BlameLine, Commit } from '../../../../../backend/src/models/index.js';

  interface Props {
    blameLines: BlameLine[];
    commits: Commit[];
    selectedLineNumber: number | null;
  }

  let { blameLines, commits, selectedLineNumber }: Props = $props();

  const selectedBlame = $derived(() => {
    if (!selectedLineNumber || blameLines.length === 0) {
      return null;
    }
    return blameLines.find(b => b.lineNumber === selectedLineNumber) || null;
  });

  const selectedCommit = $derived(() => {
    const blame = selectedBlame();
    if (!blame) return null;
    return commits.find(c => c.hash.startsWith(blame.commitHash)) || null;
  });

  function formatDate(timestamp: string): string {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  }
</script>

<div class="commit-panel">
  {#if !selectedLineNumber}
    <div class="placeholder">
      <p>Click on a line to see commit information</p>
    </div>
  {:else if !selectedBlame()}
    <div class="placeholder">
      <p>No commit information available for this line</p>
    </div>
  {:else}
    {@const blame = selectedBlame()}
    {@const commit = selectedCommit()}
    <div class="commit-info">
      <div class="info-header">
        <span class="line-label">Line {selectedLineNumber}</span>
      </div>

      <div class="info-section">
        <h4>Commit</h4>
        <div class="commit-hash">{blame?.commitHash.substring(0, 7)}</div>
        <div class="commit-summary">{blame?.commitSummary}</div>
      </div>

      <div class="info-section">
        <h4>Author</h4>
        <div class="author">{blame?.author}</div>
        <div class="timestamp">{formatDate(blame?.timestamp || '')}</div>
      </div>

      {#if commit && commit.message !== commit.summary}
        <div class="info-section">
          <h4>Full Message</h4>
          <pre class="full-message">{commit.message}</pre>
        </div>
      {/if}
    </div>
  {/if}
</div>

<style>
  .commit-panel {
    height: 100%;
    display: flex;
    flex-direction: column;
  }

  .placeholder {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100%;
    color: var(--color-text-secondary);
    font-style: italic;
    text-align: center;
    padding: 20px;
  }

  .commit-info {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .info-header {
    padding-bottom: 8px;
    border-bottom: 1px solid var(--color-border);
  }

  .line-label {
    font-size: 14px;
    font-weight: 600;
    color: var(--color-primary);
  }

  .info-section h4 {
    font-size: 11px;
    font-weight: 600;
    text-transform: uppercase;
    color: var(--color-text-secondary);
    margin-bottom: 4px;
  }

  .commit-hash {
    font-family: var(--font-mono);
    font-size: 13px;
    color: var(--color-primary);
    margin-bottom: 4px;
  }

  .commit-summary {
    font-size: 14px;
    line-height: 1.4;
  }

  .author {
    font-size: 13px;
    margin-bottom: 2px;
  }

  .timestamp {
    font-size: 12px;
    color: var(--color-text-secondary);
  }

  .full-message {
    font-family: var(--font-sans);
    font-size: 13px;
    line-height: 1.5;
    white-space: pre-wrap;
    word-break: break-word;
    margin: 0;
    padding: 8px;
    background-color: var(--color-bg);
    border-radius: var(--border-radius);
  }
</style>
