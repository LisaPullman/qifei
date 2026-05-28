import { useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Award, BadgeCheck, ChevronRight, Medal, Plane, Sparkles, Star, Trophy, Users } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

import liuQingPhoto from '../assets/qifei-fengcai/image1.jpeg';
import liBoPhoto from '../assets/qifei-fengcai/image2.jpeg';
import liHanxuPhoto from '../assets/qifei-fengcai/image3.jpeg';
import weiQiPhoto from '../assets/qifei-fengcai/image4.jpeg';
import taoBowenPhoto from '../assets/qifei-fengcai/image5.jpeg';
import wangZhiyuPhoto from '../assets/qifei-fengcai/image6.jpeg';
import zhuHangjiangPhoto from '../assets/qifei-fengcai/image7.jpeg';
import zhangYikePhoto from '../assets/qifei-fengcai/image8.jpeg';
import liXiangPhoto from '../assets/qifei-fengcai/image9.jpeg';
import caiJiaruiPhoto from '../assets/qifei-fengcai/image10.png';
import zhouHanmingPhoto from '../assets/qifei-fengcai/image11.jpeg';
import tongAnxinPhoto from '../assets/qifei-fengcai/image12.jpeg';
import yuChengyuePhoto from '../assets/qifei-fengcai/image13.png';
import liuSaningPhoto from '../assets/qifei-fengcai/image14.jpeg';

type ProfileCategory = '教练员' | '辅导员' | '运动员';

interface ProfileSection {
  title: string;
  items: string[];
}

interface Profile {
  id: string;
  name: string;
  title: string;
  category: ProfileCategory;
  photo: string;
  meta: string[];
  summary: string;
  highlights: string[];
  sections: ProfileSection[];
}

const filters: Array<'全部' | ProfileCategory> = ['全部', '教练员', '辅导员', '运动员'];

const profiles: Profile[] = [
  {
    id: 'liu-qing',
    name: '刘卿',
    title: '模拟飞行教练员',
    category: '教练员',
    photo: liuQingPhoto,
    meta: ['江苏起飞航空模拟飞行训练中心技术总监', '航空公司重型机机长', '高级裁判员'],
    summary: '现任江苏起飞航空模拟飞行训练中心技术总监，具备丰富的民航飞行与航空教育经验。',
    highlights: ['航空公司 CRM 教员资质', '中国模拟飞行教练员', '江苏省赛事副总裁判长'],
    sections: [
      {
        title: '职业资质与飞行经历',
        items: [
          '曾担任航空公司重型机机长，持有航空公司 CRM 教员资质，同时具备中国模拟飞行教练员、中国航协模拟飞行高级裁判员、民用无人机驾驶员等多项专业认证。',
          '在民航飞行生涯中，曾执飞两会包机、维和包机、朝觐包机等多项重大特殊任务，飞行经验丰富，专业能力过硬。',
        ],
      },
      {
        title: '航空教育与赛事执裁',
        items: [
          '自 2021 年起投身青少年模拟飞行教育事业，深耕教学一线，已培养出多名在省级、国家级模拟飞行赛事中获得冠亚季军的优秀选手。',
          '2023 年获得国家体育总局模拟飞行高级裁判员资质，并担任江苏省模拟飞行赛事检录裁判长。',
          '2024 年担任江苏省模拟飞行赛事技术裁判长，同时执裁全国青少年模拟飞行锦标赛民航项目、全国大学生模拟飞行赛事民航项目。',
          '2025 年升任江苏省模拟飞行赛事副总裁判长，是省内模拟飞行领域兼具教学与执裁经验的权威专家。',
        ],
      },
    ],
  },
  {
    id: 'li-bo',
    name: '李波',
    title: '模拟飞行教练员',
    category: '教练员',
    photo: liBoPhoto,
    meta: ['江苏起飞航空模拟飞行训练中心主任', '航空科普与国防教育组织者'],
    summary: '长期深耕航空科普、国防教育与模拟飞行研学领域，牵头组织各类主题研学及科普活动 2000 余场。',
    highlights: ['连续承办五届江苏省选拔赛', '培育 3000 余名青少年学员', '赛事组织与集训指导'],
    sections: [
      {
        title: '履职与办学实践',
        items: [
          '自 2021 年 8 月申请模拟飞行训练中心以来，严格遵照国家体育总局航管中心、中国航协全国模拟飞行服务平台各项规章制度，恪守行业规范，履职尽责、务实深耕。',
          '长期深耕航空科普、国防教育与模拟飞行研学领域，累计牵头组织开展各类主题研学及科普活动 2000 余场。',
        ],
      },
      {
        title: '赛事与人才培养',
        items: [
          '连续承办五届全国青少年模拟飞行锦标赛江苏省选拔赛，统筹赛事组织、集训指导与赛场保障全流程工作。',
          '从业至今，累计培育 3000 余名青少年学员参与全国性模拟飞行竞赛，学员均顺利取得官方资质认证及赛事荣誉证书。',
          '始终以点亮青少年航空梦想、培育新时代强国栋梁为初心使命，坚守“为国育才、为党育人”办学理念，助力低空经济产业人才储备与行业高质量发展。',
        ],
      },
    ],
  },
  {
    id: 'li-hanxu',
    name: '李函序',
    title: '模拟飞行教练员、高级裁判员',
    category: '教练员',
    photo: liHanxuPhoto,
    meta: ['江苏起飞航空模拟飞行训练中心', '航空英语资深授课教师', '国际化教学背景'],
    summary: '拥有荷兰、美国五年海外留学及工作履历，深耕青少年航空教育，擅长航空专业教材与定制化课件研发。',
    highlights: ['中国航协认证教练员', '高级裁判员', '航空解说口才裁判'],
    sections: [
      {
        title: '专业资质与从业背景',
        items: [
          '中国航协认证模拟飞行教练员、高级裁判员；航空英语资深授课教师；荷兰斯坦德大学国际酒店管理学士。',
          '拥有荷兰、美国五年海外留学及工作履历，先后就职于世界 500 强旗下美国波士顿州际酒店、上海瑞金洲际酒店，具备国际化视野与高端服务素养。',
          '持有国际 TESOL 青少年英语教师资格、中国小学英语教师资格、中国儿童戏剧教育教师资格、HOG 青少年英文戏剧教育培训师等多重专业教学认证。',
        ],
      },
      {
        title: '赛事履历与教学专长',
        items: [
          '2023 至 2025 年连续参与全国青少年模拟飞行锦标赛江苏省选拔赛及全国总决赛，全程担任航空解说口才裁判工作。',
          '深耕青少年航空教育领域多年，教学底蕴扎实、经验丰富；擅长自主研发航空专业教材、定制化教学课件。',
          '教学风格耐心细致、亲和力强，专注课堂教学深耕，用心服务每一位学员。',
        ],
      },
    ],
  },
  {
    id: 'wei-qi',
    name: '韦奇',
    title: '模拟飞行运动员',
    category: '运动员',
    photo: weiQiPhoto,
    meta: ['江苏起飞航空模拟飞行大队队委主席', '大队长', '2022-2025 省赛/国赛选手'],
    summary: '从四年级因《中国机长》埋下蓝天梦想，在系统训练中成长为兼具扎实功底与竞技实力的模拟飞行运动员。',
    highlights: ['连续两届国赛解说口才与永兴岛竞速冠军', '连续两届省选拔赛解说口才冠军', '航空文化传播使者'],
    sections: [
      {
        title: '航空启蒙与成长',
        items: [
          '与蓝天的缘分始于四年级，电影《中国机长》中民航人敬畏生命、敬畏规章、敬畏职责的精神让他对广袤蓝天产生向往，也坚定了投身航空事业的初心。',
          '进入江苏起飞航空航天科普国防教育基地系统学习模拟飞行技术后，从初识摇杆到熟练驾驭各类机型，从掌握基础飞行原理到攻克复杂气象条件下的高难度科目，数年来始终保持每日训练的自律习惯。',
        ],
      },
      {
        title: '赛事荣誉与社会职务',
        items: [
          '连续两届全国青少年模拟飞行锦标赛全国总决赛初中甲组解说口才、永兴岛竞速冠军。',
          '连续两届江苏省青少年模拟飞行选拔赛初中甲组解说口才冠军。',
          '荣幸当选为中国航空运动协会航空文化传播使者，2025 年 12 月经全国模拟飞行服务平台特批，已考取中国航协模拟飞行教练员资质。',
          '擅长用通俗易懂的语言解读专业航空知识，在科普活动和赛事解说中传播模拟飞行魅力。',
        ],
      },
      {
        title: '个人愿景',
        items: [
          '希望继续精进飞行技术，在国家级乃至国际赛事上为家乡、为祖国争得更多荣誉。',
          '参赛宣言：以梦为翼，逐梦蓝天；以技立身，以心传声。',
        ],
      },
    ],
  },
  {
    id: 'tao-bowen',
    name: '陶博文',
    title: '模拟飞行个人成长履历',
    category: '运动员',
    photo: taoBowenPhoto,
    meta: ['苏州工业园区西安交通大学附属初级中学', '队委副主席', '副大队长'],
    summary: '因《长空之王》理解航空事业背后的责任与担当，从航空科普学习走向省赛、国赛舞台。',
    highlights: ['2025 国赛四枚银牌', '初教六项目省赛第一名', '解说口才多次获奖'],
    sections: [
      {
        title: '航空启蒙与成长',
        items: [
          '航空梦想源自航空励志影片《长空之王》。影片中试飞员不惧艰险、逐梦蓝天、守护祖国领空的精神，让他读懂航空事业背后的责任、担当与奉献。',
          '进入江苏起飞航空航天科普国防教育基地后，从零开始学习航空理论、飞行规则、仪表判读、特情处置等专业知识，坚持实操训练，逐步完成从飞行小白到赛事选手的蜕变。',
          '如今能够熟练完成固定翼飞机全流程飞行操作，精准完成各类特技航线飞行，从容应对多种飞行特情。',
        ],
      },
      {
        title: '赛事历练与荣誉',
        items: [
          '2023 年江苏省青少年模拟飞行赛事荣获朗利特项目三等奖、滕伯尔霍夫项目三等奖；全国青少年模拟飞行锦标赛荣获朗利特项目三等奖、滕伯尔霍夫项目三等奖。',
          '2024 年江苏省赛事斩获朗利特项目第二名、本场起落项目第一名、解说口才项目第二名；全国赛事荣获朗利特项目第三名；江苏省航空体育赛事荣获无动力飞行项目第一名。',
          '2025 年江苏省赛事荣获朗利特项目第三名、初教六项目第一名、解说口才项目第二名；全国总决赛斩获初教六项目第二名、朗利特项目第二名、飞跃永兴岛第二名、初中甲组团体第二名，共荣获四枚银牌。',
        ],
      },
      {
        title: '未来展望',
        items: [
          '逐梦蓝天，初心不改；航空报国，矢志不渝。未来将继续保持热爱、沉淀经验、补齐短板，在赛事中全力以赴、不断突破自我。',
        ],
      },
    ],
  },
  {
    id: 'wang-zhiyu',
    name: '王智宇',
    title: '模拟飞行运动员',
    category: '运动员',
    photo: wangZhiyuPhoto,
    meta: ['江苏起飞航空训练中心飞行班学员', '八年级', '一中队中队长'],
    summary: '2023 年加入起飞航空飞行班启蒙级学习，2024 年通过中国航协模拟飞行技术水平从启蒙级到二级考评认证。',
    highlights: ['2023 省选拔赛一等奖', '2025 省选拔赛金牌', '多项全国赛事一等奖'],
    sections: [
      {
        title: '简历概况',
        items: [
          '王智宇，男，2012 年 5 月出生，现就读于昆山开发区实验学校初中部八年级。',
          '2023 年 11 月 11 日正式加入起飞航空飞行班启蒙级学习，并在 2024 年 8 月 24 日顺利通过中国航协模拟飞行技术水平从启蒙级到二级考评认证。',
          '现任江苏起飞航空模拟飞行大队队委副主席，起飞航空模拟飞行大队一中队中队长。',
        ],
      },
      {
        title: '经历荣誉',
        items: [
          '2023 年第十四届全国青少年模拟飞行锦标赛江苏省选拔赛，荣获小学男子组趣味竞速飞行一等奖。',
          '2024 年第十五届全国青少年模拟飞行锦标赛全国赛，荣获小学男子甲组 Y 特技竞速飞行一等奖第九名、趣味竞速飞行三等奖、解说口才三等奖。',
          '2024 年江苏省青少年模拟飞行锦标赛，荣获初中男子甲组山水城林气柱竞赛一等奖、固定翼 Y 穿越气柱二等奖。',
          '2025 年“起飞杯”第十六届全国青少年模拟飞行锦标赛江苏省选拔赛，荣获初中甲组 Y 特技竞速一等奖金牌、解说口才二等奖铜牌、初教六起落航线三等奖铜牌。',
          '2025 年第十六届全国青少年模拟飞行锦标赛，荣获初中甲组 Y 特技竞速第 12 名一等奖、特技飞行竞速永兴岛第 16 名二等奖。',
          '2025 年“爱运动，爱飞行”模拟飞行全民打榜赛，荣获中学组 Y 特技竞速一等奖、趣味竞速飞行二等奖、Z 本场五边争霸赛一等奖。',
        ],
      },
    ],
  },
  {
    id: 'zhu-hangjiang',
    name: '朱航江',
    title: '模拟飞行个人成长履历',
    category: '运动员',
    photo: zhuHangjiangPhoto,
    meta: ['星海初级中学初一年级', '飞行班优秀学员', '一中队副中队长'],
    summary: '自 2023 年 10 月加入起飞航空青少年模拟飞行班，从零基础入门成长为国家级金牌选手。',
    highlights: ['2025 国赛飞越永兴岛全国第一名金牌', '省赛个人金牌、银牌', '备战 2026 省赛与国赛'],
    sections: [
      {
        title: '学习成长概述',
        items: [
          '自 2023 年 10 月起正式加入起飞航空青少年模拟飞行班，开启航空逐梦之路。',
          '踏入飞行课堂以来，始终保持热忱初心与严谨认真的训练态度，紧跟专业教学节奏，深耕航空理论知识、打磨飞行实操技能。',
        ],
      },
      {
        title: '赛事成长与荣誉',
        items: [
          '2024 年初次登上全国赛事舞台，凭借稳定操控技术和良好赛场心态，在全国青少年模拟飞行锦标赛中斩获小学乙组两项一等奖。',
          '2025 年在江苏省青少年模拟飞行锦标赛中斩获小学组个人金牌、银牌各一枚。',
          '征战全国青少年模拟飞行锦标赛，夺得小学男子甲组飞越永兴岛全国一等奖第一名金牌，站上国家级赛事最高领奖台。',
          '现阶段持续深耕专项训练，全力备战 2026 年省级模拟飞行选拔赛，蓄力冲击全国总决赛更高成绩。',
        ],
      },
    ],
  },
  {
    id: 'zhang-yike',
    name: '张壹科',
    title: '模拟飞行运动员',
    category: '运动员',
    photo: zhangYikePhoto,
    meta: ['南京师范大学相城实验小学二(3)班', '江苏起飞航空飞行 3 班优秀学员', '3 班中队长'],
    summary: '2025 年通过航空科普体验接触模拟飞行后坚持系统训练，已累计获得省级、国家级模拟飞行赛事奖项 8 项。',
    highlights: ['红牛趣味竞速一等奖', '滕伯尔霍夫陆地争霸赛一等奖', '模拟飞行技能一级'],
    sections: [
      {
        title: '个人介绍',
        items: [
          '张壹科，男，9 岁，南京师范大学相城实验小学二(3)班学生，江苏起飞航空飞行 3 班优秀学员。',
          '航空运动爱好者，2025 年通过航空科普体验接触模拟飞行后坚持系统训练，擅长红牛趣味竞速、滕伯尔霍夫飞行、Y 特技竞速飞行等项目。',
          '具备良好的规则意识、团队协作能力与抗压能力，目标深耕航空运动领域，持续提升飞行相关专业能力。',
        ],
      },
      {
        title: '学习经历与荣誉',
        items: [
          '2025 年 2 月通过航空科普体验接触模拟飞行，保持每周不少于 90 分钟的常态化训练，熟练掌握多类模拟飞行项目操作规范。',
          '2025 年全国模拟飞行线上打榜赛，荣获红牛趣味竞速飞行一等奖、滕伯尔霍夫陆地争霸赛一等奖、Y 特技竞速飞行一等奖。',
          '2025 年江苏省青少年模拟飞行锦标赛，荣获红牛趣味竞速一等奖第 6 名、五边起落飞行优胜奖。',
          '2025 年全国青少年模拟飞行锦标赛国赛，荣获红牛趣味竞速飞行二等奖、滕伯尔霍夫陆地争霸赛三等奖。',
          '2025 年全国青少年模拟飞行锦标赛省赛，荣获红牛趣味竞速飞行二等奖、滕伯尔霍夫陆地争霸赛三等奖、解说口才优胜奖。',
        ],
      },
    ],
  },
  {
    id: 'li-xiang',
    name: '李祥',
    title: '星海小学模拟飞行社团优秀辅导员',
    category: '辅导员',
    photo: liXiangPhoto,
    meta: ['中国航协青少年航校苏州工业园区星海小学', '模拟飞行社团指导老师'],
    summary: '自 2022 年星海小学开展模拟飞行教学活动至今，长期负责模拟飞行相关工作，全力打造学校航空爱国教育品牌。',
    highlights: ['连续四年带队摘金夺银', '多项优秀指导教师称号', '航空爱国教育领航品牌'],
    sections: [
      {
        title: '辅导员简介',
        items: [
          '自 2022 年星海小学开展模拟飞行教学活动至今，一直负责模拟飞行相关工作，长期担任模拟飞行社团指导老师。',
          '从模拟飞行社团开班，到申报全国青少年航校；从负责日常教学，到组织学生训练并参加省赛国赛；从社团招生报名和遴选，到开展航空爱国教育活动，始终兢兢业业、事无巨细。',
          '连续四年带领学生在江苏省青少年模拟飞行大赛中摘金夺银，辅导学生在全国青少年模拟飞行大赛中勇拔头筹，获得多项优秀指导教师称号。',
          '让星海学子在学习国防科技知识的同时，提高模拟飞行技能，加强爱国主义教育，激发保卫祖国的爱国情怀和使命感。',
        ],
      },
    ],
  },
  {
    id: 'cai-jiarui',
    name: '蔡佳睿',
    title: '模拟飞行运动员',
    category: '运动员',
    photo: caiJiaruiPhoto,
    meta: ['星海小学六年级', '模拟飞行大队大队长', '二中队中队长'],
    summary: '航空天赋优异、训练态度踏实专注，在竞速飞行、特技航线、海上争霸、航空解说口才等项目全面发展。',
    highlights: ['2025 省赛趣味竞速全省第一名金牌', '2025 国赛飞越永兴岛全国第三名铜牌', '全国线上打榜赛全国第一名金牌'],
    sections: [
      {
        title: '个人基本介绍',
        items: [
          '蔡佳睿，苏州工业园区星海小学六年级学生，现任中国航协青少年航校苏州工业园区星海小学模拟飞行大队大队长，江苏起飞航空模拟飞行大队二中队中队长。',
          '航空天赋优异，专业领悟能力突出，对航空航天事业抱有极高热忱。日常训练踏实专注、勤勉自律，具备极强抗压能力与顽强拼搏精神。',
          '胸怀航空报国理想，未来希望考取飞行相关专业，成为一名优秀的战斗机飞行员。',
        ],
      },
      {
        title: '赛事成长与荣誉',
        items: [
          '2024 年全国青少年模拟飞行锦标赛江苏省选拔赛，荣获小学男子乙组趣味竞速飞行一等奖、腾博尔霍夫陆地争霸赛一等奖。',
          '2024 年全国总决赛，荣获小学男子乙组趣味竞速飞行一等奖、腾博尔霍夫陆地争霸赛一等奖。',
          '2025 年江苏省选拔赛，荣获小学男子甲组趣味竞速飞行一等奖全省第一名金牌、腾博尔霍夫陆地争霸赛二等奖、航空解说口才一等奖全省第二名银牌。',
          '2025 年全国总决赛，荣获小学男子甲组飞越永兴岛一等奖全国第三名铜牌、趣味竞速飞行一等奖、腾博尔霍夫陆地争霸赛一等奖。',
          '2025 年江苏省青少年模拟飞行锦标赛荣获小学男子甲组趣味竞速飞行一等奖全省第一名金牌；全国模拟飞行打榜赛第三阶段荣获小学组伊斯坦布尔海上争霸赛一等奖全国第一名金牌。',
        ],
      },
    ],
  },
  {
    id: 'zhou-hanming',
    name: '周翰明',
    title: '模拟飞行运动员',
    category: '运动员',
    photo: zhouHanmingPhoto,
    meta: ['星海小学六年级', '模拟飞行社团副大队长', '一中队副中队长'],
    summary: '三年级暑假参加起飞航空航天科普国防教育，从四年级开始坚持社团与系统训练，至今已有三年。',
    highlights: ['2024 国赛三项二等奖', '2025 国赛永兴岛一等奖', '航空文化传播使者'],
    sections: [
      {
        title: '航空启蒙与成长',
        items: [
          '三年级暑假报名参加起飞航空组织的航空航天科普国防教育，在心里种下飞向蓝天的种子。',
          '从四年级开始，每周一参加星海小学模拟飞行社团活动，每周六坚持学习江苏起飞航空模拟飞行训练中心的系统模拟飞行技能，至今已有三年。',
        ],
      },
      {
        title: '核心赛事荣誉',
        items: [
          '2024 年第十五届全国青少年模拟飞行锦标赛，荣获小学男子乙组解说口才二等奖、趣味竞速飞行二等奖、Y 特技竞速二等奖。',
          '2025 年第十六届全国青少年模拟飞行锦标赛总决赛，荣获特技飞行竞速永兴岛体验项目小学男子甲组一等奖第 8 名、趣味竞速飞行二等奖、解说口才三等奖以及中国航协航空文化传播使者。',
          '参加全国赛事磨炼了专注力、细心沉稳和临场应变能力，也让他懂得严谨自律、敬畏飞行。',
        ],
      },
      {
        title: '个人愿景',
        items: [
          '作为起飞航空飞行班队委常委、中队干部，常参与航空科普活动，展示模拟飞行魅力。',
          '参赛宣言：执杆逐空，驭风起航！',
        ],
      },
    ],
  },
  {
    id: 'tong-anxin',
    name: '童安昕',
    title: '模拟飞行运动员',
    category: '运动员',
    photo: tongAnxinPhoto,
    meta: ['星海小学五年级', '学校模拟飞行社团副大队长', '二中队副中队长'],
    summary: '2023 年开始接触模拟飞行，逐渐爱上这项集专注力、反应力与空间思维于一体的运动。',
    highlights: ['2024 国赛趣味竞速铜牌', '2025 省赛趣味竞速第二名', '山水城林竞赛一等奖'],
    sections: [
      {
        title: '获奖情况',
        items: [
          '2025 年第十六届全国青少年模拟飞行锦标赛，荣获趣味竞速飞行小学女子甲组三等奖第 15 名、滕布尔霍夫之旅挑战赛优胜奖。',
          '2025 年第十六届江苏省青少年模拟飞行锦标赛，荣获趣味竞速飞行小学女子甲组一等奖第 2 名、滕布尔霍夫之旅挑战赛小学女子甲组三等奖第 12 名。',
          '2024 年第十五届全国青少年模拟飞行锦标赛，荣获趣味竞速飞行小学女子乙组一等奖第 3 名铜牌、滕布尔霍夫之旅挑战赛二等奖第 16 名、解说口才三等奖。',
          '2024 年江苏省青少年模拟飞行锦标赛，荣获山水城林成绩筑竞赛一等奖。',
        ],
      },
      {
        title: '个人感悟',
        items: [
          '在一次次训练和比赛中，学会沉着应对突发状况，在高速操作中保持冷静，也懂得团队协作和永不放弃的重要性。',
          '从省赛到国赛，从最初的紧张不安到后来的从容自信，不仅收获成绩和荣誉，更收获面对挑战的勇气和不断突破自我的快乐。',
          '未来会继续带着对蓝天的向往认真训练，争取在模拟飞行的道路上飞得更高、更远。',
        ],
      },
    ],
  },
  {
    id: 'yu-chengyue',
    name: '郁承玥',
    title: '模拟飞行成长个人履历',
    category: '运动员',
    photo: yuChengyuePhoto,
    meta: ['星海小学六年级', '模拟飞行社团副大队长', '沉稳专注、细心自律'],
    summary: '热爱航空航天，空间逻辑思维突出，能够科学平衡文化课学习与模拟飞行专项训练。',
    highlights: ['2025 国赛 Y 特技竞速银牌', '线上打榜赛三项一等奖', '江苏省赛事银牌'],
    sections: [
      {
        title: '基本信息与学习成果',
        items: [
          '郁承玥，女，小学六年级，就读于苏州工业园区星海小学，担任模拟飞行社团副大队长。',
          '性格沉稳专注、细心自律、大方有礼、抗压能力强；热爱航空航天，空间逻辑思维突出，做事严谨有韧劲。',
          '在校品行端正、学习态度认真踏实，各科成绩始终稳居班级前列，能够科学平衡文化课学习与模拟飞行专项训练。',
          '课余主动阅读航空航天科普书籍，系统积累飞行原理、航空常识等专业知识，多次荣获校级优秀四叶草志愿者、劳动之星、英语之星、语文之星、数学之星、科创小达人、十佳星海娃等荣誉称号。',
        ],
      },
      {
        title: '竞赛获奖荣誉',
        items: [
          '第十五届全国青少年模拟飞行锦标赛江苏省选拔赛，荣获腾博尔霍夫三等奖、趣味竞速飞行三等奖。',
          '第十五届全国青少年模拟飞行锦标赛总决赛，荣获腾博尔霍夫三等奖、趣味竞速飞行三等奖。',
          '2024 年江苏省青少年模拟飞行锦标赛，荣获山水成林气柱竞赛一等奖。',
          '第十六届全国青少年模拟飞行锦标赛江苏省选拔赛，荣获趣味竞速飞行二等奖、Y 特技竞速二等奖。',
          '第十六届全国青少年模拟飞行锦标赛总决赛，荣获趣味竞速飞行三等奖、Y 特技竞速二等奖银牌。',
          '全国模拟飞行互动体验嘉年华中国模拟飞行全民线上打榜赛，荣获腾博尔霍夫一等奖、趣味竞速飞行一等奖、Y 特技竞速一等奖。',
          '2025 年江苏省青少年模拟飞行锦标赛，荣获 Y 特技竞速飞行一等奖银牌。',
        ],
      },
      {
        title: '个人自述',
        items: [
          '从小深深热爱祖国蓝天与航空航天事业，自接触模拟飞行项目后，便坚持刻苦训练、反复复盘每一个飞行细节。',
          '熟练掌握航线飞行、仪表判读、姿态控制、特技飞行及空中特情处置等专业技能。今后会继续心怀航空梦想，脚踏实地勤学善思。',
        ],
      },
    ],
  },
  {
    id: 'liu-saning',
    name: '刘飒宁',
    title: '模拟飞行运动员',
    category: '运动员',
    photo: liuSaningPhoto,
    meta: ['星海小学五年级', '模拟飞行社团副大队长', '国家级赛事参赛选手'],
    summary: '优秀青少年航空科创爱好者，具备扎实航空理论基础、优秀空间感知能力、精准飞行操控技术与稳定赛场心理素质。',
    highlights: ['2025 省选拔赛 Y 特技竞速冠军', '解说口才省赛银牌', '全国总决赛一等奖'],
    sections: [
      {
        title: '个人简介',
        items: [
          '刘飒宁，就读于星海小学五年级，担任模拟飞行社团副大队长，是优秀青少年航空科创爱好者、国家级模拟飞行赛事参赛选手。',
          '自接触航空模拟飞行项目以来，始终怀揣航空报国理想，勤学苦练、潜心钻研，具备扎实航空理论基础、优秀空间感知能力、精准飞行操控技术与稳定赛场心理素质。',
          '多次代表地区征战省级、国家级青少年模拟飞行顶级赛事，赛场作风沉稳坚韧、敢打敢拼，综合素质突出。',
        ],
      },
      {
        title: '学习成长经历',
        items: [
          '自幼热爱航空航天知识，心怀蓝天梦想，主动投身青少年模拟飞行专项训练，系统掌握航空基础理论、飞行操作原理、赛事飞行规则、模拟飞行系统软件操作、特技飞行技巧等专业内容。',
          '日常训练高度自律、专注刻苦，反复打磨基础飞行、航线飞行、特技竞速、精准起降等核心科目，不断纠正飞行细节、优化飞行轨迹、提升操作精度。',
          '2025 年起正式征战省级、全国顶级青少年模拟飞行赛事，在强手云集的赛场中稳定发挥、屡创佳绩，目前持续备战 2026 年省级、国家级模拟飞行锦标赛。',
        ],
      },
      {
        title: '赛事参赛荣誉',
        items: [
          '2024 年 12 月，初学模拟飞行三个月后参加江苏省青少年模拟飞行锦标赛，荣获小学女子组第三名铜牌。',
          '2025 年 7 月第十六届全国青少年模拟飞行锦标赛江苏省选拔赛，荣获 Y 特技竞速小学女子乙组一等奖金牌、全省第一名冠军；趣味竞速飞行一等奖铜牌、全省第三名；解说口才一等奖银牌、全省第二名。',
          '2025 年 7 月底参加第十六届全国青少年模拟飞行锦标赛全国总决赛，荣获 Y 特技竞速小学女子乙组全国一等奖全国第四名，趣味竞速飞行全国二等奖全国第九名。',
        ],
      },
      {
        title: '未来展望',
        items: [
          '将继续保持热忱与初心，深耕模拟飞行专业技能，夯实航空理论基础，持续备战更高规格赛事。',
          '未来希望像爸爸一样成长为一名空军女飞行员，驾驶战鹰守护祖国蓝天。',
        ],
      },
    ],
  },
];

const Qifeibao = () => {
  const { t } = useLanguage();
  const [activeFilter, setActiveFilter] = useState<'全部' | ProfileCategory>('全部');
  const [selectedId, setSelectedId] = useState(profiles[0].id);
  const detailRef = useRef<HTMLElement | null>(null);

  const selectedProfile = profiles.find((profile) => profile.id === selectedId) ?? profiles[0];
  const filteredProfiles = useMemo(
    () => profiles.filter((profile) => activeFilter === '全部' || profile.category === activeFilter),
    [activeFilter]
  );

  const counts = useMemo(() => ({
    all: profiles.length,
    coaches: profiles.filter((profile) => profile.category === '教练员').length,
    advisors: profiles.filter((profile) => profile.category === '辅导员').length,
    athletes: profiles.filter((profile) => profile.category === '运动员').length,
  }), []);

  const handleSelect = (id: string) => {
    setSelectedId(id);
    window.requestAnimationFrame(() => {
      detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const handleFilter = (filter: '全部' | ProfileCategory) => {
    setActiveFilter(filter);
    const firstMatch = profiles.find((profile) => filter === '全部' || profile.category === filter);
    if (firstMatch) {
      setSelectedId(firstMatch.id);
    }
  };

  return (
    <div className="min-h-screen pt-24 md:pt-36 pb-20 md:pb-24 px-4 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(135deg,rgba(11,16,36,0.96)_0%,rgba(19,38,74,0.9)_45%,rgba(13,20,41,0.98)_100%)]" />
      <div className="absolute inset-0 pointer-events-none opacity-[0.08] bg-[linear-gradient(rgba(255,255,255,0.7)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.7)_1px,transparent_1px)] bg-[size:42px_42px]" />

      <div className="container mx-auto max-w-7xl relative z-10">
        <section className="grid lg:grid-cols-[1.05fr_0.95fr] gap-8 lg:gap-12 items-center lg:min-h-[calc(100vh-9rem)] pt-4 lg:pt-0 pb-10 md:pb-14">
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/15 bg-white/8 text-sm text-cyan-100 mb-7">
              <Sparkles className="w-4 h-4 text-[#ff9ab3]" />
              <span>{t('江苏起飞航空模拟飞行训练中心', 'Jiangsu Qifei Aviation Simulation Training Center')}</span>
            </div>

            <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl font-bold leading-tight mb-5 md:mb-6">
              <span className="gradient-text">{t('起飞风采', 'Qifei Profiles')}</span>
            </h1>

            <p className="text-base md:text-xl text-gray-200 leading-7 md:leading-8 max-w-3xl mb-8 md:mb-10">
              {t(
                '汇集优秀教练员、辅导员与青少年模拟飞行运动员的成长履历，呈现从航空启蒙、系统训练到省级与国家级赛场突破的起飞力量。',
                'A curated showcase of Qifei coaches, advisors, and young simulation-flight athletes.'
              )}
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-3xl">
              {[
                { label: '风采人物', value: counts.all, icon: Users },
                { label: '教练员', value: counts.coaches, icon: BadgeCheck },
                { label: '辅导员', value: counts.advisors, icon: Star },
                { label: '运动员', value: counts.athletes, icon: Trophy },
              ].map((stat) => (
              <div key={stat.label} className="border border-white/12 bg-white/[0.06] px-4 py-4 md:py-5 rounded-lg">
                  <stat.icon className="w-5 h-5 text-[#50d1ff] mb-3" />
                  <div className="text-2xl md:text-3xl font-bold text-white leading-none">{stat.value}</div>
                  <div className="text-sm text-gray-400 mt-2">{stat.label}</div>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 34 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.1 }}
            className="relative"
          >
            <div className="relative aspect-[4/5] max-h-[520px] lg:max-h-[680px] overflow-hidden rounded-lg border border-white/15 bg-white/8 shadow-2xl">
              <img src={selectedProfile.photo} alt={selectedProfile.name} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#071024] via-[#071024]/18 to-transparent" />
              <div className="absolute left-0 right-0 bottom-0 p-6 md:p-8">
                <div className="inline-flex items-center gap-2 rounded-full bg-white/12 border border-white/20 px-4 py-2 text-sm text-white mb-4 backdrop-blur-xl">
                  <Plane className="w-4 h-4 text-[#50d1ff]" />
                  <span>{selectedProfile.category}</span>
                </div>
                <h2 className="text-4xl md:text-5xl font-bold text-white mb-3">{selectedProfile.name}</h2>
                <p className="text-lg text-gray-200">{selectedProfile.title}</p>
              </div>
            </div>
          </motion.div>
        </section>

        <section ref={detailRef} className="py-10 md:py-14 scroll-mt-28">
          <div className="grid lg:grid-cols-[0.8fr_1.2fr] gap-8 lg:gap-10 items-start">
            <motion.div
              key={selectedProfile.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="lg:sticky lg:top-28"
            >
              <div className="overflow-hidden rounded-lg border border-white/15 bg-white/[0.06] shadow-xl">
                <div className="aspect-[16/13] overflow-hidden">
                  <img src={selectedProfile.photo} alt={selectedProfile.name} className="w-full h-full object-cover" />
                </div>
                <div className="p-6">
                  <div className="flex items-center gap-2 text-sm text-[#50d1ff] mb-3">
                    <Medal className="w-4 h-4" />
                    <span>{selectedProfile.category}</span>
                  </div>
                  <h2 className="text-3xl font-bold text-white mb-2">{selectedProfile.name}</h2>
                  <p className="text-gray-300 mb-5">{selectedProfile.title}</p>
                  <div className="space-y-2">
                    {selectedProfile.meta.map((item) => (
                      <div key={item} className="flex gap-2 text-sm text-gray-300">
                        <BadgeCheck className="w-4 h-4 shrink-0 text-[#ff9ab3] mt-0.5" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              key={`${selectedProfile.id}-detail`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.05 }}
              className="border border-white/15 bg-white/[0.06] rounded-lg p-6 md:p-8"
            >
              <div className="flex items-center gap-3 text-sm text-gray-400 mb-4">
                <Award className="w-5 h-5 text-[#ff7a45]" />
                <span>{t('人物履历', 'Profile')}</span>
              </div>
              <h3 className="text-3xl md:text-4xl font-bold text-white mb-4">{selectedProfile.name}</h3>
              <p className="text-lg text-gray-200 leading-8 mb-8">{selectedProfile.summary}</p>

              <div className="grid sm:grid-cols-3 gap-3 mb-8">
                {selectedProfile.highlights.map((highlight) => (
                  <div key={highlight} className="rounded-lg border border-white/12 bg-[#0b1024]/45 px-4 py-4">
                    <Star className="w-4 h-4 text-[#ff9ab3] mb-3" />
                    <p className="text-sm text-gray-200 leading-6">{highlight}</p>
                  </div>
                ))}
              </div>

              <div className="space-y-8">
                {selectedProfile.sections.map((section) => (
                  <section key={section.title}>
                    <h4 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                      <span className="w-1.5 h-5 rounded-full bg-[#50d1ff]" />
                      {section.title}
                    </h4>
                    <div className="space-y-3">
                      {section.items.map((item) => (
                        <p key={item} className="text-gray-300 leading-8 break-words">
                          {item}
                        </p>
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        <section className="py-10 md:py-14">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-8">
            <div>
              <div className="text-sm tracking-[0.28em] text-[#50d1ff] mb-3">QIFEI HONORS</div>
              <h2 className="text-3xl md:text-4xl font-bold text-white">{t('风采名录', 'People Directory')}</h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {filters.map((filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => handleFilter(filter)}
                  className={`px-5 py-2.5 rounded-full border text-sm font-medium transition-all ${
                    activeFilter === filter
                      ? 'bg-[#50d1ff] text-[#071024] border-[#50d1ff]'
                      : 'border-white/15 bg-white/[0.06] text-gray-300 hover:text-white hover:border-white/30'
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredProfiles.map((profile, index) => (
              <motion.button
                key={profile.id}
                type="button"
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-80px' }}
                transition={{ duration: 0.35, delay: Math.min(index * 0.03, 0.24) }}
                onClick={() => handleSelect(profile.id)}
                className={`group text-left overflow-hidden rounded-lg border bg-white/[0.055] transition-all hover:-translate-y-1 hover:bg-white/[0.09] ${
                  selectedProfile.id === profile.id ? 'border-[#50d1ff]/70 shadow-[0_0_0_1px_rgba(80,209,255,0.25)]' : 'border-white/12'
                }`}
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#101a35]">
                  <img
                    src={profile.photo}
                    alt={profile.name}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-5">
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <span className="text-xs text-[#50d1ff] border border-[#50d1ff]/30 rounded-full px-3 py-1">{profile.category}</span>
                    <ChevronRight className="w-4 h-4 text-gray-500 group-hover:text-white transition-colors" />
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-1">{profile.name}</h3>
                  <p className="text-sm text-gray-400 min-h-[2.5rem]">{profile.title}</p>
                  <p className="mt-4 text-sm text-gray-300 leading-6 line-clamp-3">{profile.summary}</p>
                </div>
              </motion.button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Qifeibao;
