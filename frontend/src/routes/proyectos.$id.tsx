import { createFileRoute, redirect } from '@tanstack/react-router';
import { useAuthStore } from '@/store/useAuthStore';
import { Suspense, lazy } from 'react';
import { ErrorBoundary } from '~components/ErrorBoundary';
import { SuspenseLoader } from '~components/SuspenseLoader';

const ProjectDetail = lazy(() => import('~features/projects/components/ProjectDetail'));

export const Route = createFileRoute('/proyectos/$id')({
  beforeLoad: () => {
    if (!useAuthStore.getState().isAuthenticated) {
      throw redirect({ to: '/login' });
    }
  },
  component: () => (
    <ErrorBoundary>
      <Suspense fallback={<SuspenseLoader message="Cargando proyecto..." />}>
        <ProjectDetail />
      </Suspense>
    </ErrorBoundary>
  ),
});
