"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Plus, ChevronLeft, ChevronRight, User, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';
import { OjtEmployeeSelect } from '@/components/ojt-employee-select';
import { type Employee, type OjtInstance, type OjtRecord } from '@/types/database';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/auth-context';
import { fmtDate } from '@/lib/detecciones-utils';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { PageHeader } from '@/components/page-header';
import { PageShell } from '@/components/page-shell';
import { StatusBadge } from '@/components/status-badge';
import { getOjtInstanceStatus } from '@/lib/status-presentation';
import { EmptyState } from '@/components/empty-state';
import { LoadingState } from '@/components/loading-state';

export default function OjtInstanciasPage() {
  const params = useParams();
  const templateId = params.id as string;
  const { toast } = useToast();
  const { plantId } = useAuth();

  const [template, setTemplate] = useState<OjtRecord | null>(null);
  const [instances, setInstances] = useState<OjtInstance[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean;
    instanceId: string | null;
  }>({ open: false, instanceId: null });

  const [newEmployeeId, setNewEmployeeId] = useState<string | null>(null);
  const [newEmployeeLabel, setNewEmployeeLabel] = useState('');
  const [newJefeId, setNewJefeId] = useState<string | null>(null);
  const [newJefeLabel, setNewJefeLabel] = useState('');
  const [newNombre, setNewNombre] = useState('');
  const [newFechaInicio, setNewFechaInicio] = useState('');
  const [newFechaTermino, setNewFechaTermino] = useState('');

  const [activeTab, setActiveTab] = useState<'activos' | 'bajas'>('activos');

  const instanciasActivas = instances.filter(i => !i.es_baja);
  const instanciasBajas = instances.filter(i => i.es_baja);

  const fetchData = async () => {
    try {
      const res = await fetch(`/ojt/${templateId}/instancias/data?plant_id=${plantId || ''}`);
      if (!res.ok) throw new Error('No se pudieron cargar los datos');
      const data = await res.json();
      setTemplate(data.template ?? null);
      setInstances(data.instances || []);
      setEmployees(data.employees || []);
    } catch {
      toast({ title: 'Error', description: 'No se pudo cargar los datos', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [templateId, plantId]);

  const resetModal = () => {
    setNewEmployeeId(null); setNewEmployeeLabel('');
    setNewJefeId(null); setNewJefeLabel('');
    setNewNombre(''); setNewFechaInicio(''); setNewFechaTermino('');
  };

  const handleCreateInstance = async () => {
    setIsCreating(true);
    try {
      const res = await fetch(`/ojt/${templateId}/instancias/data`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employee_id: newEmployeeId || null,
          jefe_directo_id: newJefeId || null,
          nombre: newNombre || null,
          fecha_inicio: newFechaInicio || null,
          fecha_termino: newFechaTermino || null,
        }),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'No se pudo crear la instancia');
      }

      toast({ title: 'Instancia creada', description: 'Se creó la instancia correctamente' });
      setShowModal(false);
      resetModal();
      fetchData();
    } catch (err: any) {
      toast({ title: 'Error', description: err.message || 'No se pudo crear la instancia', variant: 'destructive' });
    } finally {
      setIsCreating(false);
    }
  };

  const handleDeleteInstance = async (instanceId: string) => {
    try {
      const res = await fetch(`/ojt/${templateId}/instancias/data?instance_id=${instanceId}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'No se pudo eliminar la instancia');
      }
      toast({ title: 'Instancia eliminada', description: 'La instancia se ha eliminado correctamente.' });
      setDeleteDialog({ open: false, instanceId: null });
      fetchData();
    } catch (err: any) {
      toast({ title: 'Error', description: err.message || 'No se pudo eliminar la instancia', variant: 'destructive' });
    }
  };

  const handleToggleBaja = async (instanceId: string, currentValue: boolean) => {
    try {
      const res = await fetch(`/ojt/${templateId}/instancias/data`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'toggle_baja',
          instance_id: instanceId,
          es_baja: !currentValue,
        }),
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'No se pudo actualizar');
      }
      setInstances(prev =>
        prev.map(i => i.id === instanceId ? { ...i, es_baja: !currentValue } : i)
      );
    } catch (err: any) {
      toast({ title: 'Error', description: err.message || 'No se pudo actualizar', variant: 'destructive' });
    }
  };

  const renderInstancia = (inst: OjtInstance) => {
    return (
      <Card key={inst.id} className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-border">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            {inst.status && inst.status !== 'draft' && (
              <StatusBadge status={getOjtInstanceStatus(inst.status)} />
            )}
            {inst.average_efectividad != null && (
              <span className="rounded-pill bg-surface-soft px-2.5 py-0.5 text-caption text-ink tabular-nums">
                Efectividad: <strong>{Math.round(inst.average_efectividad)}%</strong>
              </span>
            )}
            {inst.es_baja && (
              <span className="inline-flex items-center rounded-pill bg-surface-soft px-2.5 py-0.5 text-caption-bold text-muted-foreground">
                Baja
              </span>
            )}
          </div>
          <h2 className="text-subtitle text-ink truncate">
            {inst.nombre || inst.empleado_nombre || 'Sin nombre'}
          </h2>
          <p className="text-xs text-muted-foreground">
            {inst.empleado_puesto || ''}
            {inst.fecha_inicio ? ` · Inicio: ${fmtDate(inst.fecha_inicio)}` : ''}
            {inst.fecha_termino ? ` · Término: ${fmtDate(inst.fecha_termino)}` : ''}
          </p>
        </div>
        <div className="flex flex-col sm:flex-row items-center gap-2 shrink-0 w-full sm:w-auto">
          <Link href={`/ojt/${templateId}/instancias/${inst.id}`} className="w-full sm:w-auto">
            <Button size="sm" className="w-full sm:w-auto gap-2">
              Abrir
              <ChevronRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
          <Button
            size="sm"
            variant="outline"
            className="w-full sm:w-auto"
            onClick={() => handleToggleBaja(inst.id, Boolean(inst.es_baja))}
          >
            {inst.es_baja ? 'Reactivar' : 'Marcar baja'}
          </Button>
          <Button
            size="sm"
            variant="destructive"
            className="w-full sm:w-auto gap-2"
            onClick={() => setDeleteDialog({ open: true, instanceId: inst.id })}
          >
            <Trash2 className="w-3.5 h-3.5" />
            Eliminar
          </Button>
        </div>
      </Card>
    );
  };

  return (
    <PageShell maxWidth="5xl">
      <PageHeader
        breadcrumb={[
          { label: 'Entrenamiento', href: '/ojt' },
          { label: template?.titulo || 'Plantilla', href: `/ojt/${templateId}` },
          { label: 'Instancias' },
        ]}
        title={template?.titulo || 'Plantilla'}
        description={
          <>
            {template?.puesto || ''}{template?.periodo_entrenamiento ? ` · ${template.periodo_entrenamiento}` : ''}
          </>
        }
        actions={
          <>
            <Link href={`/ojt/${templateId}`}>
              <Button variant="outline" className="gap-2">
                <ChevronLeft className="w-4 h-4" />
                Editar plantilla
              </Button>
            </Link>
            {activeTab === 'activos' && (
              <Button
                className="gap-2"
                onClick={() => { resetModal(); setShowModal(true); }}
              >
                <Plus className="w-4 h-4" />
                Agregar empleado
              </Button>
            )}
          </>
        }
      />

      {!isLoading && (
        <div className="mb-8">
          <div role="tablist" className="flex flex-wrap gap-2">
            <button
              onClick={() => setActiveTab('activos')}
              role="tab"
              aria-selected={activeTab === 'activos'}
              className={`inline-flex items-center rounded-pill border px-4 py-2 text-body-sm-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                activeTab === 'activos'
                  ? 'border-ink-button bg-ink-button text-ink-button-foreground'
                  : 'border-hairline bg-canvas text-ink hover:bg-primary-soft'
              }`}
            >
              Activos ({instanciasActivas.length})
            </button>
            <button
              onClick={() => setActiveTab('bajas')}
              role="tab"
              aria-selected={activeTab === 'bajas'}
              className={`inline-flex items-center rounded-pill border px-4 py-2 text-body-sm-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                activeTab === 'bajas'
                  ? 'border-ink-button bg-ink-button text-ink-button-foreground'
                  : 'border-hairline bg-canvas text-ink hover:bg-primary-soft'
              }`}
            >
              Bajas ({instanciasBajas.length})
            </button>
          </div>
        </div>
      )}

      {isLoading ? (
        <LoadingState variant="list" />
      ) : activeTab === 'activos' ? (
        instanciasActivas.length === 0 ? (
          <EmptyState
            icon={User}
            as="h2"
            title="No hay instancias activas"
            description="Agrega el primer empleado para crear una instancia de esta plantilla"
            action={
              <Button onClick={() => { resetModal(); setShowModal(true); }}>
                <Plus className="w-4 h-4 mr-2" /> Agregar empleado
              </Button>
            }
          />
        ) : (
          <div className="space-y-3">
            {instanciasActivas.map(renderInstancia)}
          </div>
        )
      ) : (
        instanciasBajas.length === 0 ? (
          <EmptyState icon={User} as="h2" title="No hay empleados marcados como baja" />
        ) : (
          <div className="space-y-3">
            {instanciasBajas.map(renderInstancia)}
          </div>
        )
      )}

      <ConfirmDialog
        open={deleteDialog.open}
        onOpenChange={(open) =>
          setDeleteDialog({ open, instanceId: deleteDialog.instanceId })}
        title="¿Eliminar instancia?"
        description="Esta acción eliminará permanentemente la instancia y todos sus datos de evaluación y firmas. Esta acción no se puede deshacer."
        confirmText="Eliminar"
        onConfirm={() => {
          if (deleteDialog.instanceId)
            handleDeleteInstance(deleteDialog.instanceId);
        }}
        variant="destructive"
      />

      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Agregar Empleado</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Empleado</Label>
              <OjtEmployeeSelect
                value={newEmployeeLabel}
                placeholder="Buscar empleado..."
                employees={employees}
                onSelect={emp => {
                  if (emp) { setNewEmployeeId(emp.id); setNewEmployeeLabel(emp.nombre); if (!newNombre) setNewNombre(emp.nombre); }
                  else { setNewEmployeeId(null); setNewEmployeeLabel(''); }
                }}
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Jefe Directo</Label>
              <OjtEmployeeSelect
                value={newJefeLabel}
                placeholder="Buscar jefe directo..."
                employees={employees}
                onSelect={emp => {
                  if (emp) { setNewJefeId(emp.id); setNewJefeLabel(emp.nombre); }
                  else { setNewJefeId(null); setNewJefeLabel(''); }
                }}
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Nombre (en el registro)</Label>
              <Input value={newNombre} onChange={e => setNewNombre(e.target.value)} placeholder="Nombre del empleado" className="h-9 text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">Fecha Inicio</Label>
                <Input type="date" value={newFechaInicio} onChange={e => setNewFechaInicio(e.target.value)} className="h-9 text-sm" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">Fecha Término</Label>
                <Input type="date" value={newFechaTermino} onChange={e => setNewFechaTermino(e.target.value)} className="h-9 text-sm" />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowModal(false)} disabled={isCreating}>Cancelar</Button>
            <Button onClick={handleCreateInstance} disabled={isCreating}>
              {isCreating ? 'Creando...' : 'Crear instancia'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageShell>
  );
}
