import { useEffect, useState } from 'react';
import { Search, ShoppingCart, Star, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';

import Loading from '../components/Loading';
import { useToast } from '../components/Toast';
import { useAppSelector } from '../hooks/useStore';
import { api } from '../services/api';
// Import sample data
import { sampleProducts } from '../data/aircraftData';
import { useLanguage } from '../contexts/LanguageContext';
import { logger } from '../utils/logger';

const Shop = () => {
  const { t } = useLanguage();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  // Initialize with sample data
  const [products, setProducts] = useState<any[]>(sampleProducts);
  const [cart, setCart] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const { error, success } = useToast();
  const isLoggedIn = useAppSelector((state) => Boolean(state.auth.token));

  // Updated categories based on the image provided
  const categories = ['ALL', t('模拟飞行设备', 'Flight Simulation Equipment'), t('精致航空模型', 'Exquisite Aircraft Models'), t('飞行员服饰', 'Pilot Apparel')];

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Use sample data instead of API for demo purposes
        // const response = await api.get('/products');
        // setProducts(response.data);
        setProducts(sampleProducts);

        if (isLoggedIn) {
          try {
            const cartRes = await api.get('/cart');
            setCart(cartRes.data);
          } catch (e) {
            logger.debug('Cart fetch failed, using local cart', e);
          }
        }
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [isLoggedIn]);

  const filteredProducts = products.filter((product) => {
    // Map translated categories back to original for comparison
    const categoryMap: Record<string, string> = {
      [t('模拟飞行设备', 'Flight Simulation Equipment')]: '模拟飞行设备',
      [t('精致航空模型', 'Exquisite Aircraft Models')]: '精致航空模型',
      [t('飞行员服饰', 'Pilot Apparel')]: '飞行员服饰'
    };
    const originalCategory = categoryMap[selectedCategory] || selectedCategory;
    const matchesCategory = selectedCategory === 'ALL' || product.category === originalCategory;
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const addToCart = async (productId: number) => {
    if (!isLoggedIn) {
      error(t('请先登录后再添加购物车', 'Please login before adding to cart'));
      return;
    }
    try {
      await api.post('/cart/add', { productId, quantity: 1 });
      const cartRes = await api.get('/cart');
      setCart(cartRes.data);
      success(t('已加入购物车', 'Added to cart'));
    } catch (err: any) {
      // Fallback for demo
      success(t('已加入购物车 (演示模式)', 'Added to cart (Demo Mode)'));
      setCart([...cart, { productId, quantity: 1 }]);
      // error(err?.message || t('加入购物车失败', 'Failed to add to cart'));
    }
  };

  const isInCart = (productId: number) => cart.some((item) => item.productId === productId);

  return (
    <div className="min-h-screen pt-24 pb-16">
      {/* 英雄区域 */}
      <section className="relative py-20 animated-gradient">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-5xl md:text-6xl font-bold mb-6">
              <span className="gradient-text">{t('周边商城', 'Shop')}</span>
            </h1>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-8">
              {t('精选航空航天周边商品', 'Featured Aerospace Merchandise')}
            </p>

            {/* 搜索框 */}
            <div className="max-w-2xl mx-auto">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="search"
                  inputMode="search"
                  placeholder={t('搜索商品...', 'Search products...')}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 glass-effect rounded-full focus:outline-none focus:ring-2 focus:ring-cyan-400 text-white"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 分类筛选 */}
      <section className="py-8">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap justify-center gap-3">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-6 py-2 rounded-full font-medium transition-all ${selectedCategory === category
                  ? 'bg-gradient-to-r from-cyan-500 to-purple-500 text-white'
                  : 'glass-effect text-gray-400 hover:text-white'
                  }`}
              >
                {category === 'ALL' ? t('全部商品', 'All Products') : category}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 商品列表 */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          {loading ? (
            <Loading />
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredProducts.map((product, index) => (
                <div
                  key={product.id}
                  className="aircraft-card glass-effect rounded-2xl overflow-hidden"
                >
                  <div className="relative h-56 overflow-hidden group">
                    <img
                      src={
                        (Array.isArray(product.images) && product.images[0]) ||
                        'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800&q=80'
                      }
                      alt={product.name}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    <button className="absolute top-4 right-4 w-11 h-11 glass-effect rounded-full flex items-center justify-center hover:bg-red-500/50 active:bg-red-500/70 transition-colors">
                      <Heart className="w-5 h-5" />
                    </button>
                    <div className="absolute bottom-4 left-4">
                      <span className="px-3 py-1 bg-cyan-500 text-white text-xs font-semibold rounded-full">
                        {product.category}
                      </span>
                    </div>
                  </div>

                  <div className="p-5">
                    <div className="flex items-center gap-1 mb-2">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                      ))}
                      <span className="text-xs text-gray-400 ml-1">4.9</span>
                    </div>

                    <h3 className="text-lg font-bold mb-2 line-clamp-1">{product.name}</h3>
                    <p className="text-gray-400 text-sm mb-4 line-clamp-2">{product.description}</p>

                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <span className="text-2xl font-bold text-cyan-400">¥{product.price}</span>
                        <span className="text-xs text-gray-500 ml-2">{t('库存', 'Stock')}: {product.stock}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => addToCart(product.id)}
                      disabled={isInCart(product.id)}
                      className={`w-full py-3 rounded-xl font-medium transition-all flex items-center justify-center gap-2 ${isInCart(product.id)
                        ? 'bg-green-500 text-white cursor-default'
                        : 'bg-gradient-to-r from-cyan-500 to-purple-500 text-white hover:shadow-lg hover:shadow-cyan-500/50'
                        }`}
                    >
                      {isInCart(product.id) ? (
                        <>
                          <ShoppingCart className="w-5 h-5" />
                          {t('已加入购物车', 'In Cart')}
                        </>
                      ) : (
                        <>
                          <ShoppingCart className="w-5 h-5" />
                          {t('加入购物车', 'Add to Cart')}
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {filteredProducts.length === 0 && (
            <div className="text-center py-20">
              <p className="text-gray-400 text-lg">{t('没有找到匹配的商品', 'No matching products found')}</p>
            </div>
          )}
        </div>
      </section>

      {/* 购物车悬浮按钮 */}
      {cart.length > 0 && (
        <Link
          to="/cart"
          className="fixed bottom-4 right-4 md:bottom-8 md:right-8 w-12 h-12 md:w-16 md:h-16 bg-gradient-to-r from-cyan-500 to-purple-500 rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform z-50"
        >
          <ShoppingCart className="w-5 h-5 md:w-6 md:h-6 text-white" />
          <span className="absolute -top-1 -right-1 w-5 h-5 md:w-6 md:h-6 bg-red-500 rounded-full text-white text-[10px] md:text-xs flex items-center justify-center font-bold">
            {cart.length}
          </span>
        </Link>
      )}
    </div>
  );
};

export default Shop;
