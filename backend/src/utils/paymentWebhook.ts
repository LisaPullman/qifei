import crypto from 'crypto';
import logger from './logger';
import env from '../config/env';

/**
 * Verify payment webhook signature
 * This function validates the signature from payment providers (WeChat/Alipay)
 * to ensure the webhook is genuine and not forged
 */
export const verifyWebhookSignature = (
  payload: string | Record<string, unknown>,
  signature: string,
  timestamp?: string
): boolean => {
  try {
    // For WeChat Pay signature verification
    if (env.payment.wechatKey) {
      return verifyWeChatPaySignature(payload, signature, timestamp);
    }

    // For Alipay signature verification
    if (env.payment.alipayPublicKey) {
      return verifyAlipaySignature(payload, signature);
    }

    // If no payment keys configured, log warning but allow in development
    if (env.nodeEnv === 'development') {
      logger.warn('Payment webhook signature verification skipped in development');
      return true;
    }

    logger.error('No payment keys configured for webhook verification');
    return false;
  } catch (error) {
    logger.error('Webhook signature verification failed:', error);
    return false;
  }
};

/**
 * Verify WeChat Pay webhook signature
 */
const verifyWeChatPaySignature = (
  payload: string | Record<string, unknown>,
  signature: string,
  timestamp?: string
): boolean => {
  // WeChat Pay uses SHA256 with HMAC
  const payloadStr = typeof payload === 'string' ? payload : JSON.stringify(payload);
  const data = timestamp ? `${timestamp}\n${payloadStr}\n` : payloadStr;

  const hmac = crypto.createHmac('sha256', env.payment.wechatKey!);
  hmac.update(data);
  const expectedSignature = hmac.digest('base64');

  // Use timing-safe comparison to prevent timing attacks
  return crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(expectedSignature)
  );
};

/**
 * Verify Alipay webhook signature
 */
const verifyAlipaySignature = (
  payload: string | Record<string, unknown>,
  signature: string
): boolean => {
  // Alipay uses RSA2048 with SHA256
  const payloadStr = typeof payload === 'string' ? payload : JSON.stringify(payload);
  const publicKey = env.payment.alipayPublicKey!;

  const verify = crypto.createVerify('RSA-SHA256');
  verify.update(payloadStr);

  return verify.verify(publicKey, signature, 'base64');
};

/**
 * Generate webhook signature for testing (development only)
 */
export const generateTestSignature = (
  payload: string | Record<string, unknown>,
  provider: 'wechat' | 'alipay'
): string => {
  if (env.nodeEnv !== 'development') {
    throw new Error('Signature generation is only available in development');
  }

  const payloadStr = typeof payload === 'string' ? payload : JSON.stringify(payload);

  if (provider === 'wechat' && env.payment.wechatKey) {
    const hmac = crypto.createHmac('sha256', env.payment.wechatKey);
    hmac.update(payloadStr);
    return hmac.digest('base64');
  }

  if (provider === 'alipay' && env.payment.alipayPrivateKey) {
    const sign = crypto.createSign('RSA-SHA256');
    sign.update(payloadStr);
    return sign.sign(env.payment.alipayPrivateKey, 'base64');
  }

  throw new Error(`No ${provider} key configured for signature generation`);
};
