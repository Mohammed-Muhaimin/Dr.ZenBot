import type { UrgencyLevel } from '@/ai/types/symptom-analyzer.types';
import type { DiagnosisItem } from '@/ai/types/diagnosis-suggestion.types';

export interface LocalHistoryEntry {
  id: string;
  createdAt: string;
  symptoms: string;
  medicalHistory?: string;
  severity?: number;
  duration?: string;
  urgencyLevel: UrgencyLevel;
  urgencySummary: string;
  potentialConditions: string[];
  recommendations: string[];
  diagnoses?: DiagnosisItem[];
}

const STORAGE_KEY = 'drzenbot_history_v1';
const MAX_ENTRIES = 50;

function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

export function getLocalHistory(): LocalHistoryEntry[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLocalHistoryEntry(
  entry: Omit<LocalHistoryEntry, 'id' | 'createdAt'>
): LocalHistoryEntry | null {
  if (!isBrowser()) return null;
  const newEntry: LocalHistoryEntry = {
    ...entry,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    createdAt: new Date().toISOString(),
  };
  const updated = [newEntry, ...getLocalHistory()].slice(0, MAX_ENTRIES);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return newEntry;
  } catch {
    return null;
  }
}

export function attachDiagnosesToEntry(entryId: string, diagnoses: DiagnosisItem[]): void {
  if (!isBrowser()) return;
  const updated = getLocalHistory().map((item) =>
    item.id === entryId ? { ...item, diagnoses } : item
  );
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors
  }
}

export function deleteLocalHistoryEntry(entryId: string): void {
  if (!isBrowser()) return;
  const updated = getLocalHistory().filter((item) => item.id !== entryId);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage errors
  }
}

export function clearLocalHistory(): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}
