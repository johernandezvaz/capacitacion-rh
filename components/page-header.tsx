import { Fragment } from 'react';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

export interface BreadcrumbItem {
  label: React.ReactNode;
  /** Sin href es la página actual. */
  href?: string;
}

interface PageHeaderProps {
  title: React.ReactNode;
  description?: React.ReactNode;
  breadcrumb?: BreadcrumbItem[];
  /** Botón "Volver", encima de la ruta. */
  back?: React.ReactNode;
  /** Etiqueta de estado junto al título. */
  badge?: React.ReactNode;
  actions?: React.ReactNode;
}

export function PageHeader({
  title,
  description,
  breadcrumb,
  back,
  badge,
  actions,
}: PageHeaderProps) {
  return (
    <header className="mb-6 sm:mb-8">
      {back && <div className="-ml-3 mb-2">{back}</div>}

      {breadcrumb && (
        <nav aria-label="Ruta de navegación" className="mb-2">
          <ol className="flex flex-wrap items-center gap-1.5 text-caption text-ink-secondary">
            {breadcrumb.map((item, i) => (
              <Fragment key={i}>
                {i > 0 && (
                  <li aria-hidden="true">
                    <ChevronRight className="h-3 w-3" />
                  </li>
                )}
                <li className="min-w-0 break-words">
                  {item.href ? (
                    <Link
                      href={item.href}
                      className="transition-colors hover:text-primary-deep"
                    >
                      {item.label}
                    </Link>
                  ) : (
                    <span aria-current="page" className="text-ink">
                      {item.label}
                    </span>
                  )}
                </li>
              </Fragment>
            ))}
          </ol>
        </nav>
      )}

      <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-start sm:justify-between">
        <div className="min-w-0 sm:flex-1 sm:basis-72">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <h1 className="min-w-0 break-words text-page-title text-ink lg:text-page-title-lg">
              {title}
            </h1>
            {badge}
          </div>
          {description && (
            <div className="mt-2 text-body-sm text-ink-secondary">
              {description}
            </div>
          )}
        </div>
        {actions && (
          <div className="flex flex-wrap items-center gap-3 sm:justify-end">
            {actions}
          </div>
        )}
      </div>
    </header>
  );
}
