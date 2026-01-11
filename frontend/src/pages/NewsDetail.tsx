import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Calendar, Clock, User, ArrowLeft, Share2, Bookmark } from 'lucide-react';

import Breadcrumb from '../components/Breadcrumb';
import Rating from '../components/Rating';
import Tag from '../components/Tag';
import Loading from '../components/Loading';
import { api } from '../services/api';
import { logger } from '../utils/logger';

const NewsDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [article, setArticle] = useState<any | null>(null);
  const [related, setRelated] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchArticle = async () => {
      if (!id) {
        setLoading(false);
        return;
      }

      try {
        const response = await api.get(`/news/${id}`);
        setArticle(response.data);

        // Fetch related news
        try {
          const relatedRes = await api.get('/news');
          setRelated(relatedRes.data.filter((item: any) => item.id !== Number(id)).slice(0, 3));
        } catch (err) {
          logger.warn('Failed to fetch related news:', err);
          setRelated([]);
        }
      } catch (err) {
        logger.error('Failed to fetch article:', err);
        setArticle(null);
      } finally {
        setLoading(false);
      }
    };
    fetchArticle();
  }, [id]);

  if (loading) {
    return <Loading />;
  }

  if (!article) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-white mb-4">文章未找到</h2>
          <button
            onClick={() => navigate('/news')}
            className="px-6 py-2 bg-gradient-to-r from-cyan-500 to-purple-500 rounded-lg text-white"
          >
            返回新闻列表
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Breadcrumb title={article.title} description={article.content?.slice(0, 100)} />

      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-gray-400 hover:text-cyan-400 transition-colors mb-8"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>返回</span>
          </button>

          <div className="mb-8">
            <Tag label="新闻" variant="primary" className="mb-4" />
            <h1 className="text-4xl font-bold text-white mb-6">{article.title}</h1>

            <div className="flex flex-wrap items-center gap-6 text-gray-400">
              <div className="flex items-center gap-2">
                <User className="w-5 h-5" />
                <span>{article.author}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                <span>
                  {new Date(article.publishedAt || article.createdAt).toLocaleDateString()}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5" />
                <span>5 分钟</span>
              </div>
            </div>
          </div>

          <div className="mb-8 rounded-xl overflow-hidden">
            <img
              src={
                article.coverImage ||
                'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&q=80'
              }
              alt={article.title}
              loading="lazy"
              className="w-full h-[400px] object-cover"
            />
          </div>

          <div className="flex items-center gap-4 mb-8 pb-8 border-b border-gray-700">
            <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 transition-all">
              <Share2 className="w-5 h-5" />
              <span>分享</span>
            </button>
            <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 transition-all">
              <Bookmark className="w-5 h-5" />
              <span>收藏</span>
            </button>
          </div>

          <div className="prose prose-invert prose-lg max-w-none mb-12">
            {article.content.split('\n').map((paragraph: string, idx: number) => (
              <p key={idx} className="mb-4">{paragraph || '\u00A0'}</p>
            ))}
          </div>

          <div className="flex items-center justify-between py-6 border-t border-b border-gray-700 mb-12">
            <div>
              <h3 className="text-lg font-semibold text-white mb-2">读者评分</h3>
              <Rating value={4.7} count={128} />
            </div>
            <button className="btn-primary">发表评论</button>
          </div>

          {related.length > 0 && (
            <div>
              <h3 className="text-2xl font-bold mb-6">相关文章</h3>
              <div className="grid md:grid-cols-3 gap-6">
                {related.map((item) => (
                  <Link
                    key={item.id}
                    to={`/news/${item.id}`}
                    className="glass-effect rounded-xl overflow-hidden hover:bg-white/5 transition-colors"
                  >
                    <div className="h-32 overflow-hidden">
                      <img
                        src={
                          item.coverImage ||
                          'https://images.unsplash.com/photo-1489515217757-5fd1be406fef?w=800&q=80'
                        }
                        alt={item.title}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-4">
                      <h4 className="text-sm font-semibold text-white line-clamp-2">{item.title}</h4>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default NewsDetail;
