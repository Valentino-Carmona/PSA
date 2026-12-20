import { 
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TableSortLabel,
  IconButton, Tooltip, Chip
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import { useNavigate } from '@tanstack/react-router';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import { GlassCard } from '~components/GlassCard';
import type { Project, ProjectStatus, ProjectSortField, SortDirection } from '~types/project';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { projectApi } from '../api/projectApi';
import { externalApi } from '../api/externalApi';
import { Route } from '@/routes/index';

interface Props {
  projects: Project[];
}

const statusColorMap: Record<ProjectStatus, 'default' | 'primary' | 'success'> = {
  'INITIATED': 'default',
  'IN_PROGRESS': 'primary',
  'TRANSITION': 'success',
};

const statusLabelMap: Record<ProjectStatus, string> = {
  'INITIATED': 'Iniciado',
  'IN_PROGRESS': 'En Progreso',
  'TRANSITION': 'Transición',
};

interface SortableHeaderProps {
  field: ProjectSortField;
  currentSort?: ProjectSortField;
  currentDir: SortDirection;
  onSort: (field: ProjectSortField) => void;
  children: React.ReactNode;
  align?: 'left' | 'right';
}

const SortableHeader = ({ field, currentSort, currentDir, onSort, children, align = 'left' }: SortableHeaderProps) => (
  <TableCell align={align} sx={{ fontWeight: 600, cursor: 'pointer', userSelect: 'none' }}>
    <TableSortLabel
      active={currentSort === field}
      direction={currentSort === field ? currentDir : 'asc'}
      onClick={() => onSort(field)}
      sx={{
        '&.MuiTableSortLabel-root': { color: 'text.secondary' },
        '&.MuiTableSortLabel-root.Mui-active': { color: 'primary.main' },
        '& .MuiTableSortLabel-icon': { color: 'primary.main !important' },
        flexDirection: align === 'right' ? 'row-reverse' : 'row',
      }}
    >
      {children}
    </TableSortLabel>
  </TableCell>
);

export const ProjectListView = ({ projects }: Props) => {
  const queryClient = useQueryClient();
  const navigate = useNavigate({ from: Route.id });
  const searchParams = Route.useSearch();

  const currentSort = (searchParams.sort as ProjectSortField) || 'name';
  const currentDir = (searchParams.dir as SortDirection) || 'asc';

  const handleSort = (field: ProjectSortField) => {
    const newDir: SortDirection =
      currentSort === field && currentDir === 'asc' ? 'desc' : 'asc';
    navigate({
      search: (prev) => ({ ...prev, sort: field, dir: newDir }),
    });
  };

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
    if (window.confirm('¿Estás seguro de eliminar este proyecto? Esta acción no se puede deshacer.')) {
      deleteMutation.mutate(id);
    }
  };

  const handleRowClick = (id: number) => {
    navigate({ to: '/proyectos/$id', params: { id: String(id) } });
  };

  if (projects.length === 0) {
    return (
      <GlassCard sx={{ p: 4, textAlign: 'center' }}>
        No se encontraron proyectos.
      </GlassCard>
    );
  }

  return (
    <TableContainer component={GlassCard}>
      <Table>
        <TableHead>
          <TableRow>
            <SortableHeader field="name" currentSort={currentSort} currentDir={currentDir} onSort={handleSort}>
              Nombre
            </SortableHeader>
            <SortableHeader field="type" currentSort={currentSort} currentDir={currentDir} onSort={handleSort}>
              Tipo
            </SortableHeader>
            <SortableHeader field="clientId" currentSort={currentSort} currentDir={currentDir} onSort={handleSort}>
              Cliente
            </SortableHeader>
            <SortableHeader field="status" currentSort={currentSort} currentDir={currentDir} onSort={handleSort}>
              Estado
            </SortableHeader>
            <SortableHeader field="budget" currentSort={currentSort} currentDir={currentDir} onSort={handleSort} align="right">
              Presupuesto
            </SortableHeader>
            <TableCell align="right">Acciones</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {projects.map((project) => (
            <TableRow 
              key={project.id}
              hover
              onClick={() => handleRowClick(project.id)}
              sx={{ cursor: 'pointer', '&:last-child td, &:last-child th': { border: 0 } }}
            >
              <TableCell component="th" scope="row">
                {project.name}
              </TableCell>
              <TableCell>{project.type}</TableCell>
              <TableCell>{getClientName(project.clientId)}</TableCell>
              <TableCell>
                <Chip 
                  label={statusLabelMap[project.status]} 
                  color={statusColorMap[project.status]} 
                  size="small" 
                  variant="outlined"
                />
              </TableCell>
              <TableCell align="right">
                {project.budget ? `$${project.budget.toLocaleString()}` : '-'}
              </TableCell>
              <TableCell align="right">
                <Tooltip title="Eliminar Proyecto">
                  <IconButton 
                    size="small" 
                    color="error" 
                    onClick={(e) => handleDelete(e, project.id)}
                    disabled={deleteMutation.isPending}
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Ver Detalles">
                  <IconButton size="small" color="primary">
                    <ArrowForwardIosIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};
