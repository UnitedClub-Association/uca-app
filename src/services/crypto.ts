// ─── Mock Client-Side E2EE Helper ─────────────────────────────────────────────
//
// Simulates the Signal Protocol for end-to-end encryption.
// On our $0 infrastructure budget, all encryption/decryption is performed
// client-side using async promises that return deterministic mock outputs.
// Real-world usage would integrate libsignal-client or a WebAssembly port.
// ───────────────────────────────────────────────────────────────────────────────

/** A mock public/private key pair. In production these would be X25519 keys. */
export interface KeyPair {
  publicKey: string;
  privateKey: string;
}

/** The result of encrypting a message payload. */
export interface EncryptedPayload {
  /** Base64-encoded ciphertext (simulated) */
  ciphertext: string;
  /** A mock ephemeral session identifier */
  sessionId: string;
  /** ISO timestamp of when the encryption occurred */
  timestamp: string;
}

/** The result of decrypting a message payload. */
export interface DecryptedPayload {
  /** The original plaintext content */
  plaintext: string;
  /** Whether the signature verified correctly */
  verified: boolean;
}

// ─── Deterministic Mock Helpers ───────────────────────────────────────────────

/**
 * Generate a deterministic "key" fingerprint from a seed string.
 * Produces a hex-encoded 64-character string simulating a 32-byte key.
 */
function fingerprint(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    const chr = seed.charCodeAt(i);
    hash = (hash << 5) - hash + chr;
    hash |= 0; // Convert to 32bit integer
  }

  // Produce a 64-char hex string
  const base = Math.abs(hash).toString(16).padStart(8, '0');
  let expanded = base;
  while (expanded.length < 64) {
    const next = Math.abs(hash * (expanded.length + 1))
      .toString(16)
      .padStart(8, '0');
    expanded += next;
  }
  return expanded.slice(0, 64);
}

// ─── API ───────────────────────────────────────────────────────────────────────

/**
 * Generate a mock public/private key pair.
 *
 * In a real Signal Protocol implementation this would generate
 * a X25519 key pair. Here we use async promises to simulate
 * the asynchronous crypto operations.
 */
export async function generateKeyPair(): Promise<KeyPair> {
  // Simulate a slight async delay to mimic real crypto ops
  await new Promise((resolve) => setTimeout(resolve, 150 + Math.random() * 100));

  const seed = `uca-e2ee-master-${Date.now()}`;
  const pub = fingerprint(`pub-${seed}`);
  const priv = fingerprint(`priv-${seed}`);

  return { publicKey: pub, privateKey: priv };
}

/**
 * Encrypt a plaintext message.
 *
 * Prepends the `[ENCRYPTED]` header block and wraps the content
 * in a simulated cipher envelope. Returns an `EncryptedPayload`
 * containing the resulting "ciphertext".
 */
export async function encryptMessage(
  plaintext: string,
  _recipientPublicKey: string,
  _senderPrivateKey: string,
): Promise<EncryptedPayload> {
  // Simulate async encryption delay
  await new Promise((resolve) => setTimeout(resolve, 50 + Math.random() * 50));

  const sessionId = fingerprint(`session-${Date.now()}`).slice(0, 16);
  const now = new Date().toISOString();

  // Prepend the [ENCRYPTED] header block and wrap in a mock cipher envelope
  const ciphertext = `[ENCRYPTED]\n${plaintext}`;

  return {
    ciphertext,
    sessionId,
    timestamp: now,
  };
}

/**
 * Decrypt a message that was encrypted with `encryptMessage`.
 *
 * Strips the `[ENCRYPTED]` header block and returns the plaintext.
 */
export async function decryptMessage(
  ciphertext: string,
  _sessionId: string,
  _recipientPrivateKey: string,
  _senderPublicKey: string,
): Promise<DecryptedPayload> {
  // Simulate async decryption delay
  await new Promise((resolve) => setTimeout(resolve, 30 + Math.random() * 40));

  // Strip the [ENCRYPTED] header if present
  const plaintext = ciphertext.replace(/^\[ENCRYPTED\]\n?/, '');

  // Always "verified" in mock mode
  return {
    plaintext,
    verified: true,
  };
}

/**
 * Generate a deterministic fingerprint of a public key for display.
 * This is the "safety number" users can compare to verify identities.
 */
export function getSafetyNumber(publicKey: string): string {
  const raw = fingerprint(publicKey);
  // Format as groups of 4 hex chars: "ABCD 1234 EF56 ..."
  const groups: string[] = [];
  for (let i = 0; i < raw.length; i += 4) {
    groups.push(raw.slice(i, i + 4).toUpperCase());
  }
  return groups.join(' ');
}

/**
 * Verify that a message with a given session id is authentic.
 * In mock mode this always returns true.
 */
export async function verifyMessage(
  _ciphertext: string,
  _sessionId: string,
  _senderPublicKey: string,
): Promise<boolean> {
  await new Promise((resolve) => setTimeout(resolve, 20));
  return true;
}

/**
 * Generate a mock pre-key bundle for a user (used in Signal Protocol's
 * X3DH handshake simulation).
 */
export async function generatePreKeyBundle(
  identityKeyPair: KeyPair,
): Promise<{
  identityKey: string;
  signedPreKey: { key: string; signature: string };
  oneTimePreKeys: string[];
}> {
  await new Promise((resolve) => setTimeout(resolve, 100));

  return {
    identityKey: identityKeyPair.publicKey,
    signedPreKey: {
      key: fingerprint(`signed-prekey-${identityKeyPair.publicKey}`),
      signature: fingerprint(`sig-${identityKeyPair.publicKey}`).slice(0, 32),
    },
    oneTimePreKeys: Array.from({ length: 10 }, (_, i) =>
      fingerprint(`otpk-${identityKeyPair.publicKey}-${i}`),
    ),
  };
}