import dotenv from 'dotenv';

dotenv.config();

const getEnvVar = (name: string, defaultValue?: string, allowDefaultForSecret = false): string => {
  const value = process.env[name];
  if (value === undefined || value === '') {
    if (defaultValue === undefined) {
      throw new Error(`Missing required environment variable: ${name}`);
    }
    if ((name.includes('SECRET') || name.includes('PASSWORD') || name.includes('TOKEN')) && !allowDefaultForSecret) {
      throw new Error(`Security: ${name} must be set in environment variables (no default allowed for secrets)`);
    }
    return defaultValue;
  }
  return value;
};

const env = {
  port: Number(getEnvVar('PORT', '4000')),
  databaseUrl: getEnvVar('DATABASE_URL'),
  jwtSecret: getEnvVar('JWT_SECRET'),
  jwtRefreshSecret: getEnvVar('JWT_REFRESH_SECRET'),
  examStudentJwtSecret: getEnvVar('EXAM_STUDENT_JWT_SECRET', process.env.JWT_SECRET || 'development-student-secret', true),
  examStudentJwtRefreshSecret: getEnvVar('EXAM_STUDENT_JWT_REFRESH_SECRET', process.env.JWT_REFRESH_SECRET || 'development-student-refresh-secret', true),
  tokenExpiresIn: getEnvVar('TOKEN_EXPIRES_IN', '1h'),
  refreshTokenExpiresIn: getEnvVar('REFRESH_TOKEN_EXPIRES_IN', '7d'),
  redisUrl: getEnvVar('REDIS_URL', 'redis://localhost:6379'),
  nodeEnv: getEnvVar('NODE_ENV', 'development'),
  corsOrigin: getEnvVar('CORS_ORIGIN', 'http://localhost:5173'),
  // Admin credentials - allow default only in development
  defaultAdminPhone: getEnvVar('DEFAULT_ADMIN_PHONE', 'admin', true),
  defaultAdminPassword: getEnvVar('DEFAULT_ADMIN_PASSWORD', 'admin123', true),
  payment: {
    wechatKey: process.env.WECHAT_PAY_KEY,
    wechatAppId: process.env.WECHAT_PAY_APP_ID,
    wechatMchId: process.env.WECHAT_PAY_MCH_ID,
    alipayPublicKey: process.env.ALIPAY_PUBLIC_KEY,
    alipayPrivateKey: process.env.ALIPAY_PRIVATE_KEY,
    alipayAppId: process.env.ALIPAY_APP_ID
  }
};

export default env;
