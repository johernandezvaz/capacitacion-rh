"use client";

import { usePathname } from 'next/navigation';
import { Sidebar } from '@/components/sidebar';
import { AuthProvider } from '@/contexts/auth-context';
import { ProtectedRoute } from '@/components/protected-route';

const PUBLIC_PATHS = ['/login', '/change-password'];

export function ClientLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  if (
    pathname.startsWith('/public/') ||
    PUBLIC_PATHS.includes(pathname)
  ) {
    return <>{children}</>;
  }

  return (
    <AuthProvider>
      <ProtectedRoute>
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-[60] focus:rounded-pill focus:bg-canvas focus:px-4 focus:py-2.5 focus:text-button-md focus:text-ink focus:shadow-elevation-2 focus:outline-none focus:ring-2 focus:ring-primary"
        >
          Saltar al contenido
        </a>
        <div className="flex min-h-screen">
          <Sidebar />
          <main id="contenido" tabIndex={-1} className="flex-1 lg:ml-64 overflow-y-auto outline-none">
            {children}
          </main>
        </div>
      </ProtectedRoute>
    </AuthProvider>
  );
}
