import * as React from 'react';

import { cn } from '@/lib/utils';

interface DataTableShellProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * 'comfortable' (filas de 48 px) para listados; 'compact' respeta el padding
   * de cada celda, para tablas densas o editables.
   */
  density?: 'comfortable' | 'compact';
  /**
   * 'striped' alterna las filas y resalta la que está bajo el cursor. 'custom'
   * deja el fondo a la propia tabla: filas con color de datos o filas de sección.
   */
  rows?: 'striped' | 'custom';
  /** Alto máximo con scroll vertical; la tabla debe fijar su thead. */
  maxHeight?: string;
}

// El aspecto se aplica por descendencia para que las tablas conserven su marcado
// (columnas, orden, ancho mínimo y handlers).
const header =
  '[&_thead_th]:bg-ink-button [&_thead_th]:text-table-header [&_thead_th]:text-ink-button-foreground';

const densities = {
  comfortable:
    '[&_tbody_td]:h-12 [&_tbody_td]:border-b [&_tbody_td]:border-hairline-soft [&_tbody_td]:px-4 [&_tbody_td]:py-2 [&_tbody_td]:text-body-sm [&_tbody_tr:last-child>td]:border-b-0 [&_thead_th]:h-12 [&_thead_th]:px-4',
  compact: '[&_thead_th]:px-2 [&_thead_th]:py-3',
};

// `!` en hover: dos tablas fijan el fondo de la fila con style en línea.
const stripes =
  '[&_tbody_tr:hover]:!bg-primary-soft [&_tbody_tr:nth-child(even)]:bg-surface-soft [&_tbody_tr]:transition-colors';

/** Contenedor único de las tablas (DESIGN.md §7.6). Envuelve un <table>. */
export function DataTableShell({
  density = 'comfortable',
  rows = 'striped',
  maxHeight,
  className,
  children,
  ...props
}: DataTableShellProps) {
  return (
    <div
      className={cn(
        'overflow-hidden rounded-xl border border-hairline-soft bg-canvas',
        className
      )}
      {...props}
    >
      <div
        className={cn(
          'overflow-x-auto',
          maxHeight && 'overflow-y-auto',
          header,
          densities[density],
          rows === 'striped' && stripes
        )}
        style={{ maxHeight }}
      >
        {children}
      </div>
    </div>
  );
}
