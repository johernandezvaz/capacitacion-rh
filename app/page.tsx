"use client";

import { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { YearCard } from '@/components/year-card';
import { CreateYearModal } from '@/components/create-year-modal';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/auth-context';
import { TrainingYear } from '@/types/database';
import { PageHeader } from '@/components/page-header';
import { PageShell } from '@/components/page-shell';
import { EmptyState } from '@/components/empty-state';
import { LoadingState } from '@/components/loading-state';

export default function HomePage() {
  const { plantId } = useAuth();
  const [years, setYears] = useState<TrainingYear[]>([]);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const fetchYears = async () => {
    try {
      const response = await fetch('/api/training-years', { credentials: 'include' });
      if (!response.ok) throw new Error('Error al cargar años');
      const json = await response.json();
      setYears(json.data || []);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'No se pudieron cargar los años',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!plantId) return;
    fetchYears();
  }, [plantId]);

  const handleYearCreated = () => {
    fetchYears();
    setIsCreateModalOpen(false);
    toast({
      title: 'Éxito',
      description: 'Año creado correctamente',
    });
  };

  return (
    <PageShell>
      <PageHeader
        title="Capacitaciones"
        description="Gestión de años y cursos"
        actions={
          <Button
            onClick={() => setIsCreateModalOpen(true)}
            className="w-full sm:w-auto"
            size="lg"
          >
            <Plus className="w-5 h-5 mr-2" />
            Crear Año
          </Button>
        }
      />

      {isLoading ? (
        <LoadingState variant="cards" />
      ) : years.length === 0 ? (
        <EmptyState
          icon={Plus}
          as="h2"
          title="No hay años creados"
          description="Comienza creando tu primer año de capacitación"
          action={
            <Button size="lg" onClick={() => setIsCreateModalOpen(true)}>
              <Plus className="w-5 h-5 mr-2" />
              Crear Año
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {years.map((year) => (
            <YearCard key={year.id} year={year} />
          ))}
        </div>
      )}

      <CreateYearModal
        open={isCreateModalOpen}
        onOpenChange={setIsCreateModalOpen}
        onSuccess={handleYearCreated}
        plantId={plantId || ''}
      />
    </PageShell>
  );
}
