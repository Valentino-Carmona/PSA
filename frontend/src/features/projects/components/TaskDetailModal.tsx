import { useState, useEffect } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Button, Box, MenuItem, Typography, Chip, IconButton, Tooltip, Autocomplete
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { taskApi } from '../api/taskApi';
import { externalApi } from '../api/externalApi';
import { tagApi } from '../api/tagApi';
import type { Task, TaskStatus } from '~types/task';
import DOMPurify from 'dompurify';

interface Props {
  open: boolean;
  onClose: () => void;
  projectId: number;
  task: Task | null;
}

const statusColorMap: Record<TaskStatus, 'default' | 'primary' | 'success'> = {
  'TO_DO': 'default',
  'IN_PROGRESS': 'primary',
  'DONE': 'success',
};

const statusLabelMap: Record<TaskStatus, string> = {
  'TO_DO': 'Por Hacer',
  'IN_PROGRESS': 'En Progreso',
  'DONE': 'Finalizado',
};

export const TaskDetailModal = ({ open, onClose, projectId, task }: Props) => {
  const queryClient = useQueryClient();
  const [name, setName] = useState('');
  const [estimatedHours, setEstimatedHours] = useState<number | ''>('');
  const [assignedResourceId, setAssignedResourceId] = useState('');
  const [tagNames, setTagNames] = useState<string[]>([]);
  const [error, setError] = useState('');

  // Sincronizar estado local con la tarea seleccionada
  useEffect(() => {
    if (task && open) {
      setName(task.name);
      setEstimatedHours(task.estimatedHours);
      setAssignedResourceId(task.assignedResourceId || '');
      setTagNames(task.tagNames || []);
      setError('');
    }
  }, [task, open]);

  const {
    data: resources = [],
    isLoading: loadingResources,
    isError: recursosCaidos,
  } = useQuery({
    queryKey: ['external-resources'],
    queryFn: externalApi.getResources,
    staleTime: 5 * 60 * 1000,
    enabled: open,
  });

  const { data: taskTags = [] } = useQuery({
    queryKey: ['tags', 'tasks'],
    queryFn: tagApi.getTaskTags,
    staleTime: 5 * 60 * 1000,
    enabled: open,
  });

  const invalidateTasks = () => {
    queryClient.invalidateQueries({ queryKey: ['tasks', projectId] });
    queryClient.invalidateQueries({ queryKey: ['project', projectId] }); // Actualiza las horas del proyecto
  };

  const updateMutation = useMutation({
    mutationFn: async (payload: any) => {
      // 1. Actualizar la tarea
      await taskApi.updateTask(task!.id, payload);
      
      // 2. Diff de tags
      const originalTags = task!.tagNames || [];
      const tagsToAdd = tagNames.filter(t => !originalTags.includes(t));
      const tagsToRemove = originalTags.filter(t => !tagNames.includes(t));

      // 3. Ejecutar adiciones y eliminaciones en paralelo
      const promises: Promise<any>[] = [];
      for (const t of tagsToAdd) promises.push(taskApi.addTag(task!.id, t));
      for (const t of tagsToRemove) promises.push(taskApi.removeTag(task!.id, t));
      
      await Promise.all(promises);
    },
    onSuccess: () => {
      invalidateTasks();
      onClose();
    },
    onError: () => setError('Error al actualizar la tarea o sus etiquetas.'),
  });

  const activateMutation = useMutation({
    mutationFn: () => taskApi.activateTask(task!.id),
    onSuccess: () => {
      invalidateTasks();
      onClose();
    },
  });

  const deactivateMutation = useMutation({
    mutationFn: () => taskApi.deactivateTask(task!.id),
    onSuccess: () => {
      invalidateTasks();
      onClose();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => taskApi.deleteTask(task!.id),
    onSuccess: () => {
      invalidateTasks();
      onClose();
    },
  });

  const handleUpdate = () => {
    setError('');
    const sanitizedName = DOMPurify.sanitize(name.trim());
    if (!sanitizedName) return setError('El nombre es obligatorio.');
    if (!estimatedHours || Number(estimatedHours) < 1) return setError('Las horas estimadas deben ser al menos 1.');

    updateMutation.mutate({
      name: sanitizedName,
      estimatedHours: Number(estimatedHours),
      assignedResourceId: assignedResourceId || null,
    });
  };

  const handleDelete = () => {
    if (window.confirm('¿Estás seguro de eliminar esta tarea? Esta acción no se puede deshacer.')) {
      deleteMutation.mutate();
    }
  };

  if (!task) return null;

  const isSaving = updateMutation.isPending || activateMutation.isPending || deactivateMutation.isPending || deleteMutation.isPending;

  return (
    <Dialog
      open={open}
      onClose={onClose}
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
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h6" color="primary">Detalle de Tarea</Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
            <Typography variant="caption" color="text.secondary">ID: {task.id}</Typography>
            <Chip 
              label={statusLabelMap[task.status]} 
              color={statusColorMap[task.status]} 
              size="small" 
              variant="outlined" 
              sx={{ height: 20, fontSize: '0.65rem' }} 
            />
          </Box>
        </Box>
        <Tooltip title="Eliminar Tarea">
          <IconButton color="error" onClick={handleDelete} disabled={isSaving}>
            <DeleteIcon />
          </IconButton>
        </Tooltip>
      </DialogTitle>
      <DialogContent dividers>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 1 }}>
          {error && (
            <Box sx={{ color: 'error.main', fontSize: '0.875rem', p: 1, border: '1px solid', borderColor: 'error.main', borderRadius: 1 }}>
              {error}
            </Box>
          )}

          <TextField
            label="Nombre"
            value={name}
            onChange={(e) => setName(e.target.value)}
            fullWidth
            required
          />

          <TextField
            label="Horas Estimadas"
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
              label="Recurso Asignado"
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
                <MenuItem disabled>Cargando recursos...</MenuItem>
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
              label="UUID del Recurso Asignado"
              value={assignedResourceId}
              onChange={(e) => setAssignedResourceId(e.target.value)}
              fullWidth
              helperText={recursosCaidos ? "Servicio de recursos no disponible." : ""}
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

          {/* Transiciones de Estado Progresivas */}
          {task.status === 'TO_DO' && (
            <Button 
              variant="contained" 
              color="primary" 
              onClick={() => activateMutation.mutate()}
              disabled={isSaving}
              fullWidth
            >
              Iniciar Tarea
            </Button>
          )}
          {task.status === 'IN_PROGRESS' && (
            <Button 
              variant="contained" 
              color="success" 
              onClick={() => deactivateMutation.mutate()}
              disabled={isSaving}
              fullWidth
            >
              Completar Tarea
            </Button>
          )}
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2, pt: 2 }}>
        <Button onClick={onClose} variant="outlined" color="inherit">
          Cancelar
        </Button>
        <Button
          onClick={handleUpdate}
          variant="contained"
          color="primary"
          disabled={isSaving}
        >
          {updateMutation.isPending ? 'Guardando...' : 'Guardar Cambios'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
