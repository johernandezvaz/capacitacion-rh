"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { LoadingState } from '@/components/loading-state';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertCircle, Loader2 } from 'lucide-react';

export default function ChangePasswordPage() {
  const router = useRouter();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    fetch('/api/auth/session').then(async (response) => {
      if (!response.ok) {
        window.location.href = '/login';
        return;
      }
      const { user } = await response.json();
      if (!user) {
        window.location.href = '/login';
        return;
      }
      if (user.force_password_change !== true) {
        window.location.href = '/';
        return;
      }
      setIsChecking(false);
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (newPassword.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ current_password: currentPassword, new_password: newPassword }),
      });

      if (!response.ok) {
        setError('No se pudo actualizar la contraseña. Intenta de nuevo.');
        return;
      }

      router.replace('/');
    } catch {
      setError('Ocurrió un error inesperado. Intenta de nuevo.');
    } finally {
      setIsLoading(false);
    }
  };

  if (isChecking) {
    return <LoadingState variant="session" />;
  }

  return (
    <div className="min-h-screen bg-page flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-8">
          <div className="bg-ink-button rounded-2xl p-4 mb-4 flex items-center justify-center w-20 h-20">
            <Image
              src="/safe-demo_logo-blc-Photoroom.png"
              alt="Safe Demo Logo"
              width={60}
              height={60}
              className="w-auto h-10 object-contain"
            />
          </div>
          <h1 className="text-page-title text-ink text-center">
            Cambiar Contraseña
          </h1>
          <p className="text-body-sm text-muted-foreground text-center mt-1">
            Debes establecer una nueva contraseña para continuar
          </p>
        </div>

        <div className="bg-canvas border border-hairline-soft rounded-xl p-4 sm:p-6 space-y-6">
          <div className="rounded-lg bg-warning-soft-bg px-3 py-2">
            <p className="text-body-sm text-warning-soft-text">
              Por seguridad, debes cambiar tu contraseña temporal antes de continuar.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="current-password">
                Contraseña actual<span aria-hidden="true" className="ml-0.5 text-critical">*</span>
              </Label>
              <Input
                id="current-password"
                type="password"
                autoComplete="current-password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Contraseña temporal"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-password">
                Nueva contraseña<span aria-hidden="true" className="ml-0.5 text-critical">*</span>
              </Label>
              <Input
                id="new-password"
                type="password"
                autoComplete="new-password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Mínimo 8 caracteres"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirm-password">
                Confirmar contraseña<span aria-hidden="true" className="ml-0.5 text-critical">*</span>
              </Label>
              <Input
                id="confirm-password"
                type="password"
                autoComplete="new-password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repite la nueva contraseña"
              />
            </div>

            {error && (
              <div role="alert" className="flex items-start gap-2 rounded-lg bg-critical-soft-bg px-3 py-2 text-body-sm text-critical-soft-text">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 flex-shrink-0" />
              <span>{error}</span>
            </div>
            )}

            <Button
              type="submit"
              disabled={isLoading}
              size="lg"
              className="w-full gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Guardando...
                </>
              ) : (
                'Guardar contraseña'
              )}
            </Button>
          </form>
        </div>

        <p className="text-center text-caption text-muted-foreground mt-8">
          Safe Demo — Sistema interno de gestión de capacitaciones
        </p>
      </div>
    </div>
  );
}
