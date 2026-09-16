import {
  decryptWithAes256Gcm,
  encryptWithAes256Gcm,
  hmacSha256Hex,
} from '../../utils/crypto';

/**
 * 学员/教官身份证号 PII 加解密 + HMAC 指纹。
 * 明文永不写日志；列表展示使用脱敏格式（前 6 后 4）。
 */

export const encryptIdNumber = (idNumber: string): string => encryptWithAes256Gcm(idNumber.trim());

/**
 * 解密失败不应静默吞错——可能是加密密钥变更未迁移数据，
 * 此时所有学员都被判成"无法解密"是全局故障，需上抛。
 * 仅在已知不应有密文的位置（例如旧数据 NULL 列）调用不安全的版本。
 */
export const decryptIdNumber = (encrypted: string): string => {
  return decryptWithAes256Gcm(encrypted);
};

/** 同上，但失败返回空串——仅用于"未知是否密文"的轻量判空（如提交校验）。 */
export const tryDecryptIdNumber = (encrypted: string | null | undefined): string => {
  if (!encrypted) return '';
  try {
    return decryptWithAes256Gcm(encrypted);
  } catch {
    return '';
  }
};

/**
 * 身份证号 HMAC-SHA256 指纹。deterministic，可加 UNIQUE。
 * 用于：(1) 服务层 O(1) 查重；(2) DB 唯一索引保护并发竞态。
 */
export const idNumberHash = (idNumber: string): string => hmacSha256Hex(idNumber);

/** 列表脱敏显示：110101********1234 */
export const maskIdNumber = (idNumber: string): string => {
  if (idNumber.length < 11) return '********';
  return `${idNumber.slice(0, 6)}********${idNumber.slice(-4)}`;
};

export const idNumberLast4 = (idNumber: string): string => idNumber.slice(-4);

/** 中国大陆身份证号格式校验：15 位或 18 位（末位可为 X） */
export const isValidChineseIdNumber = (idNumber: string): boolean =>
  /^\d{15}$|^\d{17}[\dXx]$/.test(idNumber.trim());
