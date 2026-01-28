<script lang="ts">
  interface Props {
    count: number;
    onClick: () => void;
  }

  let { count, onClick }: Props = $props();
</script>

<button
  class="comment-indicator"
  onclick={onClick}
  title="{count} comment{count !== 1 ? 's' : ''} on this line"
>
  <span class="icon">💬</span>
  {#if count > 1}
    <span class="count">{count}</span>
  {/if}
</button>

<style>
  .comment-indicator {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    padding: 2px 4px;
    background-color: rgba(86, 156, 214, 0.2);
    border: 1px solid var(--color-primary);
    border-radius: 3px;
    cursor: pointer;
    font-size: 12px;
    line-height: 1;
  }

  .comment-indicator:hover {
    background-color: rgba(86, 156, 214, 0.4);
  }

  .icon {
    font-size: 10px;
  }

  .count {
    font-size: 10px;
    font-weight: 600;
    color: var(--color-primary);
  }
</style>
