import { createJSONStorage } from 'zustand/middleware';

/** localStorage for the persisted stores. A failed write must not stop the action that caused it, so the change then lives only as long as the page. */
export const safeStorage = <T>() =>
  createJSONStorage<T>(() => {
    const storage = window.localStorage;
    return {
      getItem: (key) => storage.getItem(key),
      setItem: (key, value) => {
        try {
          storage.setItem(key, value);
        } catch {
          // Storage is full.
        }
      },
      removeItem: (key) => {
        storage.removeItem(key);
      },
    };
  });
