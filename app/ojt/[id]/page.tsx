"use client";

import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Users } from 'lucide-react';
import { OjtForm } from '@/components/ojt-form';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/auth-context';
import { PageHeader } from '@/components/page-header';
import { PageShell } from '@/components/page-shell';

export default function OjtDetailPage() {
  const params = useParams();
  const recordId = params.id as string;
  const { plantId } = useAuth();

  return (
    <PageShell>
      <PageHeader
        breadcrumb={[
          { label: 'Entrenamiento', href: '/ojt' },
          { label: 'Editar Plantilla' },
        ]}
        title="Plantilla de Entrenamiento"
        description="Los cambios en la tabla se guardan automáticamente al salir de cada campo"
        actions={
          <Link href={`/ojt/${recordId}/instancias`}>
            <Button variant="outline" className="gap-2 text-primary border-primary hover:bg-primary/5 shrink-0">
              <Users className="w-4 h-4" />
              Ver instancias
            </Button>
          </Link>
        }
      />

      <OjtForm recordId={recordId} plantId={plantId || ''} />
    </PageShell>
  );
}
