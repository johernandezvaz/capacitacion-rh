"use client";

import { useState, useEffect, useRef, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Search, Pencil, Trash2, BarChart2, UserMinus, UserCheck, Users } from 'lucide-react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input, fieldClassName } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { type Employee } from '@/types/database';
import { useToast } from '@/hooks/use-toast';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { CreateEmployeeModal } from '@/components/create-employee-modal';
import { useAuth } from '@/contexts/auth-context';
import { PageHeader } from '@/components/page-header';
import { PageShell } from '@/components/page-shell';
import { DataTableShell } from '@/components/data-table-shell';
import { EmptyState } from '@/components/empty-state';
import { LoadingState } from '@/components/loading-state';

export default function EmployeesPage() {
    const router = useRouter();
    const { toast } = useToast();
    const { plantId } = useAuth();
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterArea, setFilterArea] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [activeTab, setActiveTab] = useState<'activos' | 'bajas'>('activos');

    const [deleteDialog, setDeleteDialog] = useState<{
        open: boolean;
        employee: Employee | null;
        hasActiveCourses: boolean;
    }>({
        open: false,
        employee: null,
        hasActiveCourses: false,
    });

    const [editingAreaId, setEditingAreaId] = useState<string | null>(null);
    const [editingAreaValue, setEditingAreaValue] = useState('');
    const [savingAreaId, setSavingAreaId] = useState<string | null>(null);
    const areaInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (!plantId) return;
        fetchEmployees();
    }, [plantId]);

    useEffect(() => {
        if (editingAreaId && areaInputRef.current) {
            areaInputRef.current.focus();
            areaInputRef.current.select();
        }
    }, [editingAreaId]);

    const fetchEmployees = async () => {
        setIsLoading(true);
        try {
            const res = await fetch(`/employees/data?plant_id=${plantId}`);
            if (!res.ok) throw new Error('Error al cargar los empleados');
            const data = await res.json();
            setEmployees(data.employees || []);
        } catch (error) {
            console.error('Error fetching employees:', error);
            toast({
                title: 'Error',
                description: 'No se pudieron cargar los empleados',
                variant: 'destructive',
            });
        } finally {
            setIsLoading(false);
        }
    };

    const uniqueAreas = useMemo(() => {
        const areas = Array.from(new Set(employees.map(e => e.area).filter(Boolean))).sort();
        return areas;
    }, [employees]);

    const filteredEmployees = useMemo(() => {
        let result = employees;
        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase();
            result = result.filter(
                emp =>
                    emp.nombre.toLowerCase().includes(q) ||
                    emp.employee_number.toLowerCase().includes(q) ||
                    emp.area.toLowerCase().includes(q) ||
                    emp.puesto.toLowerCase().includes(q)
            );
        }
        if (filterArea) {
            result = result.filter(emp => emp.area === filterArea);
        }
        return result;
    }, [employees, searchQuery, filterArea]);

    const empleadosActivos = useMemo(() => filteredEmployees.filter(e => !e.es_baja), [filteredEmployees]);
    const empleadosBajas = useMemo(() => filteredEmployees.filter(e => e.es_baja), [filteredEmployees]);

    const startEditArea = (employee: Employee) => {
        setEditingAreaId(employee.id);
        setEditingAreaValue(employee.area);
    };

    const cancelEditArea = () => {
        setEditingAreaId(null);
        setEditingAreaValue('');
    };

    const saveEditArea = async (employeeId: string) => {
        const newValue = editingAreaValue.trim();
        const original = employees.find(e => e.id === employeeId);
        if (!original) { cancelEditArea(); return; }
        if (newValue === original.area) { cancelEditArea(); return; }

        setSavingAreaId(employeeId);
        try {
            const res = await fetch('/employees/data', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'update_area',
                    employee_id: employeeId,
                    area: newValue,
                }),
            });

            if (!res.ok) {
                const errData = await res.json();
                throw new Error(errData.error || 'No se pudo actualizar el área');
            }

            setEmployees(prev =>
                prev.map(e => e.id === employeeId ? { ...e, area: newValue } : e)
            );
            setEditingAreaId(null);
            setEditingAreaValue('');
        } catch (error: any) {
            toast({
                title: 'Error',
                description: error.message || 'No se pudo actualizar el área',
                variant: 'destructive',
            });
            setEditingAreaValue(original.area);
        } finally {
            setSavingAreaId(null);
        }
    };

    const handleAreaKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, employeeId: string) => {
        if (e.key === 'Enter') { e.preventDefault(); saveEditArea(employeeId); }
        else if (e.key === 'Escape') { e.preventDefault(); cancelEditArea(); }
    };

    const handleDeleteClick = async (employee: Employee) => {
        try {
            const res = await fetch(`/employees/data?check_courses=true&employee_id=${employee.id}`);
            const data = await res.json();
            setDeleteDialog({
                open: true,
                employee,
                hasActiveCourses: !!data.hasActiveCourses,
            });
        } catch {
            setDeleteDialog({
                open: true,
                employee,
                hasActiveCourses: false,
            });
        }
    };

    const handleDeleteConfirm = async () => {
        if (!deleteDialog.employee) return;

        try {
            const res = await fetch(`/employees/data?id=${deleteDialog.employee.id}`, {
                method: 'DELETE',
            });

            if (!res.ok) {
                const errData = await res.json();
                throw new Error(errData.error || 'No se pudo eliminar el empleado');
            }

            toast({ title: 'Éxito', description: 'Empleado eliminado correctamente' });
            fetchEmployees();
        } catch (error: any) {
            toast({
                title: 'Error',
                description: error.message || 'No se pudo eliminar el empleado',
                variant: 'destructive',
            });
        } finally {
            setDeleteDialog({ open: false, employee: null, hasActiveCourses: false });
        }
    };

    const handleToggleBaja = async (employee: Employee) => {
        const nuevoBaja = !employee.es_baja;
        const fechaBaja = nuevoBaja ? new Date().toISOString().split('T')[0] : null;
        try {
            const res = await fetch('/employees/data', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'toggle_baja',
                    employee_id: employee.id,
                    es_baja: nuevoBaja,
                    fecha_baja: fechaBaja,
                }),
            });

            if (!res.ok) {
                const errData = await res.json();
                throw new Error(errData.error || 'No se pudo actualizar');
            }

            setEmployees(prev =>
                prev.map(e => e.id === employee.id
                    ? { ...e, es_baja: nuevoBaja, fecha_baja: fechaBaja }
                    : e
                )
            );
        } catch (error: any) {
            toast({
                title: 'Error',
                description: error.message || 'No se pudo actualizar',
                variant: 'destructive',
            });
        }
    };

    const handleEmployeeCreated = () => {
        fetchEmployees();
        setIsCreateModalOpen(false);
        toast({ title: 'Éxito', description: 'Empleado creado correctamente' });
    };

    if (isLoading) {
        return (
            <PageShell>
                <LoadingState />
            </PageShell>
        );
    }

    return (
        <PageShell>
            <PageHeader
                title="Empleados"
                description="Gestión de empleados del sistema"
                actions={
                    activeTab === 'activos' && (
                        <Button
                            onClick={() => setIsCreateModalOpen(true)}
                            className="w-full sm:w-auto"
                            >
                                <Plus className="w-4 h-4 mr-2" />
                            Nuevo Empleado
                        </Button>
                    )
                }
            />

            <Card className="mb-8">
                <CardHeader>
                    <CardTitle as="h2">Buscar Empleados</CardTitle>
                    <CardDescription>
                        Busca por nombre, número de empleado, área o puesto
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-col sm:flex-row gap-3">
                        <div className="relative flex-1">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
                            <Input
                                placeholder="Buscar empleados..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-10 rounded-pill"

                            />
                        </div>
                        {uniqueAreas.length > 0 && (
                            <select
                                value={filterArea}
                                onChange={e => setFilterArea(e.target.value)}
                                aria-label="Filtrar por área"
                                    className={`h-11 sm:min-w-[220px] ${fieldClassName}`}
                            >
                                <option value="">Todas las áreas</option>
                                {uniqueAreas.map(a => (
                                    <option key={a} value={a}>{a}</option>
                                ))}
                            </select>
                        )}
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                        <CardTitle as="h2">Listado de Empleados</CardTitle>
                        <Badge variant="secondary" className="w-fit">
                            {activeTab === 'activos' ? empleadosActivos.length : empleadosBajas.length} empleados
                        </Badge>
                    </div>
                </CardHeader>
                <CardContent>
                    <div role="tablist" className="flex flex-wrap gap-2 mb-6">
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
                            Activos ({empleadosActivos.length})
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
                            Bajas ({empleadosBajas.length})
                        </button>
                    </div>
                    {(activeTab === 'activos' ? empleadosActivos : empleadosBajas).length === 0 ? (
                        <EmptyState
                            compact
                            kind={searchQuery || filterArea ? 'no-results' : 'no-data'}
                            icon={Users}
                            title={searchQuery || filterArea ? 'No se encontraron empleados' : activeTab === 'activos' ? 'No hay empleados registrados' : 'No hay empleados de baja'}
                        />
                    ) : (
                        <>
                            {/* ── Vista desktop ── */}
                            <DataTableShell className="hidden lg:block">
                                <table className="w-full">
                                    <thead>
                                        <tr>
                                            <th className="text-left">Número</th>
                                            <th className="text-left">Nombre</th>
                                            <th className="text-left">
                                                Área
                                                <span className="ml-1 font-normal text-ink-button-foreground/75">(click para editar)</span>
                                            </th>
                                            <th className="text-left">Puesto</th>
                                            <th className="text-left">Evaluador</th>
                                            {activeTab === 'bajas' && (
                                                <th className="text-left">Fecha Baja</th>
                                            )}
                                            <th className="text-right">Acciones</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {(activeTab === 'activos' ? empleadosActivos : empleadosBajas).map((employee) => (
                                            <tr key={employee.id}>
                                                <td>{employee.employee_number}</td>
                                                <td className="font-medium">{employee.nombre}</td>

                                                <td
                                                    onClick={() => {
                                                        if (editingAreaId !== employee.id) startEditArea(employee);
                                                    }}
                                                >
                                                    {editingAreaId === employee.id ? (
                                                        <input
                                                            ref={areaInputRef}
                                                            type="text"
                                                            aria-label="Área"
                                                                value={editingAreaValue}
                                                            onChange={e => setEditingAreaValue(e.target.value)}
                                                            onBlur={() => saveEditArea(employee.id)}
                                                            onKeyDown={e => handleAreaKeyDown(e, employee.id)}
                                                            disabled={savingAreaId === employee.id}
                                                            className={`
                                                                h-8 w-full rounded border px-2 text-sm bg-canvas
                                                                border-primary ring-1 ring-primary outline-none
                                                                ${savingAreaId === employee.id ? 'opacity-50 cursor-not-allowed' : ''}
                                                            `}
                                                        />
                                                    ) : (
                                                        <span className="cursor-pointer rounded px-1 -mx-1 py-0.5 hover:bg-primary-soft hover:text-primary transition-colors">
                                                            {employee.area || <span className="text-muted-foreground italic">—</span>}
                                                        </span>
                                                    )}
                                                </td>

                                                <td>{employee.puesto}</td>
                                                <td>{employee.evaluador}</td>
                                                {activeTab === 'bajas' && (
                                                    <td className="text-muted-foreground">
                                                        {employee.fecha_baja
                                                            ? `Baja: ${new Date(employee.fecha_baja + 'T12:00:00').toLocaleDateString('es-MX')}`
                                                            : '—'}
                                                    </td>
                                                )}
                                                <td className="text-right">
                                                    <div className="flex items-center justify-end gap-2">
                                                        <Link href={`/employees/${employee.id}/dnc`}>
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                className="text-primary hover:text-primary-deep hover:bg-primary-soft"
                                                                aria-label="Ver DNC"
                                                                title="Ver DNC"
                                                            >
                                                                <BarChart2 className="w-4 h-4 mr-1" />
                                                                DNC
                                                            </Button>
                                                        </Link>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => router.push(`/employees/${employee.id}`)}
                                                            aria-label="Editar empleado"
                                                        >
                                                            <Pencil className="w-4 h-4" />
                                                        </Button>
                                                        {activeTab === 'activos' ? (
                                                            <>
                                                                <Button
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    onClick={() => handleToggleBaja(employee)}
                                                                    className="text-muted-foreground hover:text-ink hover:bg-surface-soft"
                                                                    title="Dar de baja"
                                                                    aria-label="Dar de baja"
                                                                >
                                                                    <UserMinus className="w-4 h-4" />
                                                                </Button>
                                                                <Button
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    onClick={() => handleDeleteClick(employee)}
                                                                    aria-label="Eliminar empleado"
                                                                >
                                                                    <Trash2 className="w-4 h-4 text-destructive" />
                                                                </Button>
                                                            </>
                                                        ) : (
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                onClick={() => handleToggleBaja(employee)}
                                                                className="text-muted-foreground hover:text-ink hover:bg-surface-soft"
                                                                title="Reactivar"
                                                                aria-label="Reactivar"
                                                            >
                                                                <UserCheck className="w-4 h-4" />
                                                            </Button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </DataTableShell>

                            {/* ── Vista móvil ── */}
                            <div className="lg:hidden space-y-3">
                                {(activeTab === 'activos' ? empleadosActivos : empleadosBajas).map((employee) => (
                                    <div key={employee.id} className="border border-hairline-soft rounded-xl p-4 space-y-2">
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="flex-1 min-w-0">
                                                <p className="text-xs text-primary font-semibold mb-1">
                                                    {employee.employee_number}
                                                </p>
                                                <p className="font-medium text-sm mb-2 break-words">{employee.nombre}</p>
                                                {activeTab === 'bajas' && employee.fecha_baja && (
                                                    <p className="text-xs text-muted-foreground mb-1">
                                                        {`Baja: ${new Date(employee.fecha_baja + 'T12:00:00').toLocaleDateString('es-MX')}`}
                                                    </p>
                                                )}
                                                <div className="text-xs text-muted-foreground space-y-1">
                                                    <p className="flex items-center gap-1">
                                                        <span className="font-medium">Área:</span>
                                                        {editingAreaId === employee.id ? (
                                                            <input
                                                                type="text"
                                                                aria-label="Área"
                                                                value={editingAreaValue}
                                                                onChange={e => setEditingAreaValue(e.target.value)}
                                                                onBlur={() => saveEditArea(employee.id)}
                                                                onKeyDown={e => handleAreaKeyDown(e, employee.id)}
                                                                disabled={savingAreaId === employee.id}
                                                                autoFocus
                                                                className={`
                                                                    h-7 flex-1 rounded-field border px-2 text-xs bg-canvas
                                                                    border-primary ring-1 ring-primary outline-none
                                                                    ${savingAreaId === employee.id ? 'opacity-50 cursor-not-allowed' : ''}
                                                                `}
                                                            />
                                                        ) : (
                                                            <span
                                                                className="cursor-pointer rounded px-1 -mx-1 py-0.5 hover:bg-primary-soft hover:text-primary transition-colors"
                                                                onClick={() => startEditArea(employee)}
                                                            >
                                                                {employee.area || <span className="italic">—</span>}
                                                            </span>
                                                        )}
                                                    </p>
                                                    <p><span className="font-medium">Puesto:</span> {employee.puesto}</p>
                                                    <p><span className="font-medium">Evaluador:</span> {employee.evaluador}</p>
                                                </div>
                                            </div>
                                            <div className="flex gap-1 flex-shrink-0">
                                                <Link href={`/employees/${employee.id}/dnc`}>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        className="text-primary hover:text-primary-deep hover:bg-primary-soft"
                                                                aria-label="Ver DNC"
                                                        title="Ver DNC"
                                                    >
                                                        <BarChart2 className="w-4 h-4" />
                                                    </Button>
                                                </Link>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => router.push(`/employees/${employee.id}`)}
                                                            aria-label="Editar empleado"
                                                >
                                                    <Pencil className="w-4 h-4" />
                                                </Button>
                                                {activeTab === 'activos' ? (
                                                    <>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => handleToggleBaja(employee)}
                                                            className="text-muted-foreground hover:text-ink hover:bg-surface-soft"
                                                                    title="Dar de baja"
                                                                    aria-label="Dar de baja"
                                                        >
                                                            <UserMinus className="w-4 h-4" />
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => handleDeleteClick(employee)}
                                                                    aria-label="Eliminar empleado"
                                                        >
                                                            <Trash2 className="w-4 h-4 text-destructive" />
                                                        </Button>
                                                    </>
                                                ) : (
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => handleToggleBaja(employee)}
                                                        className="text-muted-foreground hover:text-ink hover:bg-surface-soft"
                                                                title="Reactivar"
                                                                aria-label="Reactivar"
                                                    >
                                                        <UserCheck className="w-4 h-4" />
                                                    </Button>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}
                </CardContent>
            </Card>

            <CreateEmployeeModal
                open={isCreateModalOpen}
                onOpenChange={setIsCreateModalOpen}
                onSuccess={handleEmployeeCreated}
                plantId={plantId || ''}
            />

            <ConfirmDialog
                open={deleteDialog.open}
                onOpenChange={(open) =>
                    setDeleteDialog({ open, employee: null, hasActiveCourses: false })
                }
                title={
                    deleteDialog.hasActiveCourses
                        ? "No se puede eliminar el empleado"
                        : "¿Eliminar empleado?"
                }
                description={
                    deleteDialog.hasActiveCourses
                        ? `El empleado ${deleteDialog.employee?.nombre} tiene cursos asociados. No es posible eliminarlo mientras tenga historial activo.`
                        : `¿Estás seguro de que deseas eliminar a ${deleteDialog.employee?.nombre}? Esta acción no se puede deshacer.`
                }
                confirmText={deleteDialog.hasActiveCourses ? "Entendido" : "Eliminar"}
                onConfirm={
                    deleteDialog.hasActiveCourses
                        ? () => setDeleteDialog({ open: false, employee: null, hasActiveCourses: false })
                        : handleDeleteConfirm
                }
                variant={deleteDialog.hasActiveCourses ? "default" : "destructive"}
            />
        </PageShell>
    );
}
