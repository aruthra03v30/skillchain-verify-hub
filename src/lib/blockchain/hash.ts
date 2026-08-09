import { keccak256, toUtf8Bytes } from "ethers";

export const MAX_DOC_BYTES = 10 * 1024 * 1024; // 10 MB
export const ACCEPTED_DOC_TYPES = [
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/webp",
] as const;

export function validateDocument(file: File): string | null {
  if (!ACCEPTED_DOC_TYPES.includes(file.type as (typeof ACCEPTED_DOC_TYPES)[number])) {
    return "Only PDF, PNG, JPEG or WebP documents are accepted.";
  }
  if (file.size > MAX_DOC_BYTES) return "The document must be 10 MB or smaller.";
  if (file.size === 0) return "The document appears to be empty.";
  return null;
}

/** Real SHA-256 of the file bytes, computed in the browser via WebCrypto. */
export async function sha256File(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const digest = await crypto.subtle.digest("SHA-256", buffer);
  return (
    "0x" +
    Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("")
  );
}

/** Opaque, deterministic on-chain key derived from an off-chain UUID (no PII). */
export function toBytes32Ref(uuid: string): string {
  return keccak256(toUtf8Bytes(uuid));
}

export function shortHash(value: string | null | undefined, size = 6): string {
  if (!value) return "—";
  return value.length <= size * 2 + 3 ? value : `${value.slice(0, size + 2)}…${value.slice(-size)}`;
}
