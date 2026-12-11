import * as React from 'react';

import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

interface LoadingStateProps {
  /**
   * Estructura que imita el esqueleto:
   * 'page' encabezado y contenido · 'cards' cuadrícula de tarjetas ·
   * 'list' tarjetas apiladas · 'table' filas · 'form' formulario ·
   * 'session' spinner a pantalla completa (solo al verificar la sesión).
   */
  variant?: 'page' | 'cards' | 'list' | 'table' | 'form' | 'session';
  /** Tarjetas o filas del esqueleto. */
  count?: number;
  /** Texto que anuncian los lectores de pantalla. */
  label?: string;
  className?: string;
}

const times = (n: number, render: (i: number) => React.ReactNode) =>
  Array.from({ length: n }, (_, i) => render(i));

const skeletons: Record<
  Exclude<NonNullable<LoadingStateProps['variant']>, 'session'>,
  (count?: number) => React.ReactNode
> = {
  page: () => (
    <div className="space-y-8">
      <div className="space-y-3">
        <Skeleton className="h-4 w-48 max-w-full" />
        <Skeleton className="h-9 w-96 max-w-full" />
      </div>
      <Skeleton className="h-64 w-full rounded-xl" />
    </div>
  ),
  cards: (count = 4) => (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {times(count, (i) => (
        <Skeleton key={i} className="h-40 rounded-2xl" />
      ))}
    </div>
  ),
  list: (count = 3) => (
    <div className="space-y-4">
      {times(count, (i) => (
        <Skeleton key={i} className="h-28 rounded-xl" />
      ))}
    </div>
  ),
  table: (count = 6) => (
    <div className="space-y-3">
      {times(count, (i) => (
        <Skeleton key={i} className="h-8 w-full" />
      ))}
    </div>
  ),
  form: () => (
    <div className="space-y-4">
      <Skeleton className="h-8 w-48 max-w-full" />
      <Skeleton className="h-32 rounded-xl" />
      <Skeleton className="h-64 rounded-xl" />
    </div>
  ),
};

/** Estado de carga único (DESIGN.md §8). */
export function LoadingState({
  variant = 'page',
  count,
  label = 'Cargando...',
  className,
}: LoadingStateProps) {
  if (variant === 'session') {
    return (
      <div
        role="status"
        aria-live="polite"
        className={cn('flex min-h-screen flex-col items-center justify-center gap-3', className)}
      >
        <div
          aria-hidden="true"
          className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"
        />
        <p className="text-body-sm text-muted-foreground">{label}</p>
      </div>
    );
  }

  return (
    <div role="status" aria-live="polite" className={className}>
      <span className="sr-only">{label}</span>
      <div aria-hidden="true">{skeletons[variant](count)}</div>
    </div>
  );
}
