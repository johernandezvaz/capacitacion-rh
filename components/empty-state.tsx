import * as React from 'react';
import { SearchX, type LucideIcon } from 'lucide-react';

import { cn } from '@/lib/utils';

interface EmptyStateProps {
  /**
   * 'no-data': todavía no hay nada. 'no-results': hay datos, pero los filtros
   * no coinciden con ninguno.
   */
  kind?: 'no-data' | 'no-results';
  /** Solo para 'no-data'; 'no-results' usa siempre el mismo ícono. */
  icon?: LucideIcon;
  title: React.ReactNode;
  /** Nivel del encabezado; por defecto es un párrafo. */
  as?: 'h1' | 'h2' | 'h3' | 'p';
  description?: React.ReactNode;
  action?: React.ReactNode;
  /** Menos alto, para usarlo dentro de una tarjeta o un diálogo. */
  compact?: boolean;
  className?: string;
}

/** Estado vacío único (DESIGN.md §8). */
export function EmptyState({
  kind = 'no-data',
  icon,
  title,
  as: Title = 'p',
  description,
  action,
  compact = false,
  className,
}: EmptyStateProps) {
  const noResults = kind === 'no-results';
  const Icon = noResults ? SearchX : icon;

  return (
    <div
      className={cn(
        'flex flex-col items-center rounded-2xl border border-dashed border-hairline bg-canvas px-6 text-center',
        compact ? 'py-8' : 'py-16',
        className
      )}
    >
      {Icon && (
        <div
          aria-hidden="true"
          className={cn(
            'mb-4 flex h-14 w-14 items-center justify-center rounded-full',
            noResults ? 'bg-surface-soft text-muted-foreground' : 'bg-primary-soft text-primary'
          )}
        >
          <Icon className="h-6 w-6" />
        </div>
      )}
      <Title className={cn(noResults ? 'text-body-md' : 'text-card-title', 'text-ink')}>{title}</Title>
      {description && (
        <p className="mt-1 text-body-sm text-muted-foreground">{description}</p>
      )}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
