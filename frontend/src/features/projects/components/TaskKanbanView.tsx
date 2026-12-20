import { Box, Typography, Chip, IconButton, Tooltip } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import type { Task, TaskStatus } from '~types/task';
import { GlassCard } from '~components/GlassCard';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { taskApi } from '../api/taskApi';
import { externalApi } from '../api/externalApi';

interface Props {
  tasks: Task[];
  projectId: number;
  onTaskClick: (task: Task) => void;
}

const COLUMNS: { id: TaskStatus; title: string }[] = [
  { id: 'TO_DO', title: 'Por Hacer' },
  { id: 'IN_PROGRESS', title: 'En Progreso' },
  { id: 'DONE', title: 'Hecha' },
];

export const TaskKanbanView = ({ tasks, projectId, onTaskClick }: Props) => {
  const queryClient = useQueryClient();

  const { data: resources } = useQuery({
    queryKey: ['external-resources'],
    queryFn: externalApi.getResources,
    staleTime: 5 * 60 * 1000,
  });

  const getResourceName = (id: string) => {
    const r = resources?.find(res => res.id === id);
    return r ? `${r.nombre} ${r.apellido}` : id;
  };

  const deleteMutation = useMutation({
    mutationFn: taskApi.deleteTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', projectId] });
    },
  });

  const handleDelete = (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    if (window.confirm('¿Eliminar esta tarea?')) {
      deleteMutation.mutate(id);
    }
  };

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 3, alignItems: 'start' }}>
      {COLUMNS.map((column) => {
        const columnTasks = tasks.filter((t) => t.status === column.id);
        return (
          <Box key={column.id} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
              <Typography variant="h6" color="primary">{column.title}</Typography>
              <Chip label={columnTasks.length} size="small" variant="outlined" sx={{ color: 'text.secondary' }} />
            </Box>

            {columnTasks.map((task) => (
              <GlassCard
                key={task.id}
                onClick={() => onTaskClick(task)}
                sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1, cursor: 'pointer' }}
              >
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>
                    {task.name}
                  </Typography>
                  <Tooltip title="Eliminar Tarea">
                    <IconButton
                      size="small"
                      color="error"
                      onClick={(e) => handleDelete(e, task.id)}
                      disabled={deleteMutation.isPending}
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </Box>
                <Typography variant="caption" color="primary.light">
                  {task.estimatedHours}h estimadas
                </Typography>
                {task.assignedResourceId && (
                  <Typography variant="caption" color="text.secondary">
                    Recurso: {getResourceName(task.assignedResourceId)}
                  </Typography>
                )}
                {task.tagNames && task.tagNames.length > 0 && (
                  <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mt: 0.5 }}>
                    {task.tagNames.map(tag => (
                      <Chip key={tag} label={tag} size="small" variant="outlined" sx={{ fontSize: '0.65rem', height: 20 }} />
                    ))}
                  </Box>
                )}
              </GlassCard>
            ))}

            {columnTasks.length === 0 && (
              <GlassCard sx={{ p: 2, opacity: 0.4, textAlign: 'center', borderStyle: 'dashed' }}>
                <Typography variant="body2" color="text.secondary">Vacío</Typography>
              </GlassCard>
            )}
          </Box>
        );
      })}
    </Box>
  );
};
