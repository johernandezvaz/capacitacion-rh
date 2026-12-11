"use client";

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/auth-context';
import { LoadingState } from '@/components/loading-state';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { user, plantId, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (pathname.startsWith('/public')) return;
    if (isLoading) return;
    if (!user) {
      router.replace('/login');
      return;
    }
    const isForceChange = user.forcePasswordChange || user.force_password_change || user.user_metadata?.force_password_change === true;
    if (isForceChange) {
      router.replace('/change-password');
      return;
    }
    if (!plantId && !pathname.startsWith('/login') && !pathname.startsWith('/change-password')) {
      router.replace('/login?error=no_plant');
      return;
    }
  }, [user, plantId, isLoading, router, pathname]);

  if (pathname.startsWith('/public')) {
    return <>{children}</>;
  }

  if (isLoading) {
    return <LoadingState variant="session" />;
  }

  const isForceChange = user?.forcePasswordChange || user?.force_password_change || user?.user_metadata?.force_password_change === true;
  if (!user || isForceChange) {
    return null;
  }

  if (!plantId) {
    return <LoadingState variant="session" />;
  }

  return <>{children}</>;
}
