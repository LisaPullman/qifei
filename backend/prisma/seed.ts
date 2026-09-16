import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// ============================================================
// 赛事报名模块种子数据（组别 + 科目，见 spec 附录 16）
// 只在 SEED_EVENT_REGISTRATION=true 时执行，且已有 OPEN 赛事时跳过
// ============================================================
const AGE_GROUPS = [
  { code: 'PRIMARY_M_U8_A', name: '小学男子U8甲组', segment: 'PRIMARY', gender: 'MALE' },
  { code: 'PRIMARY_M_U8_B', name: '小学男子U8乙组', segment: 'PRIMARY', gender: 'MALE' },
  { code: 'PRIMARY_F_U8_A', name: '小学女子U8甲组', segment: 'PRIMARY', gender: 'FEMALE' },
  { code: 'PRIMARY_F_U8_B', name: '小学女子U8乙组', segment: 'PRIMARY', gender: 'FEMALE' },
  { code: 'PRIMARY_M_A', name: '小学男子甲组', segment: 'PRIMARY', gender: 'MALE' },
  { code: 'PRIMARY_M_B', name: '小学男子乙组', segment: 'PRIMARY', gender: 'MALE' },
  { code: 'PRIMARY_F_A', name: '小学女子甲组', segment: 'PRIMARY', gender: 'FEMALE' },
  { code: 'PRIMARY_F_B', name: '小学女子乙组', segment: 'PRIMARY', gender: 'FEMALE' },
  { code: 'JUNIOR_A', name: '初中甲组', segment: 'JUNIOR', gender: null },
  { code: 'JUNIOR_B', name: '初中乙组', segment: 'JUNIOR', gender: null },
  { code: 'SENIOR_A', name: '高中甲组', segment: 'SENIOR', gender: null },
  { code: 'SENIOR_B', name: '高中乙组', segment: 'SENIOR', gender: null },
] as const;

const SUBJECTS = [
  { code: 'FLYING_REDBULL_LANGLEY', name: '趣味竞速飞行（红牛朗利特）', category: 'TECH', allowedSegments: ['PRIMARY', 'JUNIOR', 'SENIOR'] },
  { code: 'FLYING_YONGXINGDAO', name: '趣味竞速飞行（永兴岛）', category: 'TECH', allowedSegments: ['PRIMARY', 'JUNIOR', 'SENIOR'] },
  { code: 'Y_AEROBATIC_RACE', name: 'Y-特技竞速', category: 'TECH', allowedSegments: ['PRIMARY', 'JUNIOR', 'SENIOR'] },
  { code: 'ISTANBUL_CHALLENGE', name: '伊斯坦布尔之旅挑战赛', category: 'TECH', allowedSegments: ['PRIMARY', 'JUNIOR', 'SENIOR'] },
  { code: 'TEMPELHOF_CHALLENGE', name: '滕珀尔霍夫之旅挑战赛', category: 'TECH', allowedSegments: ['PRIMARY'] },
  { code: 'Z_TRAFFIC_PATTERN_BJ', name: 'Z-本场五边争霸赛（北京首都机场）', category: 'TECH', allowedSegments: ['PRIMARY', 'JUNIOR', 'SENIOR'] },
  { code: 'ENGINE_FAILURE_BJ', name: '发动机失效返场着陆（北京首都机场）', category: 'TECH', allowedSegments: ['PRIMARY', 'JUNIOR', 'SENIOR'] },
  { code: 'SU33_CARRIER_BASIC', name: 'Su-33航母着舰2020 基础版', category: 'TECH', allowedSegments: ['PRIMARY'] },
  { code: 'SU33_CARRIER_ADVANCED', name: 'Su-33航母着舰2020 高级版', category: 'TECH', allowedSegments: ['JUNIOR', 'SENIOR'] },
  { code: 'CJ6_TRAFFIC_PATTERN', name: '初教六飞机起落航线', category: 'TECH', allowedSegments: ['PRIMARY', 'JUNIOR', 'SENIOR'] },
  { code: 'J11_OBSTACLE', name: '歼11飞机越障碍飞行', category: 'TECH', allowedSegments: ['PRIMARY', 'JUNIOR', 'SENIOR'] },
  { code: 'COMMENTARY', name: '解说口才', category: 'CULTURAL', allowedSegments: ['PRIMARY', 'JUNIOR', 'SENIOR'] },
] as const;

const seedEventRegistration = async () => {
  if (process.env.SEED_EVENT_REGISTRATION !== 'true') return;

  const existing = await prisma.eventCompetition.findFirst({ where: { status: 'OPEN' } });
  if (existing) {
    console.log('[seed] 赛事报名模块：已存在 OPEN 赛事，跳过种子数据');
    return;
  }

  await prisma.eventCompetition.create({
    data: {
      title: '2026 全国青少年航空航天模拟飞行锦标赛',
      year: 2026,
      description: '面向全国青少年的航空航天模拟飞行锦标赛，以参赛单位（学校/俱乐部/培训机构）为单位报名。',
      startDate: new Date('2026-10-01T00:00:00+08:00'),
      endDate: new Date('2026-11-30T23:59:59+08:00'),
      eventDate: new Date('2026-12-15T08:00:00+08:00'),
      location: '北京',
      status: 'OPEN',
      ageGroups: {
        create: AGE_GROUPS.map((group, index) => ({
          code: group.code,
          name: group.name,
          segment: group.segment,
          gender: group.gender,
          sortOrder: index + 1,
        })),
      },
      subjects: {
        create: SUBJECTS.map((subject, index) => ({
          code: subject.code,
          name: subject.name,
          category: subject.category,
          allowedSegments: subject.allowedSegments as any,
          sortOrder: index + 1,
        })),
      },
    },
  });
  console.log('[seed] 赛事报名模块：已创建示例 OPEN 赛事（12 组别 + 12 科目）');
};

const run = async () => {
  // 赛事报名模块种子独立执行。
  // 旧模型演示数据已拆分到 scripts/seedLegacyDemoData.ts，需要时手动运行。
  await seedEventRegistration();
};

run()
  .catch((error) => {
    console.error(error);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
