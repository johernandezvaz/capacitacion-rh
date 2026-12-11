import { COLORES_DETECCION } from '@/lib/detecciones-utils';

// Única fuente de PRESENTACIÓN de estados (DESIGN.md §2.6): etiqueta, variante
// de badge y color de punto. Los valores que se guardan en la base viven en
// lib/detecciones-utils.tsx; aquí solo se leen.

export type StatusVariant = 'success' | 'warning' | 'critical' | 'info' | 'neutral';

export interface StatusPresentation {
  label: string;
  /** Variante de components/ui/badge.tsx. */
  variant: StatusVariant;
  /** Color CSS del punto; sin él, el estado no lleva punto. */
  dot?: string;
}

// ── Curso ────────────────────────────────────────────────────────────────────

const COURSE_STATUS: Record<string, StatusPresentation> = {
  draft: { label: 'Borrador', variant: 'neutral' },
  active: { label: 'En Curso', variant: 'success', dot: 'hsl(var(--course-active))' },
  closed: { label: 'Finalizado', variant: 'critical', dot: 'hsl(var(--course-closed))' },
};

export function getCourseStatus(status: string): StatusPresentation {
  return COURSE_STATUS[status] ?? COURSE_STATUS.active;
}

// ── Cuestionario ─────────────────────────────────────────────────────────────

export const QUESTIONNAIRE_STATUS = {
  none: { label: 'Sin cuestionario', variant: 'neutral' },
  pending: { label: 'Pendiente', variant: 'warning' },
  completed: { label: 'Completado', variant: 'success' },
  locked: { label: 'Bloqueado', variant: 'neutral' },
} as const satisfies Record<string, StatusPresentation>;

// ── Instancia OJT ────────────────────────────────────────────────────────────

const OJT_INSTANCE_STATUS: Record<string, StatusPresentation> = {
  draft: { label: 'Borrador', variant: 'neutral' },
  in_progress: { label: 'En Progreso', variant: 'info' },
  completed: { label: 'Completado', variant: 'success' },
  locked: { label: 'Bloqueado', variant: 'critical' },
};

export function getOjtInstanceStatus(status: string): StatusPresentation {
  return OJT_INSTANCE_STATUS[status] ?? { label: status, variant: 'neutral' };
}

// ── Detección ────────────────────────────────────────────────────────────────
// Badge neutral: el color es un dato y solo se muestra como punto o relleno.

export const DETECCION_STATUSES = COLORES_DETECCION.map((c) => ({
  status: c.status,
  label: c.label,
  variant: 'neutral' as const,
  dot: c.hex,
}));

export type DeteccionPresentation = (typeof DETECCION_STATUSES)[number];

export function getDeteccionStatus(
  status: string | null | undefined
): DeteccionPresentation | null {
  return DETECCION_STATUSES.find((d) => d.status === status) ?? null;
}

/** Busca por el color guardado (coincidencia exacta con el hex de la base). */
export function getDeteccionStatusByColor(
  hex: string | null | undefined
): DeteccionPresentation | null {
  return DETECCION_STATUSES.find((d) => d.dot === hex) ?? null;
}

// ── Semáforo de promedios ────────────────────────────────────────────────────
// Comparte los tres colores de las detecciones.

const SEMAFORO: Record<'alto' | 'medio' | 'bajo', Required<StatusPresentation>> = {
  alto: { label: '90% o más', variant: 'success', dot: getDeteccionStatus('tomado')!.dot },
  medio: { label: '80% a 89%', variant: 'warning', dot: getDeteccionStatus('reprogramado')!.dot },
  bajo: { label: 'Menos de 80%', variant: 'critical', dot: getDeteccionStatus('no_tomado')!.dot },
};

export function getSemaforoStatus(pct: number): Required<StatusPresentation> {
  if (pct >= 90) return SEMAFORO.alto;
  if (pct >= 80) return SEMAFORO.medio;
  return SEMAFORO.bajo;
}

/**
 * Color de texto legible sobre un color de datos (DESIGN.md §2.5).
 * Acepta '#rrggbb' o 'rgba(r, g, b, a)'; la transparencia se compone sobre blanco.
 * Devuelve blanco o `ink`, el que tenga más contraste. El color guardado no cambia.
 */
export function readableTextOn(background: string): string {
  let rgb: number[] | null = null;
  let alpha = 1;
  const hex = /^#([0-9a-f]{6})$/i.exec(background.trim());
  const rgba = /^rgba?\(([^)]+)\)$/i.exec(background.trim());
  if (hex) {
    const n = parseInt(hex[1], 16);
    rgb = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  } else if (rgba) {
    const parts = rgba[1].split(',').map((p) => parseFloat(p));
    rgb = parts.slice(0, 3);
    if (parts.length > 3 && !Number.isNaN(parts[3])) alpha = parts[3];
  }
  if (!rgb) return '#ffffff';
  const lum = (c: number[]) =>
    c
      .map((v) => v / 255)
      .map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)))
      .reduce((acc, v, i) => acc + v * [0.2126, 0.7152, 0.0722][i], 0);
  const bg = lum(rgb.map((v) => alpha * v + (1 - alpha) * 255));
  const contrast = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  const INK = '#2e2e2e';
  return contrast(bg, 1) >= contrast(bg, lum([46, 46, 46])) ? '#ffffff' : INK;
}
