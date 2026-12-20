import { createFileRoute, redirect } from '@tanstack/react-router';
import { useAuthStore } from '@/store/useAuthStore';
import { Suspense, lazy } from 'react';
import { ErrorBoundary } from '~components/ErrorBoundary';
import { SuspenseLoader } from '~components/SuspenseLoader';
import type { ProjectQueryParams } from '~types/project';

const ProjectDashboard = lazy(() => import('~features/projects/components/ProjectDashboard'));

export const Route = createFileRoute('/')({
  validateSearch: (search: Record<string, unknown>): ProjectQueryParams => {
    return {
      search: (search.search as string) || '',
      status: (search.status as any) || '',
      type: (search.type as any) || '',
      tag: (search.tag as string) || '',
      sort: (search.sort as any) || undefined,
      dir: (search.dir as any) || undefined,
    };
  },
  beforeLoad: () => {
    if (!useAuthStore.getState().isAuthenticated) {
      throw redirect({
        to: '/login',
      });
    }
  },
  component: () => {
    return (
      <ErrorBoundary>
        <Suspense fallback={<SuspenseLoader message="Cargando proyectos..." />}>
          <ProjectDashboard />
        </Suspense>
      </ErrorBoundary>
    );
  },
});
