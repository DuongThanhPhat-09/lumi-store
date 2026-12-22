import { useCallback, useState } from 'react';
import { STORAGE_KEYS } from '@/lib/storage-keys';

const LIMIT = 5;

function read(): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(STORAGE_KEYS.recentSearches) ?? '[]');
    return Array.isArray(value) ? (value as unknown[]).filter((item): item is string => typeof item === 'string' && item.length <= 80).slice(0, LIMIT) : [];
  } catch {
    return [];
  }
}

function write(values: string[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.recentSearches, JSON.stringify(values));
  } catch {
    // Storage can be full or blocked. Recent searches are a convenience, so carry on without them.
  }
}

export function useRecentSearches() {
  const [recent, setRecent] = useState(read);
  const remember = useCallback((term: string) => {
    const value = term.trim().slice(0, 80);
    if (value.length < 2) return;
    const next = [value, ...read().filter((item) => item.toLowerCase() !== value.toLowerCase())].slice(0, LIMIT);
    write(next);
    setRecent(next);
  }, []);
  const clear = useCallback(() => {
    write([]);
    setRecent([]);
  }, []);
  return { recent, remember, clear };
}
