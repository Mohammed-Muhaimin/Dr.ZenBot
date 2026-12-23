const API_KEY_STORAGE_KEY = 'drzenbot_gemini_api_key_v1';

function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

export function getSavedApiKey(): string {
  if (!isBrowser()) return '';
  try {
    return window.localStorage.getItem(API_KEY_STORAGE_KEY)?.trim() || '';
  } catch {
    return '';
  }
}

export function saveApiKey(key: string): void {
  if (!isBrowser()) return;
  try {
    const trimmed = key.trim();
    if (trimmed) {
      window.localStorage.setItem(API_KEY_STORAGE_KEY, trimmed);
    } else {
      window.localStorage.removeItem(API_KEY_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function clearSavedApiKey(): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.removeItem(API_KEY_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}
