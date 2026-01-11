import course01 from '../assets/courses/course-01.jpg';
import course02 from '../assets/courses/course-02.jpg';
import course03 from '../assets/courses/course-03.jpg';
import course04 from '../assets/courses/course-04.jpg';
import course05 from '../assets/courses/course-05.jpg';
import course06 from '../assets/courses/course-06.jpg';
import course07 from '../assets/courses/course-07.jpg';
import course08 from '../assets/courses/course-08.jpg';
import aircraftJ20 from '../assets/aircraft/j-20.jpg';
import aircraftJ35A from '../assets/aircraft/j-35a.jpg';
import aircraftY20 from '../assets/aircraft/y-20.jpg';
import aircraftZ10 from '../assets/aircraft/z-10.jpg';
import aircraftZ20 from '../assets/aircraft/z-20.jpg';
import aircraftJ16 from '../assets/aircraft/j-16.jpg';

// 起飞航空航天 - 中国先进飞机展示数据
export const aircraftData = [
  {
    id: 1,
    name: "歼-20",
    englishName: "Chengdu J-20",
    type: "第五代隐身战斗机",
    description: "中国自主研制的新一代隐身战斗机，采用鸭式布局，具备高隐身性、高态势感知、高机动性等特点。2011年1月11日首飞成功，2018年开始列装空军作战部队。",
    specs: {
      length: "20.3米",
      wingspan: "12.88米",
      height: "4.45米",
      maxSpeed: "马赫数2+",
      range: "5500公里",
      engine: "WS-15涡扇发动机"
    },
    features: [
      "全动鸭翼+三角翼布局",
      "DSI进气道设计",
      "EOTS光电瞄准系统",
      "EOTS分布式孔径系统",
      "内置弹舱设计"
    ],
    image: aircraftJ20,
    color: "#1a1a2e",
    accentColor: "#00d4ff"
  },
  {
    id: 2,
    name: "歼-35A",
    englishName: "Shenyang J-35A",
    type: "中型隐身多任务战斗机",
    description: "中国自主研制的新型隐身舰载战斗机，以制空作战为主兼顾对地、对海作战。采用全动式水平尾翼的常规布局，是中国空军第二款隐身战斗机。",
    specs: {
      length: "17.3米",
      wingspan: "11.5米",
      height: "4.5米",
      maxSpeed: "马赫数1.8+",
      range: "4500公里",
      engine: "WS-19涡扇发动机"
    },
    features: [
      "常规布局设计",
      "隐身性能卓越",
      "舰载起降能力",
      "多任务作战能力",
      "先进航电系统"
    ],
    image: aircraftJ35A,
    color: "#16213e",
    accentColor: "#e94560"
  },
  {
    id: 3,
    name: "运-20",
    englishName: "Xian Y-20",
    type: "大型远程战略运输机",
    description: "中国自主研发的新一代重型军用运输机，参考俄罗斯伊尔-76的气动外形，融合美国C-17的部分特点。采用常规布局，悬臂式上单翼设计。",
    specs: {
      length: "47米",
      wingspan: "50米",
      height: "15米",
      maxSpeed: "马赫数0.75",
      range: "7800公里",
      payload: "66吨"
    },
    features: [
      "超临界机翼设计",
      "短距起降能力",
      "大载重能力",
      "全天候作战能力",
      "数字化航电系统"
    ],
    image: aircraftY20,
    color: "#0f3460",
    accentColor: "#f39c12"
  },
  {
    id: 4,
    name: "直-10",
    englishName: "Changhe Z-10",
    type: "武装直升机",
    description: "中国自主研发的专业武装直升机，绰号'霹雳火'。2012年服役后，成为中国陆军航空兵的主力装备，具备强大的反坦克和对地攻击能力。",
    specs: {
      length: "14.15米",
      rotorDiameter: "13米",
      height: "3.85米",
      maxSpeed: "300公里/小时",
      range: "800公里",
      crew: "2人"
    },
    features: [
      "串列双座设计",
      "瓷涂层隐身技术",
      "红外抑制装置",
      "多用途挂架",
      "先进夜视系统"
    ],
    image: aircraftZ10,
    color: "#1e3d59",
    accentColor: "#ff6b35"
  },
  {
    id: 5,
    name: "直-20",
    englishName: "Harbin Z-20",
    type: "通用战术直升机",
    description: "中国自主研发的10吨级通用直升机，填补了中国军用直升机体系的重要空白。可大规模应用于空中突击、兵力投送、垂直打击等任务。",
    specs: {
      length: "19.5米",
      rotorDiameter: "16米",
      height: "5.2米",
      maxSpeed: "330公里/小时",
      range: "1000公里",
      capacity: "16名士兵"
    },
    features: [
      "五叶旋翼设计",
      "全天候飞行能力",
      "舰载型号",
      "高原性能优异",
      "多用途平台"
    ],
    image: aircraftZ20,
    color: "#2c3e50",
    accentColor: "#2ecc71"
  },
  {
    id: 6,
    name: "歼-16",
    englishName: "J-16 Fighting Falcon",
    type: "重型多用途战斗机",
    description: "中国自主研发的第三代半重型多用途战斗机，在歼-11BS基础上研制。具备强大的对空、对地、对海攻击能力，是空军的主力战机之一。",
    specs: {
      length: "21.9米",
      wingspan: "14.7米",
      height: "5.9米",
      maxSpeed: "马赫数2.2",
      range: "4288公里",
      engine: "WS-10B"
    },
    features: [
      "有源相控阵雷达",
      "先进航电系统",
      "多用途挂载能力",
      "空中加油能力",
      "精确打击能力"
    ],
    image: aircraftJ16,
    color: "#34495e",
    accentColor: "#e74c3c"
  }
];

// 起飞航空航天公司简介
export const companyInfo = {
  name: "江苏起飞航空",
  englishName: "Jiangsu Qifei Aviation",
  tagline: "让每一个孩子飞得更高，看得更远",
  foundedYear: "2015",
  description: `
    江苏起飞航空模拟飞行训练中心（隶属于江苏起飞航空航天科技有限公司）是一家集航空航天科普、红色研学爱国主义国防教育、航空模拟飞行培训、无人机、航模、真机飞行体验、飞行执照培训、飞行模拟器研发生产销售、航空体育赛事等为一体的综合性航空服务平台。

    起飞航空作为红色研学国防教育基地，江苏省航空飞行营地，经国家体育总局航管中心、中国航空运动协会授权委托，担负起航空模拟飞行项目“体教融合，创新发展”的责任，推荐符合条件的学校申请“中国航协青少年航校”校企合作，通过开展航空模拟飞行训练、航空航天科普研学、体能训练、赛事，冬/夏令营等方面的校内校外服务，提升学生的综合素质和专业水平，推动学校航空基础教育文化的建设。
  `,
  mission: "践行二十大精神，起飞航空勇担使命",
  vision: "新百年征程启幕，少年强则国强",
  slogans: [
    "百年大计，教育为先",
    "时代召唤，年少有为",
    "立志明德，筑梦起航",
    "新百年征程启幕，少年强则国强",
    "新时代航空少年，有责任 勇担当 敢逐梦",
    "践行二十大精神，起飞航空勇担使命",
    "让每一个孩子飞得更高，看得更远"
  ],
  values: [
    { title: "专业", description: "集航空航天科普、模拟飞行培训、真机体验等于一体的综合性平台" },
    { title: "责任", description: "担负起航空模拟飞行项目'体教融合，创新发展'的责任" },
    { title: "创新", description: "推荐符合条件的学校申请'中国航协青少年航校'校企合作" },
    { title: "育人", description: "提升学生综合素质和专业水平，推动学校航空基础教育文化建设" }
  ],
  achievements: [
    { number: "10+", label: "全国教学基地" },
    { number: "100000+", label: "累计培养学员" },
    { number: "50+", label: "专业课程" },
    { number: "100+", label: "专业师资" }
  ],
  partnerships: [
    "中国航空学会",
    "中国宇航学会",
    "国家体育总局航管中心",
    "中国航空运动协会",
    "江苏省航空飞行营地"
  ]
};

// 课程分类数据
export const courseCategories = [
  { id: 1, name: "在线课程", icon: "🎥", description: "随时随地在线学习航空航天知识" },
  { id: 2, name: "线下训练", icon: "🏫", description: "专业教练面对面指导" },
  { id: 3, name: "训练营", icon: "⛺", description: "沉浸式学习体验" }
];

// 示例课程数据
export const sampleCourses = [
  {
    id: 1,
    title: "青少年模拟飞行训练",
    category: "模拟飞行训练",
    price: 5980.00,
    duration: "32课时",
    instructor: "金牌教练",
    description: "专业模拟飞行座舱体验，学习飞行原理与操作技巧，圆你飞行梦",
    coverImage: course01,
    features: ["专业模拟器", "飞行原理", "实操训练"]
  },
  {
    id: 2,
    title: "无人机编程青少年培训",
    category: "模拟飞行训练",
    price: 6980.00,
    duration: "48课时",
    instructor: "编程专家",
    description: "结合无人机与编程，培养逻辑思维与动手能力",
    coverImage: course02,
    features: ["Python编程", "无人机操控", "逻辑思维"]
  },
  {
    id: 3,
    title: "无人机飞手青少年培训",
    category: "模拟飞行训练",
    price: 5980.00,
    duration: "36课时",
    instructor: "资深飞手",
    description: "掌握无人机飞行技巧，成为合格的小小飞行员",
    coverImage: course03,
    features: ["飞行法规", "安全操作", "航拍技巧"]
  },
  {
    id: 4,
    title: "航天爱国教育模拟飞行体验",
    category: "公益小课堂",
    price: 99.00,
    duration: "2课时",
    instructor: "科普讲师",
    description: "爱国主义教育与航空科普相结合，体验飞行乐趣",
    coverImage: course04,
    features: ["爱国教育", "模拟体验", "科普讲解"]
  },
  {
    id: 5,
    title: "起飞航空飞行特训夏令营",
    category: "冬夏令营",
    price: 5980.00,
    duration: "7天",
    instructor: "特训教官",
    description: "全封闭式军事化管理，沉浸式航空体验",
    coverImage: course05,
    features: ["军事管理", "飞行特训", "团队协作"]
  },
  {
    id: 6,
    title: "金牌小机长全天独立营",
    category: "航空航天爱国教育",
    price: 499.00,
    duration: "1天",
    instructor: "机长教员",
    description: "全天候独立营，锻炼孩子独立自主能力",
    coverImage: course06,
    features: ["独立能力", "全天托管", "航空知识"]
  },
  {
    id: 7,
    title: "王牌小机长半天独立营",
    category: "航空航天爱国教育",
    price: 298.00,
    duration: "0.5天",
    instructor: "优秀教员",
    description: "半天时间，快速体验航空魅力",
    coverImage: course07,
    features: ["趣味科普", "模拟体验", "性格培养"]
  },
  {
    id: 8,
    title: "小机长半天亲子营",
    category: "航空航天爱国教育",
    price: 398.00,
    duration: "0.5天",
    instructor: "亲子导师",
    description: "亲子互动，共同探索航空奥秘",
    coverImage: course08,
    features: ["亲子互动", "共同学习", "美好回忆"]
  }
];

// 科普内容分类
export const scienceCategories = [
  { id: 1, name: "国防科普", icon: "🛡️", description: "了解国防知识，增强爱国意识" },
  { id: 2, name: "航空航天", icon: "🚀", description: "探索宇宙奥秘，学习航空知识" },
  { id: 3, name: "闯关答题", icon: "🎯", description: "趣味答题闯关，检验学习成果" }
];

// 示例科普内容
export const sampleScience = [
  {
    id: 1,
    title: "隐身战斗机的秘密",
    category: "DEFENSE",
    description: "隐身战斗机是如何实现隐身的？为什么歼-20被称为'威龙'？",
    coverImage: "https://images.unsplash.com/photo-1579829366248-204fe8413f31?w=400&q=80",
    views: 15234
  },
  {
    id: 2,
    title: "人类探索太空的历史",
    category: "AEROSPACE",
    description: "从第一颗人造卫星到空间站，人类太空探索的脚步从未停止",
    coverImage: "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=400&q=80",
    views: 12856
  },
  {
    id: 3,
    title: "飞机的飞行原理",
    category: "AEROSPACE",
    description: "为什么几吨重的飞机能飞上天？伯努利原理是什么？",
    coverImage: "https://images.unsplash.com/photo-1559628376-f3fe5f782a2e?w=400&q=80",
    views: 9834
  }
];

// 赛事数据
export const sampleCompetitions = [
  {
    id: 1,
    title: "2025年全国青少年航空航天模型锦标赛",
    location: "北京",
    date: "2025-07-15",
    status: "UPCOMING",
    description: "全国规模最大的青少年航空模型赛事",
    participants: 500
  },
  {
    id: 2,
    title: "第三届无人机编程挑战赛",
    location: "上海",
    date: "2025-05-20",
    status: "UPCOMING",
    description: "考验编程能力和无人机操作技巧",
    participants: 300
  }
];

// 周边商品数据
// 周边商品数据
export const sampleProducts = [
  // 模拟飞行设备
  {
    id: 1,
    name: "起飞航空桌面模拟飞行器",
    category: "模拟飞行设备",
    price: 39999,
    stock: 10,
    description: "专业级桌面模拟飞行一体机，包含视景系统、仪表盘及操控组件",
    images: ["https://images.unsplash.com/photo-1550989460-0adf9ea622e2?w=800&q=80"]
  },
  {
    id: 2,
    name: "民航客机驾驶杆套装",
    category: "模拟飞行设备",
    price: 2999,
    stock: 20,
    description: "高精度霍尔传感器，真实还原民航客机操控手感",
    images: ["https://images.unsplash.com/photo-1526666923127-b2970f64b422?w=800&q=80"]
  },
  {
    id: 3,
    name: "专业飞行脚舵",
    category: "模拟飞行设备",
    price: 1599,
    stock: 30,
    description: "全金属构造，阻尼可调，精准控制方向",
    images: ["https://images.unsplash.com/photo-1588494917631-628d3e401275?w=800&q=80"]
  },
  // 精致航空模型
  {
    id: 4,
    name: "歼-20 1:48 合金模型",
    category: "精致航空模型",
    price: 699,
    stock: 50,
    description: "精细还原歼-20细节，起落架可收放，座舱盖可开启",
    images: ["https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800&q=80"]
  },
  {
    id: 5,
    name: "运-20 1:72 运输机模型",
    category: "精致航空模型",
    price: 899,
    stock: 40,
    description: "大国重器，胖妞运-20高精度合金模型",
    images: ["https://images.unsplash.com/photo-1629809968480-163f7895aa37?w=800&q=80"]
  },
  {
    id: 6,
    name: "C919 国产大飞机模型",
    category: "精致航空模型",
    price: 499,
    stock: 60,
    description: "中国商飞C919展示模型，涂装精美",
    images: ["https://images.unsplash.com/photo-1583072225433-2877399587bf?w=800&q=80"]
  },
  // 飞行员服饰
  {
    id: 7,
    name: "青少年飞行员制服套装",
    category: "飞行员服饰",
    price: 399,
    stock: 100,
    description: "包含衬衫、长裤、领带、肩章及大檐帽，圆孩子机长梦",
    images: ["https://images.unsplash.com/photo-1543269865-cbf427effbad?w=800&q=80"]
  },
  {
    id: 8,
    name: "经典飞行员墨镜",
    category: "飞行员服饰",
    price: 299,
    stock: 200,
    description: "偏光镜片，防紫外线，经典蛤蟆镜造型",
    images: ["https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=800&q=80"]
  },
  {
    id: 9,
    name: "MA-1 飞行夹克",
    category: "飞行员服饰",
    price: 599,
    stock: 80,
    description: "防风防水面料，保暖舒适，时尚百搭",
    images: ["https://images.unsplash.com/photo-1551028919-3577fcdc4425?w=800&q=80"]
  }
];

// 新闻数据
export const sampleNews = [
  {
    id: 1,
    title: "起飞航空航天荣获2024年度优秀教育机构称号",
    date: "2024-12-20",
    author: "宣传部",
    description: "在近日举行的教育行业年度评选中，起飞航空航天凭借优质的教学服务和良好的口碑...",
    coverImage: "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=400&q=80",
    views: 3421
  },
  {
    id: 2,
    title: "2025年春季课程开始报名",
    date: "2024-12-15",
    author: "课程部",
    description: "新学期新课程，我们特别推出了无人机编程、航天科技等热门课程，快来报名吧！",
    coverImage: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=400&q=80",
    views: 5123
  }
];

// 导航菜单
export const navMenu = [
  { name: "首页", path: "/" },
  { name: "课程培训", path: "/courses" },
  { name: "科普中心", path: "/science" },
  { name: "赛事中心", path: "/competitions" },
  { name: "周边商城", path: "/shop" },
  { name: "新闻动态", path: "/news" },
  { name: "互动游戏", path: "/games" },
  { name: "后台管理", path: "/admin/pilots" }
];
