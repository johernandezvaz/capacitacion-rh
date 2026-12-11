"use client";

import { Calendar, ChevronRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { FeatureCardLink } from '@/components/feature-card-link';
import { TrainingYear } from '@/types/database';

interface YearCardProps {
  year: TrainingYear;
}

export function YearCard({ year }: YearCardProps) {
  const courseCount = year.course_count || 0;

  return (
    <FeatureCardLink href={`/year/${year.id}`}>
      <div className="flex items-start justify-between mb-4">
        <div className="w-12 h-12 rounded-xl bg-primary-soft flex items-center justify-center">
          <Calendar className="w-6 h-6 text-primary" />
        </div>
        <Badge variant="neutral">
          {courseCount} {courseCount === 1 ? 'curso' : 'cursos'}
        </Badge>
      </div>

      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="text-card-title-lg text-ink">
            {year.year}
          </h2>
          <p className="mt-1 text-caption text-muted-foreground">
            Año de capacitación
          </p>
        </div>
        <span
          aria-hidden="true"
          className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground"
        >
          <ChevronRight className="h-4 w-4" />
        </span>
      </div>
    </FeatureCardLink>
  );
}
