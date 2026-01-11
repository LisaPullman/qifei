import { useState } from 'react';
import { ChevronLeft, ChevronRight, Star, Quote } from 'lucide-react';

interface Testimonial {
  id: number;
  name: string;
  role: string;
  content: string;
  rating: number;
  avatar: string;
  childName?: string;
}

const Testimonials = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const testimonials: Testimonial[] = [
    {
      id: 1,
      name: '王女士',
      role: '家长',
      childName: '小明',
      content: '孩子在这里学习了半年，对航空航天产生了浓厚的兴趣。老师专业负责，课程内容丰富有趣，每次上课都特别期待！',
      rating: 5,
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&q=80'
    },
    {
      id: 2,
      name: '张先生',
      role: '家长',
      childName: '子涵',
      content: '非常认可起飞航空航天的教学理念。不仅是知识传授，更注重培养孩子的动手能力和创新思维。孩子在比赛中获得了优异成绩！',
      rating: 5,
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&q=80'
    },
    {
      id: 3,
      name: '李女士',
      role: '家长',
      childName: '雨桐',
      content: '这里的夏令营活动非常棒！孩子不仅学到了航空知识，还结识了很多志同道合的朋友。明年一定还会再来参加！',
      rating: 5,
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&q=80'
    },
    {
      id: 4,
      name: '赵先生',
      role: '家长',
      childName: '浩然',
      content: '从零基础到能独立完成无人机编程，孩子的进步让我们惊喜。感谢老师们的耐心指导，强烈推荐！',
      rating: 5,
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&q=80'
    }
  ];

  const nextTestimonial = () => {
    setCurrentIndex((prev) => (prev + 1) % testimonials.length);
  };

  const prevTestimonial = () => {
    setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  const currentTestimonial = testimonials[currentIndex];

  return (
    <section className="py-20 relative">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <Quote className="w-12 h-12 text-cyan-400 mx-auto mb-4" />
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            <span className="gradient-text">家长评价</span>
          </h2>
          <p className="text-gray-400 max-w-2xl mx-auto">
            听听家长们怎么说，了解真实的教学效果
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          <div className="glass-effect rounded-3xl p-8 md:p-12 relative">
            {/* Navigation Arrows */}
            <button
              onClick={prevTestimonial}
              className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center glass-effect rounded-full hover:bg-white/10 transition-all z-10"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={nextTestimonial}
              className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center glass-effect rounded-full hover:bg-white/10 transition-all z-10"
            >
              <ChevronRight className="w-5 h-5" />
            </button>

            {/* Testimonial Content */}
            <div className="text-center px-4 md:px-8">
              {/* Stars */}
              <div className="flex justify-center gap-1 mb-6">
                {Array.from({ length: currentTestimonial.rating }).map((_, i) => (
                  <Star key={i} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                ))}
              </div>

              {/* Quote */}
              <blockquote className="text-lg md:text-xl text-gray-300 leading-relaxed mb-8">
                "{currentTestimonial.content}"
              </blockquote>

              {/* Author */}
              <div className="flex flex-col items-center">
                <img
                  src={currentTestimonial.avatar}
                  alt={currentTestimonial.name}
                  className="w-16 h-16 rounded-full object-cover mb-4 ring-2 ring-cyan-400"
                />
                <div className="text-center">
                  <p className="text-white font-semibold">{currentTestimonial.name}</p>
                  <p className="text-gray-400 text-sm">
                    {currentTestimonial.childName}'s {currentTestimonial.role}
                  </p>
                </div>
              </div>
            </div>

            {/* Dots Indicator */}
            <div className="flex justify-center gap-2 mt-8">
              {testimonials.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentIndex(index)}
                  className={`w-2 h-2 rounded-full transition-all ${
                    index === currentIndex
                      ? 'bg-cyan-400 w-8'
                      : 'bg-gray-600 hover:bg-gray-500'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-16 max-w-4xl mx-auto">
          {[
            { value: '98%', label: '满意度' },
            { value: '10000+', label: '服务家庭' },
            { value: '4.9', label: '平均评分' },
            { value: '95%', label: '推荐率' }
          ].map((stat, index) => (
            <div
              key={index}
              className="text-center glass-effect rounded-xl p-6"
            >
              <div className="text-3xl font-bold text-cyan-400 mb-2">{stat.value}</div>
              <div className="text-gray-400 text-sm">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
