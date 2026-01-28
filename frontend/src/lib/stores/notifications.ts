import { v4 as uuid } from 'uuid';

export interface Notification {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  message: string;
  timestamp: string;
  autoDismiss: boolean;
  dismissAfterMs: number;
}

function createNotificationStore() {
  let list = $state<Notification[]>([]);

  function add(
    type: Notification['type'],
    message: string,
    options: { autoDismiss?: boolean; dismissAfterMs?: number } = {}
  ): string {
    const { autoDismiss = true, dismissAfterMs = 5000 } = options;

    const notification: Notification = {
      id: uuid(),
      type,
      message,
      timestamp: new Date().toISOString(),
      autoDismiss,
      dismissAfterMs
    };

    list = [...list, notification];

    if (autoDismiss) {
      setTimeout(() => {
        dismiss(notification.id);
      }, dismissAfterMs);
    }

    return notification.id;
  }

  function dismiss(id: string): void {
    list = list.filter(n => n.id !== id);
  }

  function clear(): void {
    list = [];
  }

  // Convenience methods
  function info(message: string, options?: { autoDismiss?: boolean; dismissAfterMs?: number }): string {
    return add('info', message, options);
  }

  function success(message: string, options?: { autoDismiss?: boolean; dismissAfterMs?: number }): string {
    return add('success', message, options);
  }

  function warning(message: string, options?: { autoDismiss?: boolean; dismissAfterMs?: number }): string {
    return add('warning', message, options);
  }

  function error(message: string, options?: { autoDismiss?: boolean; dismissAfterMs?: number }): string {
    return add('error', message, { autoDismiss: false, ...options });
  }

  return {
    get list() { return list; },
    add,
    dismiss,
    clear,
    info,
    success,
    warning,
    error
  };
}

export const notifications = createNotificationStore();
