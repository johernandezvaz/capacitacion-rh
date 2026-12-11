"use client";

import { useRouter } from 'next/navigation';
import { Calendar } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrainingYear } from '@/types/database';

interface YearCardProps {
  year: TrainingYear;
}

export function YearCard({ year }: YearCardProps) {
  const router = useRouter();
  const courseCount = year.course_count || 0;

  return (
    <Card
      onClick={() => router.push(`/year/${year.id}`)}
      className="p-6 cursor-pointer transition-all hover:border-primary hover:shadow-md group"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
            <Calendar className="w-6 h-6 text-primary" />
          </div>
        </div>
        <Badge variant="secondary" className="bg-muted text-muted-foreground">
          {courseCount} {courseCount === 1 ? 'curso' : 'cursos'}
        </Badge>
      </div>

      <h2 className="text-3xl font-bold text-foreground mb-1">
        {year.year}
      </h2>
      <p className="text-sm text-muted-foreground">
        Año de capacitación
      </p>
    </Card>
  );
}
