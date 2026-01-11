import { Star, StarHalf } from 'lucide-react';

interface RatingProps {
  value: number;
  max?: number;
  count?: number;
  size?: 'sm' | 'md' | 'lg';
  readonly?: boolean;
  onChange?: (value: number) => void;
  showCount?: boolean;
}

const Rating = ({
  value,
  max = 5,
  count,
  size = 'md',
  readonly = true,
  onChange,
  showCount = false
}: RatingProps) => {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6'
  };

  const handleClick = (rating: number) => {
    if (!readonly && onChange) {
      onChange(rating);
    }
  };

  const renderStars = () => {
    const stars = [];
    const fullStars = Math.floor(value);
    const hasHalfStar = value % 1 >= 0.5;

    for (let i = 1; i <= max; i++) {
      if (i <= fullStars) {
        stars.push(
          <Star
            key={i}
            className={`${sizeClasses[size]} text-yellow-400 fill-yellow-400 ${
              !readonly ? 'cursor-pointer hover:scale-110 transition-transform' : ''
            }`}
            onClick={() => handleClick(i)}
          />
        );
      } else if (i === fullStars + 1 && hasHalfStar) {
        stars.push(
          <StarHalf
            key={i}
            className={`${sizeClasses[size]} text-yellow-400 fill-yellow-400 ${
              !readonly ? 'cursor-pointer hover:scale-110 transition-transform' : ''
            }`}
            onClick={() => handleClick(i)}
          />
        );
      } else {
        stars.push(
          <Star
            key={i}
            className={`${sizeClasses[size]} text-gray-600 ${
              !readonly ? 'cursor-pointer hover:text-yellow-400 hover:fill-yellow-400 transition-all' : ''
            }`}
            onClick={() => handleClick(i)}
          />
        );
      }
    }

    return stars;
  };

  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-0.5">{renderStars()}</div>
      {showCount && count && (
        <span className="text-sm text-gray-400">({count})</span>
      )}
    </div>
  );
};

export default Rating;
