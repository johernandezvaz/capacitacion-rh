'use client';

import { use, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft, Lock, AlertCircle, Download, Link as LinkIcon } from 'lucide-react';
import { format, isAfter } from 'date-fns';
import { toast } from '@/hooks/use-toast';
import { PageHeader } from '@/components/page-header';
import { PageShell } from '@/components/page-shell';
import { LoadingState } from '@/components/loading-state';

interface QuestionnaireData {
    id: string;
    course_participant_id: string;
    status: string;
    submitted_at: string | null;
    available_from: string;
    average_score: number | null;
    observation_1: string | null;
    course_participant: {
        id: string;
        course_id: string;
        course: {
            name: string;
            start_date: string | null;
            duration_hours: number;
        };
        employee: {
            nombre: string;
            employee_number: string;
            puesto: string;
            area: string;
        };
    };
}

interface Response {
    id: string;
    question_key: string;
    question_text: string;
    response_type: string;
    percentage_value: number | null;
    section: string;
}

interface Signature {
    id: string;
    signer_type: string;
    signer_name: string;
    signed_at: string;
}

const COLD_PERCENTAGE_OPTIONS = [
    { label: 'N/A', value: 0 },
    { label: '<25%', value: 25 },
    { label: '40%', value: 40 },
    { label: '60%', value: 60 },
    { label: '80%', value: 80 },
    { label: '100%', value: 100 },
];

export default function ColdQuestionnairePage({
    params,
    apiBasePath = '/questionnaire/cold',
}: {
    params: Promise<{ id: string }>;
    apiBasePath?: string;
}) {
    const resolvedParams = use(params);
    const router = useRouter();
    const [questionnaire, setQuestionnaire] = useState<QuestionnaireData | null>(null);
    const [responses, setResponses] = useState<Response[]>([]);
    const [signatures, setSignatures] = useState<Signature[]>([]);
    const [observation1, setObservation1] = useState('');
    const [evaluatorName, setEvaluatorName] = useState('');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [downloadingPDF, setDownloadingPDF] = useState(false);
    const [isAvailable, setIsAvailable] = useState(false);

    useEffect(() => {
        fetchQuestionnaire();
    }, [resolvedParams.id]);

    const fetchQuestionnaire = async () => {
        try {
            const res = await fetch(`${apiBasePath}/${resolvedParams.id}/data`);
            if (!res.ok) {
                const errData = await res.json();
                throw new Error(errData.error || 'Cuestionario no encontrado');
            }

            const { questionnaire: qData, responses: rData, signatures: sData } = await res.json();

            setQuestionnaire(qData);
            setResponses(rData);
            setSignatures(sData);
            setObservation1(qData.observation_1 || '');

            const now = new Date();
            const availableDate = qData.available_from ? new Date(qData.available_from) : null;
            setIsAvailable(availableDate ? isAfter(now, availableDate) : false);
        } catch (error: any) {
            console.error('Error fetching questionnaire:', error);
            toast({ title: error?.message || 'Error al cargar el cuestionario', variant: 'destructive' });
        } finally {
            setLoading(false);
        }
    };

    const updateResponse = async (questionKey: string, value: number) => {
        if (questionnaire?.submitted_at !== null || !isAvailable) return;

        const evaluatorSignature = signatures.find(s => s.signer_type === 'evaluator');
        if (evaluatorSignature) {
            toast({ title: 'No se puede modificar después de firmar', variant: 'destructive' });
            return;
        }

        try {
            const res = await fetch(`${apiBasePath}/${resolvedParams.id}/data`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'update_response',
                    question_key: questionKey,
                    value,
                }),
            });

            if (!res.ok) {
                toast({ title: 'Error al guardar la respuesta', variant: 'destructive' });
                return;
            }

            setResponses(prev =>
                prev.map(r =>
                    r.question_key === questionKey
                        ? { ...r, percentage_value: value }
                        : r
                )
            );
        } catch (error) {
            console.error('Error updating response:', error);
            toast({ title: 'Error al guardar la respuesta', variant: 'destructive' });
        }
    };

    const updateObservations = async () => {
        const evaluatorSignature = signatures.find(s => s.signer_type === 'evaluator');
        if (evaluatorSignature) {
            return;
        }

        try {
            await fetch(`${apiBasePath}/${resolvedParams.id}/data`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'update_observations',
                    observation_1: observation1,
                }),
            });
        } catch (error) {
            console.error('Error updating observations:', error);
        }
    };

    const validateEvaluatorForm = () => {
        const allAnswered = responses.every(r => r.percentage_value !== null);

        if (!allAnswered) {
            toast({ title: 'Por favor responda todas las preguntas de evaluación', variant: 'destructive' });
            return false;
        }

        if (!observation1.trim()) {
            toast({ title: 'Se requiere la observación para poder firmar.', variant: 'destructive', duration: 5000 });
            return false;
        }

        if (!evaluatorName.trim()) {
            toast({ title: 'Por favor ingrese el nombre del evaluador', variant: 'destructive' });
            return false;
        }

        return true;
    };

    const handleEvaluatorSign = async () => {
        if (!validateEvaluatorForm()) return;

        setSaving(true);
        try {
            const validResponses = responses.filter(r => r.percentage_value !== null && r.percentage_value > 0);
            const average = validResponses.length > 0
                ? validResponses.reduce((sum, r) => sum + (r.percentage_value || 0), 0) / validResponses.length
                : null;

            const res = await fetch(`${apiBasePath}/${resolvedParams.id}/data`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'sign_evaluator',
                    signer_name: evaluatorName.trim(),
                    average_score: average,
                    observation_1: observation1.trim(),
                }),
            });

            if (!res.ok) {
                const errData = await res.json();
                throw new Error(errData.error || 'Error al registrar la firma');
            }

            toast({ title: 'Firma del evaluador registrada y cuestionario completado exitosamente' });

            setTimeout(() => {
                router.push(`/course/${questionnaire?.course_participant.course_id}`);
            }, 1500);
        } catch (error: any) {
            console.error('Error signing questionnaire:', error);
            toast({ title: error?.message || 'Error al registrar la firma', variant: 'destructive' });
        } finally {
            setSaving(false);
        }
    };

    const handleDownloadPDF = async () => {
        if (!questionnaire?.submitted_at) {
            toast({ title: 'El cuestionario debe estar completado para descargar el PDF', variant: 'destructive' });
            return;
        }

        setDownloadingPDF(true);
        try {
            const response = await fetch(`/api/questionnaire-pdf/${resolvedParams.id}`);

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Error al generar el PDF');
            }

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `Cuestionario_${questionnaire.course_participant.employee.nombre.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);

            toast({ title: 'PDF descargado exitosamente' });
        } catch (error: any) {
            console.error('Error downloading PDF:', error);
            toast({ title: error.message || 'Error al descargar el PDF', variant: 'destructive' });
        } finally {
            setDownloadingPDF(false);
        }
    };

    if (loading) {
        return (
            <PageShell maxWidth="4xl" withMenu={!apiBasePath.startsWith('/public')}>
                <LoadingState variant="form" label="Cargando cuestionario..." />
            </PageShell>
        );
    }

    if (!questionnaire) {
        return (
            <div className="min-h-screen bg-page flex items-center justify-center">
                <Card className="max-w-md">
                    <CardHeader>
                        <CardTitle as="h1">Cuestionario no encontrado</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Button onClick={() => router.back()}>Volver</Button>
                    </CardContent>
                </Card>
            </div>
        );
    }

    const isLocked = questionnaire.submitted_at !== null;
    const evaluatorSignature = signatures.find(s => s.signer_type === 'evaluator');
    const canEdit = isAvailable && !evaluatorSignature && !isLocked;

    return (
        <PageShell maxWidth="4xl" withMenu={!apiBasePath.startsWith('/public')}>
            <PageHeader
                back={
                    <Button
                        variant="ghost"
                        onClick={() => router.push(`/course/${questionnaire.course_participant.course_id}`)}
                        size="sm"
                    >
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Volver al curso
                    </Button>
                }
                title="Cuestionario del Evaluador"
                description={
                    !isAvailable ? (
                        <span className="flex items-center text-warning">
                            <AlertCircle aria-hidden="true" className="mr-2 h-4 w-4" />
                            Este cuestionario estará disponible hasta el {questionnaire.available_from ? format(new Date(questionnaire.available_from), 'dd/MM/yyyy') : '—'}
                        </span>
                    ) : (
                        'Cuestionario completado'
                    )
                }
                actions={
                    <>
                        <Button
                            onClick={() => {
                                const url = `${window.location.origin}/public/questionnaire/${questionnaire.id}`;
                                if (navigator.clipboard) {
                                    navigator.clipboard.writeText(url).then(() => {
                                        toast({ title: 'Enlace copiado al portapapeles' });
                                    }).catch(() => {
                                        toast({ title: 'No se pudo copiar el enlace', variant: 'destructive' });
                                    });
                                } else {
                                    const ta = document.createElement('textarea');
                                    ta.value = url;
                                    ta.style.position = 'fixed';
                                    ta.style.opacity = '0';
                                    document.body.appendChild(ta);
                                    ta.focus();
                                    ta.select();
                                    try {
                                        document.execCommand('copy');
                                        toast({ title: 'Enlace copiado al portapapeles' });
                                    } catch {
                                        toast({ title: 'No se pudo copiar el enlace', variant: 'destructive' });
                                    }
                                    document.body.removeChild(ta);
                                }
                            }}
                            variant="outline"
                            size="sm"
                            title="Copiar enlace público"
                        >
                            <LinkIcon className="h-4 w-4 mr-2" />
                            Compartir
                        </Button>
                        {isLocked && (
                            <>
                                <Button
                                    onClick={handleDownloadPDF}
                                    disabled={downloadingPDF}
                                    variant="outline"
                                    size="sm"
                                >
                                    <Download className="h-4 w-4 mr-2" />
                                    {downloadingPDF ? 'Generando...' : 'Descargar PDF'}
                                </Button>
                                <Lock className="h-6 w-6 text-muted-foreground" />
                            </>
                        )}
                        {!isLocked && !isAvailable && (
                            <Lock className="h-6 w-6 text-muted-foreground" />
                        )}
                    </>
                }
            />

            <Card className="mb-6">
                <CardContent className="pt-6">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                            <p className="text-caption text-muted-foreground">Nombre del curso</p>
                            <p className="text-body-sm-bold text-ink">{questionnaire.course_participant.course.name}</p>
                        </div>
                        <div>
                            <p className="text-caption text-muted-foreground">Empleado</p>
                            <p className="text-body-sm-bold text-ink">{questionnaire.course_participant.employee.nombre}</p>
                        </div>
                        <div>
                            <p className="text-caption text-muted-foreground">Puesto del empleado</p>
                            <p className="text-body-sm-bold text-ink">{questionnaire.course_participant.employee.puesto}</p>
                        </div>
                        <div>
                            <p className="text-caption text-muted-foreground">Área del empleado</p>
                            <p className="text-body-sm-bold text-ink">{questionnaire.course_participant.employee.area}</p>
                        </div>
                        <div>
                            <p className="text-caption text-muted-foreground">Fecha del curso</p>
                            <p className="text-body-sm-bold text-ink">
                                {questionnaire.course_participant.course.start_date
                                    ? format(new Date(questionnaire.course_participant.course.start_date + 'T12:00:00'), 'dd/MM/yyyy')
                                    : format(new Date(), 'dd/MM/yyyy')}
                            </p>
                        </div>
                        <div>
                            <p className="text-caption text-muted-foreground">Número de empleado</p>
                            <p className="text-body-sm-bold text-ink">{questionnaire.course_participant.employee.employee_number}</p>
                        </div>
                        <div>
                            <p className="text-caption text-muted-foreground">Duración del curso</p>
                            <p className="text-body-sm-bold text-ink">{questionnaire.course_participant.course.duration_hours} horas</p>
                        </div>
                        {isLocked && questionnaire.average_score !== null && (
                            <div>
                                <p className="text-caption text-muted-foreground">Promedio</p>
                                <p className="text-body-sm-bold text-ink">{questionnaire.average_score.toFixed(2)}%</p>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>

            <Card className="mb-6">
                <CardHeader>
                    <CardTitle as="h2">Evaluación del Evaluador</CardTitle>
                    <CardDescription>
                        Complete todas las evaluaciones. Use N/A si no aplica.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    {responses.map((question) => (
                        <div key={question.id} className="space-y-3">
                            <Label id={`p-${question.id}`} className="text-base font-semibold">{question.question_text}</Label>
                            <RadioGroup
                                aria-labelledby={`p-${question.id}`}
                                value={question.percentage_value?.toString() || ''}
                                onValueChange={(value) => updateResponse(question.question_key, parseInt(value))}
                                disabled={!canEdit}
                                className="flex flex-wrap gap-4"
                            >
                                {COLD_PERCENTAGE_OPTIONS.map((option) => (
                                    <div key={option.value} className="relative flex min-h-11 items-center gap-3 rounded-field border border-hairline bg-canvas px-4 transition-colors hover:border-ink [&:has([data-state=checked])]:border-primary [&:has([data-state=checked])]:bg-primary-soft [&:has([data-state=checked])]:ring-1 [&:has([data-state=checked])]:ring-primary">
                                        <RadioGroupItem value={option.value.toString()} id={`${question.id}-${option.value}`} />
                                        <Label
                                            htmlFor={`${question.id}-${option.value}`}
                                            className="flex-1 cursor-pointer py-3 font-normal"
                                        >
                                            {option.label}
                                        </Label>
                                    </div>
                                ))}
                            </RadioGroup>
                        </div>
                    ))}
                </CardContent>
            </Card>

            <Card className="mb-6">
                <CardHeader>
                    <CardTitle as="h2">Observaciones del Evaluador</CardTitle>
                    <CardDescription>
                        La observación es obligatoria para poder firmar.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="space-y-3">
                        <Label htmlFor="obs1" className="text-base font-semibold">Observación<span aria-hidden="true" className="ml-0.5 text-critical">*</span></Label>
                        <Textarea
                            id="obs1"
                            value={observation1}
                            onChange={(e) => setObservation1(e.target.value)}
                            onBlur={updateObservations}
                            disabled={!canEdit}
                            placeholder="Ingrese la observación..."
                            rows={3}
                        />
                    </div>
                </CardContent>
            </Card>

            {signatures.length > 0 && (
                <Card className="mb-6">
                    <CardHeader>
                        <CardTitle as="h2">Firmas</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {evaluatorSignature && (
                            <div className="flex items-center justify-between p-4 bg-success-soft-bg rounded-lg">
                                <div>
                                    <p className="font-semibold text-success-soft-text">Evaluador</p>
                                    <p className="text-success-soft-text">{evaluatorSignature.signer_name}</p>
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>
            )}

            {canEdit && !evaluatorSignature && (
                <Card className="mb-6">
                    <CardHeader>
                        <CardTitle as="h2">Firma del Evaluador</CardTitle>
                        <CardDescription>
                            Una vez firmado, no podrá modificar las respuestas
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="evaluator-name">Nombre del Evaluador</Label>
                            <Input
                                id="evaluator-name"
                                value={evaluatorName}
                                onChange={(e) => setEvaluatorName(e.target.value)}
                                placeholder="Ingrese su nombre completo"
                            />
                        </div>
                        <Button
                            onClick={handleEvaluatorSign}
                            disabled={saving}
                            className="w-full"
                            size="lg"
                        >
                            {saving ? 'Firmando...' : 'Firmar como Evaluador'}
                        </Button>
                    </CardContent>
                </Card>
            )}
        </PageShell>
    );
}
