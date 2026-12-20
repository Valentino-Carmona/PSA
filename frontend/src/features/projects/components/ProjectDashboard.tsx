import { useState, useMemo } from 'react';
import { Box, Container, Typography, ToggleButtonGroup, ToggleButton } from '@mui/material';
import { useSuspenseQuery } from '@tanstack/react-query';
import { projectApi } from '../api/projectApi';
import { Route } from '@/routes/index';
import type { ProjectSortField, SortDirection } from '~types/project';
import ViewListIcon from '@mui/icons-material/ViewList';
import ViewKanbanIcon from '@mui/icons-material/ViewKanban';
import AddIcon from '@mui/icons-material/Add';
import { useAuthStore } from '@/store/useAuthStore';
import { Button } from '@mui/material';
import LogoutIcon from '@mui/icons-material/Logout';
import { ProjectToolbar } from './ProjectToolbar';
import { ProjectListView } from './ProjectListView';
import { ProjectKanbanView } from './ProjectKanbanView';
import { CreateProjectModal } from './CreateProjectModal';

export default function ProjectDashboard() {
  const searchParams = Route.useSearch();
  const logout = useAuthStore((state) => state.logout);
  const [view, setView] = useState<'list' | 'kanban'>('list');
  const [createModalOpen, setCreateModalOpen] = useState(false);

  const { data: rawProjects } = useSuspenseQuery({
    queryKey: ['projects', searchParams],
    queryFn: () => projectApi.getProjects(searchParams),
  });

  const projects = useMemo(() => {
    const sortField = (searchParams.sort as ProjectSortField) || 'name';
    const sortDir = (searchParams.dir as SortDirection) || 'asc';
    if (!rawProjects) return [];
    return [...rawProjects].sort((a, b) => {
      let aVal: string | number = '';
      let bVal: string | number = '';
      if (sortField === 'name') { aVal = a.name.toLowerCase(); bVal = b.name.toLowerCase(); }
      else if (sortField === 'type') { aVal = a.type || ''; bVal = b.type || ''; }
      else if (sortField === 'status') { aVal = a.status; bVal = b.status; }
      else if (sortField === 'budget') { aVal = a.budget ?? 0; bVal = b.budget ?? 0; }
      else if (sortField === 'clientId') { aVal = a.clientId; bVal = b.clientId; }
      if (aVal < bVal) return sortDir === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
  }, [rawProjects, searchParams.sort, searchParams.dir]);

  return (
    <Box sx={{ minHeight: '100vh', pt: 4, pb: 8 }}>
      <Container maxWidth="xl">
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
          <Box>
            <Typography variant="h3" color="primary">
              Proyectos
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Gestión operativa y seguimiento
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
            <ToggleButtonGroup
              value={view}
              exclusive
              onChange={(_, newView) => {
                if (newView) setView(newView);
              }}
              aria-label="view toggle"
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
              <ToggleButton value="list" aria-label="list view">
                <ViewListIcon />
              </ToggleButton>
              <ToggleButton value="kanban" aria-label="kanban view">
                <ViewKanbanIcon />
              </ToggleButton>
            </ToggleButtonGroup>
            
            <Button
              variant="contained"
              color="primary"
              startIcon={<AddIcon />}
              onClick={() => setCreateModalOpen(true)}
            >
              Nuevo Proyecto
            </Button>

            <Button variant="outlined" color="primary" onClick={logout} startIcon={<LogoutIcon />}>
              Salir
            </Button>
          </Box>
        </Box>

        <ProjectToolbar />
        
        <Box sx={{ mt: 4 }}>
          {view === 'list' ? (
            <ProjectListView projects={projects} />
          ) : (
            <ProjectKanbanView projects={projects} />
          )}
        </Box>
      </Container>

      <CreateProjectModal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
      />
    </Box>
  );
}
