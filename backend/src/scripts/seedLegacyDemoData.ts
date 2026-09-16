/**
 * 旧模型演示数据种子（独立脚本）。
 *
 * 背景：prisma/seed.ts 以前混合了旧模型（courses/products/completitions 等）的演示数据插入。
 * 这些模型已与当前 schema 严重漂移（表名/字段都不一致），混入主 seed 后会隨升级产生
 * 难以诊断的运行时错误。
 *
 * 本脚本保留这份数据作为“仿真环境补完”，需要时手动运行：
 *   npx ts-node src/scripts/seedLegacyDemoData.ts
 *
 * 不在 prisma db seed 默认路径中调用，避免影响正常迁移/部署。
 */
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const existing = await prisma.courses.findFirst();
  if (existing) {
    console.log('[seed-legacy] 已有数据，跳过');
    return;
  }

  await prisma.courses.createMany({
    data: [
      {
        title: '航天启蒙课程',
        description: '适合入门的航空航天基础课程',
        type: 'ONLINE',
        price: 1999,
        duration_hours: 24,
        instructor: '李老师',
        updated_at: new Date(),
      },
      {
        title: '无人机实训营',
        description: '线下实操无人机课程',
        type: 'OFFLINE',
        price: 4999,
        duration_hours: 40,
        instructor: '王教练',
        updated_at: new Date(),
      },
    ],
  });

  await prisma.products.createMany({
    data: [
      {
        name: '歼-20合金模型',
        description: '高品质航空模型',
        price: 399,
        stock: 50,
        category: '模型',
        images: ['https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800&q=80'],
        updated_at: new Date(),
      },
      {
        name: '飞行员夹克',
        description: '航空主题服装',
        price: 299,
        stock: 80,
        category: '服装',
        images: ['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&q=80'],
        updated_at: new Date(),
      },
    ],
  });

  await prisma.news.createMany({
    data: [
      {
        title: '起飞航空航天荣获教育奖项',
        content: '起飞航空航天在年度评选中获得优秀教育机构称号。',
        author: '宣传部',
        is_published: true,
        published_at: new Date(),
        updated_at: new Date(),
      },
    ],
  });

  await prisma.science_contents.createMany({
    data: [
      {
        title: '火箭如何起飞',
        content: '介绍火箭发射的基础原理。',
        category: 'AEROSPACE',
        is_published: true,
        published_at: new Date(),
        updated_at: new Date(),
      },
    ],
  });

  await prisma.challenges.createMany({
    data: [
      {
        title: '航天基础问答',
        description: '基础航空航天知识测试',
        difficulty: 'EASY',
        order_index: 1,
        questions: [{ q: '火箭燃料是什么?', a: '液氧煤油' }],
        passing_score: 60,
        updated_at: new Date(),
      },
    ],
  });

  await prisma.competitions.createMany({
    data: [
      {
        title: '全国青少年航空模型赛',
        description: '展示航空模型技能',
        start_date: new Date(),
        end_date: new Date(),
        location: '北京',
        registration_fee: 199,
        updated_at: new Date(),
      },
    ],
  });

  await prisma.activities.createMany({
    data: [
      {
        title: '航天主题开放日',
        description: '亲子航天体验活动',
        start_time: new Date(),
        end_time: new Date(),
        location: '上海',
        max_participants: 100,
        fee: 99,
        updated_at: new Date(),
      },
    ],
  });

  console.log('[seed-legacy] 完成');
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
