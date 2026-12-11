"use client";

import { OjtForm } from '@/components/ojt-form';
import { useAuth } from '@/contexts/auth-context';
import { PageHeader } from '@/components/page-header';
import { PageShell } from '@/components/page-shell';

export default function OjtNewPage() {
  const { plantId } = useAuth();

  return (
    <PageShell>
      <PageHeader
        breadcrumb={[
          { label: 'Entrenamiento', href: '/ojt' },
          { label: 'Nueva Plantilla' },
        ]}
        title="Nueva Plantilla de Entrenamiento"
        description="Completa los datos generales y guarda para crear la plantilla"
      />

      <OjtForm recordId={null} plantId={plantId || ''} />
    </PageShell>
  );
}
