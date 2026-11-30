import { useState, useRef, useCallback, useMemo, useEffect } from 'react';
import { NotificationContext } from './notificationStore';
import ToastViewport from '../components/common/ToastNotification';

const DEFAULT_DURATION_MS = 4000;
const MAX_TOASTS = 4;

export function NotificationProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef(new Map());

  const clearTimer = useCallback((id) => {
    const existing = timersRef.current.get(id);
    if (existing) {
      clearTimeout(existing);
      timersRef.current.delete(id);
    }
  }, []);

  const dismiss = useCallback(
    (id) => {
      clearTimer(id);
      setToasts((prev) => prev.filter((t) => t.id !== id));
    },
    [clearTimer]
  );

  const scheduleAutoDismiss = useCallback(
    (id, duration) => {
      clearTimer(id);
      if (!duration || duration <= 0) return;
      const timerId = setTimeout(() => {
        timersRef.current.delete(id);
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, duration);
      timersRef.current.set(id, timerId);
    },
    [clearTimer]
  );

  const pushToast = useCallback(
    ({ type = 'info', title, message = '', duration }) => {
      const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const resolvedDuration =
        type === 'loading' ? 0 : (duration ?? DEFAULT_DURATION_MS);

      setToasts((prev) => [
        ...prev.slice(-(MAX_TOASTS - 1)),
        { id, type, title, message }
      ]);

      scheduleAutoDismiss(id, resolvedDuration);
      return id;
    },
    [scheduleAutoDismiss]
  );

  const updateToast = useCallback(
    (id, { type = 'info', title, message = '', duration }) => {
      const resolvedDuration =
        type === 'loading' ? 0 : (duration ?? DEFAULT_DURATION_MS);

      setToasts((prev) => {
        const exists = prev.some((t) => t.id === id);
        if (!exists) {
          return [...prev.slice(-(MAX_TOASTS - 1)), { id, type, title, message }];
        }
        return prev.map((t) =>
          t.id === id ? { ...t, type, title, message } : t
        );
      });

      scheduleAutoDismiss(id, resolvedDuration);
    },
    [scheduleAutoDismiss]
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timerId) => clearTimeout(timerId));
      timers.clear();
    };
  }, []);

  const notify = useMemo(
    () => ({
      success: (title, message, opts = {}) =>
        pushToast({ type: 'success', title, message, ...opts }),
      error: (title, message, opts = {}) =>
        pushToast({ type: 'error', title, message, ...opts }),
      warning: (title, message, opts = {}) =>
        pushToast({ type: 'warning', title, message, ...opts }),
      info: (title, message, opts = {}) =>
        pushToast({ type: 'info', title, message, ...opts }),
      loading: (title, message) =>
        pushToast({ type: 'loading', title, message, duration: 0 }),
      update: (id, payload) => updateToast(id, payload),
      dismiss
    }),
    [pushToast, updateToast, dismiss]
  );

  return (
    <NotificationContext.Provider value={notify}>
      {children}
      <ToastViewport toasts={toasts} onDismiss={dismiss} />
    </NotificationContext.Provider>
  );
}
