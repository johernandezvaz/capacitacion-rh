import * as React from 'react';

import { Badge } from '@/components/ui/badge';
import type { StatusPresentation } from '@/lib/status-presentation';
import { cn } from '@/lib/utils';

/** Punto de 8 px con el color del estado. Decorativo: siempre junto a su etiqueta. */
export function StatusDot({ color, className }: { color: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn('inline-block h-2 w-2 flex-shrink-0 rounded-full', className)}
      style={{ background: color }}
    />
  );
}

interface StatusBadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  status: StatusPresentation;
  /** Reemplaza al punto. */
  icon?: React.ReactNode;
}

/** Badge de estado. Sin children muestra la etiqueta de lib/status-presentation.ts. */
export function StatusBadge({ status, icon, className, children, ...props }: StatusBadgeProps) {
  return (
    <Badge
      variant={status.variant}
      className={cn('w-fit gap-1.5 whitespace-nowrap', className)}
      {...props}
    >
      {icon ?? (status.dot && <StatusDot color={status.dot} />)}
      {children ?? status.label}
    </Badge>
  );
}
