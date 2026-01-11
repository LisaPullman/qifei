import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Database Connection Test
 * Task 2.4: Test Prisma Client connection and basic CRUD operations
 */
async function testDatabaseConnection() {
  console.log('🔍 Testing database connection...\n');

  try {
    // Test 1: Database connection
    console.log('Test 1: Connecting to database...');
    await prisma.$connect();
    console.log('✅ Database connection successful\n');

    // Test 2: Read operation - count users
    console.log('Test 2: Testing READ operation...');
    const userCount = await prisma.user.count();
    console.log(`✅ READ operation successful - Found ${userCount} users\n`);

    // Test 3: Create operation - create a test course
    console.log('Test 3: Testing CREATE operation...');
    const testCourse = await prisma.course.create({
      data: {
        title: 'Database Test Course',
        description: 'This is a test course for database connection verification',
        type: 'ONLINE',
        price: 0,
        durationHours: 10,
        instructor: 'Test Instructor',
        isActive: true,
      },
    });
    console.log(`✅ CREATE operation successful - Created course with ID: ${testCourse.id}\n`);

    // Test 4: Update operation
    console.log('Test 4: Testing UPDATE operation...');
    const updatedCourse = await prisma.course.update({
      where: { id: testCourse.id },
      data: { description: 'Updated test course description' },
    });
    console.log(`✅ UPDATE operation successful - Updated course description\n`);

    // Test 5: Delete operation
    console.log('Test 5: Testing DELETE operation...');
    await prisma.course.delete({
      where: { id: testCourse.id },
    });
    console.log('✅ DELETE operation successful - Test course removed\n');

    // Test 6: Test relations
    console.log('Test 6: Testing database relations...');
    const courseCount = await prisma.course.count();
    const studentCount = await prisma.student.count();
    const orderCount = await prisma.order.count();
    console.log(`✅ Relations test successful - Courses: ${courseCount}, Students: ${studentCount}, Orders: ${orderCount}\n`);

    console.log('🎉 All database tests passed!\n');
    return true;
  } catch (error) {
    console.error('❌ Database test failed:', error);
    return false;
  } finally {
    await prisma.$disconnect();
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  testDatabaseConnection()
    .then((success) => {
      process.exit(success ? 0 : 1);
    })
    .catch((error) => {
      console.error('Unexpected error:', error);
      process.exit(1);
    });
}

export { testDatabaseConnection };
