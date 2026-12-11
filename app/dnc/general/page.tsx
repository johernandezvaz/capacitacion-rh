"use client";

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { FileBarChart2, Search, ExternalLink, ArrowUp, ArrowDown } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/auth-context';
import { useTrainingYears } from '@/hooks/use-training-years';
import { fmtDate } from '@/lib/detecciones-utils';
import { PageHeader } from '@/components/page-header';
import { PageShell } from '@/components/page-shell';
import { EmptyState } from '@/components/empty-state';
import { LoadingState } from '@/components/loading-state';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

type Empleado = { nombre: string; puesto: string };

type CourseItem = {
    _type: 'course';
    _sortDate: string;
    id: string;
    name: string;
    date: string | null;
    fecha_programada: string | null;
    fecha_real: string | null;
    inst_interno: boolean;
    inst_externo: boolean;
    proveedor_sugerido: string | null;
    costo: number | null;
    duration_hours: number | null;
    desarrollo_personal: boolean;
    habilidades_blandas: boolean;
    prevencion_riesgos: boolean;
    habilidades_tecnicas: boolean;
    deteccion_id: string | null;
    empleados: Empleado[];
};

type DetItem = {
    _type: 'deteccion';
    _sortDate: string;
    id: string;
    nombre: string;
    color: string;
    fecha_programada: string | null;
    fecha_real: string | null;
    inst_interno: boolean;
    inst_externo: boolean;
    proveedor_sugerido: string | null;
    costo: number | null;
    duration_hours: number | null;
    desarrollo_personal: boolean;
    habilidades_blandas: boolean;
    prevencion_riesgos: boolean;
    habilidades_tecnicas: boolean;
    empleados: Empleado[];
};

type UnifiedItem = CourseItem | DetItem;

const DNC_FIELDS: { key: keyof CourseItem & keyof DetItem; label: string; bool?: boolean; date?: boolean; money?: boolean }[] = [
    { key: 'inst_interno', label: 'Inst. Interno', bool: true },
    { key: 'inst_externo', label: 'Inst. Externo', bool: true },
    { key: 'proveedor_sugerido', label: 'Proveedor' },
    { key: 'costo', label: 'Costo', money: true },
    { key: 'duration_hours', label: 'Duración' },
    { key: 'fecha_programada', label: 'F. Programada', date: true },
    { key: 'fecha_real', label: 'F. Real', date: true },
    { key: 'desarrollo_personal', label: 'Des. Personal', bool: true },
    { key: 'habilidades_blandas', label: 'Hab. Blandas', bool: true },
    { key: 'prevencion_riesgos', label: 'Prev. Riesgos', bool: true },
    { key: 'habilidades_tecnicas', label: 'Hab. Técnicas', bool: true },
];

function fmtField(item: UnifiedItem, col: typeof DNC_FIELDS[number]): string {
    const val = (item as any)[col.key];
    if (col.bool) return val ? '✓' : '—';
    if (col.date) return fmtDate(val);
    if (col.money) return val != null ? `$${(val as number).toLocaleString('es-MX')}` : '—';
    if (col.key === 'duration_hours') return val != null ? `${val}h` : '—';
    return val ?? '—';
}


export default function DncGeneralPage() {
    const router = useRouter();
    const { plantId } = useAuth();
    const { years, selectedYearId, setSelectedYearId } = useTrainingYears();

    const [courseItems, setCourseItems] = useState<CourseItem[]>([]);
    const [detItems, setDetItems] = useState<DetItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchName, setSearchName] = useState('');
    const [sortAsc, setSortAsc] = useState(true);

    useEffect(() => {
        if (plantId && selectedYearId) fetchData();
    }, [plantId, selectedYearId]);

    const fetchData = async () => {
        setIsLoading(true);
        try {
            const res = await fetch(`/dnc/general/data?plant_id=${plantId}&year_id=${selectedYearId}`);
            if (!res.ok) throw new Error('Error al obtener DNC general');
            const { courseItems: courses, detItems: dets } = await res.json();

            setCourseItems(courses || []);
            setDetItems(dets || []);
        } catch (err) {
            console.error('Error fetching DNC general:', err);
        } finally {
            setIsLoading(false);
        }
    };

    const groupedItems = useMemo(() => {
        const q = searchName.toLowerCase();
        const all: UnifiedItem[] = [...courseItems, ...detItems];

        const filtered = q
            ? all.filter(item =>
                item._type === 'course'
                    ? item.name.toLowerCase().includes(q)
                    : item.nombre.toLowerCase().includes(q)
            )
            : all;

        const groups: Record<string, { label: string; sortKey: string; items: UnifiedItem[] }> = {};
        const noDate: UnifiedItem[] = [];

        filtered.forEach(item => {
            const dateStr = item._type === 'course'
                ? (item as CourseItem).date || item.fecha_programada || item.fecha_real
                : item.fecha_programada || item.fecha_real;
            if (!dateStr) {
                noDate.push(item);
                return;
            }
            const d = new Date(dateStr + 'T12:00:00');
            const month = d.toLocaleString('es-ES', { month: 'long' });
            const yr = d.getFullYear();
            const label = `${month.charAt(0).toUpperCase() + month.slice(1)} ${yr}`;
            const key = `${yr}-${String(d.getMonth() + 1).padStart(2, '0')}`;
            if (!groups[key]) groups[key] = { label, sortKey: key, items: [] };
            groups[key].items.push(item);
        });

        const sorted = Object.values(groups).sort((a, b) =>
            sortAsc ? a.sortKey.localeCompare(b.sortKey) : b.sortKey.localeCompare(a.sortKey)
        );

        sorted.forEach(g => {
            g.items.sort((a, b) =>
                sortAsc
                    ? a._sortDate.localeCompare(b._sortDate)
                    : b._sortDate.localeCompare(a._sortDate)
            );
        });

        if (noDate.length > 0) {
            sorted.push({ label: 'Sin fecha', sortKey: sortAsc ? '9999-99' : '0000-00', items: noDate });
        }

        return sorted;
    }, [courseItems, detItems, searchName, sortAsc]);

    return (
        <PageShell maxWidth="5xl">
            <PageHeader
                title="DNC General"
                description="Vista unificada de cursos y detecciones del año"
                actions={
                    years.length > 0 && (
                        <Select value={selectedYearId} onValueChange={v => setSelectedYearId(v)}>
                                <SelectTrigger aria-label="Año" className="w-fit min-w-[120px]">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {years.map(y => <SelectItem key={y.id} value={y.id}>{y.year}</SelectItem>)}
                                </SelectContent>
                            </Select>
                    )
                }
            />

            <Card className="mb-8">
                <CardContent className="pt-5 pb-4">
                    <div className="flex gap-3">
                        <div className="relative flex-1">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <Input
                                placeholder="Buscar por nombre..."
                                value={searchName}
                                onChange={e => setSearchName(e.target.value)}
                                className="pl-10 rounded-pill"
                            />
                        </div>
                        <Button
                            variant="outline"
                            onClick={() => setSortAsc(prev => !prev)}
                            title={sortAsc ? 'Orden ascendente — clic para invertir' : 'Orden descendente — clic para invertir'}
                            className="h-11 flex items-center gap-1.5 whitespace-nowrap"
                        >
                            {sortAsc
                                ? <><ArrowUp className="w-4 h-4" /> Fecha ASC</>
                                : <><ArrowDown className="w-4 h-4" /> Fecha DESC</>}
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {isLoading ? (
                <LoadingState variant="list" count={4} />
            ) : groupedItems.length === 0 ? (
                <EmptyState
                    kind={searchName ? 'no-results' : 'no-data'}
                    icon={FileBarChart2}
                    title={searchName ? 'Sin resultados para la búsqueda' : 'No hay datos para este año'}
                />
            ) : (
                <div className="space-y-8">
                    {groupedItems.map(group => (
                        <div key={group.sortKey} className="space-y-3">
                            <h2 className="text-subtitle text-ink border-b border-hairline-soft pb-2">
                                {group.label}
                                <span className="ml-2 text-xs font-normal text-muted-foreground">({group.items.length})</span>
                            </h2>
                            <div className="space-y-3">
                                {group.items.map(item => {
                                    const isCourse = item._type === 'course';
                                    const today = new Date().toISOString().split('T')[0];
                                    const dotColor = isCourse
                                        ? (((item as CourseItem).fecha_real && (item as CourseItem).fecha_real! < today) ? '#22c55e' : '#ef4444')
                                        : (item as DetItem).color;
                                    const displayName = isCourse ? (item as CourseItem).name : (item as DetItem).nombre;
                                    const href = isCourse
                                        ? `/course/${item.id}/dnc`
                                        : `/detecciones/${item.id}`;

                                    return (
                                        <div key={`${item._type}-${item.id}`} className="border border-hairline-soft rounded-xl overflow-hidden bg-canvas">

                                            <div className="flex items-center justify-between gap-3 px-4 py-3 bg-surface-soft border-b border-hairline-soft">
                                                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                                    <span
                                                        className="w-3.5 h-3.5 rounded-full flex-shrink-0"
                                                        style={{ background: dotColor }}
                                                    />
                                                    <span className="font-semibold text-sm text-ink-button truncate">
                                                        {displayName}
                                                    </span>
                                                    {isCourse && (item as CourseItem).deteccion_id && (
                                                        <span
                                                            className="flex-shrink-0 text-[10px] px-1.5 py-0.5 rounded-full text-white font-semibold"
                                                            style={{ background: '#22c55e' }}
                                                            title="Promovido desde detección"
                                                        >
                                                            Detección
                                                        </span>
                                                    )}
                                                    <Badge variant="secondary" className="flex-shrink-0 text-[10px]">
                                                        {isCourse ? 'Curso' : 'Detección'}
                                                    </Badge>
                                                </div>
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    className="flex-shrink-0"
                                                    onClick={() => router.push(href)}
                                                >
                                                    <ExternalLink className="w-3.5 h-3.5 mr-1.5" />
                                                    Ver
                                                </Button>
                                            </div>

                                            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 px-4 py-3 text-xs border-b">
                                                {DNC_FIELDS.map(col => {
                                                    const val = fmtField(item, col);
                                                    const isBool = col.bool;
                                                    return (
                                                        <div key={col.key}>
                                                            <span className="text-muted-foreground">{col.label}:</span>
                                                            <br />
                                                            <span className={`font-medium ${isBool && val === '✓' ? 'text-success-soft-text' : isBool ? 'text-muted-foreground' : ''}`}>
                                                                {val}
                                                            </span>
                                                        </div>
                                                    );
                                                })}
                                            </div>

                                            {item.empleados.length > 0 && (
                                                <div className="px-4 py-3">
                                                    <p className="text-xs font-semibold text-muted-foreground mb-2">
                                                        {isCourse ? 'PARTICIPANTES' : 'EMPLEADOS'} ({item.empleados.length})
                                                    </p>
                                                    <div className="flex flex-wrap gap-2">
                                                        {item.empleados.map((emp, ei) => (
                                                            <div key={ei} className="bg-info-soft-bg border border-info/30 rounded-md px-2 py-1 text-xs">
                                                                <span className="font-medium text-ink-button">{emp.nombre}</span>
                                                                <span className="text-muted-foreground ml-1">· {emp.puesto}</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </PageShell>
    );
}
