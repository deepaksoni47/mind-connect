"use client";

const LEGACY_KEY_STORAGE_KEY = "mc_journal_key";
const USER_KEY_STORAGE_PREFIX = "mc_journal_key_user:";
const PBKDF2_ITERATIONS = 250000;

export const MISSING_JOURNAL_KEY_MESSAGE =
  "[Journal key not available on this browser/device]";

type StoredKeyKind = "user" | "legacy";

export type DecryptResult =
  | { ok: true; plaintext: string; keyKind: StoredKeyKind }
  | { ok: false; message: string };

function toBase64(bytes: Uint8Array): string {
  return btoa(String.fromCharCode(...bytes));
}

function fromBase64(value: string): ArrayBuffer {
  const bytes = Uint8Array.from(atob(value), (char) => char.charCodeAt(0));
  return bytes.buffer.slice(
    bytes.byteOffset,
    bytes.byteOffset + bytes.byteLength,
  );
}

function normalizeUsername(username: string): string {
  return username.trim().toLowerCase();
}

async function importAesKey(rawKey: BufferSource): Promise<CryptoKey> {
  return crypto.subtle.importKey("raw", rawKey, "AES-GCM", true, [
    "encrypt",
    "decrypt",
  ]);
}

async function exportAesKey(key: CryptoKey): Promise<string> {
  const exported = await crypto.subtle.exportKey("raw", key);
  return toBase64(new Uint8Array(exported));
}

async function importStoredKey(storageKey: string): Promise<CryptoKey | null> {
  const stored = localStorage.getItem(storageKey);
  if (!stored) {
    return null;
  }

  try {
    return await importAesKey(fromBase64(stored));
  } catch {
    return null;
  }
}

function getUserKeyStorageKey(username: string): string {
  return `${USER_KEY_STORAGE_PREFIX}${normalizeUsername(username)}`;
}

async function deriveUserKey(
  username: string,
  password: string,
): Promise<CryptoKey> {
  const passwordMaterial = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveKey"],
  );

  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: new TextEncoder().encode(
        `mindconnect-journal:${normalizeUsername(username)}`,
      ),
      iterations: PBKDF2_ITERATIONS,
      hash: "SHA-256",
    },
    passwordMaterial,
    { name: "AES-GCM", length: 256 },
    true,
    ["encrypt", "decrypt"],
  );
}

export async function cacheUserJournalKey(
  username: string,
  password: string,
): Promise<void> {
  const derivedKey = await deriveUserKey(username, password);
  const exported = await exportAesKey(derivedKey);
  localStorage.setItem(getUserKeyStorageKey(username), exported);
}

export async function getStoredUserJournalKey(
  username: string,
): Promise<CryptoKey | null> {
  return importStoredKey(getUserKeyStorageKey(username));
}

export async function getLegacyJournalKey(): Promise<CryptoKey | null> {
  return importStoredKey(LEGACY_KEY_STORAGE_KEY);
}

export async function getOrCreateLegacyJournalKey(): Promise<CryptoKey> {
  const existing = await getLegacyJournalKey();
  if (existing) {
    return existing;
  }

  const key = await crypto.subtle.generateKey(
    { name: "AES-GCM", length: 256 },
    true,
    ["encrypt", "decrypt"],
  );
  const exported = await exportAesKey(key);
  localStorage.setItem(LEGACY_KEY_STORAGE_KEY, exported);
  return key;
}

async function encryptWithKey(
  text: string,
  key: CryptoKey,
): Promise<{ encryptedPayload: string; iv: string }> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encoded = new TextEncoder().encode(text);
  const ciphertext = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    encoded,
  );

  return {
    encryptedPayload: toBase64(new Uint8Array(ciphertext)),
    iv: toBase64(iv),
  };
}

export async function encryptJournalText(
  text: string,
  options: { username?: string | null; isAuthenticatedUser: boolean },
): Promise<{ encryptedPayload: string; iv: string; keyId: string }> {
  if (options.isAuthenticatedUser && options.username) {
    const userKey = await getStoredUserJournalKey(options.username);
    if (!userKey) {
      throw new Error("Journal key unavailable on this device. Please log in again.");
    }

    const encrypted = await encryptWithKey(text, userKey);
    return { ...encrypted, keyId: "user-password-v1" };
  }

  const legacyKey = await getOrCreateLegacyJournalKey();
  const encrypted = await encryptWithKey(text, legacyKey);
  return { ...encrypted, keyId: "legacy-browser-v1" };
}

async function tryDecryptWithKey(
  encryptedPayload: string,
  iv: string,
  key: CryptoKey,
): Promise<string | null> {
  try {
    const ivArray = new Uint8Array(fromBase64(iv));
    const ciphertext = fromBase64(encryptedPayload);
    const decrypted = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: ivArray },
      key,
      ciphertext,
    );
    return new TextDecoder().decode(decrypted);
  } catch {
    return null;
  }
}

export async function decryptJournalText(
  encryptedPayload: string,
  iv: string,
  options: { username?: string | null; isAuthenticatedUser: boolean },
): Promise<DecryptResult> {
  if (options.isAuthenticatedUser && options.username) {
    const userKey = await getStoredUserJournalKey(options.username);
    if (userKey) {
      const plaintext = await tryDecryptWithKey(encryptedPayload, iv, userKey);
      if (plaintext !== null) {
        return { ok: true, plaintext, keyKind: "user" };
      }
    }
  }

  const legacyKey = await getLegacyJournalKey();
  if (legacyKey) {
    const plaintext = await tryDecryptWithKey(encryptedPayload, iv, legacyKey);
    if (plaintext !== null) {
      return { ok: true, plaintext, keyKind: "legacy" };
    }
  }

  return {
    ok: false,
    message: MISSING_JOURNAL_KEY_MESSAGE,
  };
}
