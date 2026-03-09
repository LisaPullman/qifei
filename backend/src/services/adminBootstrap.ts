import prisma from '../config/prisma';
import logger from '../utils/logger';
import { hashPassword } from '../utils/password';

export const ensureDefaultAdmin = async () => {
  try {
    // Check if admin already exists
    const existingAdmin = await prisma.user.findFirst({
      where: { role: 'ADMIN' }
    });

    if (existingAdmin) {
      logger.info('Admin user already exists, skipping bootstrap');
      return existingAdmin;
    }

    // Get admin credentials from environment
    const adminPhone = process.env.DEFAULT_ADMIN_PHONE || 'admin';
    const adminPassword = process.env.DEFAULT_ADMIN_PASSWORD;

    if (!adminPassword) {
      throw new Error('DEFAULT_ADMIN_PASSWORD environment variable must be set in production');
    }

    logger.info('Creating default admin user...');
    logger.warn('IMPORTANT: Please change the default admin credentials after first login!');

    // Hash the password
    const passwordHash = await hashPassword(adminPassword);

    const admin = await prisma.user.create({
      data: {
        phone: adminPhone,
        passwordHash,
        name: 'Administrator',
        role: 'ADMIN',
      },
      select: {
        id: true,
        phone: true,
        name: true,
        role: true
      }
    });

    logger.info(`Default admin created with phone: ${adminPhone}`);
    return admin;
  } catch (error) {
    logger.error('Failed to create default admin:', error);
    throw error;
  }
};
