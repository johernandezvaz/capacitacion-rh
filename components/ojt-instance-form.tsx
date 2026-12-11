"use client";

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { FileDown, Save, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { OjtEmployeeSelect } from '@/components/ojt-employee-select';
import { OjtSignatureCanvas } from '@/components/ojt-signature-canvas';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/auth-context';
import { generateOjtInstancePdf } from '@/lib/ojt-pdf';
import type { Employee, OjtRecord, OjtInstanceSignature } from '@/types/database';
import { DataTableShell } from '@/components/data-table-shell';
import { LoadingState } from '@/components/loading-state';

type InstanceEntryRow = {
  entry_id: string;
  conocimiento_requerido: string | null;
  habilidades: string | null;
  fuentes_informacion: string | null;
  procedimientos_internos: string | null;
  metodo_entrenamiento: string | null;
  duracion: string | null;
  puesto_responsable: string | null;
  fecha_planeada_terminacion: string | null;
  instance_entry_id: string | null;
  fecha_real_inicio: string;
  fecha_real_termino: string;
  efectividad: string;
  responsable_nombre: string;
  responsable_firma_url: string | null;
  empleado_firma_url: string | null;
  comentarios: string;
};

type SectionGroup = {
  section_id: string;
  section_nombre: string;
  tipo: string;
  orden: number;
  rows: InstanceEntryRow[];
};

const PILOTO_LABELS: Record<string, string> = {
  P01: 'P01 — Define and Deploy the strategy',
  P02: 'P02 — Manage the safety and environment',
  C02: 'C02 — Fulfill Market Expectation',
  C03: 'C03 — Manage the development of product and process',
  C04: 'C04 — Manufacture ship, invoice and be paid in mass production',
  S01: 'S01 — Manage the suppliers for product and services',
  S05: 'S05 — Perform Physical test and Metrological Measurements',
  S06: 'S06 — Manage Information Technology',
  S09: "S09 — Provide the means and infrastructure and ensure it's reliability",
  S10: 'S10 — Recruit, involve, Motivate and manage the human ressources and their health',
};

interface OjtInstanceFormProps {
  instanceId: string;
  templateId: string;
  plantId?: string | null;
  isPublic?: boolean;
  publicToken?: string;
}

export function OjtInstanceForm({ instanceId, templateId, plantId: propPlantId, isPublic, publicToken }: OjtInstanceFormProps) {
  const { toast } = useToast();
  const { plantId: authPlantId } = useAuth();
  const plantId = propPlantId ?? authPlantId;

  const usePublicApi = Boolean(isPublic && publicToken);
  const instanceApiUrl = usePublicApi
    ? `/public/ojt/${encodeURIComponent(publicToken!)}/instance`
    : `/api/ojt/instances/${instanceId}`;
  const employeesApiUrl = usePublicApi
    ? `/public/ojt/${encodeURIComponent(publicToken!)}/employees`
    : `/employees/data${plantId ? `?plant_id=${plantId}` : ''}`;

  const [employees, setEmployees] = useState<Employee[]>([]);
  const [template, setTemplate] = useState<OjtRecord | null>(null);
  const [jefeNombre, setJefeNombre] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const [employeeId, setEmployeeId] = useState<string | null>(null);
  const [employeeLabel, setEmployeeLabel] = useState('');
  const [jefeDirectoId, setJefeDirectoId] = useState<string | null>(null);
  const [jefeDirectoLabel, setJefeDirectoLabel] = useState('');
  const [nombre, setNombre] = useState('');
  const [fechaInicio, setFechaInicio] = useState('');
  const [fechaTermino, setFechaTermino] = useState('');

  const [groups, setGroups] = useState<SectionGroup[]>([]);

  const [signatures, setSignatures] = useState<Record<string, OjtInstanceSignature>>({});
  const [sigNames, setSigNames] = useState({ empleado: '', jefe_directo: '', recursos_humanos: '' });
  const [sigDates, setSigDates] = useState({ empleado: '', jefe_directo: '', recursos_humanos: '' });
  const [sigUrls, setSigUrls] = useState({ empleado: '', jefe_directo: '', recursos_humanos: '' });

  useEffect(() => {
    fetch(employeesApiUrl, { credentials: 'include' })
      .then(res => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then(json => setEmployees(json.employees || []))
      .catch(err => console.error('Error loading employees:', err));
  }, [employeesApiUrl]);

  useEffect(() => {
    if (!instanceId) return;
    (async () => {
      setIsLoading(true);
      try {
        const res = await fetch(instanceApiUrl, { credentials: 'include' });
        if (!res.ok) throw new Error('Error al cargar datos de la instancia OJT');
        const json = await res.json();

        setTemplate(json.template ?? null);
        setJefeNombre(json.template?.jefe_directo_nombre ?? '');

        const inst = json.instance;
        if (inst) {
          setEmployeeId(inst.employee_id);
          setEmployeeLabel(inst.empleado_nombre ?? '');
          setJefeDirectoId(inst.jefe_directo_id ?? null);
          setJefeDirectoLabel(inst.jefe_nombre ?? '');
          setNombre(inst.nombre ?? '');
          setFechaInicio(inst.fecha_inicio ?? '');
          setFechaTermino(inst.fecha_termino ?? '');
        }

        const built: SectionGroup[] = (json.sections || []).map((s: any) => ({
          section_id: s.id,
          section_nombre: s.nombre,
          tipo: s.tipo,
          orden: s.orden,
          rows: (s.entries || []).map((e: any) => {
            const ie = e.instance_entry;
            return {
              entry_id: e.id,
              conocimiento_requerido: e.conocimiento_requerido,
              habilidades: e.habilidades,
              fuentes_informacion: e.fuentes_informacion,
              procedimientos_internos: e.procedimientos_internos,
              metodo_entrenamiento: e.metodo_entrenamiento,
              duracion: e.duracion,
              // La instancia puede conservar un puesto distinto al definido en la plantilla.
              // Si aún no tiene uno propio, muestra el de la plantilla como valor inicial.
              puesto_responsable: ie?.puesto_responsable ?? e.puesto_responsable ?? null,
              fecha_planeada_terminacion: ie?.fecha_planeada_terminacion ?? '',
              instance_entry_id: ie?.id ?? null,
              fecha_real_inicio: ie?.fecha_real_inicio ?? '',
              fecha_real_termino: ie?.fecha_real_termino ?? '',
              efectividad: ie?.efectividad != null ? String(ie.efectividad) : '',
              responsable_nombre: ie?.responsable_nombre ?? '',
              responsable_firma_url: ie?.responsable_firma_url ?? null,
              empleado_firma_url: ie?.empleado_firma_url ?? null,
              comentarios: ie?.comentarios ?? '',
            } as InstanceEntryRow;
          }),
        }));
        setGroups(built);

        const sigMap: Record<string, OjtInstanceSignature> = {};
        const names = { empleado: '', jefe_directo: '', recursos_humanos: '' };
        const dates = { empleado: '', jefe_directo: '', recursos_humanos: '' };
        const urls = { empleado: '', jefe_directo: '', recursos_humanos: '' };
        (json.signatures || []).forEach((s: OjtInstanceSignature) => {
          sigMap[s.signer_type] = s;
          names[s.signer_type as keyof typeof names] = s.signer_name ?? '';
          dates[s.signer_type as keyof typeof dates] = s.signed_at ?? '';
          urls[s.signer_type as keyof typeof urls] = s.firma_url ?? '';
        });
        setSignatures(sigMap);
        setSigNames(names);
        setSigDates(dates);
        setSigUrls(urls);
      } catch (err: any) {
        console.error('Error loading instance data:', err);
      } finally {
        setIsLoading(false);
      }
    })();
  }, [instanceId, instanceApiUrl]);

  const avgEfectividad = useMemo(() => {
    const allRows = groups.flatMap(g => g.rows);
    const totalRows = allRows.length;
    if (totalRows === 0) return null;

    const suma = allRows.reduce((acc, r) => {
      const val = parseFloat(r.efectividad);
      return acc + (isNaN(val) ? 0 : val);
    }, 0);

    const hayAlgunValor = allRows.some(r => !isNaN(parseFloat(r.efectividad)));
    if (!hayAlgunValor) return null;

    return Math.round(suma / totalRows);
  }, [groups]);

  const saveInstanceEntryField = useCallback(async (
    groupIdx: number, rowIdx: number, field: string, value: string
  ) => {
    const row = groups[groupIdx].rows[rowIdx];
    const payload: Record<string, any> = {
      [field]: (field === 'efectividad') ? (value ? parseInt(value) : null) : (value || null),
    };

    try {
      const res = await fetch(instanceApiUrl, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          instance_entry: {
            id: row.instance_entry_id,
            entry_id: row.entry_id,
            ...payload,
          },
        }),
        credentials: 'include',
      });
      if (res.ok) {
        const json = await res.json();
        if (json.instance_entry_id && !row.instance_entry_id) {
          setGroups(prev => prev.map((g, gi) => gi !== groupIdx ? g : {
            ...g,
            rows: g.rows.map((r, ri) => ri !== rowIdx ? r : { ...r, instance_entry_id: json.instance_entry_id }),
          }));
        }
      }
    } catch (err) {
      console.error('Error saving instance entry field:', err);
      toast({ title: 'Error', description: 'No se pudo guardar el cambio', variant: 'destructive' });
    }
  }, [groups, instanceApiUrl, toast]);

  const updateRowLocal = (gIdx: number, rIdx: number, field: string, value: string | null) =>
    setGroups(prev => prev.map((g, gi) => gi !== gIdx ? g : {
      ...g,
      rows: g.rows.map((r, ri) => ri !== rIdx ? r : { ...r, [field]: value }),
    }));

  const updateRowFirmaUrl = async (gIdx: number, rIdx: number, url: string) => {
    const row = groups[gIdx].rows[rIdx];

    setGroups(prev => prev.map((g, gi) => gi !== gIdx ? g : {
      ...g,
      rows: g.rows.map((r, ri) => ri !== rIdx ? r : { ...r, responsable_firma_url: url }),
    }));

    try {
      const res = await fetch(instanceApiUrl, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          instance_entry: {
            id: row.instance_entry_id,
            entry_id: row.entry_id,
            responsable_firma_url: url,
          },
        }),
        credentials: 'include',
      });
      if (res.ok) {
        const json = await res.json();
        if (json.instance_entry_id && !row.instance_entry_id) {
          setGroups(prev => prev.map((g, gi) => gi !== gIdx ? g : {
            ...g,
            rows: g.rows.map((r, ri) => ri !== rIdx ? r : { ...r, instance_entry_id: json.instance_entry_id }),
          }));
        }
      }
    } catch (err) {
      console.error('Error guardando firma responsable:', err);
      toast({ title: 'Error', description: 'No se pudo guardar la firma del responsable', variant: 'destructive' });
    }
  };

  const updateRowEmpleadoFirmaUrl = async (gIdx: number, rIdx: number, url: string) => {
    const row = groups[gIdx].rows[rIdx];

    setGroups(prev => prev.map((g, gi) => gi !== gIdx ? g : {
      ...g,
      rows: g.rows.map((r, ri) => ri !== rIdx ? r : { ...r, empleado_firma_url: url }),
    }));

    try {
      const res = await fetch(instanceApiUrl, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          instance_entry: {
            id: row.instance_entry_id,
            entry_id: row.entry_id,
            empleado_firma_url: url,
          },
        }),
        credentials: 'include',
      });
      if (res.ok) {
        const json = await res.json();
        if (json.instance_entry_id && !row.instance_entry_id) {
          setGroups(prev => prev.map((g, gi) => gi !== gIdx ? g : {
            ...g,
            rows: g.rows.map((r, ri) => ri !== rIdx ? r : { ...r, instance_entry_id: json.instance_entry_id }),
          }));
        }
      }
    } catch (err) {
      console.error('Error guardando firma empleado:', err);
      toast({ title: 'Error', description: 'No se pudo guardar la firma del empleado', variant: 'destructive' });
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const avg = avgEfectividad;
      const res = await fetch(instanceApiUrl, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employee_id: employeeId,
          jefe_directo_id: jefeDirectoId,
          nombre: nombre || null,
          fecha_inicio: fechaInicio || null,
          fecha_termino: fechaTermino || null,
          average_efectividad: avg,
        }),
        credentials: 'include',
      });

      if (!res.ok) {
        const json = await res.json();
        throw new Error(json.error || 'No se pudo guardar la instancia');
      }

      toast({ title: 'Guardado', description: 'Instancia actualizada correctamente' });
    } catch (err: any) {
      toast({ title: 'Error', description: err.message || 'No se pudo guardar', variant: 'destructive' });
    } finally {
      setIsSaving(false);
    }
  };

  const saveSignature = async (type: 'empleado' | 'jefe_directo' | 'recursos_humanos') => {
    try {
      const res = await fetch(instanceApiUrl, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          signature: {
            signer_type: type,
            signer_name: sigNames[type] || null,
            signed_at: sigDates[type] || null,
            firma_url: sigUrls[type] || null,
          },
        }),
        credentials: 'include',
      });
      if (res.ok) {
        const json = await res.json();
        if (json.signature) {
          setSignatures(prev => ({ ...prev, [type]: json.signature }));
        }
      }
    } catch (err) {
      console.error('Error guardando firma de liberación:', err);
      toast({ title: 'Error', description: 'No se pudo guardar la firma de liberación', variant: 'destructive' });
    }
  };

  const updateSigFirmaUrl = async (type: 'empleado' | 'jefe_directo' | 'recursos_humanos', url: string) => {
    setSigUrls(prev => ({ ...prev, [type]: url }));
    try {
      const res = await fetch(instanceApiUrl, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          signature: {
            signer_type: type,
            signer_name: sigNames[type] || null,
            signed_at: sigDates[type] || null,
            firma_url: url,
          },
        }),
        credentials: 'include',
      });
      if (res.ok) {
        const json = await res.json();
        if (json.signature) {
          setSignatures(prev => ({ ...prev, [type]: json.signature }));
        }
      }
    } catch (err) {
      console.error('Error guardando firma de liberación:', err);
      toast({ title: 'Error', description: 'No se pudo guardar la firma de liberación', variant: 'destructive' });
    }
  };

  const handleExportPdf = async () => {
    if (!template) return;
    setIsExporting(true);
    try {
      await generateOjtInstancePdf({
        template,
        jefeNombre: jefeDirectoLabel || jefeNombre,
        nombre,
        fechaInicio,
        fechaTermino,
        avgEfectividad,
        groups,
        sigNames,
        sigDates,
        sigUrls,
      });
    } catch (err: any) {
      toast({ title: 'Error', description: 'No se pudo generar el PDF', variant: 'destructive' });
    } finally {
      setIsExporting(false);
    }
  };

  if (isLoading) return (
    <LoadingState variant="form" />
  );

  const templateReadOnly = [
    { label: 'Puesto', value: template?.puesto || '—' },
    { label: 'Período de Entrenamiento', value: template?.periodo_entrenamiento || '—' },
    {
      label: 'Piloto de Proceso',
      value: template?.es_piloto_proceso
        ? (template.piloto_proceso_codigo ? PILOTO_LABELS[template.piloto_proceso_codigo] ?? template.piloto_proceso_codigo : 'Sí')
        : 'No',
    },
    { label: 'Integrante de Brigada', value: template?.es_integrante_brigada ? 'Sí' : 'No' },
  ];

  const sigTypes = ['empleado', 'jefe_directo', 'recursos_humanos'] as const;
  const sigLabels: Record<string, string> = { empleado: 'Empleado', jefe_directo: 'Jefe Directo', recursos_humanos: 'Recursos Humanos' };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          {avgEfectividad != null && (
            <span className="rounded-pill bg-surface-soft px-3 py-1.5 text-body-sm-bold text-ink tabular-nums">
              Efectividad Promedio: <span className="text-primary">{avgEfectividad}%</span>
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Button type="button" variant="outline" onClick={handleExportPdf} disabled={isExporting} className="gap-2">
            <FileDown className="w-4 h-4" />
            {isExporting ? 'Generando...' : 'Exportar PDF'}
          </Button>
          <Button onClick={handleSave} disabled={isSaving}>
            <Save className="w-4 h-4 mr-2" />
            {isSaving ? 'Guardando...' : 'Guardar'}
          </Button>
        </div>
      </div>

      <div className="bg-card border border-hairline-soft rounded-xl p-4 sm:p-6">
        <h2 className="text-section-title text-ink mb-3 pb-2 border-b border-hairline-soft">
          Datos de la Plantilla <span className="text-xs font-normal text-muted-foreground">(solo lectura)</span>
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {templateReadOnly.map(item => (
            <div key={item.label}>
              <p className="text-xs text-muted-foreground mb-0.5">{item.label}</p>
              <p className="text-sm font-medium text-foreground">{item.value}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-card border border-hairline-soft rounded-xl p-4 sm:p-6">
        <h2 className="text-section-title text-ink mb-4 pb-2 border-b border-hairline-soft">Datos del Empleado</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="space-y-1">
            <Label htmlFor="inst-empleado">Empleado</Label>
              <OjtEmployeeSelect
                id="inst-empleado"
              value={employeeLabel}
              placeholder="Buscar empleado..."
              employees={employees}
              onSelect={emp => {
                if (emp) { setEmployeeId(emp.id); setEmployeeLabel(emp.nombre); if (!nombre) setNombre(emp.nombre); }
                else { setEmployeeId(null); setEmployeeLabel(''); }
              }}
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="inst-jefe">Jefe Directo</Label>
              <OjtEmployeeSelect
                id="inst-jefe"
              value={jefeDirectoLabel}
              placeholder="Buscar jefe directo..."
              employees={employees}
              onSelect={emp => {
                if (emp) { setJefeDirectoId(emp.id); setJefeDirectoLabel(emp.nombre); }
                else { setJefeDirectoId(null); setJefeDirectoLabel(''); }
              }}
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="inst-nombre">Nombre</Label>
            <Input id="inst-nombre" value={nombre} onChange={e => setNombre(e.target.value)} placeholder="Nombre completo" />
          </div>
          <div className="space-y-1">
            <Label htmlFor="inst-inicio">Fecha Inicio</Label>
            <Input id="inst-inicio"  type="date" value={fechaInicio} onChange={e => setFechaInicio(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label htmlFor="inst-termino">Fecha Término</Label>
            <Input id="inst-termino"  type="date" value={fechaTermino} onChange={e => setFechaTermino(e.target.value)} />
          </div>
        </div>
      </div>

      <div className="bg-card border border-hairline-soft rounded-xl p-4 sm:p-6">
        <h2 className="text-section-title text-ink mb-4 pb-2 border-b border-hairline-soft">Tabla de Evaluación</h2>
        <DataTableShell density="compact" rows="custom">
          <table className="w-full border-collapse text-xs" style={{ minWidth: '1700px' }}>
            <thead>
              <tr>
                {[
                  'Conocimiento Requerido', 'Habilidades', 'Fuentes de Información', 'Procedimientos Internos',
                  'Método de Entrenamiento', 'Duración', 'F. Planeada Terminación',
                  'F. Real Inicio', 'F. Real Término', 'Efectividad %', 'Firma Empleado', 'Puesto Responsable', 'Responsable', 'Comentarios',
                ].map((h, i) => (
                  <th key={i} className="border border-white/15 text-left whitespace-nowrap"
                    style={{ minWidth: i < 6 || i === 11 ? '140px' : i === 10 || i === 12 ? '150px' : '120px' }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {groups.map((group, gIdx) => (
                <React.Fragment key={group.section_id}>
                  <tr className="bg-ink-button/10">
                    <td colSpan={14} className="border border-hairline-soft px-3 py-1.5">
                      <span className="font-semibold text-foreground text-xs uppercase tracking-wide">
                        {group.section_nombre}
                      </span>
                    </td>
                  </tr>
                  {group.rows.map((row, rIdx) => (
                    <tr key={row.entry_id} className={`transition-colors hover:bg-primary-soft ${rIdx % 2 === 1 ? 'bg-surface-soft' : ''}`}>
                      {[
                        row.conocimiento_requerido, row.habilidades, row.fuentes_informacion,
                        row.procedimientos_internos, row.metodo_entrenamiento, row.duracion,
                      ].map((val, ci) => {
                        const rawVal = val || '';

                        if (ci === 2 && rawVal) {
                          const urlRegex = /(https?:\/\/[^\s]+)/g;
                          const parts = rawVal.split(urlRegex);
                          return (
                            <td key={ci} className="border border-hairline-soft px-2 py-1 text-muted-foreground align-top">
                              <div className="whitespace-pre-wrap break-words text-xs">
                                {parts.map((part, pIdx) => {
                                  if (part.match(urlRegex)) {
                                    return (
                                      <a
                                        key={pIdx}
                                        href={part}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-0.5 text-primary hover:text-primary-deep transition-colors font-medium mx-0.5"
                                        title={`Abrir: ${part}`}
                                      >
                                        <span className="underline max-w-[150px] truncate align-bottom inline-block">{part}</span>
                                        <ExternalLink className="w-3 h-3 shrink-0" />
                                      </a>
                                    );
                                  }
                                  return <span key={pIdx}>{part}</span>;
                                })}
                              </div>
                            </td>
                          );
                        }

                        return (
                          <td key={ci} className="border border-hairline-soft px-2 py-1 text-muted-foreground align-top whitespace-pre-wrap text-xs">
                            {rawVal || '—'}
                          </td>
                        );
                      })}
                      <td className="border border-hairline-soft px-1 py-0.5">
                        <input type="date" value={row.fecha_planeada_terminacion || ''}
                          aria-label="Fecha planeada de terminación"
                          onChange={e => updateRowLocal(gIdx, rIdx, 'fecha_planeada_terminacion', e.target.value)}
                          onBlur={e => saveInstanceEntryField(gIdx, rIdx, 'fecha_planeada_terminacion', e.target.value)}
                          className="w-full h-7 px-1.5 text-xs bg-transparent border-none outline-none focus:bg-background focus:border focus:border-ring rounded"
                        />
                      </td>
                      <td className="border border-hairline-soft px-1 py-0.5">
                        <input type="date" value={row.fecha_real_inicio}
                          aria-label="Fecha real de inicio"
                          onChange={e => updateRowLocal(gIdx, rIdx, 'fecha_real_inicio', e.target.value)}
                          onBlur={e => saveInstanceEntryField(gIdx, rIdx, 'fecha_real_inicio', e.target.value)}
                          className="w-full h-7 px-1.5 text-xs bg-transparent border-none outline-none focus:bg-background focus:border focus:border-ring rounded"
                        />
                      </td>
                      <td className="border border-hairline-soft px-1 py-0.5">
                        <input type="date" value={row.fecha_real_termino}
                          aria-label="Fecha real de término"
                          onChange={e => updateRowLocal(gIdx, rIdx, 'fecha_real_termino', e.target.value)}
                          onBlur={e => saveInstanceEntryField(gIdx, rIdx, 'fecha_real_termino', e.target.value)}
                          className="w-full h-7 px-1.5 text-xs bg-transparent border-none outline-none focus:bg-background focus:border focus:border-ring rounded"
                        />
                      </td>
                      <td className="border border-hairline-soft px-1 py-0.5">
                        <input type="number" min="0" max="100" value={row.efectividad}
                          aria-label="Efectividad"
                          onChange={e => updateRowLocal(gIdx, rIdx, 'efectividad', e.target.value)}
                          onBlur={e => saveInstanceEntryField(gIdx, rIdx, 'efectividad', e.target.value)}
                          placeholder="0-100"
                          className="w-full h-7 px-1.5 text-xs bg-transparent border-none outline-none focus:border focus:border-ring rounded"
                          style={{ minWidth: '70px' }}
                        />
                      </td>
                      <td className="border border-hairline-soft px-1 py-0.5" style={{ minWidth: '150px' }}>
                        <div className="space-y-1">
                          <OjtSignatureCanvas
                            currentUrl={row.empleado_firma_url}
                            instanceId={instanceId}
                            fieldKey={`empleado_entry_${row.entry_id}`}
                            onSave={url => updateRowEmpleadoFirmaUrl(gIdx, rIdx, url)}
                          />
                          <p className="text-[10px] text-center text-muted-foreground">Firma Empleado</p>
                        </div>
                      </td>
                      <td className="border border-hairline-soft px-1 py-0.5" style={{ minWidth: '160px' }}>
                        <input
                          type="text"
                          value={row.puesto_responsable || ''}
                          placeholder="Puesto responsable..."
                          aria-label="Puesto responsable"
                          onChange={e => updateRowLocal(gIdx, rIdx, 'puesto_responsable', e.target.value)}
                          onBlur={e => saveInstanceEntryField(gIdx, rIdx, 'puesto_responsable', e.target.value)}
                          className="w-full h-7 px-1.5 text-xs bg-transparent border-none outline-none focus:bg-background focus:border focus:border-ring rounded border border-border"
                        />
                        <p className="px-1 pt-0.5 text-[10px] text-muted-foreground">Solo para esta instancia</p>
                      </td>
                      <td className="border border-hairline-soft px-1 py-0.5" style={{ minWidth: '150px' }}>
                        <div className="space-y-1">
                          <OjtSignatureCanvas
                            currentUrl={row.responsable_firma_url}
                            instanceId={instanceId}
                            fieldKey={`entry_${row.entry_id}`}
                            onSave={url => updateRowFirmaUrl(gIdx, rIdx, url)}
                          />
                          <input
                            type="text"
                            value={row.responsable_nombre}
                            placeholder="Nombre..."
                            aria-label="Nombre del responsable"
                            onChange={e => updateRowLocal(gIdx, rIdx, 'responsable_nombre', e.target.value)}
                            onBlur={e => saveInstanceEntryField(gIdx, rIdx, 'responsable_nombre', e.target.value)}
                            className="w-full h-6 px-1.5 text-xs bg-transparent border-none outline-none focus:bg-background focus:border focus:border-ring rounded border border-border"
                          />
                        </div>
                      </td>
                      <td className="border border-hairline-soft px-1 py-0.5">
                        <textarea
                          value={row.comentarios}
                          onChange={e => {
                            e.target.style.height = 'auto';
                            e.target.style.height = `${e.target.scrollHeight}px`;
                            updateRowLocal(gIdx, rIdx, 'comentarios', e.target.value);
                          }}
                          onFocus={e => {
                            e.target.style.height = 'auto';
                            e.target.style.height = `${e.target.scrollHeight}px`;
                          }}
                          onBlur={e => {
                            e.target.style.height = '28px';
                            saveInstanceEntryField(gIdx, rIdx, 'comentarios', e.target.value);
                          }}
                          placeholder="Comentarios..."
                          aria-label="Comentarios"
                          className="w-full min-h-[28px] px-1.5 py-1 text-xs bg-transparent border-none outline-none focus:bg-background focus:border focus:border-ring rounded resize-none overflow-hidden"
                          style={{ height: '28px' }}
                        />
                      </td>
                    </tr>
                  ))}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </DataTableShell>
      </div>

      <div className="bg-card border border-hairline-soft rounded-xl p-4 sm:p-6">
        <h2 className="text-section-title text-ink mb-4 pb-2 border-b border-hairline-soft">Firmas de Liberación</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {sigTypes.map(type => (
            <div key={type} className="space-y-4 border border-hairline-soft rounded-lg p-4">
              <p className="text-caption-bold text-muted-foreground uppercase tracking-wide">{sigLabels[type]}</p>
              <OjtSignatureCanvas
                currentUrl={sigUrls[type] || null}
                instanceId={instanceId}
                fieldKey={type}
                onSave={url => updateSigFirmaUrl(type, url)}
              />
              <div className="space-y-1">
                <Label htmlFor={`firma-nombre-${type}`}>Nombre</Label>
                <Input
                  id={`firma-nombre-${type}`}
                  value={sigNames[type]}
                  onChange={e => setSigNames(prev => ({ ...prev, [type]: e.target.value }))}
                  onBlur={() => saveSignature(type)}
                  placeholder="Nombre completo"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor={`firma-fecha-${type}`}>Fecha de Firma</Label>
                <Input
                  id={`firma-fecha-${type}`}
                  type="date"
                  value={sigDates[type]}
                  onChange={e => setSigDates(prev => ({ ...prev, [type]: e.target.value }))}
                  onBlur={() => saveSignature(type)}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
