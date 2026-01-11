interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'info';
  size?: 'sm' | 'md' | 'lg';
  dot?: boolean;
  count?: number;
  maxCount?: number;
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';
  showZero?: boolean;
  className?: string;
}

const Badge = ({
  children,
  variant = 'default',
  size = 'md',
  dot = false,
  count,
  maxCount = 99,
  position = 'top-right',
  showZero = false,
  className = ''
}: BadgeProps) => {
  const variantClasses = {
    default: 'bg-gray-600 text-white',
    primary: 'bg-cyan-500 text-white',
    success: 'bg-green-500 text-white',
    warning: 'bg-yellow-500 text-black',
    danger: 'bg-red-500 text-white',
    info: 'bg-purple-500 text-white'
  };

  const sizeClasses = {
    sm: 'min-w-[16px] h-4 text-xs px-1',
    md: 'min-w-[20px] h-5 text-sm px-1.5',
    lg: 'min-w-[24px] h-6 text-base px-2'
  };

  const positionClasses = {
    'top-right': '-top-2 -right-2',
    'top-left': '-top-2 -left-2',
    'bottom-right': '-bottom-2 -right-2',
    'bottom-left': '-bottom-2 -left-2'
  };

  const displayCount = count && count > maxCount ? `${maxCount}+` : count;

  const shouldShowBadge = dot || (count !== undefined && (count > 0 || showZero));

  return (
    <div className={`relative inline-flex ${className}`}>
      {children}
      {shouldShowBadge && (
        <span
          className={`absolute flex items-center justify-center rounded-full font-medium ${
            dot ? 'w-2 h-2 p-0' : sizeClasses[size]
          } ${variantClasses[variant]} ${!dot ? positionClasses[position] : ''}`}
        >
          {dot ? '' : displayCount}
        </span>
      )}
    </div>
  );
};

export default Badge;
