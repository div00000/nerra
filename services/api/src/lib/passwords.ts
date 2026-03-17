import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

const KEY_LENGTH = 64;

export function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, KEY_LENGTH).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, storedHash: string) {
  const [salt, existingHash] = storedHash.split(":");
  const suppliedHash = scryptSync(password, salt, KEY_LENGTH);
  const existingBuffer = Buffer.from(existingHash, "hex");

  if (existingBuffer.length !== suppliedHash.length) {
    return false;
  }

  return timingSafeEqual(existingBuffer, suppliedHash);
}

