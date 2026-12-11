"use client";

import { use, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Save, BarChart2, ClipboardCheck, Eye, AlertCircle } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { type Employee } from '@/types/database';
import { useToast } from '@/hooks/use-toast';
import { fmtDate } from '@/lib/detecciones-utils';
import { PageHeader } from '@/components/page-header';
import { PageShell } from '@/components/page-shell';
import { StatusBadge } from '@/components/status-badge';
import { getDeteccionStatus } from '@/lib/status-presentation';
import { DataTableShell } from '@/components/data-table-shell';
import { EmptyState } from '@/components/empty-state';
import { LoadingState } from '@/components/loading-state';

export default function EmployeeEditPage({ params }: { params: Promise<{ id: string }> }) {
    const resolvedParams = use(params);
    const router = useRouter();
    const { toast } = useToast();

    const [employee, setEmployee] = useState<Employee | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    type DetRow = { id: string; nombre: string; status: string | null; fecha_programada: string | null; fecha_real: string | null; };
    const [detecciones, setDetecciones] = useState<DetRow[]>([]);

    const [formData, setFormData] = useState({
        employee_number: '',
        nombre: '',
        area: '',
        puesto: '',
        evaluador: '',
    });

    const [errors, setErrors] = useState({
        employee_number: '',
        nombre: '',
        area: '',
        puesto: '',
        evaluador: '',
    });

    useEffect(() => {
        fetchData();
    }, [resolvedParams.id]);

    const fetchData = async () => {
        setIsLoading(true);
        try {
            const res = await fetch(`/employees/${resolvedParams.id}/data`);
            if (res.status === 404) {
                toast({
                    title: 'Error',
                    description: 'Empleado no encontrado',
                    variant: 'destructive',
                });
                router.push('/employees');
                return;
            }
            if (!res.ok) throw new Error('No se pudo cargar el empleado');

            const { employee: data, detecciones: detData } = await res.json();
            setEmployee(data);
            setFormData({
                employee_number: data.employee_number || '',
                nombre: data.nombre || '',
                area: data.area || '',
                puesto: data.puesto || '',
                evaluador: data.evaluador || '',
            });
            setDetecciones(detData || []);
        } catch (error) {
            console.error('Error fetching employee:', error);
            toast({
                title: 'Error',
                description: 'No se pudo cargar el empleado',
                variant: 'destructive',
            });
        } finally {
            setIsLoading(false);
        }
    };

    const validateForm = (): boolean => {
        const newErrors = {
            employee_number: '',
            nombre: '',
            area: '',
            puesto: '',
            evaluador: '',
        };

        if (!formData.employee_number.trim()) {
            newErrors.employee_number = 'El número de empleado es requerido';
        }
        if (!formData.nombre.trim()) {
            newErrors.nombre = 'El nombre es requerido';
        }
        if (!formData.area.trim()) {
            newErrors.area = 'El área es requerida';
        }
        if (!formData.puesto.trim()) {
            newErrors.puesto = 'El puesto es requerido';
        }
        if (!formData.evaluador.trim()) {
            newErrors.evaluador = 'El evaluador es requerido';
        }

        setErrors(newErrors);
        return !Object.values(newErrors).some((error) => error !== '');
    };

    const handleSave = async () => {
        if (!validateForm()) return;

        setIsSaving(true);
        try {
            const res = await fetch(`/employees/${resolvedParams.id}/data`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            if (!res.ok) {
                const errData = await res.json();
                if (errData.code === 'DUPLICATE_NUMBER') {
                    setErrors(prev => ({
                        ...prev,
                        employee_number: errData.error,
                    }));
                    setIsSaving(false);
                    return;
                }
                throw new Error(errData.error || 'No se pudo actualizar el empleado');
            }

            toast({
                title: 'Éxito',
                description: 'Empleado actualizado correctamente',
            });

            router.push('/employees');
        } catch (error: any) {
            console.error('Error updating employee:', error);
            toast({
                title: 'Error',
                description: error.message || 'No se pudo actualizar el empleado',
                variant: 'destructive',
            });
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) {
        return (
            <PageShell maxWidth="3xl">
                <LoadingState variant="form" />
            </PageShell>
        );
    }

    if (!employee) return null;

    return (
        <PageShell maxWidth="3xl">
            <PageHeader
                back={
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => router.push('/employees')}
                    >
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Volver a empleados
                    </Button>
                }
                title="Editar Empleado"
                badge={
                    employee.es_baja && (
                        <span className="inline-flex items-center rounded-pill bg-surface-soft px-2.5 py-0.5 text-caption-bold text-muted-foreground">
                            Baja
                        </span>
                    )
                }
                description="Modifica la información del empleado. Los cambios se reflejarán en todos los cursos y cuestionarios asociados."
                actions={
                    <Link href={`/employees/${resolvedParams.id}/dnc`}>
                        <Button variant="outline" className="flex items-center gap-2">
                            <BarChart2 className="w-4 h-4" />
                            Ver DNC
                        </Button>
                    </Link>
                }
            />

            <Card>
                <CardContent className="space-y-6 pt-6">
                    <div className="space-y-2">
                        <Label htmlFor="employee_number">
                            Número de Empleado<span aria-hidden="true" className="ml-0.5 text-critical">*</span>
                        </Label>
                        <Input
                            id="employee_number"
                            value={formData.employee_number}
                            onChange={(e) =>
                                setFormData({ ...formData, employee_number: e.target.value })
                            }
                            placeholder="Ej: EMP001"
                        />
                        {errors.employee_number && (
                            <p role="alert" className="flex items-center gap-1.5 text-caption text-critical-soft-text"><AlertCircle className="h-3.5 w-3.5 flex-shrink-0" />{errors.employee_number}</p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="nombre">
                            Nombre Completo<span aria-hidden="true" className="ml-0.5 text-critical">*</span>
                        </Label>
                        <Input
                            id="nombre"
                            value={formData.nombre}
                            onChange={(e) =>
                                setFormData({ ...formData, nombre: e.target.value })
                            }
                            placeholder="Ej: Juan Pérez García"
                        />
                        {errors.nombre && (
                            <p role="alert" className="flex items-center gap-1.5 text-caption text-critical-soft-text"><AlertCircle className="h-3.5 w-3.5 flex-shrink-0" />{errors.nombre}</p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="area">
                            Área<span aria-hidden="true" className="ml-0.5 text-critical">*</span>
                        </Label>
                        <Input
                            id="area"
                            value={formData.area}
                            onChange={(e) =>
                                setFormData({ ...formData, area: e.target.value })
                            }
                            placeholder="Ej: Recursos Humanos"
                        />
                        {errors.area && (
                            <p role="alert" className="flex items-center gap-1.5 text-caption text-critical-soft-text"><AlertCircle className="h-3.5 w-3.5 flex-shrink-0" />{errors.area}</p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="puesto">
                            Puesto<span aria-hidden="true" className="ml-0.5 text-critical">*</span>
                        </Label>
                        <Input
                            id="puesto"
                            value={formData.puesto}
                            onChange={(e) =>
                                setFormData({ ...formData, puesto: e.target.value })
                            }
                            placeholder="Ej: Analista"
                        />
                        {errors.puesto && (
                            <p role="alert" className="flex items-center gap-1.5 text-caption text-critical-soft-text"><AlertCircle className="h-3.5 w-3.5 flex-shrink-0" />{errors.puesto}</p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="evaluador">
                            Evaluador<span aria-hidden="true" className="ml-0.5 text-critical">*</span>
                        </Label>
                        <Input
                            id="evaluador"
                            value={formData.evaluador}
                            onChange={(e) =>
                                setFormData({ ...formData, evaluador: e.target.value })
                            }
                            placeholder="Ej: María González"
                        />
                        {errors.evaluador && (
                            <p role="alert" className="flex items-center gap-1.5 text-caption text-critical-soft-text"><AlertCircle className="h-3.5 w-3.5 flex-shrink-0" />{errors.evaluador}</p>
                        )}
                    </div>

                    <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-4">
                        <Button
                            variant="outline"
                            onClick={() => router.push('/employees')}
                            disabled={isSaving}
                            className="w-full sm:w-auto"
                        >
                            Cancelar
                        </Button>
                        <Button
                            onClick={handleSave}
                            disabled={isSaving}
                            className="w-full sm:w-auto"
                        >
                            <Save className="w-4 h-4 mr-2" />
                            {isSaving ? 'Guardando...' : 'Guardar Cambios'}
                        </Button>
                    </div>
                </CardContent>
            </Card>

            <Card className="mt-8">
                <CardHeader className="pb-4 border-b">
                    <CardTitle as="h2" className="text-ink-button">Detecciones</CardTitle>
                    <CardDescription className="text-sm">
                        Detecciones de necesidad de capacitación asignadas a este empleado
                    </CardDescription>
                </CardHeader>
                <CardContent className="pt-4">
                    {detecciones.length === 0 ? (
                        <EmptyState compact icon={ClipboardCheck} title="Sin detecciones asignadas." />
                    ) : (
                        <DataTableShell>
                            <table className="w-full">
                                <thead>
                                    <tr>
                                        {['Nombre', 'Status', 'Fecha Programada', 'Fecha Real', 'Ver'].map(h => (
                                            <th key={h} className={h === 'Ver' ? 'text-right' : 'text-left'}>{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {detecciones.map((d) => {
                                        const cfg = getDeteccionStatus(d.status);
                                        return (
                                            <tr key={d.id}>
                                                <td className="font-medium">{d.nombre}</td>
                                                <td>
                                                    {cfg ? (
                                                        <StatusBadge status={cfg} />
                                                    ) : (
                                                        <span className="text-muted-foreground text-xs">—</span>
                                                    )}
                                                </td>
                                                <td className="text-muted-foreground">{fmtDate(d.fecha_programada)}</td>
                                                <td className="text-muted-foreground">{fmtDate(d.fecha_real)}</td>
                                                <td className="text-right">
                                                    <Button size="sm" variant="ghost" className="text-primary hover:text-primary-deep hover:bg-primary-soft" onClick={() => router.push('/detecciones')}>
                                                        <Eye className="w-3.5 h-3.5 mr-1" />Ver
                                                    </Button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </DataTableShell>
                    )}
                </CardContent>
            </Card>
        </PageShell>
    );
}
