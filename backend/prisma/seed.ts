import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const run = async () => {
  const existing = await prisma.course.findFirst();
  if (existing) return;

  await prisma.course.createMany({
    data: [
      {
        title: '航天启蒙课程',
        description: '适合入门的航空航天基础课程',
        type: 'ONLINE',
        price: 1999,
        durationHours: 24,
        instructor: '李老师'
      },
      {
        title: '无人机实训营',
        description: '线下实操无人机课程',
        type: 'OFFLINE',
        price: 4999,
        durationHours: 40,
        instructor: '王教练'
      }
    ]
  });

  await prisma.product.createMany({
    data: [
      {
        name: '歼-20合金模型',
        description: '高品质航空模型',
        price: 399,
        stock: 50,
        category: '模型',
        images: ['https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800&q=80']
      },
      {
        name: '飞行员夹克',
        description: '航空主题服装',
        price: 299,
        stock: 80,
        category: '服装',
        images: ['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&q=80']
      }
    ]
  });

  await prisma.news.createMany({
    data: [
      {
        title: '起飞航空航天荣获教育奖项',
        content: '起飞航空航天在年度评选中获得优秀教育机构称号。',
        author: '宣传部',
        isPublished: true,
        publishedAt: new Date()
      }
    ]
  });

  await prisma.scienceContent.createMany({
    data: [
      {
        title: '火箭如何起飞',
        content: '介绍火箭发射的基础原理。',
        category: 'AEROSPACE',
        isPublished: true,
        publishedAt: new Date()
      }
    ]
  });

  await prisma.challenge.createMany({
    data: [
      {
        title: '航天基础问答',
        description: '基础航空航天知识测试',
        difficulty: 'EASY',
        orderIndex: 1,
        questions: [{ q: '火箭燃料是什么?', a: '液氧煤油' }],
        passingScore: 60
      }
    ]
  });

  await prisma.competition.createMany({
    data: [
      {
        title: '全国青少年航空模型赛',
        description: '展示航空模型技能',
        startDate: new Date(),
        endDate: new Date(),
        location: '北京',
        registrationFee: 199
      }
    ]
  });

  await prisma.activity.createMany({
    data: [
      {
        title: '航天主题开放日',
        description: '亲子航天体验活动',
        startTime: new Date(),
        endTime: new Date(),
        location: '上海',
        maxParticipants: 100,
        fee: 99
      }
    ]
  });
};

run()
  .catch((error) => {
    console.error(error);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
