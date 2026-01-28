<script lang="ts">
  import type { Notification } from '../stores/notifications.js';

  interface Props {
    notifications: Notification[];
    onDismiss: (id: string) => void;
  }

  let { notifications, onDismiss }: Props = $props();

  function getNotificationClass(type: Notification['type']): string {
    return `notification notification-${type}`;
  }
</script>

<div class="notification-area">
  {#each notifications as notification (notification.id)}
    <div class={getNotificationClass(notification.type)}>
      <span class="notification-message">{notification.message}</span>
      <button
        class="notification-dismiss"
        onclick={() => onDismiss(notification.id)}
        title="Dismiss"
      >
        ×
      </button>
    </div>
  {/each}
</div>

<style>
  .notification-area {
    padding: 8px 16px;
    background-color: var(--color-bg-secondary);
    border-top: 1px solid var(--color-border);
    min-height: 40px;
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    flex-shrink: 0;
  }

  .notification {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 6px 12px;
    border-radius: var(--border-radius);
    font-size: 13px;
    animation: slideIn 0.2s ease-out;
  }

  @keyframes slideIn {
    from {
      opacity: 0;
      transform: translateY(-10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .notification-info {
    background-color: rgba(86, 156, 214, 0.2);
    border: 1px solid var(--color-primary);
  }

  .notification-success {
    background-color: rgba(78, 201, 176, 0.2);
    border: 1px solid var(--color-success);
  }

  .notification-warning {
    background-color: rgba(220, 220, 170, 0.2);
    border: 1px solid var(--color-warning);
  }

  .notification-error {
    background-color: rgba(241, 76, 76, 0.2);
    border: 1px solid var(--color-error);
  }

  .notification-message {
    flex: 1;
  }

  .notification-dismiss {
    background: none;
    border: none;
    color: var(--color-text-secondary);
    cursor: pointer;
    padding: 0 4px;
    font-size: 16px;
    line-height: 1;
    flex-shrink: 0;
  }

  .notification-dismiss:hover {
    color: var(--color-text);
  }
</style>
