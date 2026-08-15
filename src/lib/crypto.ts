import crypto from 'crypto';

const ENCRYPTION_KEY =
  process.env.DATA_ENCRYPTION_KEY || 'default-secret-key-32-chars-long!'; // Pastikan 32 karakter
const ALGORITHM = 'aes-256-cbc';

export function encryptData(text: string): string {
  if (!text) return '';
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(
    ALGORITHM,
    Buffer.from(ENCRYPTION_KEY.padEnd(32).slice(0, 32)),
    iv
  );
  let encrypted = cipher.update(text);
  encrypted = Buffer.concat([encrypted, cipher.final()]);
  return iv.toString('hex') + ':' + encrypted.toString('hex');
}

export function decryptData(text: string): string {
  if (!text || !text.includes(':')) return text;
  try {
    const textParts = text.split(':');
    const iv = Buffer.from(textParts.shift()!, 'hex');
    const encryptedText = Buffer.from(textParts.join(':'), 'hex');
    const decipher = crypto.createDecipheriv(
      ALGORITHM,
      Buffer.from(ENCRYPTION_KEY.padEnd(32).slice(0, 32)),
      iv
    );
    let decrypted = decipher.update(encryptedText);
    decrypted = Buffer.concat([decrypted, decipher.final()]);
    return decrypted.toString();
  } catch {
    return text; // Return original if decryption fails
  }
}

// 🔑 FUNGSI BARU: Untuk Mengisi Kolom nik_hash & phone_hash di Database
export function generateHash(text: string): string {
  if (!text) return '';
  return crypto
    .createHmac('sha256', ENCRYPTION_KEY)
    .update(text.trim())
    .digest('hex');
}
