import { Prisma } from '@prisma/client';

/**
 * 赛事字典初始值（spec 附录 16）。
 * 创建新赛事时自动初始化这 12 组别 + 12 科目，与 seed.ts 保持一致。
 */
export const AGE_GROUP_SEEDS: Prisma.EventAgeGroupCreateWithoutEventInput[] = [
  { code: 'PRIMARY_M_U8_A', name: '小学男子U8甲组', segment: 'PRIMARY', gender: 'MALE', sortOrder: 1 },
  { code: 'PRIMARY_M_U8_B', name: '小学男子U8乙组', segment: 'PRIMARY', gender: 'MALE', sortOrder: 2 },
  { code: 'PRIMARY_F_U8_A', name: '小学女子U8甲组', segment: 'PRIMARY', gender: 'FEMALE', sortOrder: 3 },
  { code: 'PRIMARY_F_U8_B', name: '小学女子U8乙组', segment: 'PRIMARY', gender: 'FEMALE', sortOrder: 4 },
  { code: 'PRIMARY_M_A', name: '小学男子甲组', segment: 'PRIMARY', gender: 'MALE', sortOrder: 5 },
  { code: 'PRIMARY_M_B', name: '小学男子乙组', segment: 'PRIMARY', gender: 'MALE', sortOrder: 6 },
  { code: 'PRIMARY_F_A', name: '小学女子甲组', segment: 'PRIMARY', gender: 'FEMALE', sortOrder: 7 },
  { code: 'PRIMARY_F_B', name: '小学女子乙组', segment: 'PRIMARY', gender: 'FEMALE', sortOrder: 8 },
  { code: 'JUNIOR_A', name: '初中甲组', segment: 'JUNIOR', gender: null, sortOrder: 9 },
  { code: 'JUNIOR_B', name: '初中乙组', segment: 'JUNIOR', gender: null, sortOrder: 10 },
  { code: 'SENIOR_A', name: '高中甲组', segment: 'SENIOR', gender: null, sortOrder: 11 },
  { code: 'SENIOR_B', name: '高中乙组', segment: 'SENIOR', gender: null, sortOrder: 12 },
];

export const SUBJECT_SEEDS: Prisma.EventSubjectCreateWithoutEventInput[] = [
  { code: 'FLYING_REDBULL_LANGLEY', name: '趣味竞速飞行（红牛朗利特）', category: 'TECH', allowedSegments: ['PRIMARY', 'JUNIOR', 'SENIOR'], sortOrder: 1 },
  { code: 'FLYING_YONGXINGDAO', name: '趣味竞速飞行（永兴岛）', category: 'TECH', allowedSegments: ['PRIMARY', 'JUNIOR', 'SENIOR'], sortOrder: 2 },
  { code: 'Y_AEROBATIC_RACE', name: 'Y-特技竞速', category: 'TECH', allowedSegments: ['PRIMARY', 'JUNIOR', 'SENIOR'], sortOrder: 3 },
  { code: 'ISTANBUL_CHALLENGE', name: '伊斯坦布尔之旅挑战赛', category: 'TECH', allowedSegments: ['PRIMARY', 'JUNIOR', 'SENIOR'], sortOrder: 4 },
  { code: 'TEMPELHOF_CHALLENGE', name: '滕珀尔霍夫之旅挑战赛', category: 'TECH', allowedSegments: ['PRIMARY'], sortOrder: 5 },
  { code: 'Z_TRAFFIC_PATTERN_BJ', name: 'Z-本场五边争霸赛（北京首都机场）', category: 'TECH', allowedSegments: ['PRIMARY', 'JUNIOR', 'SENIOR'], sortOrder: 6 },
  { code: 'ENGINE_FAILURE_BJ', name: '发动机失效返场着陆（北京首都机场）', category: 'TECH', allowedSegments: ['PRIMARY', 'JUNIOR', 'SENIOR'], sortOrder: 7 },
  { code: 'SU33_CARRIER_BASIC', name: 'Su-33航母着舰2020 基础版', category: 'TECH', allowedSegments: ['PRIMARY'], sortOrder: 8 },
  { code: 'SU33_CARRIER_ADVANCED', name: 'Su-33航母着舰2020 高级版', category: 'TECH', allowedSegments: ['JUNIOR', 'SENIOR'], sortOrder: 9 },
  { code: 'CJ6_TRAFFIC_PATTERN', name: '初教六飞机起落航线', category: 'TECH', allowedSegments: ['PRIMARY', 'JUNIOR', 'SENIOR'], sortOrder: 10 },
  { code: 'J11_OBSTACLE', name: '歼11飞机越障碍飞行', category: 'TECH', allowedSegments: ['PRIMARY', 'JUNIOR', 'SENIOR'], sortOrder: 11 },
  { code: 'COMMENTARY', name: '解说口才', category: 'CULTURAL', allowedSegments: ['PRIMARY', 'JUNIOR', 'SENIOR'], sortOrder: 12 },
];
