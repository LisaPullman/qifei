import { useEffect, useState } from 'react';
import { Search, X, FileText, Package, Trophy, Newspaper } from 'lucide-react';
import Breadcrumb from '../components/Breadcrumb';
import { useNavigate } from 'react-router-dom';

import Loading from '../components/Loading';
import { api } from '../services/api';
import { useDebounce } from '../hooks/useDebounce';

const SearchPage = () => {
  const [query, setQuery] = useState('');
  const [debouncedQuery] = useDebounce(query, 300);
  const [selectedType, setSelectedType] = useState('ALL');
  const [results, setResults] = useState<any[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const filterTypes = [
    { id: 'ALL', name: '全部', icon: <Search className="w-4 h-4" /> },
    { id: 'course', name: '课程', icon: <FileText className="w-4 h-4" /> },
    { id: 'news', name: '新闻', icon: <Newspaper className="w-4 h-4" /> },
    { id: 'product', name: '商品', icon: <Package className="w-4 h-4" /> },
    { id: 'competition', name: '赛事', icon: <Trophy className="w-4 h-4" /> }
  ];

  useEffect(() => {
    const fetchResults = async () => {
      if (!debouncedQuery.trim()) {
        setResults([]);
        setSuggestions([]);
        return;
      }
      setLoading(true);
      try {
        const response = await api.get('/search', {
          params: {
            q: debouncedQuery,
            type: selectedType === 'ALL' ? undefined : selectedType
          }
        });
        setResults(response.data);
        const suggestionRes = await api.get('/search/suggestions', { params: { q: debouncedQuery } });
        setSuggestions(suggestionRes.data);
      } finally {
        setLoading(false);
      }
    };
    fetchResults();
  }, [debouncedQuery, selectedType]);

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'course':
        return <FileText className="w-5 h-5 text-cyan-400" />;
      case 'news':
        return <Newspaper className="w-5 h-5 text-purple-400" />;
      case 'product':
        return <Package className="w-5 h-5 text-orange-400" />;
      case 'competition':
        return <Trophy className="w-5 h-5 text-yellow-400" />;
      default:
        return <Search className="w-5 h-5 text-gray-400" />;
    }
  };

  const handleResultClick = (result: any) => {
    switch (result.type) {
      case 'course':
        navigate('/courses');
        break;
      case 'news':
        navigate(`/news/${result.id}`);
        break;
      case 'product':
        navigate('/shop');
        break;
      case 'competition':
        navigate('/competitions');
        break;
      case 'activity':
        navigate('/news');
        break;
    }
  };

  return (
    <div className="min-h-screen">
      <Breadcrumb
        title="搜索"
        description={query ? `搜索结果: "${query}"` : '搜索课程、新闻、商品和赛事'}
      />

      <div className="container mx-auto px-4 py-12">
        <div className="max-w-3xl mx-auto mb-12">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-6 h-6 text-gray-500" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索课程、新闻、商品、赛事..."
              className="w-full pl-14 pr-12 py-4 bg-white/5 border border-gray-700 rounded-xl focus:outline-none focus:border-cyan-400 text-white placeholder-gray-500 text-lg"
              autoFocus
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            )}
          </div>
          {suggestions.length > 0 && (
            <div className="mt-3 glass-effect rounded-xl overflow-hidden">
              {suggestions.map((item) => (
                <button
                  key={item}
                  onClick={() => setQuery(item)}
                  className="w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-white/5"
                >
                  {item}
                </button>
              ))}
            </div>
          )}

          <div className="flex flex-wrap gap-2 mt-4">
            {filterTypes.map((type) => (
              <button
                key={type.id}
                onClick={() => setSelectedType(type.id)}
                className={`px-4 py-2 rounded-lg flex items-center gap-2 transition-all ${
                  selectedType === type.id
                    ? 'bg-gradient-to-r from-cyan-500 to-purple-500 text-white'
                    : 'bg-white/5 text-gray-400 hover:bg-white/10'
                }`}
              >
                {type.icon}
                <span>{type.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="max-w-3xl mx-auto">
          {loading ? (
            <Loading />
          ) : query ? (
            <>
              <div className="text-gray-400 mb-6">共找到 {results.length} 个结果</div>
              <div className="space-y-4">
                {results.map((result) => (
                  <div
                    key={`${result.type}-${result.id}`}
                    onClick={() => handleResultClick(result)}
                    className="glass-effect rounded-xl p-5 cursor-pointer hover:bg-white/5 transition-colors"
                  >
                    <div className="flex items-start gap-4">
                      <div className="mt-1">{getTypeIcon(result.type)}</div>
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-white mb-2">{result.title}</h3>
                        <p className="text-gray-400 text-sm">类型：{result.type}</p>
                      </div>
                    </div>
                  </div>
                ))}
                {results.length === 0 && (
                  <div className="text-center py-12 text-gray-400">暂无搜索结果</div>
                )}
              </div>
            </>
          ) : (
            <div className="text-center py-12 text-gray-400">请输入关键词开始搜索</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SearchPage;
