import { createFileRoute, redirect } from '@tanstack/react-router';
import { useAuthStore } from '@/store/useAuthStore';
import { lazy, Suspense } from 'react';
import { Box, CircularProgress } from '@mui/material';

const LoginView = lazy(() => import('@/features/auth/components/LoginView'));

export const Route = createFileRoute('/login')({
  beforeLoad: () => {
    // If already authenticated, redirect to home
    if (useAuthStore.getState().isAuthenticated) {
      throw redirect({
        to: '/',
      });
    }
  },
  component: () => (
    <Suspense fallback={<Box sx={{ display: 'flex', minHeight: '100vh', alignItems: 'center', justifyContent: 'center' }}><CircularProgress color="primary" /></Box>}>
      <LoginView />
    </Suspense>
  ),
});
