import * as React from 'react';

import { cn } from '@/lib/utils';

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        className={cn(
          'flex min-h-[96px] w-full rounded-field border border-input bg-canvas px-3 py-2 text-body-sm text-ink placeholder:text-muted-foreground focus-visible:border-primary focus-visible:outline focus-visible:outline-1 focus-visible:outline-primary focus-visible:ring-4 focus-visible:ring-primary/25 aria-[invalid=true]:border-critical disabled:cursor-not-allowed disabled:opacity-50',
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Textarea.displayName = 'Textarea';

export { Textarea };
