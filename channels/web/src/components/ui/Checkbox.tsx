// src/components/ui/Checkbox.tsx
import * as React from 'react';
import { Check } from 'lucide-react';

interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string;
}

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ label, className, ...props }, ref) => {
    const [checked, setChecked] = React.useState(props.defaultChecked || false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setChecked(e.target.checked);
      if (props.onChange) props.onChange(e);
    };

    return (
      <label className="flex items-center space-x-2 cursor-pointer select-none text-xs text-gray-400 hover:text-white transition-colors">
        <div className="relative">
          <input
            type="checkbox"
            className="sr-only"
            ref={ref}
            {...props}
            onChange={handleChange}
          />
          <div
            className={`w-4 h-4 rounded border transition-all duration-200 flex items-center justify-center ${
              checked
                ? 'bg-cyan-500 border-cyan-500 text-slate-900'
                : 'border-gray-600 bg-transparent'
            }`}
          >
            {checked && <Check className="w-3 h-3 stroke-[3]" />}
          </div>
        </div>
        <span>{label}</span>
      </label>
    );
  }
);

Checkbox.displayName = 'Checkbox';