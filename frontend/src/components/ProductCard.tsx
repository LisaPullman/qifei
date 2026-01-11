import { ShoppingCart } from 'lucide-react';

export type Product = {
  id: number;
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  images?: string[];
};

const ProductCard = ({ product, onAdd }: { product: Product; onAdd?: () => void }) => {
  const image = product.images?.[0] || 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=800&q=80';

  return (
    <div className="glass-effect rounded-2xl overflow-hidden">
      <div className="relative h-56 overflow-hidden">
        <img src={image} alt={product.name} loading="lazy" className="w-full h-full object-cover" />
      </div>
      <div className="p-6">
        <h3 className="text-xl font-semibold mb-2">{product.name}</h3>
        <p className="text-gray-400 text-sm mb-4 line-clamp-2">{product.description}</p>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-cyan-400 text-lg font-semibold">¥{product.price}</p>
            <p className="text-xs text-gray-500">库存 {product.stock}</p>
          </div>
          <button
            onClick={onAdd}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-cyan-500 to-purple-500 rounded-full text-sm font-semibold"
          >
            <ShoppingCart className="w-4 h-4" />
            加入购物车
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
