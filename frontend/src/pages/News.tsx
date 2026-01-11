import { useEffect, useState } from 'react';
import { Calendar, Eye, ArrowRight, Search, Play } from 'lucide-react';
import { Link } from 'react-router-dom';

import Loading from '../components/Loading';
import { api } from '../services/api';
import { sampleNews } from '../data/aircraftData';
import VideoModal from '../components/VideoModal';
import broadcastCover from '../assets/news/suzhou-broadcast.jpg';
import { useLanguage } from '../contexts/LanguageContext';

const News = () => {
  const { t } = useLanguage();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');

  // Initialize with fallback data to ensure content shows immediately
  const [newsItems, setNewsItems] = useState<any[]>(() => {
    try {
      return sampleNews.map((item, index) => ({
        id: item.id,
        title: item.title,
        coverImage: item.coverImage,
        publishedAt: item.date,
        createdAt: item.date,
        viewCount: item.views,
        category: 'COMPANY',
        featured: index < 2,
        excerpt: item.description
      }));
    } catch (e) {
      console.error('Failed to load sample news:', e);
      return [];
    }
  });

  const [loading, setLoading] = useState(false); // Start with false since we have fallback
  const [isBroadcastOpen, setIsBroadcastOpen] = useState(false);

  const categories = [
    { id: 'ALL', name: t('全部', 'All') },
    { id: 'COMPANY', name: t('公司动态', 'Company News') },
    { id: 'COURSE', name: t('课程资讯', 'Course Info') },
    { id: 'ACTIVITY', name: t('活动通知', 'Activities') },
    { id: 'INDUSTRY', name: t('行业新闻', 'Industry News') }
  ];

  useEffect(() => {
    const fetchNews = async () => {
      // Only set loading if we didn't have fallback data (though we do now)
      // setLoading(true); 

      try {
        const response = await api.get('/news');
        if (response.data && Array.isArray(response.data)) {
          const decorated = response.data.map((item: any, index: number) => ({
            ...item,
            featured: index < 2,
            category: 'COMPANY', // TODO: Backend should return category
            excerpt: item.content ? (item.content.slice(0, 120) + '...') : (item.description || '')
          }));

          if (decorated.length > 0) {
            setNewsItems(decorated);
          }
        }
      } catch (error) {
        console.error('Failed to fetch news:', error);
        // Fallback data is already in state, so we don't need to do anything
      } finally {
        setLoading(false);
      }
    };

    fetchNews();
  }, []);

  const filteredNews = newsItems.filter((item) => {
    const matchesSearch =
      (item.title && item.title.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (item.excerpt && item.excerpt.toLowerCase().includes(searchTerm.toLowerCase()));

    // If selectedCategory is ALL, show everything.
    // If specific category, match it.
    // Note: Fallback items are all 'COMPANY'.
    const matchesCategory = selectedCategory === 'ALL' || item.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const broadcastItem = {
    id: 'suzhou-broadcast',
    title: '联播苏州报道',
    category: 'COMPANY',
    excerpt: '联播苏州报道：起飞航空航天助力青少年航空梦想启航。',
    coverImage: broadcastCover,
    publishedAt: '2025-01-01',
    viewCount: 23876
  };

  // Fixed: Construct URL safely without assuming new URL() base compatibility
  const broadcastVideoSrc = `${import.meta.env.BASE_URL || '/'}news/suzhou-broadcast.mp4`.replace(/\/+/g, '/');

  const broadcastVisible =
    (selectedCategory === 'ALL' || broadcastItem.category === selectedCategory) &&
    (broadcastItem.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      broadcastItem.excerpt.toLowerCase().includes(searchTerm.toLowerCase()));

  // Featured news are specifically marked items from the filtered list (or global list if we follow original logic)
  const featuredNews = newsItems.filter((item) => item.featured);

  // Regular news should be what's left after search/category filter AND removing featured
  const regularNews = filteredNews.filter((item) => !item.featured);

  const getCategoryName = (categoryId: string) => {
    return categories.find((c) => c.id === categoryId)?.name || t('未知', 'Unknown');
  };

  return (
    <div className="min-h-screen pt-24 pb-16">
      <section className="relative py-16 animated-gradient">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              <span className="gradient-text">{t('新闻动态', 'News')}</span>
            </h1>
            <p className="text-xl text-gray-400">{t('了解起飞航空航天的最新资讯和行业动态', 'Stay updated with the latest news and industry trends')}</p>
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 mt-12">
        <div className="glass-effect rounded-2xl p-6 mb-12">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
              <input
                type="text"
                inputMode="search"
                placeholder={t('搜索新闻...', 'Search news...')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-white/5 border border-gray-700 rounded-xl focus:outline-none focus:border-cyan-400 text-white placeholder-gray-500"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`px-4 py-2 rounded-lg transition-all ${selectedCategory === category.id
                      ? 'bg-gradient-to-r from-cyan-500 to-purple-500 text-white'
                      : 'bg-white/5 text-gray-400 hover:bg-white/10'
                    }`}
                >
                  {category.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        {loading && newsItems.length === 0 ? (
          <Loading />
        ) : (
          <>
            {(featuredNews.length > 0 || broadcastVisible) && (
              <div className="mb-16">
                <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                  <span className="gradient-text">{t('精选新闻', 'Featured News')}</span>
                </h2>
                <div className="grid md:grid-cols-2 gap-8">
                  {broadcastVisible && (
                    <article
                      className="aircraft-card glass-effect rounded-2xl overflow-hidden scroll-reveal cursor-pointer"
                      onClick={() => setIsBroadcastOpen(true)}
                    >
                      <div className="relative h-56 overflow-hidden">
                        <img
                          src={broadcastItem.coverImage}
                          alt={broadcastItem.title}
                          loading="lazy"
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black/25" />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="w-14 h-14 rounded-full bg-white/20 backdrop-blur border border-white/40 flex items-center justify-center">
                            <Play className="w-6 h-6 text-white ml-1" />
                          </div>
                        </div>
                        <div className="absolute top-4 left-4">
                          <span className="px-3 py-1 bg-gradient-to-r from-cyan-500 to-purple-500 text-white text-xs font-semibold rounded-full">
                            {getCategoryName(broadcastItem.category)}
                          </span>
                        </div>
                      </div>
                      <div className="p-6">
                        <h3 className="text-xl font-bold mb-3 hover:text-cyan-400 transition-colors">
                          {broadcastItem.title}
                        </h3>
                        <p className="text-gray-400 text-sm mb-4 line-clamp-2">{broadcastItem.excerpt}</p>
                        <div className="flex items-center justify-between text-sm text-gray-500">
                          <div className="flex items-center gap-4">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-4 h-4" />
                              {new Date(broadcastItem.publishedAt).toLocaleDateString()}
                            </span>
                            <span className="flex items-center gap-1">
                              <Eye className="w-4 h-4" />
                              {broadcastItem.viewCount.toLocaleString()}
                            </span>
                          </div>
                          <span className="text-cyan-400 hover:text-cyan-300 flex items-center gap-1">
                            {t('点击播放', 'Click to Play')} <ArrowRight className="w-4 h-4" />
                          </span>
                        </div>
                      </div>
                    </article>
                  )}
                  {featuredNews
                    .filter((item) => selectedCategory === 'ALL' || item.category === selectedCategory)
                    .map((item) => (
                      <article
                        key={item.id}
                        className="aircraft-card glass-effect rounded-2xl overflow-hidden scroll-reveal"
                      >
                        <div className="relative h-56 overflow-hidden">
                          <img
                            src={
                              item.coverImage ||
                              'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&q=80'
                            }
                            alt={item.title}
                            loading="lazy"
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute top-4 left-4">
                            <span className="px-3 py-1 bg-gradient-to-r from-cyan-500 to-purple-500 text-white text-xs font-semibold rounded-full">
                              {getCategoryName(item.category)}
                            </span>
                          </div>
                        </div>
                        <div className="p-6">
                          <h3 className="text-xl font-bold mb-3 hover:text-cyan-400 transition-colors cursor-pointer">
                            {item.title}
                          </h3>
                          <p className="text-gray-400 text-sm mb-4 line-clamp-2">{item.excerpt}</p>
                          <div className="flex items-center justify-between text-sm text-gray-500">
                            <div className="flex items-center gap-4">
                              <span className="flex items-center gap-1">
                                <Calendar className="w-4 h-4" />
                                {new Date(item.publishedAt || item.createdAt).toLocaleDateString()}
                              </span>
                              <span className="flex items-center gap-1">
                                <Eye className="w-4 h-4" />
                                {(item.viewCount || 0).toLocaleString()}
                              </span>
                            </div>
                            <Link
                              to={`/news/${item.id}`}
                              className="text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
                            >
                              {t('阅读全文', 'Read More')} <ArrowRight className="w-4 h-4" />
                            </Link>
                          </div>
                        </div>
                      </article>
                    ))}
                </div>
              </div>
            )}

            <div className="space-y-6">
              {regularNews.length > 0 ? (
                regularNews.map((item) => (
                  <article
                    key={item.id}
                    className="glass-effect rounded-2xl p-6 hover:bg-white/5 transition-colors"
                  >
                    <div className="flex flex-col md:flex-row gap-6">
                      <div className="md:w-48 h-32 rounded-xl overflow-hidden flex-shrink-0">
                        <img
                          src={
                            item.coverImage ||
                            'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?w=800&q=80'
                          }
                          alt={item.title}
                          loading="lazy"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-3 text-sm text-gray-400 mb-2">
                          <span className="px-2 py-1 bg-white/5 rounded-md text-xs">
                            {getCategoryName(item.category)}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            {new Date(item.publishedAt || item.createdAt).toLocaleDateString()}
                          </span>
                          <span className="flex items-center gap-1">
                            <Eye className="w-4 h-4" />
                            {(item.viewCount || 0).toLocaleString()}
                          </span>
                        </div>
                        <h3 className="text-xl font-bold mb-2 hover:text-cyan-400 transition-colors">
                          {item.title}
                        </h3>
                        <p className="text-gray-400 text-sm mb-4 line-clamp-2">{item.excerpt}</p>
                        <Link
                          to={`/news/${item.id}`}
                          className="inline-flex items-center gap-1 text-cyan-400 hover:text-cyan-300 text-sm"
                        >
                          {t('阅读全文', 'Read More')} <ArrowRight className="w-4 h-4" />
                        </Link>
                      </div>
                    </div>
                  </article>
                ))
              ) : (
                !featuredNews.length && !broadcastVisible && (
                  <div className="text-center py-12 text-gray-400">
                    <p>{t('暂无新闻动态', 'No news available')}</p>
                  </div>
                )
              )}
            </div>
          </>
        )}
      </div>

      <VideoModal
        isOpen={isBroadcastOpen}
        onClose={() => setIsBroadcastOpen(false)}
        videoSrc={broadcastVideoSrc}
        title="联播苏州报道"
        subtitle="Suzhou Broadcast Report"
      />
    </div>
  );
};

export default News;
