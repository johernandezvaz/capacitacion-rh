"use client";

import { use, useEffect, useState } from 'react';
import { OjtInstanceForm } from '@/components/ojt-instance-form';
import { PageShell } from '@/components/page-shell';
import { LoadingState } from '@/components/loading-state';

export default function PublicOjtPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const resolvedParams = use(params);
  const [state, setState] = useState<{
    templateId: string | null;
    instanceId: string | null;
    plantId: string | null;
    notFound: boolean;
    loading: boolean;
  }>({ templateId: null, instanceId: null, plantId: null, notFound: false, loading: true });

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(`/public/ojt/${resolvedParams.token}/data`);
        if (!res.ok) {
          setState({ templateId: null, instanceId: null, plantId: null, notFound: true, loading: false });
          return;
        }
        const data = await res.json();
        setState({
          templateId: data.templateId,
          instanceId: data.instanceId,
          plantId: data.plantId ?? null,
          notFound: false,
          loading: false,
        });
      } catch (err) {
        console.error('[PublicOjtPage] Error loading data:', err);
        setState({ templateId: null, instanceId: null, plantId: null, notFound: true, loading: false });
      }
    };

    load();
  }, [resolvedParams.token]);

  if (state.loading) {
    return (
      <PageShell maxWidth="wide" withMenu={false}>
        <LoadingState variant="form" label="Cargando entrenamiento..." />
      </PageShell>
    );
  }

  if (state.notFound || !state.instanceId || !state.templateId) {
    return (
      <div className="min-h-screen bg-page flex items-center justify-center p-4">
        <div className="bg-canvas border border-hairline-soft rounded-2xl p-6 sm:p-8 max-w-sm w-full text-center space-y-3">
          <div className="text-4xl">⚠️</div>
          <h1 className="text-lg font-semibold text-ink">Enlace no válido</h1>
          <p className="text-muted-foreground text-sm">
            Este enlace no existe o ha expirado.
          </p>
        </div>
      </div>
    );
  }

  return (
    <PageShell maxWidth="wide" withMenu={false}>
      <OjtInstanceForm
        instanceId={state.instanceId}
        templateId={state.templateId}
        plantId={state.plantId}
        isPublic={true}
        publicToken={resolvedParams.token}
      />
    </PageShell>
  );
}
