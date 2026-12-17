import * as crypto from 'crypto';

const ALGORITHM = 'aes-256-gcm';
const PREFIX = 'enc:v1:';

function getKey(): Buffer {
  const rawKey = process.env.ENCRYPTION_KEY || 'dev-encryption-key-change-in-prod';
  return crypto.createHash('sha256').update(rawKey).digest();
}

export function encryptJson(value: Record<string, unknown>): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(ALGORITHM, getKey(), iv);
  const plaintext = JSON.stringify(value);
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();

  return `${PREFIX}${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted.toString('hex')}`;
}

export function decryptJson<T>(raw?: string | null): T {
  if (!raw) return {} as T;

  if (!raw.startsWith(PREFIX)) {
    // Compatibilidade retroativa com registros em JSON puro de ambiente local
    try {
      return JSON.parse(raw) as T;
    } catch {
      return {} as T;
    }
  }

  try {
    const payload = raw.slice(PREFIX.length);
    const [ivHex, authTagHex, dataHex] = payload.split(':');
    if (!ivHex || !authTagHex || !dataHex) {
      return {} as T;
    }

    const decipher = crypto.createDecipheriv(ALGORITHM, getKey(), Buffer.from(ivHex, 'hex'));
    decipher.setAuthTag(Buffer.from(authTagHex, 'hex'));
    const decrypted = Buffer.concat([
      decipher.update(Buffer.from(dataHex, 'hex')),
      decipher.final(),
    ]);

    return JSON.parse(decrypted.toString('utf8')) as T;
  } catch {
    return {} as T;
  }
}
