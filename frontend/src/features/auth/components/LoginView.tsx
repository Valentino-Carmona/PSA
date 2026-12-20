import React, { useEffect, useState } from 'react';
import { Box, Button, TextField, Typography, Paper, Alert, Divider } from '@mui/material';
import { useMutation } from '@tanstack/react-query';
import { authApi } from '../api/authApi';
import { useAuthStore } from '@/store/useAuthStore';
import { useNavigate } from '@tanstack/react-router';
import type { LoginRequest } from '~types/auth';

const DEMO_EMAIL = 'admin@psa.com';
const DEMO_PASSWORD = 'admin';

const getBackendWarmUpUrl = (): string => {
  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1';
  try {
    return `${new URL(apiUrl).origin}/swagger-ui/index.html`;
  } catch {
    return 'http://localhost:8080/swagger-ui/index.html';
  }
};

const sideCardSx = {
  p: 3.5,
  width: '100%',
  maxWidth: { xs: 420, lg: 280 },
  display: 'flex',
  flexDirection: 'column',
  gap: 2,
  bgcolor: 'rgba(18, 18, 21, 0.45)',
  backdropFilter: 'blur(10px)',
  border: '1px solid rgba(212, 175, 55, 0.12)',
};

export const LoginView: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const login = useAuthStore((state) => state.login);
  const navigate = useNavigate();

  useEffect(() => {
    fetch(getBackendWarmUpUrl(), { mode: 'no-cors', cache: 'no-store' }).catch(() => {
      // Pre-warm silencioso para despertar el backend sin afectar la UI
    });
  }, []);

  const mutation = useMutation({
    mutationFn: (credentials: LoginRequest) => authApi.login(credentials),
    onSuccess: (data) => {
      login(data.token);
      navigate({ to: '/' });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email && password) {
      mutation.mutate({ email, password });
    }
  };

  const handleFillDemoCredentials = () => {
    setEmail(DEMO_EMAIL);
    setPassword(DEMO_PASSWORD);
  };

  return (
    <Box
      sx={{
        display: 'flex',
        minHeight: '100vh',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'background.default',
        p: { xs: 2, sm: 4 },
      }}
    >
      <Box
        sx={{
          width: '100%',
          maxWidth: 1080,
          display: 'flex',
          flexDirection: { xs: 'column', lg: 'row' },
          alignItems: 'center',
          justifyContent: 'center',
          gap: 3,
        }}
      >
        {/* Costado izquierdo: contexto del demo */}
        <Paper elevation={0} sx={{ ...sideCardSx, order: { xs: 3, lg: 1 } }}>
          <Typography variant="overline" color="primary" sx={{ letterSpacing: '0.14em' }}>
            Entorno Demo · FIUBA
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.65 }}>
            Proyecto universitario de Ingeniería de Software. El inicio de sesión con JWT forma parte
            de la demostración técnica, pero el acceso es abierto para que cualquiera pueda entrar y probar.
          </Typography>
          <Divider sx={{ borderColor: 'rgba(212, 175, 55, 0.1)' }} />
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
            <Typography variant="caption" color="text.secondary">
              • Proyectos en vista lista y tablero Kanban
            </Typography>
            <Typography variant="caption" color="text.secondary">
              • Creación, edición y estados de tareas
            </Typography>
            <Typography variant="caption" color="text.secondary">
              • Filtros combinados, etiquetas y validaciones
            </Typography>
          </Box>
        </Paper>

        {/* Centro: formulario principal de login */}
        <Paper
          elevation={0}
          sx={{
            order: { xs: 1, lg: 2 },
            p: { xs: 4, sm: 6 },
            width: '100%',
            maxWidth: 420,
            display: 'flex',
            flexDirection: 'column',
            gap: 4,
            bgcolor: 'rgba(18, 18, 21, 0.7)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(212, 175, 55, 0.15)',
            transition: 'all 0.3s ease',
            '&:hover': {
              borderColor: 'rgba(212, 175, 55, 0.3)',
              boxShadow: '0 0 20px rgba(212, 175, 55, 0.05)',
            },
          }}
        >
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="h3" color="primary" gutterBottom>
              PSA PROYECTOS
            </Typography>
            <Typography variant="overline" sx={{ color: 'text.secondary', letterSpacing: '0.15em' }}>
              Gestión de Proyectos
            </Typography>
          </Box>

          {mutation.isError && (
            <Alert severity="error" variant="outlined" sx={{ borderColor: 'error.dark', color: 'error.main' }}>
              Credenciales inválidas.
            </Alert>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <TextField
              fullWidth
              label="Correo Electrónico"
              variant="outlined"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={mutation.isPending}
              sx={{
                '& .MuiOutlinedInput-root': {
                  '& fieldset': { borderColor: 'rgba(255, 255, 255, 0.1)' },
                  '&:hover fieldset': { borderColor: 'rgba(212, 175, 55, 0.3)' },
                  '&.Mui-focused fieldset': { borderColor: '#d4af37' },
                },
              }}
            />
            <TextField
              fullWidth
              label="Contraseña"
              variant="outlined"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={mutation.isPending}
              sx={{
                '& .MuiOutlinedInput-root': {
                  '& fieldset': { borderColor: 'rgba(255, 255, 255, 0.1)' },
                  '&:hover fieldset': { borderColor: 'rgba(212, 175, 55, 0.3)' },
                  '&.Mui-focused fieldset': { borderColor: '#d4af37' },
                },
              }}
            />

            <Button
              type="submit"
              variant="contained"
              color="primary"
              size="large"
              disabled={mutation.isPending || !email || !password}
              sx={{ mt: 2, height: 50 }}
            >
              {mutation.isPending ? 'Autenticando...' : 'Ingresar'}
            </Button>
          </form>
        </Paper>

        {/* Costado derecho: ayuda memoria de credenciales */}
        <Paper elevation={0} sx={{ ...sideCardSx, order: { xs: 2, lg: 3 } }}>
          <Typography variant="overline" color="primary" sx={{ letterSpacing: '0.14em' }}>
            Ayuda Memoria
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.55 }}>
            Usá estas credenciales de demostración para ingresar al sistema:
          </Typography>

          <Box
            sx={{
              p: 1.75,
              borderRadius: 1,
              bgcolor: 'rgba(10, 10, 12, 0.7)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              display: 'flex',
              flexDirection: 'column',
              gap: 1.25,
            }}
          >
            <Box>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                Correo electrónico
              </Typography>
              <Typography
                variant="body2"
                sx={{ fontFamily: 'monospace', color: 'primary.light', letterSpacing: '0.02em' }}
              >
                {DEMO_EMAIL}
              </Typography>
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                Contraseña
              </Typography>
              <Typography
                variant="body2"
                sx={{ fontFamily: 'monospace', color: 'primary.light', letterSpacing: '0.02em' }}
              >
                {DEMO_PASSWORD}
              </Typography>
            </Box>
          </Box>

          <Button
            type="button"
            variant="outlined"
            color="primary"
            size="small"
            fullWidth
            onClick={handleFillDemoCredentials}
            disabled={mutation.isPending}
            sx={{
              borderColor: 'rgba(212, 175, 55, 0.35)',
              '&:hover': { borderColor: 'primary.main', bgcolor: 'rgba(212, 175, 55, 0.08)' },
            }}
          >
            Completar credenciales
          </Button>

          <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.5 }}>
            Nota: el servidor gratuito puede demorar 30–50 segundos en responder en el primer ingreso.
          </Typography>
        </Paper>
      </Box>
    </Box>
  );
};

export default LoginView;
