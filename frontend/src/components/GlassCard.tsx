import { Paper, styled } from '@mui/material';
import type { PaperProps } from '@mui/material';

export const GlassCard = styled(Paper)<PaperProps>(({ theme }) => ({
  backgroundColor: 'rgba(18, 18, 21, 0.6)',
  backdropFilter: 'blur(12px)',
  border: '1px solid rgba(212, 175, 55, 0.15)',
  boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
  transition: 'all 0.3s ease',
  borderRadius: (theme.shape.borderRadius as number) * 2,
  overflow: 'hidden',
  '&:hover': {
    borderColor: 'rgba(212, 175, 55, 0.4)',
    boxShadow: '0 8px 32px 0 rgba(212, 175, 55, 0.1)',
    transform: 'translateY(-2px)',
  },
}));
