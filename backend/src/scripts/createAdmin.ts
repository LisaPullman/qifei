import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function createDefaultAdmin() {
  try {
    // Hash the password
    const hashedPassword = await bcrypt.hash('admin', 10);

    // Check if admin user already exists
    const existingAdmin = await prisma.user.findUnique({
      where: { phone: 'admin' }
    });

    if (existingAdmin) {
      console.log('⚠️  Admin user already exists. Updating password and role...');

      // Update existing user
      await prisma.user.update({
        where: { phone: 'admin' },
        data: {
          passwordHash: hashedPassword,
          role: 'ADMIN',
          name: 'Administrator'
        }
      });

      console.log('✅ Admin user updated successfully!');
    } else {
      // Create new admin user
      const admin = await prisma.user.create({
        data: {
          phone: 'admin',
          passwordHash: hashedPassword,
          name: 'Administrator',
          role: 'ADMIN',
          email: 'admin@qifeiaero.com'
        }
      });

      console.log('✅ Default admin user created successfully!');
      console.log('📝 Login credentials:');
      console.log('   Username: admin');
      console.log('   Password: admin');
      console.log('   User ID:', admin.id);
    }

    console.log('\n🔐 Please change the default password after first login!');
  } catch (error) {
    console.error('❌ Error creating admin user:', error);
  } finally {
    await prisma.$disconnect();
  }
}

createDefaultAdmin();
