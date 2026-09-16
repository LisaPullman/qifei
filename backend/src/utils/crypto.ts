import crypto from 'crypto';

import env from '../config/env';

/**
 * 通用 AES-256-GCM 加解密工具。
 * 密文格式：`<iv>:<authTag>:<ciphertext>`（三段均为 base64）
 * 每次加密使用 12 字节随机 IV，相同明文产生不同密文。
 */

let cachedKey: Buffer | null = null;

export const getEventEncryptionKey = (): Buffer => {
  if (cachedKey) return cachedKey;
  const raw = Buffer.from(env.eventRegistrationEncryptionKey, 'base64');
  if (raw.length !== 32) {
    // 兼容直接以明文传入 32 字节的情况
    const rawUtf8 = Buffer.from(env.eventRegistrationEncryptionKey, 'utf8');
    if (rawUtf8.length !== 32) {
      throw new Error(
        'EVENT_REGISTRATION_ENCRYPTION_KEY 必须是 base64 编码的 32 字节（openssl rand -base64 32）'
      );
    }
    cachedKey = rawUtf8;
    return cachedKey;
  }
  cachedKey = raw;
  return cachedKey;
};

export const encryptWithAes256Gcm = (plaintext: string): string => {
  const key = getEventEncryptionKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const ciphertext = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return `${iv.toString('base64')}:${authTag.toString('base64')}:${ciphertext.toString('base64')}`;
};

export const decryptWithAes256Gcm = (payload: string): string => {
  const parts = payload.split(':');
  if (parts.length !== 3) {
    throw new Error('非法的密文格式');
  }
  const [ivPart, tagPart, dataPart] = parts;
  const key = getEventEncryptionKey();
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(ivPart, 'base64'));
  decipher.setAuthTag(Buffer.from(tagPart, 'base64'));
  const plaintext = Buffer.concat([
    decipher.update(Buffer.from(dataPart, 'base64')),
    decipher.final(),
  ]);
  return plaintext.toString('utf8');
};

export const sha256Hex = (input: string | Buffer): string =>
  crypto.createHash('sha256').update(input).digest('hex');

/**
 * 身份证号 HMAC-SHA256 指纹（64 hex 字符）。
 * deterministic：同一明文同一 key 同一输出，可加唯一索引。
 * 与加密独立：key 即使与加密 key 相同也不损失安全性，
 *   攻击者拿到 hash 也无法反推明文（HMAC 不是哈希）。
 */
export const hmacSha256Hex = (plaintext: string): string => {
  const key = getEventEncryptionKey();
  return crypto.createHmac('sha256', key).update(plaintext.trim(), 'utf8').digest('hex');
};
