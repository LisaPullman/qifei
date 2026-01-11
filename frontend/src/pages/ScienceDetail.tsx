import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Calendar,
  Eye,
  Tag,
  Share2,
  BookOpen,
  TrendingUp,
  ChevronRight,
  Clock
} from 'lucide-react';

import Breadcrumb from '../components/Breadcrumb';
import Loading from '../components/Loading';
import { api } from '../services/api';
import { logger } from '../utils/logger';

interface ScienceContent {
  id: number;
  title: string;
  content: string;
  category: 'DEFENSE' | 'AEROSPACE' | 'CHALLENGE';
  coverImage?: string;
  viewCount: number;
  publishedAt: string;
  createdAt: string;
}

const ScienceDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [content, setContent] = useState<ScienceContent | null>(null);
  const [relatedContent, setRelatedContent] = useState<ScienceContent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchContent = async () => {
      if (!id) return;
      try {
        // Fetch current content
        const response = await api.get(`/science/${id}`);
        setContent(response.data);

        // Fetch related content by category
        const relatedResponse = await api.get(`/science/category/${response.data.category}`);
        // Filter out current content and limit to 3
        setRelatedContent(
          relatedResponse.data
            .filter((item: ScienceContent) => item.id !== Number(id))
            .slice(0, 3)
        );
      } catch (err) {
        logger.error('Failed to fetch content:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchContent();
  }, [id]);

  const getCategoryLabel = (category: string) => {
    switch (category) {
      case 'DEFENSE': return '国防科普';
      case 'AEROSPACE': return '航空航天';
      case 'CHALLENGE': return '闯关答题';
      default: return '科普';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'DEFENSE': return 'from-red-500 to-orange-500';
      case 'AEROSPACE': return 'from-cyan-500 to-purple-500';
      case 'CHALLENGE': return 'from-green-500 to-emerald-500';
      default: return 'from-gray-500 to-gray-600';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: content?.title,
          text: content?.content?.substring(0, 200) + '...',
          url: window.location.href
        });
      } catch (err) {
        logger.debug('Share canceled');
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href);
      alert('链接已复制到剪贴板');
    }
  };

  if (loading) return <Loading />;

  if (!content) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-400">内容不存在</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Breadcrumb title={content.title} description="科普内容详情" />

      <div className="container mx-auto px-4 py-12">
        <button
          onClick={() => navigate(-1)}
          className="text-gray-400 hover:text-cyan-400 mb-8 flex items-center gap-2 transition-colors"
        >
          ← 返回列表
        </button>

        <article className="max-w-4xl mx-auto">
          {/* Header */}
          <header className="mb-8">
            {/* Category badge */}
            <div className="flex items-center gap-3 mb-4">
              <span className={`px-4 py-1 rounded-full text-sm font-semibold bg-gradient-to-r ${getCategoryColor(content.category)} text-white`}>
                {getCategoryLabel(content.category)}
              </span>
            </div>

            {/* Title */}
            <h1 className="text-4xl md:text-5xl font-bold mb-6 gradient-text">
              {content.title}
            </h1>

            {/* Meta info */}
            <div className="flex flex-wrap items-center gap-6 text-gray-400 text-sm">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                <span>{formatDate(content.publishedAt)}</span>
              </div>
              <div className="flex items-center gap-2">
                <Eye className="w-4 h-4" />
                <span>{content.viewCount?.toLocaleString() || 0} 阅读</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                <span>{Math.ceil(content.content.length / 400)} 分钟阅读</span>
              </div>
              <button
                onClick={handleShare}
                className="flex items-center gap-2 hover:text-cyan-400 transition-colors"
              >
                <Share2 className="w-4 h-4" />
                <span>分享</span>
              </button>
            </div>
          </header>

          {/* Cover image */}
          {content.coverImage && (
            <div className="mb-8 rounded-2xl overflow-hidden">
              <img
                src={content.coverImage}
                alt={content.title}
                className="w-full h-auto object-cover"
                loading="lazy"
              />
            </div>
          )}

          {/* Content */}
          <div className="glass-effect rounded-2xl p-8 mb-12">
            <div className="prose prose-invert prose-lg max-w-none">
              {/* Convert plain text to paragraphs */}
              {content.content.split('\n\n').map((paragraph, index) => (
                <p key={index} className="mb-4 leading-relaxed text-gray-300">
                  {paragraph}
                </p>
              ))}
            </div>
          </div>

          {/* Tags */}
          <div className="flex items-center gap-3 mb-12">
            <Tag className="w-5 h-5 text-gray-400" />
            <div className="flex flex-wrap gap-2">
              <span className="px-3 py-1 rounded-full text-xs glass-effect">{getCategoryLabel(content.category)}</span>
              <span className="px-3 py-1 rounded-full text-xs glass-effect">科普知识</span>
              <span className="px-3 py-1 rounded-full text-xs glass-effect">教育</span>
            </div>
          </div>

          {/* Related content */}
          {relatedContent.length > 0 && (
            <section className="mt-16">
              <div className="flex items-center gap-3 mb-8">
                <TrendingUp className="w-6 h-6 text-cyan-400" />
                <h2 className="text-2xl font-bold">相关推荐</h2>
              </div>

              <div className="grid md:grid-cols-3 gap-6">
                {relatedContent.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => navigate(`/science/${item.id}`)}
                    className="glass-effect rounded-xl overflow-hidden cursor-pointer hover:scale-105 transition-all duration-300 group"
                  >
                    {/* Image or placeholder */}
                    <div className="relative h-40 overflow-hidden">
                      <img
                        src={
                          item.coverImage ||
                          'https://images.unsplash.com/photo-1489515217757-5fd1be406fef?w=800&q=80'
                        }
                        alt={item.title}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                      <div className="absolute top-3 left-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold bg-gradient-to-r ${getCategoryColor(item.category)} text-white`}>
                          {getCategoryLabel(item.category)}
                        </span>
                      </div>
                    </div>

                    <div className="p-4">
                      <h3 className="font-semibold mb-2 line-clamp-2 group-hover:text-cyan-400 transition-colors">
                        {item.title}
                      </h3>
                      <p className="text-gray-400 text-sm line-clamp-2 mb-3">
                        {item.content.substring(0, 100)}...
                      </p>
                      <div className="flex items-center text-xs text-gray-500">
                        <Eye className="w-3 h-3 mr-1" />
                        <span>{item.viewCount?.toLocaleString() || 0}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Actions */}
          <div className="flex items-center justify-between glass-effect rounded-xl p-6 mt-12">
            <button
              onClick={() => navigate('/science/challenges')}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-500 hover:opacity-90 transition-opacity font-medium"
            >
              <BookOpen className="w-5 h-5" />
              挑战相关知识
              <ChevronRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => navigate('/science')}
              className="flex items-center gap-2 px-6 py-3 rounded-xl glass-effect hover:bg-white/10 transition-all"
            >
              浏览更多内容
            </button>
          </div>
        </article>
      </div>
    </div>
  );
};

export default ScienceDetail;
