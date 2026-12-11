"use client";
import { useState, useEffect } from 'react';
import {
  Dialog, DialogContent, DialogHeader,
  DialogTitle, DialogFooter, DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { COLORES_DETECCION } from '@/lib/detecciones-utils';

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  deteccionId: string;
  deteccionNombre: string;
  empleadoId: string;
  empleadoNombre: string;
  currentColor: string;
  onSaved: (color: string, status: string) => void;
}

export function EstadoIndividualModal({
  open, onOpenChange,
  deteccionId, deteccionNombre,
  empleadoId, empleadoNombre,
  currentColor, onSaved,
}: Props) {
  const { toast } = useToast();
  const [color, setColor] = useState(currentColor);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (open) setColor(currentColor);
  }, [open, currentColor]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const entry = COLORES_DETECCION.find(c => c.hex === color);
      const status = entry?.status ?? null;

      const response = await fetch('/detecciones/data', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          deteccionId,
          employeeId: empleadoId,
          color,
          status,
        }),
        credentials: 'include',
      });

      if (!response.ok) {
        const json = await response.json();
        throw new Error(json.error || 'No se pudo actualizar el estado');
      }

      toast({ title: 'Éxito', description: 'Estado actualizado' });
      onSaved(color, status ?? '');
      onOpenChange(false);
    } catch (err: any) {
      toast({ title: 'Error', description: err.message || 'No se pudo guardar', variant: 'destructive' });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Estado de {empleadoNombre}</DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground truncate">
            {deteccionNombre}
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-4 gap-2 py-2">
          {COLORES_DETECCION.map(c => {
            const active = color === c.hex;
            return (
              <button
                key={c.hex}
                type="button"
                onClick={() => setColor(c.hex)}
                aria-pressed={active}
                className={`flex flex-col items-center gap-1.5 rounded-lg border-2 p-2 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${active ? 'border-primary bg-primary-soft' : 'border-hairline-soft hover:border-ink'
                  }`}
              >
                <div className="relative w-8 h-8">
                  <span className="w-8 h-8 rounded-full block" style={{ background: c.hex }} />
                  {active && (
                    <span className="absolute inset-0 flex items-center justify-center text-white text-sm font-bold">✓</span>
                  )}
                </div>
                <span className="text-[10px] text-center leading-tight text-muted-foreground">{c.label}</span>
              </button>
            );
          })}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isSaving}>
            Cancelar
          </Button>
          <Button
            onClick={handleSave}
            disabled={isSaving}
          >
            {isSaving ? 'Guardando...' : 'Guardar'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
