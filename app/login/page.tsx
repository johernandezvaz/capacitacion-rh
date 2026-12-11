"use client";

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertCircle, Loader2 } from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    fetch('/api/auth/session').then(async (response) => {
      if (!response.ok) return;
      const { user } = await response.json();
      if (!user) return;
      if (user.force_password_change === true) {
        window.location.href = '/change-password';
      } else {
        window.location.href = '/';
      }
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      if (!response.ok) {
        setError('Credenciales incorrectas. Verifica tu correo y contraseña.');
        return;
      }

      const { force_password_change: forcePasswordChange } = await response.json();
      if (forcePasswordChange === true) {
        window.location.href = '/change-password';
      } else {
        window.location.href = '/';
      }
    } catch {
      setError('Ocurrió un error inesperado. Intenta de nuevo.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-page flex flex-col lg:flex-row gap-4 p-4 lg:gap-8 lg:p-8">
      {/* Panel de marca: el logo es blanco, así que va sobre navy. */}
      <div className="flex flex-col items-center justify-center rounded-3xl bg-ink-button px-6 py-8 text-center lg:w-1/2 lg:py-16">
        <div className="relative w-40 h-14 mb-4 lg:w-64 lg:h-24 lg:mb-6">
          <Image
            src="/safe-demo_logo-blc-Photoroom.png"
            alt="Logo"
            fill
            className="object-contain"
            priority
          />
        </div>
        <h1 className="text-section-title text-ink-button-foreground lg:text-page-title-lg">Sistema de Capacitaciones</h1>
      </div>

      <div className="flex flex-1 items-center justify-center py-4 lg:py-0">
        <div className="w-full max-w-sm">
          <p className="text-body-md text-muted-foreground mb-6 text-center lg:text-left">Ingresa tus credenciales para continuar</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div role="alert" className="flex items-start gap-2 rounded-lg bg-critical-soft-bg px-3 py-2 text-body-sm text-critical-soft-text">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 flex-shrink-0" />
              <span>{error}</span>
            </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="login-email">
                Correo electrónico<span aria-hidden="true" className="ml-0.5 text-critical">*</span>
              </Label>
              <Input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tu@correo.com"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="login-password">
                Contraseña<span aria-hidden="true" className="ml-0.5 text-critical">*</span>
              </Label>
              <Input
                id="login-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>

            <Button
              type="submit"
              disabled={isLoading}
              size="lg"
              className="w-full gap-2"
            >
              {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
              {isLoading ? 'Iniciando sesión...' : 'Iniciar sesión'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
