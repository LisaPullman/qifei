import { useState } from 'react';
import { MapPin, Currency, Clock, Users, Briefcase, Building, Heart, Send } from 'lucide-react';
import Breadcrumb from '../components/Breadcrumb';

const Careers = () => {
  const [selectedDepartment, setSelectedDepartment] = useState('ALL');
  const [selectedLocation, setSelectedLocation] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  const departments = [
    { id: 'ALL', name: '全部部门' },
    { id: 'teaching', name: '教学部' },
    { id: 'research', name: '研发部' },
    { id: 'marketing', name: '市场部' },
    { id: 'operations', name: '运营部' },
    { id: 'admin', name: '行政部' }
  ];

  const locations = [
    { id: 'ALL', name: '全部地点' },
    { id: 'beijing', name: '北京' },
    { id: 'shanghai', name: '上海' },
    { id: 'shenzhen', name: '深圳' },
    { id: 'chengdu', name: '成都' },
    { id: 'remote', name: '远程' }
  ];

  const jobs = [
    {
      id: 1,
      title: '航空航天课程讲师',
      department: 'teaching',
      location: 'beijing',
      type: '全职',
      salary: '15K-25K',
      experience: '3-5年',
      description: '负责青少年航空航天课程的教学与研发，带领学生完成实践项目。',
      requirements: [
        '航空航天相关专业本科及以上学历',
        '3年以上教学或相关工作经验',
        '热爱教育事业，善于与青少年沟通',
        '具备扎实的专业知识和实践能力'
      ],
      benefits: ['五险一金', '带薪年假', '节日福利', '培训机会', '子女免费课程']
    },
    {
      id: 2,
      title: '课程研发工程师',
      department: 'research',
      location: 'beijing',
      type: '全职',
      salary: '20K-35K',
      experience: '3-5年',
      description: '负责航空航天课程体系的研发与优化，开发教学教具和实验项目。',
      requirements: [
        '航空航天或教育技术相关专业',
        '有课程开发经验者优先',
        '熟悉青少年认知特点',
        '具备良好的文字表达能力'
      ],
      benefits: ['五险一金', '带薪年假', '节日福利', '股票期权', '弹性工作']
    },
    {
      id: 3,
      title: '新媒体运营专员',
      department: 'marketing',
      location: 'shanghai',
      type: '全职',
      salary: '10K-18K',
      experience: '1-3年',
      description: '负责公司新媒体平台的运营管理，策划并执行营销活动。',
      requirements: [
        '本科及以上学历，市场营销相关专业优先',
        '熟悉微信、抖音、小红书等平台',
        '具备良好的文案撰写能力',
        '有教育行业经验者优先'
      ],
      benefits: ['五险一金', '带薪年假', '节日福利', '绩效奖金', '团建活动']
    },
    {
      id: 4,
      title: '教学督导',
      department: 'teaching',
      location: 'shenzhen',
      type: '全职',
      salary: '12K-20K',
      experience: '2-4年',
      description: '负责教学质量监控与教师培训，确保教学效果的持续提升。',
      requirements: [
        '教育学或相关专业本科及以上学历',
        '2年以上教学管理经验',
        '具备良好的沟通协调能力',
        '熟悉教学质量管理方法'
      ],
      benefits: ['五险一金', '带薪年假', '节日福利', '住房补贴', '定期体检']
    },
    {
      id: 5,
      title: '视频剪辑师',
      department: 'marketing',
      location: 'remote',
      type: '兼职',
      salary: '200-400元/小时',
      experience: '1-3年',
      description: '负责课程视频、宣传视频的剪辑制作，确保视频质量。',
      requirements: [
        '熟练使用Premiere、AE等剪辑软件',
        '有教育视频制作经验者优先',
        '具备良好的审美能力',
        '能按时交付高质量作品'
      ],
      benefits: ['灵活工作时间', '项目奖金', '作品署名权', '技能培训']
    },
    {
      id: 6,
      title: 'Python编程讲师',
      department: 'teaching',
      location: 'chengdu',
      type: '全职',
      salary: '15K-25K',
      experience: '2-4年',
      description: '负责Python编程课程的教学，培养学生的编程思维和实践能力。',
      requirements: [
        '计算机相关专业本科及以上学历',
        '2年以上Python教学经验',
        '熟悉青少年编程教育',
        '有项目开发经验者优先'
      ],
      benefits: ['五险一金', '带薪年假', '节日福利', '培训机会', '子女免费课程']
    }
  ];

  const filteredJobs = jobs.filter(job => {
    const matchesDepartment = selectedDepartment === 'ALL' || job.department === selectedDepartment;
    const matchesLocation = selectedLocation === 'ALL' || job.location === selectedLocation;
    const matchesSearch = job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         job.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesDepartment && matchesLocation && matchesSearch;
  });

  const companyCulture = [
    { icon: <Heart className="w-8 h-8" />, title: '关爱员工', desc: '注重员工成长与福利' },
    { icon: <Users className="w-8 h-8" />, title: '团队协作', desc: '开放包容的工作氛围' },
    { icon: <Briefcase className="w-8 h-8" />, title: '职业发展', desc: '清晰的晋升发展路径' },
    { icon: <Building className="w-8 h-8" />, title: '创新平台', desc: '鼓励创新与尝试' }
  ];

  const getDepartmentName = (deptId: string) => {
    return departments.find(d => d.id === deptId)?.name || deptId;
  };

  const getLocationName = (locId: string) => {
    return locations.find(l => l.id === locId)?.name || locId;
  };

  return (
    <div className="min-h-screen">
      <Breadcrumb
        title="加入我们"
        description="与我们一起，培养未来的航空航天人才"
      />

      <div className="container mx-auto px-4 py-12">
        {/* Hero Section */}
        <div className="text-center mb-16 scroll-reveal">
          <div className="flex justify-center mb-6">
            <div className="w-20 h-20 flex items-center justify-center bg-gradient-to-br from-cyan-400 to-purple-500 rounded-2xl">
              <Briefcase className="w-10 h-10 text-white" />
            </div>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="gradient-text">加入江苏起飞航空模拟飞行训练中心</span>
          </h1>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            我们正在寻找充满激情、热爱教育的伙伴，一起为青少年的航空航天梦想助力
          </p>
        </div>

        {/* Company Culture */}
        <section className="mb-20">
          <h2 className="text-3xl font-bold text-center mb-12">
            <span className="gradient-text">为什么选择我们</span>
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {companyCulture.map((item, index) => (
              <div
                key={index}
                className="glass-effect rounded-2xl p-6 text-center scroll-reveal"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="flex justify-center mb-4">
                  <div className="w-16 h-16 flex items-center justify-center bg-cyan-400/10 rounded-xl">
                    <div className="text-cyan-400">{item.icon}</div>
                  </div>
                </div>
                <h3 className="text-lg font-semibold mb-2 text-white">{item.title}</h3>
                <p className="text-gray-400 text-sm">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Search and Filter */}
        <section className="glass-effect rounded-2xl p-6 mb-12">
          <div className="grid md:grid-cols-3 gap-4">
            <div className="relative">
              <input
                type="text"
                placeholder="搜索职位..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-3 bg-white/5 border border-gray-700 rounded-xl focus:outline-none focus:border-cyan-400 text-white placeholder-gray-500"
              />
            </div>
            <select
              value={selectedDepartment}
              onChange={(e) => setSelectedDepartment(e.target.value)}
              className="px-4 py-3 bg-white/5 border border-gray-700 rounded-xl focus:outline-none focus:border-cyan-400 text-white"
            >
              {departments.map(dept => (
                <option key={dept.id} value={dept.id} className="bg-gray-800">
                  {dept.name}
                </option>
              ))}
            </select>
            <select
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
              className="px-4 py-3 bg-white/5 border border-gray-700 rounded-xl focus:outline-none focus:border-cyan-400 text-white"
            >
              {locations.map(loc => (
                <option key={loc.id} value={loc.id} className="bg-gray-800">
                  {loc.name}
                </option>
              ))}
            </select>
          </div>
        </section>

        {/* Job Listings */}
        <section className="mb-16">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold">
              <span className="gradient-text">开放职位</span>
              <span className="text-gray-500 text-lg ml-2">({filteredJobs.length})</span>
            </h2>
          </div>

          {filteredJobs.length > 0 ? (
            <div className="grid gap-6">
              {filteredJobs.map((job, index) => (
                <div
                  key={job.id}
                  className="glass-effect rounded-2xl p-6 hover:border-cyan-400/50 transition-all scroll-reveal"
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-4">
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-white mb-2">{job.title}</h3>
                      <div className="flex flex-wrap items-center gap-4 text-sm text-gray-400">
                        <span className="flex items-center gap-1">
                          <Briefcase className="w-4 h-4" />
                          {getDepartmentName(job.department)}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="w-4 h-4" />
                          {getLocationName(job.location)}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {job.type}
                        </span>
                        <span className="flex items-center gap-1">
                          <Currency className="w-4 h-4" />
                          {job.salary}
                        </span>
                      </div>
                    </div>
                    <button className="btn-primary px-6 py-2 whitespace-nowrap">
                      立即申请
                    </button>
                  </div>

                  <p className="text-gray-400 mb-4">{job.description}</p>

                  <div className="flex flex-wrap gap-2">
                    {job.benefits.slice(0, 5).map((benefit, i) => (
                      <span
                        key={i}
                        className="px-3 py-1 bg-cyan-400/10 text-cyan-400 text-xs rounded-full"
                      >
                        {benefit}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16 glass-effect rounded-2xl">
              <p className="text-gray-400 text-lg">暂无符合条件的职位，请尝试其他筛选条件</p>
            </div>
          )}
        </section>

        {/* CTA Section */}
        <section className="glass-effect rounded-2xl p-12 text-center">
          <h2 className="text-3xl font-bold mb-4 gradient-text">
            没有找到合适的职位？
          </h2>
          <p className="text-gray-400 mb-8 max-w-2xl mx-auto">
            我们欢迎优秀人才的加入！如果您对我们的工作充满热情，
            可以将简历发送至 hr@qifeiaero.com，我们会与您联系。
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="mailto:hr@qifeiaero.com" className="btn-primary inline-flex items-center justify-center gap-2">
              <Send className="w-5 h-5" />
              投递简历
            </a>
            <button className="px-6 py-3 glass-effect rounded-full hover:bg-white/10 transition-all inline-flex items-center justify-center gap-2">
              <Users className="w-5 h-5" />
              了解团队
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Careers;
