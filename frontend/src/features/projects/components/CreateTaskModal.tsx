import { useState } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Button, Box, MenuItem, Autocomplete
} from '@mui/material';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { taskApi } from '../api/taskApi';
import { externalApi } from '../api/externalApi';
import { tagApi } from '../api/tagApi';
import type { CreateTaskPayload } from '~types/task';
import DOMPurify from 'dompurify';

interface Props {
  projectId: number;
  open: boolean;
  onClose: () => void;
}

export const CreateTaskModal = ({ projectId, open, onClose }: Props) => {
  const queryClient = useQueryClient();
  const [name, setName] = useState('');
  const [estimatedHours, setEstimatedHours] = useState<number | ''>('');
  const [assignedResourceId, setAssignedResourceId] = useState('');
  const [tagNames, setTagNames] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [nameError, setNameError] = useState('');

  const {
    data: resources = [],
    isLoading: loadingResources,
    isError: recursosCaidos,
  } = useQuery({
    queryKey: ['external-resources'],
    queryFn: externalApi.getResources,
    staleTime: 5 * 60 * 1000,
    retry: 1,
    enabled: open,
  });

  const { data: taskTags = [] } = useQuery({
    queryKey: ['tags', 'tasks'],
    queryFn: tagApi.getTaskTags,
    staleTime: 5 * 60 * 1000,
    enabled: open,
  });

  const createMutation = useMutation({
    mutationFn: (payload: CreateTaskPayload) => taskApi.createTask(projectId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', projectId] });
      handleClose();
    },
    onError: (err: any) => {
      const status = err?.response?.status;
      const msg = err?.response?.data?.message || 'No se pudo crear la tarea. Verificá los datos e intentá de nuevo.';
      if (status === 409) {
        setNameError(msg);
        setError('');
      } else {
        setError(msg);
        setNameError('');
      }
    },
  });

  const handleClose = () => {
    setName('');
    setEstimatedHours('');
    setAssignedResourceId('');
    setTagNames([]);
    setError('');
    setNameError('');
    onClose();
  };

  const handleSubmit = () => {
    setError('');
    const sanitizedName = DOMPurify.sanitize(name.trim());
    if (!sanitizedName) {
      setError('El nombre es obligatorio.');
      return;
    }
    if (!estimatedHours || Number(estimatedHours) < 1) {
      setError('Las horas estimadas deben ser al menos 1.');
      return;
    }
    const payload: CreateTaskPayload = {
      name: sanitizedName,
      estimatedHours: Number(estimatedHours),
    };
    if (assignedResourceId) {
      payload.assignedResourceId = assignedResourceId;
    }
    if (tagNames.length > 0) {
      payload.tagNames = tagNames;
    }
    
    createMutation.mutate(payload);
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      slotProps={{
        paper: {
          sx: {
            backgroundColor: 'rgba(18, 18, 21, 0.95)',
            backdropFilter: 'blur(12px)',
            border: '1px solid rgba(212, 175, 55, 0.2)',
          },
        },
      }}
    >
      <DialogTitle sx={{ color: 'primary.main' }}>Nueva Tarea</DialogTitle>
      <DialogContent>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
          {error && (
            <Box sx={{ color: 'error.main', fontSize: '0.875rem', p: 1, border: '1px solid', borderColor: 'error.main', borderRadius: 1 }}>
              {error}
            </Box>
          )}
          <TextField
            label="Nombre de la tarea"
            value={name}
            onChange={(e) => { setName(e.target.value); setNameError(''); }}
            fullWidth
            required
            error={!!nameError}
            helperText={nameError || ''}
            slotProps={{ htmlInput: { maxLength: 100 } }}
          />
          <TextField
            label="Horas estimadas"
            type="number"
            value={estimatedHours}
            onChange={(e) => setEstimatedHours(e.target.value === '' ? '' : Number(e.target.value))}
            fullWidth
            required
            slotProps={{ htmlInput: { min: 1 } }}
          />

          {!recursosCaidos && resources.length > 0 ? (
            <TextField
              select
              label="Recurso Asignado (opcional)"
              value={assignedResourceId}
              onChange={(e) => setAssignedResourceId(e.target.value)}
              fullWidth
              slotProps={{
                select: {
                  renderValue: (val: any) => {
                    const r = resources.find((res) => res.id === val);
                    return r ? `${r.nombre} ${r.apellido}` : String(val);
                  },
                },
              }}
            >
              <MenuItem value=""><em>Sin asignar</em></MenuItem>
              {loadingResources ? (
                <MenuItem disabled>
                  Cargando recursos...
                </MenuItem>
              ) : (
                resources.map((r) => (
                  <MenuItem key={r.id} value={r.id}>
                    <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                      <Box sx={{ fontSize: '0.875rem' }}>{r.nombre} {r.apellido}</Box>
                      <Box sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>DNI: {r.dni}</Box>
                    </Box>
                  </MenuItem>
                ))
              )}
            </TextField>
          ) : (
            <TextField
              label="UUID del Recurso Asignado (opcional)"
              value={assignedResourceId}
              onChange={(e) => setAssignedResourceId(e.target.value)}
              fullWidth
              placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
              helperText={recursosCaidos ? "El servicio de recursos no está disponible" : ""}
            />
          )}

          <Autocomplete
            multiple
            freeSolo
            options={taskTags}
            value={tagNames}
            onChange={(_, newValue) => {
              const validTags = newValue
                .map((v) => (typeof v === 'string' ? v.trim() : ''))
                .filter((v) => v !== '');
              setTagNames(validTags);
            }}
            renderInput={(params) => (
              <TextField
                {...params}
                label="Etiquetas (Opcional)"
                placeholder="Escribí y presioná Enter..."
              />
            )}
          />
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={handleClose} variant="outlined" color="inherit">
          Cancelar
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          color="primary"
          disabled={createMutation.isPending}
        >
          {createMutation.isPending ? 'Creando...' : 'Crear Tarea'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
