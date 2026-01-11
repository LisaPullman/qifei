import { Calendar } from 'lucide-react';

interface TimelineItem {
  id: string | number;
  title: string;
  description?: string;
  date?: string;
  icon?: React.ReactNode;
  status?: 'completed' | 'current' | 'upcoming';
}

interface TimelineProps {
  items: TimelineItem[];
  orientation?: 'vertical' | 'horizontal';
}

const Timeline = ({ items, orientation = 'vertical' }: TimelineProps) => {
  const isHorizontal = orientation === 'horizontal';

  if (isHorizontal) {
    return (
      <div className="relative">
        {/* Line */}
        <div className="absolute top-8 left-0 right-0 h-0.5 bg-gray-700" />

        {/* Items */}
        <div className="flex justify-between">
          {items.map((item) => (
            <div key={item.id} className="relative flex flex-col items-center text-center">
              {/* Dot */}
              <div
                className={`w-4 h-4 rounded-full border-2 border-gray-900 z-10 ${
                  item.status === 'completed'
                    ? 'bg-cyan-400 border-cyan-400'
                    : item.status === 'current'
                    ? 'bg-purple-500 border-purple-500 ring-4 ring-purple-500/30'
                    : 'bg-gray-700 border-gray-700'
                }`}
              />
              {/* Content */}
              <div className="mt-4 max-w-[150px]">
                {item.icon && (
                  <div className="flex justify-center mb-2">
                    <div className={`p-2 rounded-lg ${
                      item.status === 'completed'
                        ? 'bg-cyan-400/20 text-cyan-400'
                        : item.status === 'current'
                        ? 'bg-purple-500/20 text-purple-500'
                        : 'bg-gray-700/50 text-gray-500'
                    }`}>
                      {item.icon}
                    </div>
                  </div>
                )}
                <h4 className={`text-sm font-semibold mb-1 ${
                  item.status === 'current' ? 'text-white' : 'text-gray-400'
                }`}>
                  {item.title}
                </h4>
                {item.date && (
                  <p className="text-xs text-gray-500 mb-1 flex items-center justify-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {item.date}
                  </p>
                )}
                {item.description && (
                  <p className="text-xs text-gray-500">{item.description}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="relative">
      {/* Line */}
      <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-700" />

      {/* Items */}
      <div className="space-y-8">
        {items.map((item) => (
          <div key={item.id} className="relative flex gap-6">
            {/* Dot */}
            <div
              className={`w-8 h-8 rounded-full border-2 border-gray-900 flex items-center justify-center z-10 flex-shrink-0 ${
                item.status === 'completed'
                  ? 'bg-cyan-400 border-cyan-400'
                  : item.status === 'current'
                  ? 'bg-purple-500 border-purple-500 ring-4 ring-purple-500/30'
                  : 'bg-gray-700 border-gray-700'
              }`}
            >
              {item.status === 'completed' && (
                <span className="text-white text-xs">✓</span>
              )}
            </div>

            {/* Content */}
            <div className="flex-1 pb-8">
              {item.date && (
                <p className="text-xs text-gray-500 mb-1 flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {item.date}
                </p>
              )}
              <h4 className={`text-lg font-semibold mb-2 ${
                item.status === 'current' ? 'text-white' : 'text-gray-400'
              }`}>
                {item.title}
              </h4>
              {item.description && (
                <p className="text-gray-500 text-sm">{item.description}</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Timeline;
