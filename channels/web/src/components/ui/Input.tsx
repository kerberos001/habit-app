// src/components/ui/Input.tsx
import * as React from 'react';
import type { LucideIcon } from 'lucide-react';


interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  icon?: LucideIcon;
  error?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = 'text', icon: Icon, error, ...props }, ref) => {
    return (
      <div className="w-full">
        <div className="relative flex items-center">
          {Icon && (
            <Icon className="absolute left-3 h-5 w-5 text-gray-400 pointer-events-none" />
          )}
          <input
            type={type}
            className={`w-full bg-[#1e293b]/50 text-white placeholder-gray-400 text-sm rounded-full py-3 ${
              Icon ? 'pl-10' : 'px-4'
            } pr-4 border ${
              error ? 'border-red-500 focus:border-red-500' : 'border-gray-700 focus:border-cyan-500'
            } focus:outline-none focus:ring-1 focus:ring-cyan-500 transition-all duration-200`}
            ref={ref}
            {...props}
          />
        </div>
        {error && <p className="mt-1 text-xs text-red-500 pl-4">{error}</p>}
      </div>
    );
  }
);

Input.displayName = 'Input';