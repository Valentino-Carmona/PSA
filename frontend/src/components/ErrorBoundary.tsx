import React from 'react';
import { Box, Typography, Button } from '@mui/material';

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '400px',
            p: 4,
            gap: 2,
            textAlign: 'center',
          }}
        >
          <Typography variant="h5" color="error">
            Ha ocurrido un error inesperado
          </Typography>
          <Typography variant="body1" color="text.secondary">
            {this.state.error?.message || 'Error desconocido'}
          </Typography>
          <Button variant="outlined" color="primary" onClick={() => this.setState({ hasError: false, error: null })}>
            Reintentar
          </Button>
        </Box>
      );
    }

    return this.props.children;
  }
}
