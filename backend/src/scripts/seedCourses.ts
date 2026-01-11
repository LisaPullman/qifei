import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function seedCourses() {
  try {
    console.log('🌱 开始生成课程数据...\n');

    // 清空现有课程数据
    await prisma.course.deleteMany({});
    console.log('✅ 已清空现有课程数据\n');

    // 课程数据
    const courses = [
      {
        title: '青少年模拟飞行训练',
        description: '专业模拟飞行座舱体验，学习飞行原理与操作技巧，圆你飞行梦',
        type: 'OFFLINE',
        price: 5980,
        durationHours: 32,
        instructor: '金牌教练',
        syllabus: '包含：飞行原理基础、模拟器操作、起飞降落训练、航线飞行、特情处置',
        coverImage: 'https://images.unsplash.com/photo-1474302770737-173ee21bab63?w=800&q=80',
        isActive: true
      },
      {
        title: '无人机编程青少年培训',
        description: '结合无人机与编程，培养逻辑思维与动手能力',
        type: 'OFFLINE',
        price: 6980,
        durationHours: 48,
        instructor: '编程专家',
        syllabus: '包含：Python基础、无人机编程、飞行控制、任务编程、项目实战',
        coverImage: 'https://images.unsplash.com/photo-1506947411487-a56738267384?w=800&q=80',
        isActive: true
      },
      {
        title: '无人机飞手青少年培训',
        description: '掌握无人机飞行技巧，成为合格的小小飞行员',
        type: 'OFFLINE',
        price: 5980,
        durationHours: 36,
        instructor: '资深飞手',
        syllabus: '包含：飞行法规学习、安全操作规范、飞行技巧训练、航拍技术、应急处理',
        coverImage: 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800&q=80',
        isActive: true
      },
      {
        title: '航天爱国教育模拟飞行体验',
        description: '爱国主义教育与航空科普相结合，体验飞行乐趣',
        type: 'OFFLINE',
        price: 99,
        durationHours: 2,
        instructor: '科普讲师',
        syllabus: '包含：航空历史讲解、爱国教育、模拟飞行体验、知识问答',
        coverImage: 'https://images.unsplash.com/photo-1517976487492-5750f3195933?w=800&q=80',
        isActive: true
      },
      {
        title: '起飞航空飞行特训夏令营',
        description: '全封闭式军事化管理，沉浸式航空体验',
        type: 'BOOTCAMP',
        price: 5980,
        durationHours: 56,
        instructor: '特训教官',
        syllabus: '包含：军事化训练、模拟飞行特训、团队协作训练、体能训练、航空知识学习',
        coverImage: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800&q=80',
        isActive: true
      },
      {
        title: '金牌小机长全天独立营',
        description: '全天候独立营，锻炼孩子独立自主能力',
        type: 'BOOTCAMP',
        price: 499,
        durationHours: 8,
        instructor: '机长教员',
        syllabus: '包含：航空知识科普、模拟飞行体验、独立生活训练、团队协作活动',
        coverImage: 'https://images.unsplash.com/photo-1543269865-cbf427effbad?w=800&q=80',
        isActive: true
      },
      {
        title: '王牌小机长半天独立营',
        description: '半天时间，快速体验航空魅力',
        type: 'BOOTCAMP',
        price: 298,
        durationHours: 4,
        instructor: '优秀教员',
        syllabus: '包含：趣味科普活动、模拟飞行体验、性格培养课程',
        coverImage: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800&q=80',
        isActive: true
      },
      {
        title: '小机长半天亲子营',
        description: '亲子互动，共同探索航空奥秘',
        type: 'BOOTCAMP',
        price: 398,
        durationHours: 4,
        instructor: '亲子导师',
        syllabus: '包含：亲子互动游戏、航空知识讲解、模拟飞行体验、亲子手工活动',
        coverImage: 'https://images.unsplash.com/photo-1511895426328-dc8714191300?w=800&q=80',
        isActive: true
      }
    ];

    // 插入课程数据
    for (const course of courses) {
      const created = await prisma.course.create({
        data: course
      });
      console.log(`✓ 创建课程: ${created.title} (${created.type}) - ¥${created.price}`);
    }

    console.log(`\n🎉 成功生成 ${courses.length} 门课程！`);

    // 统计信息
    const offlineCount = courses.filter(c => c.type === 'OFFLINE').length;
    const bootcampCount = courses.filter(c => c.type === 'BOOTCAMP').length;

    console.log('\n📊 课程统计:');
    console.log(`   线下训练课程: ${offlineCount} 门`);
    console.log(`   训练营课程: ${bootcampCount} 门`);
    console.log(`   价格范围: ¥99 - ¥6,980`);

  } catch (error) {
    console.error('❌ 生成课程数据失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

seedCourses();
