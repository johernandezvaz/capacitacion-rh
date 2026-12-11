"use client";

import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Link as LinkIcon } from 'lucide-react';
import { OjtInstanceForm } from '@/components/ojt-instance-form';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';
import { PageHeader } from '@/components/page-header';
import { PageShell } from '@/components/page-shell';

export default function OjtInstancePage() {
  const params = useParams();
  const templateId = params.id as string;
  const instanceId = params.instanceId as string;
  const [templateTitle, setTemplateTitle] = useState('');
  const [publicToken, setPublicToken] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/ojt/${templateId}/instancias/${instanceId}/data`)
      .then(res => res.json())
      .then(data => {
        if (data.templateTitle) setTemplateTitle(data.templateTitle);
        if (data.publicToken) setPublicToken(data.publicToken);
      })
      .catch(err => console.error('Error fetching instance header info:', err));
  }, [templateId, instanceId]);

  return (
    <PageShell maxWidth="wide">
      <PageHeader
        breadcrumb={[
          { label: 'Entrenamiento', href: '/ojt' },
          { label: templateTitle, href: `/ojt/${templateId}/instancias` },
          { label: 'Instancia' },
        ]}
        title="Registro de Entrenamiento en el Puesto"
        description="Los cambios en la tabla se guardan automáticamente al salir de cada campo"
        actions={
          <Button
            variant="outline"
            size="sm"
            className="gap-2 text-primary border-primary hover:bg-primary/5 shrink-0"
            onClick={() => {
              if (!publicToken) {
                toast({ title: 'No se pudo obtener el enlace público', variant: 'destructive' });
                return;
              }
              const url = `${window.location.origin}/public/ojt/${publicToken}`;
              const copyToClipboard = (text: string) => {
                if (navigator.clipboard?.writeText) {
                  return navigator.clipboard.writeText(text);
                }
                const ta = document.createElement('textarea');
                ta.value = text;
                ta.style.cssText = 'position:fixed;opacity:0;pointer-events:none';
                document.body.appendChild(ta);
                ta.select();
                document.execCommand('copy');
                document.body.removeChild(ta);
                return Promise.resolve();
              };
              copyToClipboard(url)
                .then(() => toast({ title: 'Enlace copiado al portapapeles' }))
                .catch(() => toast({ title: 'No se pudo copiar el enlace', variant: 'destructive' }));
            }}
            title="Copiar enlace público de esta instancia"
            aria-label="Copiar enlace público de esta instancia"
          >
            <LinkIcon className="w-4 h-4" />
            Compartir
          </Button>
        }
      />

      <OjtInstanceForm instanceId={instanceId} templateId={templateId} />
    </PageShell>
  );
}
