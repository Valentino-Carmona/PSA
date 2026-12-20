import React, { useState } from 'react';
import { Box, Button, TextField, Typography, Paper, Alert } from '@mui/material';
import { useMutation } from '@tanstack/react-query';
import { authApi } from '../api/authApi';
import { useAuthStore } from '@/store/useAuthStore';
import { useNavigate } from '@tanstack/react-router';
import type { LoginRequest } from '~types/auth';

export const LoginView: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const login = useAuthStore((state) => state.login);
  const navigate = useNavigate();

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

  return (
    <Box
      sx={{
        display: 'flex',
        minHeight: '100vh',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'background.default',
        p: 2,
      }}
    >
      <Paper
        elevation={0}
        sx={{
          p: 6,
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
    </Box>
  );
};

export default LoginView;
