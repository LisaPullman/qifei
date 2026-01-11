import { getCache, setCache, delCache } from '../config/redis';

const PHONE_REGEX = /^1\d{10}$/;

const CODE_TTL_SECONDS = 5 * 60;

export const isValidPhone = (phone: string) => PHONE_REGEX.test(phone);

export const generateCode = async (phone: string) => {
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  const key = `verification_code:${phone}`;
  await setCache(key, code, CODE_TTL_SECONDS);
  return code;
};

export const verifyCode = async (phone: string, code: string) => {
  const key = `verification_code:${phone}`;
  const storedCode = await getCache(key);
  if (!storedCode) return false;
  const isValid = storedCode === code;
  if (isValid) {
    await delCache(key);
  }
  return isValid;
};
