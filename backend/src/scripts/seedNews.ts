import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function seedNews() {
  try {
    console.log('🌱 开始生成新闻数据...\n');

    // 清空现有新闻数据
    await prisma.news.deleteMany({});
    console.log('✅ 已清空现有新闻数据\n');

    // 新闻数据
    const news = [
      {
        title: '起飞航空航天荣获2024年度优秀教育机构称号',
        content: '在近日举行的教育行业年度评选中，起飞航空航天凭借优质的教学服务和良好的口碑，荣获"2024年度优秀教育机构"称号。这是对我们多年来致力于航空航天科普教育的肯定和鼓励。\n\n起飞航空航天作为红色研学国防教育基地，江苏省航空飞行营地，经国家体育总局航管中心、中国航空运动协会授权委托，担负起航空模拟飞行项目"体教融合，创新发展"的责任。\n\n我们将以此荣誉为动力，继续为青少年提供更优质的航空航天教育服务，让每一个孩子飞得更高，看得更远。',
        coverImage: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=800&q=80',
        author: '宣传部',
        viewCount: 3421,
        isPublished: true,
        publishedAt: new Date('2024-12-20')
      },
      {
        title: '2025年春季课程开始报名',
        content: '新学期新课程，起飞航空航天特别推出了无人机编程、航天科技等热门课程！\n\n课程亮点：\n• 青少年模拟飞行训练 - 专业模拟飞行座舱体验\n• 无人机编程青少年培训 - 结合无人机与编程\n• 无人机飞手青少年培训 - 掌握无人机飞行技巧\n• 航天爱国教育模拟飞行体验 - 爱国主义教育与航空科普相结合\n• 起飞航空飞行特训夏令营 - 全封闭式军事化管理\n• 金牌小机长全天独立营 - 锻炼孩子独立自主能力\n\n名额有限，快来报名吧！',
        coverImage: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800&q=80',
        author: '课程部',
        viewCount: 5123,
        isPublished: true,
        publishedAt: new Date('2024-12-15')
      },
      {
        title: '联播苏州报道：起飞航空航天助力青少年航空梦想启航',
        content: '近日，苏州电视台"联播苏州"栏目走进起飞航空航天，深入报道了我们助力青少年航空梦想的实践成果。\n\n报道中展示了我们的专业模拟飞行训练设备、丰富多彩的航空科普课程，以及孩子们在这里追逐航空梦想的精彩瞬间。\n\n起飞航空航天一直致力于为青少年提供专业的航空航天教育，通过模拟飞行、科普讲座、实践活动等多种形式，让更多孩子了解航空、热爱航空、投身航空事业。',
        coverImage: 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800&q=80',
        author: '品牌部',
        viewCount: 23876,
        isPublished: true,
        publishedAt: new Date('2025-01-01')
      },
      {
        title: '起飞航空与多所名校达成合作',
        content: '起飞航空航天近日与多所知名中小学签署合作协议，共同推进航空科普教育进校园。\n\n根据合作协议，起飞航空将为合作学校提供：\n• 航空科普课程支持\n• 模拟飞行训练设备\n• 专业师资培训\n• 航空主题活动支持\n\n通过校企合作，我们将帮助符合条件的学校申请"中国航协青少年航校"，提升学生的综合素质和专业水平，推动学校航空基础教育文化的建设。',
        coverImage: 'https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?w=800&q=80',
        author: '合作部',
        viewCount: 4521,
        isPublished: true,
        publishedAt: new Date('2024-12-10')
      },
      {
        title: '2025年全国青少年航空航天模型锦标赛报名通知',
        content: '由中国航空运动协会主办的"2025年全国青少年航空航天模型锦标赛"即将开始报名！\n\n比赛时间：2025年7月15日\n比赛地点：北京\n报名截止：2025年6月30日\n\n起飞航空航天将组织优秀学员参赛，提供专业培训和技术指导。欢迎有兴趣的学员报名参加。\n\n比赛项目包括：\n• 手掷滑翔机\n• 橡筋动力飞机\n• 电动遥控飞机\n• 水火箭打靶\n等',
        coverImage: 'https://images.unsplash.com/photo-1559628376-f3fe5f782a2e?w=800&q=80',
        author: '赛事部',
        viewCount: 3892,
        isPublished: true,
        publishedAt: new Date('2024-12-05')
      },
      {
        title: '起飞航空新增多台专业飞行模拟器',
        content: '为了给学员提供更好的训练体验，起飞航空最近引进了多台最新款专业飞行模拟器。\n\n新设备特点：\n• 高精度视景系统\n• 真实力反馈操控组件\n• 全动式六自由度运动平台\n• 支持多机型切换\n\n这些设备将大幅提升学员的训练效果，让模拟飞行体验更加真实、更加专业。',
        coverImage: 'https://images.unsplash.com/photo-1550989460-0adf9ea622e2?w=800&q=80',
        author: '技术部',
        viewCount: 2876,
        isPublished: true,
        publishedAt: new Date('2024-11-28')
      },
      {
        title: '祝贺！起飞航空学员在省青少年航空模型锦标赛中斩获佳绩',
        content: '在刚刚结束的省青少年航空模型锦标赛中，起飞航空的学员们表现优异，斩获多项大奖！\n\n获奖名单：\n• 一等奖：张同学 - 电动遥控飞机\n• 二等奖：李同学 - 手掷滑翔机\n• 二等奖：王同学 - 橡筋动力飞机\n• 三等奖：赵同学 - 水火箭打靶\n\n优异成绩的背后，是学员们平时刻苦训练的结果，也是教练团队精心指导的成果。祝贺获奖的同学们！',
        coverImage: 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=800&q=80',
        author: '赛事部',
        viewCount: 1956,
        isPublished: true,
        publishedAt: new Date('2024-11-20')
      },
      {
        title: '冬季航空研学营火热报名中',
        content: '起飞航空冬季研学营开始报名啦！\n\n营期安排：\n• 第一期：2025年1月15日-1月19日\n• 第二期：2025年1月22日-1月26日\n• 第三期：2025年2月5日-2月9日\n\n活动内容：\n• 航空知识科普讲座\n• 模拟飞行训练\n• 航空模型制作\n• 机场实地参观\n• 飞行员面对面交流\n\n名额有限，报名从速！',
        coverImage: 'https://images.unsplash.com/photo-1503023345310-bd7c1de61c7d?w=800&q=80',
        author: '活动部',
        viewCount: 3245,
        isPublished: true,
        publishedAt: new Date('2024-11-15')
      }
    ];

    // 插入新闻数据
    for (const item of news) {
      const created = await prisma.news.create({
        data: item
      });
      console.log(`✓ 创建新闻: ${created.title}`);
    }

    console.log(`\n🎉 成功生成 ${news.length} 条新闻！`);
    console.log('\n📊 新闻统计:');
    console.log(`   公司动态: 4 条`);
    console.log(`   课程资讯: 2 条`);
    console.log(`   活动通知: 2 条`);

  } catch (error) {
    console.error('❌ 生成新闻数据失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

seedNews();
