import { cn } from '@/lib/utils';

const MAX_WIDTH = {
  '3xl': 'max-w-3xl',
  '4xl': 'max-w-4xl',
  '5xl': 'max-w-5xl',
  '7xl': 'max-w-7xl',
  wide: 'max-w-[1600px]',
  full: 'max-w-full',
} as const;

interface PageShellProps {
  children: React.ReactNode;
  maxWidth?: keyof typeof MAX_WIDTH;
  /** En los enlaces públicos no hay menú: sobra el espacio superior para su botón. */
  withMenu?: boolean;
}

export function PageShell({
  children,
  maxWidth = '7xl',
  withMenu = true,
}: PageShellProps) {
  return (
    <div
      className={cn(
        'min-h-screen bg-page p-4 sm:p-6 lg:p-8',
        withMenu && 'pt-16 sm:pt-16 lg:pt-8'
      )}
    >
      <div className={cn('mx-auto', MAX_WIDTH[maxWidth])}>{children}</div>
    </div>
  );
}
