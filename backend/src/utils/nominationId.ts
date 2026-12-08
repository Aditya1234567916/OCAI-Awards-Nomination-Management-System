import crypto from 'crypto';
import { Nomination } from '../models/Nomination';

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function randomSuffix(length = 6): string {
  const bytes = crypto.randomBytes(length);
  let out = '';
  for (let i = 0; i < length; i++) {
    out += ALPHABET[bytes[i] % ALPHABET.length];
  }
  return out;
}

export async function generateUniqueNominationId(): Promise<string> {
  for (let attempt = 0; attempt < 10; attempt++) {
    const candidate = `OCAI-2026-${randomSuffix(6)}`;
    const exists = await Nomination.exists({ nominationId: candidate });
    if (!exists) {
      return candidate;
    }
  }
  // Extremely unlikely fallback using timestamp entropy
  return `OCAI-2026-${Date.now().toString(36).toUpperCase().slice(-6)}`;
}
