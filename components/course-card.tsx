"use client";

import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { BookOpen, Calendar, Clock, ChevronRight } from 'lucide-react';
import { FeatureCardLink } from '@/components/feature-card-link';
import { Course } from '@/types/database';
import { StatusBadge } from '@/components/status-badge';
import { getCourseStatus } from '@/lib/status-presentation';

interface CourseCardProps {
  course: Course;
}

export function CourseCard({ course }: CourseCardProps) {
  return (
    <FeatureCardLink href={`/course/${course.id}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex gap-4 flex-1 min-w-0">
          <div className="hidden sm:flex w-12 h-12 rounded-xl bg-primary-soft items-center justify-center flex-shrink-0">
            <BookOpen className="w-6 h-6 text-primary" />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex flex-col-reverse sm:flex-row items-start justify-between gap-2 sm:gap-4 mb-3">
              <h3 className="text-card-title text-ink min-w-0 max-w-full break-words">
                {course.name}
              </h3>
              <StatusBadge status={getCourseStatus(course.status)} className="flex-shrink-0" />
            </div>

            {/* pr: sitio para las acciones que /year/[id] coloca en esta esquina */}
            <div className="flex flex-wrap gap-x-6 gap-y-1 pr-24 text-caption text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                <span>
                  {course.start_date
                    ? format(new Date(course.start_date + 'T12:00:00'), "d 'de' MMMM, yyyy", { locale: es })
                    : format(new Date(), "d 'de' MMMM, yyyy", { locale: es })}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                <span>
                  {course.duration_hours}{' '}
                  {course.duration_hours === 1 ? 'hora' : 'horas'}
                </span>
              </div>
            </div>
          </div>
        </div>
        <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors flex-shrink-0 self-start mt-0.5" />
      </div>
    </FeatureCardLink>
  );
}
