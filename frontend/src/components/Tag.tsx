import { X } from 'lucide-react';

interface TagProps {
  label: string;
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'info';
  size?: 'sm' | 'md' | 'lg';
  removable?: boolean;
  onRemove?: () => void;
  onClick?: () => void;
  icon?: React.ReactNode;
}

const Tag = ({
  label,
  variant = 'default',
  size = 'md',
  removable = false,
  onRemove,
  onClick,
  icon
}: TagProps) => {
  const variantClasses = {
    default: 'bg-gray-700 text-gray-300 border-gray-600',
    primary: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
    success: 'bg-green-500/20 text-green-400 border-green-500/30',
    warning: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    danger: 'bg-red-500/20 text-red-400 border-red-500/30',
    info: 'bg-purple-500/20 text-purple-400 border-purple-500/30'
  };

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-3 py-1 text-sm',
    lg: 'px-4 py-1.5 text-base'
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    onRemove?.();
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border transition-all ${
        variantClasses[variant]
      } ${sizeClasses[size]} ${onClick ? 'cursor-pointer hover:opacity-80' : ''}`}
      onClick={onClick}
    >
      {icon && <span className="flex-shrink-0">{icon}</span>}
      <span>{label}</span>
      {removable && (
        <button
          onClick={handleRemove}
          className="flex-shrink-0 hover:opacity-70 transition-opacity"
          aria-label={`Remove ${label}`}
        >
          <X className="w-3 h-3" />
        </button>
      )}
    </span>
  );
};

export default Tag;
