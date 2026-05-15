/**
 * Lightweight client-side crypto helpers for locked notes.
 *
 * This is NOT a security guarantee against a determined attacker — anyone
 * with access to your laptop and the localStorage data could brute-force a
 * weak password. The goal is "casual privacy": stop a coworker glancing
 * over your shoulder during a meeting from reading a locked note.
 *
 * - hashPassword: SHA-256 of the user's password, used to verify unlocks.
 * - encryptText/decryptText: AES-GCM with a key derived from the password
 *   via PBKDF2. Salt and IV are stored alongside the ciphertext, all
 *   base64-encoded into a single string.
 */

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

async function deriveKey(password, salt) {
  const baseKey = await crypto.subtle.importKey(
    'raw',
    textEncoder.encode(password),
    { name: 'PBKDF2' },
    false,
    ['deriveKey'],
  );
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: 100_000, hash: 'SHA-256' },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

function bytesToBase64(bytes) {
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary);
}

function base64ToBytes(b64) {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

export async function hashPassword(password) {
  const buffer = await crypto.subtle.digest('SHA-256', textEncoder.encode(password));
  return bytesToBase64(new Uint8Array(buffer));
}

export async function encryptText(plaintext, password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(password, salt);
  const ciphertext = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    textEncoder.encode(plaintext),
  );
  // Pack salt + iv + ciphertext into one string we can store in JSON.
  return [
    bytesToBase64(salt),
    bytesToBase64(iv),
    bytesToBase64(new Uint8Array(ciphertext)),
  ].join('.');
}

export async function decryptText(packed, password) {
  const [saltB64, ivB64, dataB64] = packed.split('.');
  const salt = base64ToBytes(saltB64);
  const iv = base64ToBytes(ivB64);
  const data = base64ToBytes(dataB64);
  const key = await deriveKey(password, salt);
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, data);
  return textDecoder.decode(plain);
}
