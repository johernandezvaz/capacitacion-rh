"use client";

import { useRef, useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';
import { PenLine, Trash2 } from 'lucide-react';

interface OjtSignatureCanvasProps {
  currentUrl: string | null;
  instanceId: string;
  fieldKey: string;
  onSave: (url: string) => void;
  disabled?: boolean;
}

export function OjtSignatureCanvas({ currentUrl, instanceId, fieldKey, onSave, disabled }: OjtSignatureCanvasProps) {
  const [open, setOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawing = useRef(false);

  const getCtx = () => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    return ctx;
  };

  const initCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#192b52';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  };

  useEffect(() => {
    if (open) setTimeout(initCanvas, 50);
  }, [open]);

  const getPos = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    if ('touches' in e) {
      const t = e.touches[0];
      return { x: (t.clientX - rect.left) * scaleX, y: (t.clientY - rect.top) * scaleY };
    }
    return { x: (e.clientX - rect.left) * scaleX, y: (e.clientY - rect.top) * scaleY };
  };

  const startDraw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const ctx = getCtx(); if (!ctx) return;
    isDrawing.current = true;
    const { x, y } = getPos(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    if (!isDrawing.current) return;
    const ctx = getCtx(); if (!ctx) return;
    const { x, y } = getPos(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDraw = () => { isDrawing.current = false; };

  const clearCanvas = () => {
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext('2d'); if (!ctx) return;
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  const handleSave = async () => {
    const canvas = canvasRef.current; if (!canvas) return;
    setIsUploading(true);
    try {
      const dataUrl = canvas.toDataURL('image/png');
      const response = await fetch('/api/firmas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          dataUrl,
          instanceId,
          fieldKey,
        }),
        credentials: 'include',
      });

      const json = await response.json();

      if (!response.ok) {
        throw new Error(json.error || 'Error al guardar la firma');
      }

      onSave(json.url);
      setOpen(false);
    } catch (err: any) {
      toast({ title: err.message || 'Error al guardar la firma', variant: 'destructive' });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => !disabled && setOpen(true)}
        disabled={disabled}
        className="flex flex-col items-center justify-center w-full min-h-[48px] border border-dashed border-hairline rounded-field bg-canvas hover:border-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 disabled:cursor-not-allowed"
        title={currentUrl ? 'Cambiar firma' : 'Agregar firma'}
        aria-label={currentUrl ? 'Cambiar firma' : 'Agregar firma'}
      >
        {currentUrl && !currentUrl.startsWith('blob:') ? (
          <img src={currentUrl} alt="Firma" className="max-h-[44px] max-w-[110px] object-contain" />
        ) : (
          <span className="flex items-center gap-1 text-xs text-muted-foreground py-2">
            <PenLine className="w-3.5 h-3.5" />
            Firma
          </span>
        )}
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg" aria-describedby={undefined}>
          <DialogHeader>
            <DialogTitle>Capturar Firma</DialogTitle>
          </DialogHeader>

          <div className="border-2 border-dashed border-hairline rounded-field overflow-hidden bg-canvas">
            <canvas
              ref={canvasRef}
              width={600}
              height={220}
              className="w-full h-[220px] touch-none cursor-crosshair"
              onMouseDown={startDraw}
              onMouseMove={draw}
              onMouseUp={stopDraw}
              onMouseLeave={stopDraw}
              onTouchStart={startDraw}
              onTouchMove={draw}
              onTouchEnd={stopDraw}
            />
          </div>

          <div className="flex flex-wrap justify-between gap-3 pt-1">
            <Button type="button" variant="ghost" onClick={clearCanvas} className="gap-2">
              <Trash2 className="w-3.5 h-3.5" />
              Limpiar
            </Button>
            <div className="flex gap-3">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
              <Button
                type="button"
                onClick={handleSave}
                disabled={isUploading}
              >
                {isUploading ? 'Guardando...' : 'Guardar firma'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
