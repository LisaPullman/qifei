import { Clock, Users, Star, ArrowRight } from 'lucide-react';
import { memo, useCallback } from 'react';

export type Course = {
  id: number;
  title: string;
  description: string;
  type: 'ONLINE' | 'OFFLINE' | 'BOOTCAMP';
  price: number | string;
  durationHours: number;
  instructor: string;
  coverImage?: string | null;
  externalUrl?: string;
};

const typeLabels: Record<Course['type'], string> = {
  ONLINE: '在线课程',
  OFFLINE: '线下训练',
  BOOTCAMP: '训练营'
};

const CourseCard = memo(({ course, onEnroll }: { course: Course; onEnroll?: () => void }) => {
  const handleEnroll = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    if (course.externalUrl) {
      window.open(course.externalUrl, '_blank');
    } else {
      onEnroll?.();
    }
  }, [course.externalUrl, onEnroll]);

  return (
    <div className="aircraft-card glass-effect rounded-2xl overflow-hidden scroll-reveal interactive shadow-lg hover:shadow-2xl">
      <div className="relative h-56 overflow-hidden">
        <img
          src={course.coverImage || 'https://images.unsplash.com/photo-1517976547714-720226b864c1?w=800&q=80'}
          alt={course.title}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <div className="absolute top-4 left-4 z-10">
          <span className="px-3 py-1 bg-cyan-500 text-white text-xs font-semibold rounded-full shadow-md">
            {typeLabels[course.type]}
          </span>
        </div>
        <div className="absolute top-4 right-4 z-10">
          <div className="flex items-center gap-1.5 px-2.5 py-1 glass-effect rounded-full border border-white/10">
            <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
            <span className="text-sm font-semibold text-white">4.9</span>
          </div>
        </div>
      </div>

      <div className="p-6">
        <h3 className="text-xl font-bold mb-3 text-white group-hover:text-cyan-300 transition-colors duration-200">{course.title}</h3>
        <p className="text-gray-400 text-sm mb-4 line-clamp-2 leading-relaxed">{course.description}</p>

        <div className="flex items-center gap-4 text-sm text-gray-400 mb-6">
          <div className="flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-cyan-400" />
            <span>{course.durationHours}课时</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Users className="w-4 h-4 text-cyan-400" />
            <span>{course.instructor}</span>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-400 line-through">
              ¥{(Number(course.price) * 1.2).toFixed(0)}
            </span>
            <span className="text-2xl font-bold text-cyan-400">¥{course.price}</span>
          </div>
          <button
            onClick={handleEnroll}
            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-purple-500 rounded-full text-sm font-semibold hover:shadow-lg hover:shadow-cyan-500/50 transition-all cursor-pointer group"
            aria-label="Enroll in course"
          >
            <span className="group-hover:scale-105 transition-transform duration-200">立即报名</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform duration-200" />
          </button>
        </div>
      </div>
    </div>
  );
}, (prevProps, nextProps) => {
  // Only re-render if course or onEnroll changed
  return prevProps.course.id === nextProps.course.id &&
         prevProps.course.title === nextProps.course.title &&
         prevProps.onEnroll === nextProps.onEnroll;
});

CourseCard.displayName = 'CourseCard';

export default CourseCard;
