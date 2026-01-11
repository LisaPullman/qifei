import { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category?: string;
}

interface FAQProps {
  items: FAQItem[];
  title?: string;
  description?: string;
  showCategories?: boolean;
}

const FAQ = ({ items, title, description, showCategories = false }: FAQProps) => {
  const [openItems, setOpenItems] = useState<Set<string>>(new Set());
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  const categories = ['ALL', ...Array.from(new Set(items.map(item => item.category).filter((c): c is string => Boolean(c))))];

  const filteredItems = selectedCategory === 'ALL'
    ? items
    : items.filter(item => item.category === selectedCategory);

  const toggleItem = (id: string) => {
    const newOpen = new Set(openItems);
    if (newOpen.has(id)) {
      newOpen.delete(id);
    } else {
      newOpen.add(id);
    }
    setOpenItems(newOpen);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      {(title || description) && (
        <div className="text-center">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 flex items-center justify-center bg-cyan-400/10 rounded-2xl">
              <HelpCircle className="w-8 h-8 text-cyan-400" />
            </div>
          </div>
          {title && <h2 className="text-3xl font-bold mb-2 gradient-text">{title}</h2>}
          {description && <p className="text-gray-400">{description}</p>}
        </div>
      )}

      {/* Category Filter */}
      {showCategories && categories.length > 1 && (
        <div className="flex flex-wrap justify-center gap-3">
          {categories.map((category, index) => (
            <button
              key={`${category}-${index}`}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-lg transition-all ${
                selectedCategory === category
                  ? 'bg-gradient-to-r from-cyan-500 to-purple-500 text-white'
                  : 'bg-white/5 text-gray-400 hover:bg-white/10'
              }`}
            >
              {category === 'ALL' ? '全部' : category}
            </button>
          ))}
        </div>
      )}

      {/* FAQ Items */}
      <div className="space-y-4">
        {filteredItems.map((item) => (
          <div
            key={item.id}
            className="glass-effect rounded-xl overflow-hidden"
          >
            <button
              onClick={() => toggleItem(item.id)}
              className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-white/5 transition-all"
            >
              <span className="font-semibold text-white pr-4">{item.question}</span>
              <ChevronDown
                className={`w-5 h-5 text-cyan-400 transition-transform flex-shrink-0 ${
                  openItems.has(item.id) ? 'rotate-180' : ''
                }`}
              />
            </button>
            {openItems.has(item.id) && (
              <div className="px-6 pb-4">
                <div className="text-gray-400 leading-relaxed border-t border-gray-700 pt-4">
                  {item.answer}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default FAQ;
