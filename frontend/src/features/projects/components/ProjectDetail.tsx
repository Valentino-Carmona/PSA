import { useState, Suspense } from 'react';
import {
  Box, Container, Typography, Button, Chip,
  ToggleButtonGroup, ToggleButton, Autocomplete, TextField
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import AddIcon from '@mui/icons-material/Add';
import ViewListIcon from '@mui/icons-material/ViewList';
import ViewKanbanIcon from '@mui/icons-material/ViewKanban';
import { useNavigate } from '@tanstack/react-router';
import { useSuspenseQuery, useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { Route } from '@/routes/proyectos.$id';
import { projectDetailApi } from '../api/projectDetailApi';
import { projectApi } from '../api/projectApi';
import { taskApi } from '../api/taskApi';
import { externalApi } from '../api/externalApi';
import { tagApi } from '../api/tagApi';
import { TaskListView } from './TaskListView';
import { TaskKanbanView } from './TaskKanbanView';
import { CreateTaskModal } from './CreateTaskModal';
import { TaskDetailModal } from './TaskDetailModal';
import { SuspenseLoader } from '~components/SuspenseLoader';
import type { ProjectStatus, ProjectType } from '~types/project';
import type { Task } from '~types/task';

const statusColorMap: Record<ProjectStatus, 'default' | 'primary' | 'success'> = {
  INITIATED: 'default',
  IN_PROGRESS: 'primary',
  TRANSITION: 'success',
};

const statusLabelMap: Record<ProjectStatus, string> = {
  INITIATED: 'Iniciado',
  IN_PROGRESS: 'En Progreso',
  TRANSITION: 'Transición',
};

const typeLabelMap: Record<ProjectType, string> = {
  IMPLEMENTATION: 'Implementación',
  DEVELOPMENT: 'Desarrollo',
};

export default function ProjectDetail() {
  const { id } = Route.useParams();
  const projectId = Number(id);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [view, setView] = useState<'list' | 'kanban'>('list');
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  const { data: project } = useSuspenseQuery({
    queryKey: ['project', projectId],
    queryFn: () => projectDetailApi.getProject(projectId),
  });

  const { data: tasks } = useSuspenseQuery({
    queryKey: ['tasks', projectId],
    queryFn: () => taskApi.getProjectTasks(projectId),
  });

  const { data: clients } = useQuery({
    queryKey: ['external-clients'],
    queryFn: externalApi.getClients,
    staleTime: 5 * 60 * 1000,
  });

  const { data: resources } = useQuery({
    queryKey: ['external-resources'],
    queryFn: externalApi.getResources,
    staleTime: 5 * 60 * 1000,
  });

  const { data: projectTags = [] } = useQuery({
    queryKey: ['tags', 'projects'],
    queryFn: tagApi.getProjectTags,
    staleTime: 5 * 60 * 1000,
  });

  const getClientName = (clientId: number) => {
    const client = clients?.find(c => c.id === clientId);
    return client?.['razon social'] || `ID ${clientId}`;
  };

  const getLeaderName = (leaderId: string | null | undefined) => {
    if (!leaderId) return 'Sin asignar';
    const leader = resources?.find(r => r.id === leaderId);
    return leader ? `${leader.nombre} ${leader.apellido}` : `${leaderId.substring(0,8)}...`;
  };

  const deleteMutation = useMutation({
    mutationFn: projectApi.deleteProject,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      navigate({ to: '/' });
    },
  });

  const handleDelete = () => {
    if (window.confirm('¿Estás seguro de eliminar este proyecto? Esta acción no se puede deshacer.')) {
      deleteMutation.mutate(projectId);
    }
  };

  const totalHours = tasks.reduce((acc, t) => acc + t.estimatedHours, 0);

  return (
    <Box sx={{ minHeight: '100vh', pt: 4, pb: 8 }}>
      <Container maxWidth="xl">
        {/* Header */}
        <Box sx={{ mb: 4 }}>
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate({ to: '/' })}
            variant="text"
            color="inherit"
            sx={{ mb: 2, color: 'text.secondary', '&:hover': { color: 'primary.main' } }}
          >
            Volver a Proyectos
          </Button>

          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 2 }}>
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                <Typography variant="h3" color="primary">{project.name}</Typography>
                <Chip
                  label={statusLabelMap[project.status]}
                  color={statusColorMap[project.status]}
                  variant="outlined"
                />
                <Button 
                  size="small" 
                  variant="outlined" 
                  color="error"
                  onClick={handleDelete}
                  disabled={deleteMutation.isPending}
                  sx={{ ml: 2, height: 32 }}
                >
                  Eliminar
                </Button>
              </Box>
              <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap', mt: 1 }}>
                <Typography variant="body2" color="text.secondary">
                  Tipo: <strong style={{ color: '#fff' }}>{typeLabelMap[project.type || 'DEVELOPMENT']}</strong>
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Financiación: <strong style={{ color: '#fff' }}>{project.billingType === 'FIXED_PRICE' ? 'Fixed Price' : 'Time & Material'}</strong>
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Cliente: <strong style={{ color: '#fff' }}>{getClientName(project.clientId)}</strong>
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Inicio: <strong style={{ color: '#fff' }}>{project.startDate ? new Date(project.startDate).toLocaleDateString('es-AR') : '-'}</strong>
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Fin: <strong style={{ color: '#fff' }}>{project.endDate ? new Date(project.endDate).toLocaleDateString('es-AR') : '-'}</strong>
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Líder: <strong style={{ color: '#fff' }}>{getLeaderName(project.leaderId)}</strong>
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Horas totales estimadas: <strong style={{ color: '#D4AF37' }}>{totalHours}h</strong>
                </Typography>
              </Box>

              <Box sx={{ mt: 3, maxWidth: 600 }}>
                <Autocomplete
                  multiple
                  freeSolo
                  options={projectTags}
                  value={project.tagNames || []}
                  onChange={async (_, newValue) => {
                    const validTags = newValue
                      .map((v) => (typeof v === 'string' ? v.trim() : ''))
                      .filter((v) => v !== '');
                    
                    const originalTags = project.tagNames || [];
                    const tagsToAdd = validTags.filter(t => !originalTags.includes(t));
                    const tagsToRemove = originalTags.filter(t => !validTags.includes(t));

                    try {
                      const promises: Promise<any>[] = [];
                      for (const t of tagsToAdd) promises.push(projectApi.addTag(projectId, t));
                      for (const t of tagsToRemove) promises.push(projectApi.removeTag(projectId, t));
                      await Promise.all(promises);
                      queryClient.invalidateQueries({ queryKey: ['project', projectId] });
                    } catch (e) {
                      console.error('Error updating tags', e);
                    }
                  }}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Etiquetas"
                      placeholder="Agregar etiqueta..."
                      size="small"
                      sx={{ 
                        '& .MuiOutlinedInput-root': { 
                          backgroundColor: 'rgba(212, 175, 55, 0.03)',
                          borderColor: 'rgba(212, 175, 55, 0.2)' 
                        }
                      }}
                    />
                  )}
                />
              </Box>
            </Box>

            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
              <ToggleButtonGroup
                value={view}
                exclusive
                onChange={(_, newView) => { if (newView) setView(newView); }}
                size="small"
                sx={{
                  '& .MuiToggleButton-root': {
                    borderColor: 'rgba(212, 175, 55, 0.2)',
                    color: 'text.secondary',
                    '&.Mui-selected': {
                      color: 'primary.main',
                      backgroundColor: 'rgba(212, 175, 55, 0.1)',
                    },
                  },
                }}
              >
                <ToggleButton value="list" aria-label="lista">
                  <ViewListIcon />
                </ToggleButton>
                <ToggleButton value="kanban" aria-label="kanban">
                  <ViewKanbanIcon />
                </ToggleButton>
              </ToggleButtonGroup>

              <Button
                variant="contained"
                color="primary"
                startIcon={<AddIcon />}
                onClick={() => setModalOpen(true)}
              >
                Nueva Tarea
              </Button>
            </Box>
          </Box>
        </Box>

        {/* Task Views */}
        <Suspense fallback={<SuspenseLoader message="Cargando tareas..." />}>
          <Box>
            {view === 'list' ? (
              <TaskListView tasks={tasks} projectId={projectId} onTaskClick={setSelectedTask} />
            ) : (
              <TaskKanbanView tasks={tasks} projectId={projectId} onTaskClick={setSelectedTask} />
            )}
          </Box>
        </Suspense>

        {/* Create Task Modal */}
        <CreateTaskModal
          projectId={projectId}
          open={modalOpen}
          onClose={() => setModalOpen(false)}
        />

        {/* Task Detail Modal */}
        <TaskDetailModal
          projectId={projectId}
          task={selectedTask}
          open={!!selectedTask}
          onClose={() => setSelectedTask(null)}
        />
      </Container>
    </Box>
  );
}
