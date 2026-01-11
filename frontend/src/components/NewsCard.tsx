import { Calendar, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export type NewsItem = {
  id: number;
  title: string;
  content: string;
  coverImage?: string | null;
  author: string;
  publishedAt?: string | null;
};

const NewsCard = ({ item }: { item: NewsItem }) => {
  return (
    <div className="glass-effect rounded-2xl overflow-hidden">
      <div className="relative h-56 overflow-hidden">
        <img
          src={
            item.coverImage ||
            'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=800&q=80'
          }
          alt={item.title}
          loading="lazy"
          className="w-full h-full object-cover"
        />
      </div>
      <div className="p-6">
        <div className="flex items-center gap-2 text-xs text-gray-400 mb-3">
          <Calendar className="w-4 h-4" />
          <span>{item.publishedAt ? new Date(item.publishedAt).toLocaleDateString() : '未发布'}</span>
        </div>
        <h3 className="text-xl font-semibold mb-3">{item.title}</h3>
        <p className="text-gray-400 text-sm mb-4 line-clamp-2">{item.content}</p>
        <Link
          to={`/news/${item.id}`}
          className="inline-flex items-center gap-2 text-cyan-400 hover:text-cyan-300"
        >
          阅读详情
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
};

export default NewsCard;
