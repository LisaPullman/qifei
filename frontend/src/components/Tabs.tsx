import { useState } from 'react';

interface Tab {
  id: string;
  label: string;
  icon?: React.ReactNode;
  content: React.ReactNode;
  disabled?: boolean;
}

interface TabsProps {
  tabs: Tab[];
  defaultTab?: string;
  variant?: 'default' | 'pills' | 'underlined';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
}

const Tabs = ({
  tabs,
  defaultTab,
  variant = 'default',
  size = 'md',
  fullWidth = false
}: TabsProps) => {
  const [activeTab, setActiveTab] = useState(defaultTab || tabs[0]?.id);

  const sizeClasses = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg'
  };

  const getTabClasses = (tabId: string, disabled?: boolean) => {
    const isActive = activeTab === tabId;

    if (variant === 'pills') {
      return `${sizeClasses[size]} transition-all rounded-lg font-medium ${
        isActive
          ? 'bg-gradient-to-r from-cyan-500 to-purple-500 text-white'
          : 'text-gray-400 hover:text-white hover:bg-white/5'
      } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`;
    }

    if (variant === 'underlined') {
      return `${sizeClasses[size]} transition-all font-medium border-b-2 ${
        isActive
          ? 'text-cyan-400 border-cyan-400'
          : 'text-gray-400 border-transparent hover:text-white hover:border-gray-600'
      } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`;
    }

    return `${sizeClasses[size]} transition-all rounded-t-lg font-medium ${
      isActive
        ? 'text-cyan-400 bg-white/5 border-b-2 border-cyan-400'
        : 'text-gray-400 hover:text-white hover:bg-white/5 border-b-2 border-transparent'
    } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`;
  };

  const activeTabData = tabs.find(tab => tab.id === activeTab);

  return (
    <div className="w-full">
      {/* Tab Headers */}
      <div
        className={`flex ${variant === 'underlined' ? 'border-b border-gray-700' : 'gap-2'} ${
          fullWidth ? 'w-full' : ''
        }`}
      >
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => !tab.disabled && setActiveTab(tab.id)}
            disabled={tab.disabled}
            className={`flex items-center gap-2 ${getTabClasses(tab.id, tab.disabled)} ${
              fullWidth ? 'flex-1 justify-center' : ''
            }`}
          >
            {tab.icon && <span className="flex-shrink-0">{tab.icon}</span>}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="mt-6">
        {activeTabData?.content}
      </div>
    </div>
  );
};

export default Tabs;
