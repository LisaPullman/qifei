import { ShoppingCart } from 'lucide-react';
import { memo, useCallback } from 'react';

export type Product = {
  id: number;
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  images?: string[];
};

const ProductCard = memo(({ product, onAdd }: { product: Product; onAdd?: () => void }) => {
  const image = product.images?.[0] || 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=800&q=80';

  const handleAddToCart = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    onAdd?.();
  }, [onAdd]);

  return (
    <div className="aircraft-card glass-effect rounded-2xl overflow-hidden interactive shadow-lg hover:shadow-2xl group">
      <div className="relative h-56 overflow-hidden">
        <img
          src={image}
          alt={product.name}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <div className="absolute top-4 left-4 z-10">
          <span className="px-3 py-1 bg-purple-500 text-white text-xs font-semibold rounded-full shadow-md">
            {product.category}
          </span>
        </div>

        {product.stock <= 5 && product.stock > 0 && (
          <div className="absolute top-4 right-4 z-10">
            <span className="px-2 py-1 bg-orange-500 text-white text-xs font-semibold rounded-full shadow-md">
              仅剩{product.stock}件
            </span>
          </div>
        )}
      </div>
      <div className="p-6">
        <h3 className="text-xl font-semibold mb-2 text-white group-hover:text-purple-300 transition-colors duration-200">{product.name}</h3>
        <p className="text-gray-400 text-sm mb-4 line-clamp-2 leading-relaxed">{product.description}</p>
        <div className="flex items-center justify-between">
          <div className="flex flex-col">
            <p className="text-cyan-400 text-xl font-bold">¥{product.price}</p>
            <p className="text-xs text-gray-500 mt-1">库存 {product.stock}</p>
          </div>
          <button
            onClick={handleAddToCart}
            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-purple-500 rounded-full text-sm font-semibold hover:shadow-lg hover:shadow-purple-500/50 transition-all cursor-pointer group disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={product.stock === 0}
            aria-label={`Add ${product.name} to cart`}
          >
            <ShoppingCart className="w-4 h-4 group-hover:scale-110 transition-transform duration-200" />
            <span className="group-hover:scale-105 transition-transform duration-200">{product.stock > 0 ? '加入购物车' : '售罄'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}, (prevProps, nextProps) => {
  // Only re-render if product id or onAdd changed
  return prevProps.product.id === nextProps.product.id &&
         prevProps.product.stock === nextProps.product.stock &&
         prevProps.onAdd === nextProps.onAdd;
});

ProductCard.displayName = 'ProductCard';

export default ProductCard;
