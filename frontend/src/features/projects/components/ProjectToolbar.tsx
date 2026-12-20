import { TextField, MenuItem, InputAdornment, Autocomplete } from '@mui/material';
import { Route } from '@/routes/index';
import { useNavigate } from '@tanstack/react-router';
import SearchIcon from '@mui/icons-material/Search';
import { GlassCard } from '~components/GlassCard';
import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { tagApi } from '../api/tagApi';
import DOMPurify from 'dompurify';

export const ProjectToolbar = () => {
  const searchParams = Route.useSearch();
  const navigate = useNavigate({ from: Route.id });
  
  // Local state for debouncing
  const [searchValue, setSearchValue] = useState(searchParams.search || '');
  const [tagValue, setTagValue] = useState(searchParams.tag || '');

  // Debounce search typing
  useEffect(() => {
    const timer = setTimeout(() => {
      const cleanSearch = DOMPurify.sanitize(searchValue);
      if (cleanSearch !== searchParams.search) {
        navigate({
          search: (prev) => ({ ...prev, search: cleanSearch }),
        });
      }
    }, 1500);

    return () => clearTimeout(timer);
  }, [searchValue, navigate, searchParams.search]);

  // Debounce tag typing
  useEffect(() => {
    const timer = setTimeout(() => {
      const cleanTag = DOMPurify.sanitize(tagValue).trim();
      if (cleanTag !== (searchParams.tag || '')) {
        navigate({
          search: (prev) => ({ ...prev, tag: cleanTag || undefined }),
        });
      }
    }, 1500);

    return () => clearTimeout(timer);
  }, [tagValue, navigate, searchParams.tag]);

  const { data: allTags = [] } = useQuery({
    queryKey: ['tags', 'projects'],
    queryFn: tagApi.getProjectTags,
    staleTime: 5 * 60 * 1000, // 5 min cache
  });

  return (
    <GlassCard sx={{ p: 2, display: 'flex', gap: 3, flexWrap: 'wrap', alignItems: 'center' }}>
      <TextField
        placeholder="Buscar proyecto..."
        variant="outlined"
        size="small"
        value={searchValue}
        onChange={(e) => setSearchValue(e.target.value)}
        sx={{
          flexGrow: 1,
          minWidth: '250px',
          '& .MuiOutlinedInput-root': {
            '& fieldset': { borderColor: 'rgba(255, 255, 255, 0.1)' },
            '&:hover fieldset': { borderColor: 'rgba(212, 175, 55, 0.3)' },
            '&.Mui-focused fieldset': { borderColor: '#d4af37' },
          },
        }}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon sx={{ color: 'text.secondary' }} />
              </InputAdornment>
            ),
          }
        }}
      />
      
      <TextField
        select
        label="Estado"
        value={searchParams.status || ''}
        onChange={(e) => navigate({ search: (prev) => ({ ...prev, status: e.target.value as any }) })}
        size="small"
        sx={{ minWidth: '180px' }}
      >
        <MenuItem value="">Todos</MenuItem>
        <MenuItem value="INITIATED">Iniciado</MenuItem>
        <MenuItem value="IN_PROGRESS">En Progreso</MenuItem>
        <MenuItem value="TRANSITION">Transición</MenuItem>
      </TextField>

      <TextField
        select
        label="Tipo"
        value={searchParams.type || ''}
        onChange={(e) => navigate({ search: (prev) => ({ ...prev, type: e.target.value as any }) })}
        size="small"
        sx={{ minWidth: '180px' }}
      >
        <MenuItem value="">Todos</MenuItem>
        <MenuItem value="IMPLEMENTATION">Implementación</MenuItem>
        <MenuItem value="DEVELOPMENT">Desarrollo</MenuItem>
      </TextField>

      <Autocomplete
        freeSolo
        options={allTags}
        value={tagValue}
        onInputChange={(_, newValue) => setTagValue(newValue)}
        onChange={(_, newValue) => {
          const newTag = newValue || '';
          setTagValue(newTag);
          navigate({ search: (prev) => ({ ...prev, tag: DOMPurify.sanitize(newTag).trim() || undefined }) });
        }}
        renderInput={(params) => (
          <TextField
            {...params}
            placeholder="Etiqueta..."
            variant="outlined"
            size="small"
            sx={{
              minWidth: '150px',
              '& .MuiOutlinedInput-root': {
                '& fieldset': { borderColor: 'rgba(255, 255, 255, 0.1)' },
                '&:hover fieldset': { borderColor: 'rgba(212, 175, 55, 0.3)' },
                '&.Mui-focused fieldset': { borderColor: '#d4af37' },
              },
            }}
          />
        )}
      />
    </GlassCard>
  );
};
