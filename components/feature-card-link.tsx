import * as React from 'react';
import Link from 'next/link';

import { cn } from '@/lib/utils';

/** card-feature de DESIGN.md §7.3: tarjeta que es, entera, un enlace. */
export function FeatureCardLink({
  className,
  ...props
}: React.ComponentPropsWithoutRef<typeof Link>) {
  return (
    <Link
      className={cn(
        'group block rounded-2xl border border-hairline-soft bg-card p-4 text-card-foreground transition-[border-color,box-shadow,transform] duration-200 sm:p-6',
        'hover:-translate-y-0.5 hover:border-primary hover:shadow-elevation-1',
        'focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-page',
        className
      )}
      {...props}
    />
  );
}
