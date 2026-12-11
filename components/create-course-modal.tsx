"use client";

import { useState, useEffect, useRef } from 'react';
import { ChevronDown, Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { Textarea } from '@/components/ui/textarea';

export interface CreateCourseModalPrefill {
  name?: string;
  instInterno?: boolean;
  proveedorSugerido?: string;
  costo?: string;
  fechaProgramada?: string;
  fechaReal?: string;
  durationHours?: string;
  desarrolloPersonal?: boolean;
  habilidadesBlandas?: boolean;
  prevencionRiesgos?: boolean;
  habilidadesTecnicas?: boolean;
  comentarioDnc?: string;
}

interface DeteccionOption {
  id: string;
  nombre: string;
  inst_interno: boolean;
  inst_externo: boolean;
  proveedor_sugerido: string | null;
  costo: number | null;
  desarrollo_personal: boolean;
  habilidades_blandas: boolean;
  prevencion_riesgos: boolean;
  habilidades_tecnicas: boolean;
  fecha_programada: string | null;
  fecha_real: string | null;
  duration_hours: number | null;
}

interface CreateCourseModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
  yearId: string;
  plantId: string;
  prefill?: CreateCourseModalPrefill;
}

export function CreateCourseModal({
  open,
  onOpenChange,
  onSuccess,
  yearId,
  plantId,
  prefill,
}: CreateCourseModalProps) {
  const [name, setName] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [duration, setDuration] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const [isDncOpen, setIsDncOpen] = useState(false);
  const [instInterno, setInstInterno] = useState(false);
  const [instExterno, setInstExterno] = useState(false);
  const [proveedorSugerido, setProveedorSugerido] = useState('');
  const [costo, setCosto] = useState('');
  const [fechaProgramada, setFechaProgramada] = useState('');
  const [fechaReal, setFechaReal] = useState('');
  const [desarrolloPersonal, setDesarrolloPersonal] = useState(false);
  const [habilidadesBlandas, setHabilidadesBlandas] = useState(false);
  const [prevencionRiesgos, setPrevencionRiesgos] = useState(false);
  const [habilidadesTecnicas, setHabilidadesTecnicas] = useState(false);
  const [comentarioDnc, setComentarioDnc] = useState('');

  const [detecciones, setDetecciones] = useState<DeteccionOption[]>([]);
  const [selectedDeteccionId, setSelectedDeteccionId] = useState<string | null>(null);
  const [detSearch, setDetSearch] = useState('');
  const [detDropOpen, setDetDropOpen] = useState(false);
  const detDropRef = useRef<HTMLDivElement>(null);

  const { toast } = useToast();

  useEffect(() => {
    if (open && plantId && yearId) {
      loadDetecciones();
    }
  }, [open, plantId, yearId]);

  const loadDetecciones = async () => {
    try {
      const res = await fetch(`/year/${yearId}/data?plant_id=${plantId}`);
      if (res.ok) {
        const json = await res.json();
        setDetecciones(json.detecciones || []);
      }
    } catch (err) {
      console.error('[CreateCourseModal] Error loading detecciones:', err);
    }
  };

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (detDropRef.current && !detDropRef.current.contains(e.target as Node)) {
        setDetDropOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    if (open && prefill) {
      setName(prefill.name ?? '');
      setInstInterno(prefill.instInterno ?? false);
      setProveedorSugerido(prefill.proveedorSugerido ?? '');
      setCosto(prefill.costo ?? '');
      setFechaProgramada(prefill.fechaProgramada ?? '');
      setFechaReal(prefill.fechaReal ?? '');
      setDuration(prefill.durationHours ?? '');
      setDesarrolloPersonal(prefill.desarrolloPersonal ?? false);
      setHabilidadesBlandas(prefill.habilidadesBlandas ?? false);
      setPrevencionRiesgos(prefill.prevencionRiesgos ?? false);
      setHabilidadesTecnicas(prefill.habilidadesTecnicas ?? false);
      setComentarioDnc(prefill.comentarioDnc ?? '');
      setIsDncOpen(true);
    }
  }, [open, prefill]);

  const applyDeteccion = (det: DeteccionOption) => {
    setSelectedDeteccionId(det.id);
    setDetSearch(det.nombre);
    setDetDropOpen(false);
    setInstInterno(!!det.inst_interno);
    setInstExterno(!!det.inst_externo);
    setProveedorSugerido(det.proveedor_sugerido ?? '');
    setCosto(det.costo != null ? String(det.costo) : '');
    setDesarrolloPersonal(det.desarrollo_personal);
    setHabilidadesBlandas(det.habilidades_blandas);
    setPrevencionRiesgos(det.prevencion_riesgos);
    setHabilidadesTecnicas(det.habilidades_tecnicas);
    setFechaProgramada(det.fecha_programada ?? '');
    setFechaReal(det.fecha_real ?? '');
    setDuration(det.duration_hours != null ? String(det.duration_hours) : duration);
    setIsDncOpen(true);
  };

  const clearDeteccion = () => {
    setSelectedDeteccionId(null);
    setDetSearch('');
    setInstInterno(false);
    setInstExterno(false);
    setProveedorSugerido('');
    setCosto('');
    setDesarrolloPersonal(false);
    setHabilidadesBlandas(false);
    setPrevencionRiesgos(false);
    setHabilidadesTecnicas(false);
    setFechaProgramada('');
    setFechaReal('');
  };

  const resetForm = () => {
    setName('');
    setStartDate('');
    setEndDate('');
    setDuration('');
    setIsDncOpen(false);
    setInstInterno(false);
    setInstExterno(false);
    setProveedorSugerido('');
    setCosto('');
    setFechaProgramada('');
    setFechaReal('');
    setDesarrolloPersonal(false);
    setHabilidadesBlandas(false);
    setPrevencionRiesgos(false);
    setHabilidadesTecnicas(false);
    setComentarioDnc('');
    setSelectedDeteccionId(null);
    setDetSearch('');
    setDetDropOpen(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim() || !duration) {
      toast({
        title: 'Error',
        description: 'Por favor completa todos los campos',
        variant: 'destructive',
      });
      return;
    }

    const durationNumber = parseFloat(duration);
    if (isNaN(durationNumber) || durationNumber <= 0) {
      toast({
        title: 'Error',
        description: 'La duración debe ser mayor a 0',
        variant: 'destructive',
      });
      return;
    }

    if (startDate && endDate && endDate < startDate) {
      toast({
        title: 'Error',
        description: 'La fecha de fin debe ser posterior o igual a la fecha de inicio',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);

    try {
      const dateValue = startDate || new Date().toISOString().split('T')[0];

      const res = await fetch('/api/courses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          year_id: yearId,
          name: name.trim(),
          date: dateValue,
          start_date: startDate || null,
          end_date: endDate || null,
          duration_hours: durationNumber,
          inst_interno: instInterno,
          inst_externo: instExterno,
          proveedor_sugerido: proveedorSugerido.trim() || null,
          costo: costo ? parseFloat(costo) : null,
          fecha_programada: fechaProgramada || null,
          fecha_real: fechaReal || null,
          desarrollo_personal: desarrolloPersonal,
          habilidades_blandas: habilidadesBlandas,
          prevencion_riesgos: prevencionRiesgos,
          habilidades_tecnicas: habilidadesTecnicas,
          comentario_dnc: comentarioDnc.trim() || null,
          deteccion_id: selectedDeteccionId || null,
        }),
        credentials: 'include',
      });

      if (!res.ok) {
        const json = await res.json();
        throw new Error(json.error || 'No se pudo crear el curso');
      }

      resetForm();
      onSuccess();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'No se pudo crear el curso',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    resetForm();
    onOpenChange(false);
  };

  const filteredDetecciones = detecciones.filter(d =>
    !detSearch || d.nombre.toLowerCase().includes(detSearch.toLowerCase())
  );

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Crear Curso</DialogTitle>
          <DialogDescription>
            Ingresa los detalles del nuevo curso de capacitación
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nombre del Curso<span aria-hidden="true" className="ml-0.5 text-critical">*</span></Label>
              <Input
                id="name"
                type="text"
                placeholder="Ej: Seguridad en el Trabajo"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="start-date">Fecha de Inicio</Label>
                <Input
                  id="start-date"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="end-date">Fecha de Fin</Label>
                <Input
                  id="end-date"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="duration">Duración (horas)<span aria-hidden="true" className="ml-0.5 text-critical">*</span></Label>
              <Input
                id="duration"
                type="number"
                placeholder="8"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                min="0.1"
                step="any"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="deteccion-search">Originado de detección <span className="font-normal text-muted-foreground">(opcional)</span></Label>
              <div className="relative" ref={detDropRef}>
                <div className="flex items-center gap-1.5">
                  <div className="relative flex-1">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
                    <Input
                    id="deteccion-search"
                    type="text"
                    value={detSearch}
                    onChange={e => { setDetSearch(e.target.value); setDetDropOpen(true); }}
                    onFocus={() => setDetDropOpen(true)}
                    placeholder="Buscar detección..."
                    autoComplete="off"
                    className="pl-8"
                  />
                  </div>
                  {selectedDeteccionId && (
                    <button type="button" onClick={clearDeteccion}
                      className="p-2 rounded-pill hover:bg-surface-soft text-muted-foreground hover:text-ink transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    title="Limpiar selección" aria-label="Limpiar selección">
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {detDropOpen && filteredDetecciones.length > 0 && (
                  <div className="absolute z-50 mt-1 w-full bg-canvas border border-hairline-soft rounded-field shadow-elevation-2 max-h-52 overflow-y-auto">
                    {filteredDetecciones.map(det => (
                      <button
                        key={det.id}
                        type="button"
                        onClick={() => applyDeteccion(det)}
                        className={`w-full text-left px-3 py-2 text-sm hover:bg-primary-soft transition-colors ${selectedDeteccionId === det.id ? 'bg-primary-soft font-medium text-primary' : ''}`}
                      >
                        {det.nombre}
                      </button>
                    ))}
                  </div>
                )}

                {detDropOpen && detSearch && filteredDetecciones.length === 0 && (
                  <div className="absolute z-50 mt-1 w-full bg-canvas border border-hairline-soft rounded-field shadow-elevation-2 px-3 py-2 text-sm text-muted-foreground">
                    Sin resultados
                  </div>
                )}
              </div>
              {selectedDeteccionId && (
                <p className="text-caption-bold text-success-soft-text flex items-center gap-1.5">
                <span aria-hidden="true" className="inline-block w-2 h-2 rounded-full bg-success" />
                  Datos DNC auto-rellenados desde la detección seleccionada
                </p>
              )}
            </div>

            <div className="border border-hairline-soft rounded-lg overflow-hidden">
              <button
                type="button"
                onClick={() => setIsDncOpen(!isDncOpen)}
                aria-expanded={isDncOpen}
              className="w-full flex items-center justify-between px-4 py-3 bg-canvas hover:bg-surface-soft transition-colors text-subtitle text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
              >
                <span>Datos DNC (opcional)</span>
                <ChevronDown className={`w-4 h-4 transition-transform ${isDncOpen ? 'rotate-180' : ''}`} />
              </button>

              {isDncOpen && (
                <div className="p-4 space-y-4 border-t border-hairline-soft bg-surface-soft">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2 flex items-center gap-2 pt-2">
                      <Checkbox
                        id="inst-interno"
                        checked={instInterno}
                        onCheckedChange={v => setInstInterno(!!v)}
                      />
                      <Label htmlFor="inst-interno" className="cursor-pointer">Inst. Interno</Label>
                    </div>
                    <div className="space-y-2 flex items-center gap-2 pt-2">
                      <Checkbox
                        id="inst-externo"
                        checked={instExterno}
                        onCheckedChange={v => setInstExterno(!!v)}
                      />
                      <Label htmlFor="inst-externo" className="cursor-pointer">Inst. Externo</Label>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="proveedor-sugerido">Proveedor Sugerido</Label>
                      <Input
                        id="proveedor-sugerido"
                        type="text"
                        placeholder="Nombre del proveedor"
                        value={proveedorSugerido}
                        onChange={(e) => setProveedorSugerido(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="costo">Costo</Label>
                    <Input
                      id="costo"
                      type="number"
                      placeholder="0.00"
                      value={costo}
                      onChange={(e) => setCosto(e.target.value)}
                      min="0"
                      step="any"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="fecha-programada">Fecha Programada</Label>
                      <Input
                        id="fecha-programada"
                        type="date"
                        value={fechaProgramada}
                        onChange={(e) => setFechaProgramada(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="fecha-real">Fecha Real</Label>
                      <Input
                        id="fecha-real"
                        type="date"
                        value={fechaReal}
                        onChange={(e) => setFechaReal(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="comentario-dnc">Comentario DNC</Label>
                    <Textarea
                    id="comentario-dnc"
                    value={comentarioDnc}
                    onChange={e => setComentarioDnc(e.target.value)}
                    placeholder="Observaciones..."
                    rows={2}
                    className="resize-none"
                  />
                  </div>

                  <div role="group" aria-labelledby="dnc-tipo-label" className="space-y-3">
                    <Label id="dnc-tipo-label">Tipo de Capacitación</Label>
                    {[
                      { id: 'dnc-desarrollo-personal', label: 'Desarrollo Personal y Académico', value: desarrolloPersonal, setter: setDesarrolloPersonal },
                      { id: 'dnc-habilidades-blandas', label: 'Habilidades Blandas', value: habilidadesBlandas, setter: setHabilidadesBlandas },
                      { id: 'dnc-prevencion-riesgos', label: 'Prevención de Riesgos y Accidentes', value: prevencionRiesgos, setter: setPrevencionRiesgos },
                      { id: 'dnc-habilidades-tecnicas', label: 'Habilidades Técnicas', value: habilidadesTecnicas, setter: setHabilidadesTecnicas },
                    ].map(({ id, label, value, setter }) => (
                      <label key={id} className="flex items-center gap-2 cursor-pointer">
                        <input
                          id={id}
                          type="checkbox"
                          checked={value}
                          onChange={(e) => setter(e.target.checked)}
                          className="h-[18px] w-[18px] rounded-sm border-hairline accent-primary"
                        />
                        <span className="text-body-sm">{label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isLoading}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
            >
              {isLoading ? 'Guardando...' : 'Guardar'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
