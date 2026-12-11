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
        <div className="min-h-screen p-4 sm:p-6 lg:p-8 pt-16 lg:pt-8 bg-slate-50">
            <div className="max-w-5xl mx-auto">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                    <div className="flex items-center gap-3">
                        <div className="flex items-center justify-center w-12 h-12 rounded-full bg-primary-soft flex-shrink-0">
                            <FileBarChart2 className="w-6 h-6 text-primary" />
                        </div>
                        <div>
                            <h1 className="text-2xl sm:text-3xl font-bold text-foreground">DNC General</h1>
                            <p className="text-muted-foreground text-sm">Vista unificada de cursos y detecciones del año</p>
                        </div>
                    </div>
                    {years.length > 0 && (
                        <select
                            value={selectedYearId}
                            onChange={e => setSelectedYearId(e.target.value)}
                            className="border border-gray-200 rounded-lg px-4 py-2 text-sm bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-primary w-fit"
                        >
                            {years.map(y => <option key={y.id} value={y.id}>{y.year}</option>)}
                        </select>
                    )}
                </div>

                <Card className="border-none shadow-md mb-6">
                    <CardContent className="pt-5 pb-4">
                        <div className="flex gap-2">
                            <div className="relative flex-1">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                <Input
                                    placeholder="Buscar por nombre..."
                                    value={searchName}
                                    onChange={e => setSearchName(e.target.value)}
                                    className="pl-9"
                                />
                            </div>
                            <button
                                onClick={() => setSortAsc(prev => !prev)}
                                title={sortAsc ? 'Orden ascendente — clic para invertir' : 'Orden descendente — clic para invertir'}
                                className="flex items-center gap-1.5 px-3 py-2 text-sm rounded-md border border-gray-200 bg-white hover:bg-slate-50 text-ink-button font-medium transition-colors whitespace-nowrap"
                            >
                                {sortAsc
                                    ? <><ArrowUp className="w-4 h-4" /> Fecha ASC</>
                                    : <><ArrowDown className="w-4 h-4" /> Fecha DESC</>}
                            </button>
                        </div>
                    </CardContent>
                </Card>

                {isLoading ? (
                    <div className="animate-pulse space-y-4">
                        {[...Array(4)].map((_, i) => <div key={i} className="h-32 bg-muted rounded-lg" />)}
                    </div>
                ) : groupedItems.length === 0 ? (
                    <Card className="border-none shadow-md">
                        <CardContent className="py-16 text-center">
                            <FileBarChart2 className="w-10 h-10 text-muted-foreground mx-auto mb-3 opacity-40" />
                            <p className="text-muted-foreground text-sm">
                                {searchName ? 'Sin resultados para la búsqueda' : 'No hay datos para este año'}
                            </p>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="space-y-8">
                        {groupedItems.map(group => (
                            <div key={group.sortKey} className="space-y-3">
                                <h2 className="text-base font-semibold text-ink-button border-b border-gray-200 pb-2">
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
                                            <div key={`${item._type}-${item.id}`} className="border border-gray-200 rounded-lg overflow-hidden bg-white shadow-sm">

                                                <div className="flex items-center justify-between gap-3 px-4 py-3 bg-slate-50 border-b">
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
                                                        className="border-primary text-primary hover:bg-primary hover:text-white flex-shrink-0"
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
                                                                <span className={`font-medium ${isBool && val === '✓' ? 'text-success' : isBool ? 'text-muted-foreground' : ''}`}>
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
            </div>
        </div>
    );
}
