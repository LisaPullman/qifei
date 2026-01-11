import prisma from '../config/prisma';
import logger from '../utils/logger';
import { hashPassword } from '../utils/password';

const DEFAULT_ADMIN_USERNAME = process.env.DEFAULT_ADMIN_USERNAME || 'admin';
const DEFAULT_ADMIN_PASSWORD = process.env.DEFAULT_ADMIN_PASSWORD || 'admin';

export const ensureDefaultAdmin = async () => {
  try {
    const existingAdmin = await prisma.user.findUnique({
      where: { phone: DEFAULT_ADMIN_USERNAME }
    });

    if (existingAdmin) {
      if (existingAdmin.role !== 'ADMIN') {
        await prisma.user.update({
          where: { id: existingAdmin.id },
          data: { role: 'ADMIN' }
        });
      }
      return;
    }

    const passwordHash = await hashPassword(DEFAULT_ADMIN_PASSWORD);
    await prisma.user.create({
      data: {
        phone: DEFAULT_ADMIN_USERNAME,
        name: 'Administrator',
        passwordHash,
        role: 'ADMIN',
        email: 'admin@qifeiaero.com'
      }
    });

    logger.info('Default admin user created', { username: DEFAULT_ADMIN_USERNAME });
  } catch (error) {
    logger.warn('Failed to ensure default admin user', { error });
  }
};
