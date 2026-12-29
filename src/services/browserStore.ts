type Store = 'localStorage' | 'sessionStorage';
const listeners = new Set<() => void>();
const notices = new Set<string>();
export function subscribeStore(handler: () => void) {
  listeners.add(handler);
  return () => {
    listeners.delete(handler);
  };
}
export function storeNotice() {
  return [...notices].join(' ');
}
function notify(text: string) {
  if (notices.has(text)) return;
  notices.add(text);
  queueMicrotask(() => listeners.forEach((fn) => fn()));
}

// Keep the current session usable in private windows or when browser storage fills up.
// Never replace a damaged source value silently.
function guarded(type: Store) {
  const temporary = new Map<string, string | null>();
  const readOnly = new Set<string>();
  const warn = () =>
    notify(
      type === 'localStorage'
        ? '浏览器没有保存部分学习记录。刷新前请到数据管理导出备份。'
        : '当前窗口不能保存会话，刷新会丢失本轮位置。',
    );
  const api = {
    getItem(key: string): string | null {
      if (temporary.has(key)) return temporary.get(key) ?? null;
      try {
        return globalThis[type].getItem(key);
      } catch {
        warn();
        return null;
      }
    },
    setItem(key: string, value: string) {
      if (readOnly.has(key)) {
        temporary.set(key, value);
        return;
      }
      try {
        globalThis[type].setItem(key, value);
        temporary.delete(key);
      } catch {
        temporary.set(key, value);
        warn();
      }
    },
    removeItem(key: string) {
      if (readOnly.has(key)) {
        temporary.set(key, null);
        return;
      }
      try {
        globalThis[type].removeItem(key);
        temporary.delete(key);
      } catch {
        temporary.set(key, null);
        warn();
      }
    },
    damaged(key: string) {
      readOnly.add(key);
      temporary.set(key, null);
      notify('检测到损坏的本机数据，已保留原内容。新记录暂存于当前页面，请导出备份后再关闭。');
    },
  };
  return api;
}
export const persistent = guarded('localStorage');
export const tabStore = guarded('sessionStorage');
