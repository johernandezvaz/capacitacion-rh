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
