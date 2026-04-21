import crypto from "crypto";

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 12;
const AUTH_TAG_LENGTH = 16;

export type EncryptedPayload = {
  encryptedContent: string;
  iv: string;
};

export function encryptJournal(
  plaintext: string,
  keyHex: string,
): EncryptedPayload {
  const key = Buffer.from(keyHex, "hex");
  if (key.length !== 32) {
    throw new Error("Journal encryption key must be 32 bytes hex");
  }

  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

  const ciphertext = Buffer.concat([
    cipher.update(plaintext, "utf8"),
    cipher.final(),
  ]);
  const authTag = cipher.getAuthTag();

  return {
    iv: iv.toString("base64"),
    encryptedContent: Buffer.concat([authTag, ciphertext]).toString("base64"),
  };
}

export function decryptJournal(
  payload: EncryptedPayload,
  keyHex: string,
): string {
  const key = Buffer.from(keyHex, "hex");
  if (key.length !== 32) {
    throw new Error("Journal encryption key must be 32 bytes hex");
  }

  const iv = Buffer.from(payload.iv, "base64");
  const data = Buffer.from(payload.encryptedContent, "base64");

  const authTag = data.subarray(0, AUTH_TAG_LENGTH);
  const ciphertext = data.subarray(AUTH_TAG_LENGTH);

  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(authTag);

  return Buffer.concat([
    decipher.update(ciphertext),
    decipher.final(),
  ]).toString("utf8");
}
