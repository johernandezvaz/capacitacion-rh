"use client";

import { useState, useEffect, useCallback } from 'react';
import { TrendingUp, FileDown } from 'lucide-react';
import { useAuth } from '@/contexts/auth-context';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { generatePromediosMensualesPdf } from '@/lib/promedios-mensuales-pdf';
import { PageHeader } from '@/components/page-header';
import { PageShell } from '@/components/page-shell';
import { StatusBadge } from '@/components/status-badge';
import { getSemaforoStatus } from '@/lib/status-presentation';
import { DataTableShell } from '@/components/data-table-shell';
import { EmptyState } from '@/components/empty-state';
import { LoadingState } from '@/components/loading-state';
import { fieldClassName } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

const MESES = [
  { value: 1, label: 'Enero' },
  { value: 2, label: 'Febrero' },
  { value: 3, label: 'Marzo' },
  { value: 4, label: 'Abril' },
  { value: 5, label: 'Mayo' },
  { value: 6, label: 'Junio' },
  { value: 7, label: 'Julio' },
  { value: 8, label: 'Agosto' },
  { value: 9, label: 'Septiembre' },
  { value: 10, label: 'Octubre' },
  { value: 11, label: 'Noviembre' },
  { value: 12, label: 'Diciembre' },
];

function buildYearOptions(): number[] {
  const current = new Date().getFullYear();
  return [current, current - 1, current - 2];
}

type EvaluacionTipo = 'hot' | 'cold';

interface DetalleRow {
  employee_id: string;
  employee_name: string;
  course_id: string;
  course_name: string;
  promedio_curso: number;
}

interface PromedioPlanta {
  promedio_planta: number;
  num_evaluaciones: number;
  num_empleados: number;
}

function fmtPct(n: number): string {
  return n.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '%';
}

interface FilterSelectProps {
  id: string;
  value: number;
  onChange: (v: number) => void;
  options: { value: number; label: string }[];
  label: string;
}

function FilterSelect({ id, value, onChange, options, label }: FilterSelectProps) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-body-sm-bold text-ink">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={e => onChange(Number(e.target.value))}
        className={`h-11 w-fit min-w-[120px] ${fieldClassName}`}
      >
        {options.map(o => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </div>
  );
}

interface SummaryCardProps {
  promedioPlanta: PromedioPlanta | null;
  tipo: EvaluacionTipo;
}

function SummaryCard({ promedioPlanta, tipo }: SummaryCardProps) {
  const label = tipo === 'hot' ? 'Evaluación Caliente' : 'Evaluación Frío';

  if (!promedioPlanta || promedioPlanta.num_evaluaciones === 0) {
    return (
      <Card className="border-0 bg-surface-soft">
        <CardContent className="py-6 flex items-center gap-5">
          <div className="flex items-center justify-center w-14 h-14 rounded-full bg-canvas flex-shrink-0">
            <TrendingUp className="w-7 h-7 text-muted-foreground" />
          </div>
          <div>
            <p className="text-caption-bold text-muted-foreground">{label} — Promedio Planta</p>
            <p className="text-subtitle text-muted-foreground mt-0.5">Sin datos para este mes</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const semaforo = getSemaforoStatus(promedioPlanta.promedio_planta);
  // El color del semáforo queda como punto; el ícono usa el par suave de su variante (DESIGN.md §2.5).
  const tone = {
    success: 'bg-success-soft-bg text-success-soft-text',
    warning: 'bg-warning-soft-bg text-warning-soft-text',
    critical: 'bg-critical-soft-bg text-critical-soft-text',
    info: 'bg-info-soft-bg text-info-soft-text',
    neutral: 'bg-surface-soft text-muted-foreground',
  }[semaforo.variant];


  return (
    <Card className="border-0 bg-surface-soft">
      <CardContent className="py-6 flex items-center gap-5">
        <div
          className={`flex items-center justify-center w-14 h-14 rounded-full flex-shrink-0 ${tone}`}
        >
          <TrendingUp aria-hidden="true" className="w-7 h-7" />
        </div>
        <div>
          <p className="text-caption-bold text-muted-foreground">{label} — Promedio Planta</p>
          <p className="mt-0.5 flex items-center gap-2 text-card-title-lg tabular-nums text-ink">
            {fmtPct(promedioPlanta.promedio_planta)}
            <StatusBadge status={semaforo} />
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            {promedioPlanta.num_evaluaciones}{' '}
            {promedioPlanta.num_evaluaciones === 1 ? 'evaluación' : 'evaluaciones'} de{' '}
            {promedioPlanta.num_empleados}{' '}
            {promedioPlanta.num_empleados === 1 ? 'empleado' : 'empleados'}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

interface DetalleTableProps {
  rows: DetalleRow[];
}

function DetalleTable({ rows }: DetalleTableProps) {
  if (rows.length === 0) {
    return (
      <EmptyState icon={TrendingUp} title="No hay evaluaciones completadas para el mes seleccionado" />
    );
  }

  return (
    <DataTableShell>
      <table className="w-full text-sm">
        <thead>
          <tr>
            <th className="text-left">Empleado</th>
            <th className="text-left">Curso</th>
            <th className="text-center">Promedio (%)</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => {
            const rowBg = i % 2 === 0 ? 'hsl(var(--card))' : 'hsl(var(--surface-soft))';
            return (
              <tr
                key={`${row.employee_id}-${row.course_id}`}
                style={{ background: rowBg }}
                onMouseEnter={e => (e.currentTarget.style.background = '#f1f5f9')}
                onMouseLeave={e => (e.currentTarget.style.background = rowBg)}
                className="transition-colors"
              >
                <td className="font-medium text-ink-button">
                  {row.employee_name}
                </td>
                <td className="text-muted-foreground">
                  {row.course_name}
                </td>
                <td className="text-center tabular-nums">
                  <StatusBadge status={getSemaforoStatus(row.promedio_curso)}>
                    {fmtPct(row.promedio_curso)}
                  </StatusBadge>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </DataTableShell>
  );
}

interface TabPanelProps {
  plantId: string;
  tipo: EvaluacionTipo;
  tabId: string;
}

function TabPanel({ plantId, tipo, tabId }: TabPanelProps) {
  const now = new Date();
  const YEARS = buildYearOptions();

  const [year, setYear] = useState<number>(now.getFullYear());
  const [month, setMonth] = useState<number>(now.getMonth() + 1);
  const [isLoading, setIsLoading] = useState(true);
  const [isPdfLoading, setIsPdfLoading] = useState(false);

  const [promedioPlanta, setPromedioPlanta] = useState<PromedioPlanta | null>(null);
  const [detalle, setDetalle] = useState<DetalleRow[]>([]);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch(
        `/reportes/promedios-mensuales/data?plant_id=${plantId}&year=${year}&month=${month}&type=${tipo}`
      );
      if (!res.ok) throw new Error('Error al cargar datos');
      const data = await res.json();
      setDetalle(data.detalle || []);
      setPromedioPlanta(data.promedioPlanta || null);
    } catch (err) {
      console.error('Error fetching promedio mensual:', err);
    } finally {
      setIsLoading(false);
    }
  }, [plantId, year, month, tipo]);

  useEffect(() => {
    if (plantId) fetchData();
  }, [fetchData, plantId]);

  const mesLabel = MESES.find(m => m.value === month)?.label ?? '';

  const noData = !promedioPlanta || promedioPlanta.num_evaluaciones === 0;

  const handleExportPdf = async () => {
    setIsPdfLoading(true);
    try {
      await generatePromediosMensualesPdf({
        tipo,
        year,
        month,
        promedioPlanta: promedioPlanta?.promedio_planta ?? null,
        numEvaluaciones: promedioPlanta?.num_evaluaciones ?? 0,
        numEmpleados: promedioPlanta?.num_empleados ?? 0,
        detalle: detalle.map(d => ({
          employee_name: d.employee_name,
          course_name: d.course_name,
          promedio_curso: d.promedio_curso,
        })),
      });
    } finally {
      setIsPdfLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end gap-3 bg-canvas border border-hairline-soft rounded-xl px-4 py-4 sm:px-6">
        <FilterSelect
          id={`${tabId}-year`}
          label="Año"
          value={year}
          onChange={setYear}
          options={YEARS.map(y => ({ value: y, label: String(y) }))}
        />
        <FilterSelect
          id={`${tabId}-month`}
          label="Mes"
          value={month}
          onChange={setMonth}
          options={MESES}
        />
        <p className="text-xs text-muted-foreground self-end pb-2 ml-1">
          {mesLabel} {year}
        </p>
        <div className="ml-auto self-end">
          <Button
            variant="outline"
            onClick={handleExportPdf}
            disabled={isLoading || noData || isPdfLoading}
            className="flex items-center gap-1.5"
          >
            <FileDown className="w-4 h-4" />
            {isPdfLoading ? 'Generando...' : 'Exportar PDF'}
          </Button>
        </div>
      </div>

      {isLoading ? (
        <LoadingState variant="form" />
      ) : (
        <>
          <SummaryCard promedioPlanta={promedioPlanta} tipo={tipo} />
          <DetalleTable rows={detalle} />
        </>
      )}
    </div>
  );
}

export default function PromediosMensualesPage() {
  const { plantId } = useAuth();

  return (
    <PageShell maxWidth="5xl">
      <PageHeader
        breadcrumb={[
          { label: 'Inicio', href: '/' },
          { label: 'Promedios Mensuales' },
        ]}
        title="Promedios Mensuales de Capacitación"
        description="Promedio de calificaciones por empleado, separado por tipo de evaluación"
      />

      {!plantId ? (
        <LoadingState variant="form" />
      ) : (
        <Tabs defaultValue="hot" className="space-y-6">
          <TabsList className="h-auto flex-wrap gap-2 bg-transparent p-0">
            <TabsTrigger value="hot">
              Evaluación Caliente
            </TabsTrigger>
            <TabsTrigger value="cold">
              Evaluación Frío
            </TabsTrigger>
          </TabsList>

          <TabsContent value="hot">
            <TabPanel plantId={plantId} tipo="hot" tabId="hot" />
          </TabsContent>

          <TabsContent value="cold">
            <TabPanel plantId={plantId} tipo="cold" tabId="cold" />
          </TabsContent>
        </Tabs>
      )}
    </PageShell>
  );
}
