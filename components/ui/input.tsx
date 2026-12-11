import * as React from 'react';

import { cn } from '@/lib/utils';

/**
 * Aspecto de campo (text-input de DESIGN.md §7.4). Lo comparten Input y los
 * <select>/<input> nativos que no pueden usar la primitiva.
 */
export const fieldClassName =
  'rounded-field border border-input bg-canvas px-3 py-2 text-body-sm text-ink placeholder:text-muted-foreground focus-visible:border-primary focus-visible:outline focus-visible:outline-1 focus-visible:outline-primary focus-visible:ring-4 focus-visible:ring-primary/25 aria-[invalid=true]:border-critical disabled:cursor-not-allowed disabled:opacity-50';

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          'flex h-11 w-full file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground',
          fieldClassName,
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = 'Input';

export { Input };
