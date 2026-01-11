import { Check } from 'lucide-react';

interface Step {
  id: number;
  title: string;
  description?: string;
  status: 'completed' | 'current' | 'pending';
}

interface ProgressTrackerProps {
  steps: Step[];
  orientation?: 'horizontal' | 'vertical';
  showLabels?: boolean;
}

const ProgressTracker = ({
  steps,
  orientation = 'horizontal',
  showLabels = true
}: ProgressTrackerProps) => {
  const isVertical = orientation === 'vertical';

  return (
    <div className={isVertical ? 'space-y-4' : 'flex items-center justify-between'}>
      {steps.map((step, index) => (
        <div
          key={step.id}
          className={`flex items-center ${isVertical ? 'flex-row' : 'flex-1'} ${
            index !== steps.length - 1 && !isVertical ? 'mr-4' : ''
          }`}
        >
          {/* Step Circle */}
          <div className={`flex items-center ${isVertical ? 'mr-4' : ''}`}>
            <div
              className={`relative w-10 h-10 flex items-center justify-center rounded-full font-semibold text-sm transition-all ${
                step.status === 'completed'
                  ? 'bg-gradient-to-r from-cyan-500 to-purple-500 text-white'
                  : step.status === 'current'
                  ? 'bg-cyan-400 text-white ring-4 ring-cyan-400/30'
                  : 'bg-gray-700 text-gray-400'
              }`}
            >
              {step.status === 'completed' ? (
                <Check className="w-5 h-5" />
              ) : (
                step.id
              )}
            </div>

            {/* Connecting Line */}
            {index !== steps.length - 1 && (
              <div
                className={`absolute ${
                  isVertical
                    ? 'left-5 top-10 w-0.5 h-8 -ml-px'
                    : 'left-10 top-5 h-0.5 w-12 -mt-px'
                } ${
                  step.status === 'completed'
                    ? 'bg-gradient-to-r from-cyan-500 to-purple-500'
                    : 'bg-gray-700'
                }`}
              />
            )}
          </div>

          {/* Step Labels */}
          {showLabels && (
            <div className={isVertical ? '' : 'absolute -bottom-8 left-1/2 -translate-x-1/2'}>
              <h4
                className={`text-sm font-medium ${
                  step.status === 'completed'
                    ? 'text-cyan-400'
                    : step.status === 'current'
                    ? 'text-white'
                    : 'text-gray-500'
                }`}
              >
                {step.title}
              </h4>
              {step.description && (
                <p className="text-xs text-gray-500 mt-1">{step.description}</p>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default ProgressTracker;
