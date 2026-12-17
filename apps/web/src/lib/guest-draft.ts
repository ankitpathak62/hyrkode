/**
 * Guest Code Draft Preservation
 *
 * Saves the guest's unsaved code, language, and question context into
 * sessionStorage so it survives the login/register flow and is restored
 * when they return to the same question page.
 *
 * Uses sessionStorage (not localStorage) so drafts are scoped to the
 * browser tab and auto-cleared when the tab closes. No auth tokens or
 * sensitive data are stored here.
 */

const STORAGE_KEY = 'pf_guest_draft';

export interface GuestDraft {
  slug: string;
  language: string;
  code: string;
  codeByLanguage?: Record<string, string>;
  customInput?: string;
  savedAt: number; // Date.now()
}

/** Maximum age of a draft before it's considered stale (30 minutes). */
const MAX_AGE_MS = 30 * 60 * 1000;

function isSessionStorageAvailable(): boolean {
  try {
    const key = '__pf_test__';
    sessionStorage.setItem(key, '1');
    sessionStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

/** Save the guest's current editor state. */
export function saveGuestDraft(draft: Omit<GuestDraft, 'savedAt'>): void {
  if (!isSessionStorageAvailable()) return;
  const payload: GuestDraft = { ...draft, savedAt: Date.now() };
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // quota exceeded or private browsing — silently ignore
  }
}

/** Restore a draft for the given question slug, if it exists and isn't stale. */
export function restoreGuestDraft(slug: string): GuestDraft | null {
  if (!isSessionStorageAvailable()) return null;
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const draft = JSON.parse(raw) as GuestDraft;
    if (draft.slug !== slug) return null;
    if (Date.now() - draft.savedAt > MAX_AGE_MS) {
      sessionStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return draft;
  } catch {
    return null;
  }
}

/** Clear any saved guest draft. */
export function clearGuestDraft(): void {
  if (!isSessionStorageAvailable()) return;
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}
