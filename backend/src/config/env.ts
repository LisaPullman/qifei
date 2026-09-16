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
  // 学员考试令牌使用独立密钥，绝不回落到管理员 JWT_SECRET，避免两类令牌互通。
  // 生产环境务必显式设置 EXAM_STUDENT_JWT_SECRET / EXAM_STUDENT_JWT_REFRESH_SECRET。
  examStudentJwtSecret: getEnvVar('EXAM_STUDENT_JWT_SECRET', 'development-student-secret', true),
  examStudentJwtRefreshSecret: getEnvVar('EXAM_STUDENT_JWT_REFRESH_SECRET', 'development-student-refresh-secret', true),
  tokenExpiresIn: getEnvVar('TOKEN_EXPIRES_IN', '1h'),
  refreshTokenExpiresIn: getEnvVar('REFRESH_TOKEN_EXPIRES_IN', '7d'),
  redisUrl: getEnvVar('REDIS_URL', 'redis://localhost:6379'),
  nodeEnv: getEnvVar('NODE_ENV', 'development'),
  corsOrigin: getEnvVar('CORS_ORIGIN', 'http://localhost:5173'),
  // 赛事报名模块：身份证号 AES-256-GCM 加密密钥（base64 编码的 32 字节）。
  // 同时作为 HMAC-SHA256 指纹 key 使用（id_number_hash 列去重）。
  // 生产环境必须显式设置；未配置则启动失败，避免带错数据上线。
  eventRegistrationEncryptionKey: process.env.NODE_ENV === 'production'
    ? (() => {
        const v = process.env.EVENT_REGISTRATION_ENCRYPTION_KEY;
        if (!v) throw new Error('EVENT_REGISTRATION_ENCRYPTION_KEY must be set in production');
        return v;
      })()
    : getEnvVar(
        'EVENT_REGISTRATION_ENCRYPTION_KEY',
        'ZGV2ZWxvcG1lbnQtb25seS1ldmVudC1rZXktMzItYnl0ZXMh'
      ),
  seedEventRegistration: getEnvVar('SEED_EVENT_REGISTRATION', 'false'),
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
