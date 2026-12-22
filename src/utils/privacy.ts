/**
 * Privacy and local-storage helpers for the DPDP Act, 2023 (India).
 *
 * The app has no server. All personal data stays in the user's browser.
 * App data is written to localStorage only after the user gives consent.
 * The consent record itself is always saved so we can remember the choice.
 */

export const NOTICE_VERSION = '1.0';

export const CONSENT_KEY = 'gnc_privacy_consent';

export const APP_STORAGE_KEYS = {
  user: 'gnc_user_session',
  verdicts: 'gnc_viewed_verdicts',
  positions: 'gnc_bot_positions',
} as const;

export type AppStorageKey = (typeof APP_STORAGE_KEYS)[keyof typeof APP_STORAGE_KEYS];

export interface ConsentRecord {
  version: string;
  granted: boolean;
  decidedAt: number;
}

const isBrowser = typeof window !== 'undefined' && typeof localStorage !== 'undefined';

/** Reads the saved consent choice. Returns null if there is no valid choice for the current notice. */
export function readConsent(): ConsentRecord | null {
  if (!isBrowser) return null;
  try {
    const raw = localStorage.getItem(CONSENT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ConsentRecord>;
    if (typeof parsed.granted !== 'boolean' || typeof parsed.decidedAt !== 'number') return null;
    // A new notice version needs a new consent choice.
    if (parsed.version !== NOTICE_VERSION) return null;
    return { version: NOTICE_VERSION, granted: parsed.granted, decidedAt: parsed.decidedAt };
  } catch {
    return null;
  }
}

/** Saves the consent choice with a timestamp (proof of consent). */
export function writeConsent(granted: boolean): ConsentRecord {
  const record: ConsentRecord = {
    version: NOTICE_VERSION,
    granted,
    decidedAt: Date.now(),
  };
  try {
    localStorage.setItem(CONSENT_KEY, JSON.stringify(record));
  } catch {
    // Storage can fail (private mode, quota). The app still works in memory.
  }
  return record;
}

/** Removes the consent record. Used for a full erasure request. */
export function removeConsent(): void {
  if (!isBrowser) return;
  try {
    localStorage.removeItem(CONSENT_KEY);
  } catch {
    // ignore
  }
}

export function hasStorageConsent(): boolean {
  return readConsent()?.granted === true;
}

export function readStored<T>(key: AppStorageKey, fallback: T): T {
  if (!hasStorageConsent()) return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeStored(key: AppStorageKey, value: unknown): void {
  if (!hasStorageConsent()) return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore write errors
  }
}

export function removeStored(key: AppStorageKey): void {
  if (!isBrowser) return;
  try {
    localStorage.removeItem(key);
  } catch {
    // ignore
  }
}

/** Removes all app data keys but keeps the consent record. */
export function clearAppData(): void {
  Object.values(APP_STORAGE_KEYS).forEach(removeStored);
}

/** Builds a JSON export of all data the app holds about the user (right to access). */
export function buildDataExport(
  account: unknown,
  viewedVerdicts: unknown,
  botPositions: unknown
): string {
  const payload = {
    exportedAt: new Date().toISOString(),
    noticeVersion: NOTICE_VERSION,
    consent: readConsent(),
    savedInThisBrowser: hasStorageConsent(),
    account,
    viewedVerdicts,
    botPositions,
    otherLocalKeys:
      hasStorageConsent() && isBrowser
        ? Object.keys(localStorage).filter((key) => key !== CONSENT_KEY)
        : [],
    note: 'This data is kept in this browser only. GnC Signal has no server and receives no copy.',
  };
  return JSON.stringify(payload, null, 2);
}

/** Triggers a JSON file download in the browser. */
export function downloadJson(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
