import { ArrowRight, Clock, Users, Video, School, Tent } from 'lucide-react';
import { sampleCourses, courseCategories } from '../data/aircraftData';

const iconMap = {
  online: <Video className="w-8 h-8 text-[#50d1ff]" />,
  offline: <School className="w-8 h-8 text-[#50d1ff]" />,
  camp: <Tent className="w-8 h-8 text-[#50d1ff]" />
};

const CoursePreview = () => {
  return (
    <section className="py-24 relative">
      <div className="container mx-auto px-4">
        {/* 标题 */}
        <div className="text-center mb-16 scroll-reveal">
          <h2 className="text-4xl md:text-5xl font-bold mb-4 font-display">
            <span className="gradient-text">热门课程</span>
          </h2>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            专业课程体系，培养未来航空航天人才
          </p>
        </div>

        {/* 课程分类 */}
        <div className="flex flex-wrap justify-center gap-4 mb-12 scroll-reveal">
          {courseCategories.map((category) => (
            <button
              key={category.id}
              className="flex items-center gap-3 px-6 py-4 glass-effect card-dream rounded-2xl hover:bg-white/10 transition-all group"
            >
              <span className="text-2xl">{iconMap[category.icon as keyof typeof iconMap]}</span>
              <div className="text-left">
                <div className="font-semibold text-white group-hover:text-accent transition-colors">
                  {category.name}
                </div>
                <div className="text-xs text-gray-400">{category.description}</div>
              </div>
            </button>
          ))}
        </div>

        {/* 课程列表 */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {sampleCourses.map((course, index) => (
            <div
              key={course.id}
              className="aircraft-card glass-effect card-dream rounded-2xl overflow-hidden scroll-reveal"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              {/* 课程图片 */}
              <div className="relative h-48 overflow-hidden">
                <img
                  src={course.coverImage}
                  alt={course.title}
                  className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
                />
                <div className="absolute top-4 left-4">
                  <span className="px-3 py-1 bg-sun text-white text-xs font-semibold rounded-full">
                    {course.category}
                  </span>
                </div>
              </div>

              {/* 课程信息 */}
              <div className="p-6">
                <h3 className="text-xl font-bold mb-2 line-clamp-1">{course.title}</h3>
                <p className="text-gray-400 text-sm mb-4 line-clamp-2">{course.description}</p>

                {/* 课程统计 */}
                <div className="flex items-center gap-4 text-sm text-gray-400 mb-4">
                  <div className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    <span>{course.duration}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Users className="w-4 h-4" />
                    <span>{course.instructor}</span>
                  </div>
                </div>

                {/* 特色 */}
                <div className="flex flex-wrap gap-2 mb-4">
                  {course.features.slice(0, 2).map((feature, i) => (
                    <span
                      key={i}
                      className="px-2 py-1 bg-white/5 rounded-md text-xs text-gray-400"
                    >
                      {feature}
                    </span>
                  ))}
                </div>

                {/* 价格和按钮 */}
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-2xl font-bold text-accent">¥{course.price}</span>
                  </div>
                  <button className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-[#ff7a45] to-[#50d1ff] rounded-full text-sm font-semibold hover:shadow-lg hover:shadow-orange-500/40 transition-all">
                    了解详情
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* 查看更多 */}
        <div className="text-center mt-12 scroll-reveal">
          <button className="btn-primary">
            查看全部课程
            <ArrowRight className="w-5 h-5 ml-2" />
          </button>
        </div>
      </div>
    </section>
  );
};

export default CoursePreview;
