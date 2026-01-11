import Redis from 'ioredis';

import env from './env';

const redis = new Redis(env.redisUrl);

export const getCache = async (key: string) => {
  try {
    return await redis.get(key);
  } catch {
    return null;
  }
};

export const setCache = async (key: string, value: string, ttlSeconds = 60) => {
  try {
    return await redis.set(key, value, 'EX', ttlSeconds);
  } catch {
    return null;
  }
};

export const delCache = async (key: string) => {
  try {
    return await redis.del(key);
  } catch {
    return null;
  }
};

export default redis;
