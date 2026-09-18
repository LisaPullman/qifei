import { useEffect, useState, useMemo } from 'react';
import { Search, FileText, Languages, Users, Award, Video, School, Tent } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import CourseCard, { type Course } from '../components/CourseCard';
import Loading from '../components/Loading';
import { courseCategories, sampleCourses } from '../data/aircraftData';
import { useLanguage } from '../contexts/LanguageContext';

// airE 航空英语子应用（根目录 airE/），挂载在主域名 /aire/ 子路径：
// 同源 HTTPS（避开 HSTS 把 :3000 明文端口强制升级导致 TLS 握手失败），各入口（域名/IP/本地）通用
const airEUrl = '/aire/';

const iconMap = {
  online: <Video className="w-5 h-5" />,
  offline: <School className="w-5 h-5" />,
  camp: <Tent className="w-5 h-5" />
};

const courseTypeById: Record<number, Course['type']> = {
  1: 'OFFLINE',
  2: 'ONLINE',
  3: 'OFFLINE',
  4: 'OFFLINE',
  5: 'BOOTCAMP',
  6: 'OFFLINE',
  7: 'OFFLINE',
  8: 'OFFLINE',
  9: 'ONLINE'
};

const parseDurationHours = (durationText: string) => {
  const value = Number.parseFloat(durationText);
  if (Number.isNaN(value)) {
    return 0;
  }
  if (durationText.includes('天')) {
    return Math.round(value * 8);
  }
  return value;
};

const Courses = () => {
  const { t } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Memoize translated categories
  const translatedCategories = useMemo(() => {
    return courseCategories.map((cat) => ({
      ...cat,
      name: cat.name === '在线课程' ? t('在线课程', 'Online Courses') :
        cat.name === '线下训练' ? t('线下训练', 'Offline Training') :
          t('集训营', 'Bootcamp')
    }));
  }, [t]);

  useEffect(() => {
    const mockCourses: Course[] = sampleCourses.map((course) => ({
      id: course.id,
      title: course.title,
      description: course.description,
      type: courseTypeById[course.id] ?? 'OFFLINE',
      price: course.price,
      durationHours: parseDurationHours(course.duration),
      instructor: course.instructor,
      coverImage: course.coverImage
    }));
    // 添加航空英语课程
    mockCourses.push({
      id: 9,
      title: '航空英语',
      description: '专业航空英语培训，提升航空航天领域英语沟通能力',
      type: 'ONLINE',
      price: 3999,
      durationHours: 40,
      instructor: '外籍教员',
      coverImage: 'https://images.unsplash.com/photo-1569154941061-e231b4725ef1?w=800&q=80',
      externalUrl: airEUrl
    });
    setCourses(mockCourses);
    setLoading(false);
  }, []);

  const filteredCourses = courses.filter((course) => {
    const matchesCategory = selectedCategory === 'ALL' || course.type === selectedCategory;
    const matchesSearch =
      course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen pt-24 pb-16">
      {/* 英雄区域 */}
      <section className="relative py-20 animated-gradient">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-5xl md:text-6xl font-bold mb-6">
              <span className="gradient-text">{t('课程培训', 'Courses')}</span>
            </h1>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-8">
              {t('专业课程体系，培养未来航空航天人才', 'Professional curriculum to cultivate future aerospace talents')}
            </p>

            {/* 搜索框 */}
            <div className="max-w-2xl mx-auto">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  inputMode="search"
                  placeholder={t('搜索课程...', 'Search courses...')}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 glass-effect rounded-full focus:outline-none focus:ring-2 focus:ring-cyan-400 text-white"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 课程分类 */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap justify-center gap-4">
            <button
              onClick={() => setSelectedCategory('ALL')}
              className={`px-6 py-3 rounded-full font-medium transition-all ${selectedCategory === 'ALL'
                ? 'bg-gradient-to-r from-cyan-500 to-purple-500 text-white'
                : 'glass-effect text-gray-400 hover:text-white'
                }`}
            >
              {t('全部课程', 'All Courses')}
            </button>
            {/* 已上线模块：彩色渐变按钮 + 上线标识，与未上线的分类筛选按钮区分 */}
            <button
              onClick={() => navigate('/exam-center/login')}
              className="flex items-center gap-2 px-6 py-3 rounded-full font-medium transition-all bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-lg shadow-orange-500/30 hover:shadow-orange-500/50 hover:scale-105 cursor-pointer"
            >
              <FileText className="w-5 h-5" />
              {t('考试中心', 'Exam Center')}
              <span className="flex items-center gap-1.5 px-2 py-0.5 bg-white/25 rounded-full text-xs font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-green-300 animate-pulse" />
                {t('已上线', 'Live')}
              </span>
            </button>
            <a
              href={airEUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-6 py-3 rounded-full font-medium transition-all bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-500/30 hover:shadow-emerald-500/50 hover:scale-105"
            >
              <Languages className="w-5 h-5" />
              {t('航空英语', 'Aviation English')}
              <span className="flex items-center gap-1.5 px-2 py-0.5 bg-white/25 rounded-full text-xs font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-green-300 animate-pulse" />
                {t('已上线', 'Live')}
              </span>
            </a>
            {translatedCategories.map((category) => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(
                  category.name === t('在线课程', 'Online Courses') ? 'ONLINE' :
                    category.name === t('线下训练', 'Offline Training') ? 'OFFLINE' : 'BOOTCAMP'
                )}
                className={`flex items-center gap-2 px-6 py-3 rounded-full font-medium transition-all ${selectedCategory === (category.name === t('在线课程', 'Online Courses') ? 'ONLINE' :
                  category.name === t('线下训练', 'Offline Training') ? 'OFFLINE' : 'BOOTCAMP')
                  ? 'bg-gradient-to-r from-cyan-500 to-purple-500 text-white'
                  : 'glass-effect text-gray-400 hover:text-white'
                  }`}
              >
                <span>{iconMap[category.icon as keyof typeof iconMap]}</span>
                {category.name}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 课程列表 */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          {loading ? (
            <Loading />
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredCourses.map((course) => (
                <CourseCard
                  key={course.id}
                  course={course}
                  onEnroll={() => navigate(`/courses/${course.id}`)}
                />
              ))}
            </div>
          )}

          {filteredCourses.length === 0 && (
            <div className="text-center py-20">
              <p className="text-gray-400 text-lg">{t('没有找到匹配的课程', 'No matching courses found')}</p>
            </div>
          )}
        </div>
      </section>

    </div>
  );
};

export default Courses;
