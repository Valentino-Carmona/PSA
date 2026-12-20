import { Box, CircularProgress, Typography } from '@mui/material';

interface Props {
  message?: string;
}

export const SuspenseLoader = ({ message = 'Cargando información...' }: Props) => {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '400px',
        width: '100%',
        gap: 2,
      }}
    >
      <CircularProgress color="primary" size={40} thickness={4} />
      <Typography variant="overline" color="text.secondary" sx={{ letterSpacing: '0.15em' }}>
        {message}
      </Typography>
    </Box>
  );
};
