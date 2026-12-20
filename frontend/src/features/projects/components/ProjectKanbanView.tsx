import { Box, Typography, IconButton, Chip } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import { useNavigate } from '@tanstack/react-router';
import { GlassCard } from '~components/GlassCard';
import type { Project, ProjectStatus } from '~types/project';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { projectApi } from '../api/projectApi';
import { externalApi } from '../api/externalApi';

interface Props {
  projects: Project[];
}

const COLUMNS: { id: ProjectStatus; title: string }[] = [
  { id: 'INITIATED', title: 'Iniciado' },
  { id: 'IN_PROGRESS', title: 'En Progreso' },
  { id: 'TRANSITION', title: 'Transición' },
];

export const ProjectKanbanView = ({ projects }: Props) => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  
  const { data: clients } = useQuery({
    queryKey: ['external-clients'],
    queryFn: externalApi.getClients,
    staleTime: 5 * 60 * 1000,
  });

  const getClientName = (clientId: number) => {
    const client = clients?.find(c => c.id === clientId);
    return client?.['razon social'] || `Cliente #${clientId}`;
  };

  const deleteMutation = useMutation({
    mutationFn: projectApi.deleteProject,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });

  const handleDelete = (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    if (window.confirm('¿Eliminar este proyecto?')) {
      deleteMutation.mutate(id);
    }
  };

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 3, alignItems: 'start' }}>
      {COLUMNS.map((column) => {
        const columnProjects = projects.filter((p) => p.status === column.id);

        return (
          <Box key={column.id} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
              <Typography variant="h6" color="primary">
                {column.title}
              </Typography>
              <Chip label={columnProjects.length} size="small" variant="outlined" sx={{ color: 'text.secondary' }} />
            </Box>

            {columnProjects.map((project) => (
              <GlassCard 
                key={project.id} 
                sx={{ 
                  p: 2, 
                  cursor: 'pointer', 
                  display: 'flex', 
                  flexDirection: 'column', 
                  gap: 1 
                }}
                onClick={() => navigate({ to: '/proyectos/$id', params: { id: String(project.id) } })}
              >
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                    {project.name}
                  </Typography>
                  <IconButton 
                    size="small" 
                    color="error" 
                    onClick={(e) => handleDelete(e, project.id)}
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', mt: 1 }}>
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      {project.type}
                    </Typography>
                    {project.budget && (
                      <Typography variant="body2" color="primary.light">
                        Presupuesto: ${project.budget.toLocaleString()}
                      </Typography>
                    )}
                    <Typography variant="caption" color="text.disabled">
                      {getClientName(project.clientId)}
                    </Typography>
                  </Box>
                  {project.tagNames && project.tagNames.length > 0 && (
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, alignItems: 'flex-end' }}>
                      {project.tagNames.map(tag => (
                        <Chip key={tag} label={tag} size="small" variant="outlined" sx={{ fontSize: '0.65rem', height: 20 }} />
                      ))}
                    </Box>
                  )}
                </Box>
              </GlassCard>
            ))}
            
            {columnProjects.length === 0 && (
              <GlassCard sx={{ p: 2, opacity: 0.5, textAlign: 'center', borderStyle: 'dashed' }}>
                <Typography variant="body2" color="text.secondary">Vacío</Typography>
              </GlassCard>
            )}
          </Box>
        );
      })}
    </Box>
  );
};
