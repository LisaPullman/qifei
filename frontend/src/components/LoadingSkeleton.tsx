interface LoadingSkeletonProps {
  variant?: 'text' | 'circular' | 'rectangular' | 'card';
  width?: string | number;
  height?: string | number;
  count?: number;
  className?: string;
}

const LoadingSkeleton = ({
  variant = 'text',
  width,
  height,
  count = 1,
  className = ''
}: LoadingSkeletonProps) => {
  const baseClasses = 'animate-pulse bg-gray-700/50 rounded';

  const getVariantClasses = () => {
    switch (variant) {
      case 'circular':
        return 'rounded-full';
      case 'rectangular':
        return 'rounded-lg';
      case 'card':
        return 'rounded-2xl';
      default:
        return 'rounded';
    }
  };

  const getSkeleton = () => {
    const style = {
      width: width || (variant === 'circular' ? '40px' : '100%'),
      height: height || (variant === 'text' ? '16px' : '60px')
    };

    return (
      <div
        className={`${baseClasses} ${getVariantClasses()} ${className}`}
        style={style}
      />
    );
  };

  if (count > 1) {
    return (
      <div className="space-y-3">
        {Array.from({ length: count }).map((_, i) => (
          <div key={i}>{getSkeleton()}</div>
        ))}
      </div>
    );
  }

  return getSkeleton();
};

export default LoadingSkeleton;
