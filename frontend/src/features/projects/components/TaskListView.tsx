import { useState, useMemo, useEffect } from 'react';
import {
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TableSortLabel,
  IconButton, Tooltip, Chip, Box
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import type { Task, TaskStatus } from '~types/task';
import type { SortDirection } from '~types/project';
import { GlassCard } from '~components/GlassCard';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { taskApi } from '../api/taskApi';
import { externalApi } from '../api/externalApi';

type TaskSortField = 'name' | 'status' | 'estimatedHours' | 'assignedResourceId';

interface Props {
  tasks: Task[];
  projectId: number;
  onTaskClick: (task: Task) => void;
}

const statusColorMap: Record<TaskStatus, 'default' | 'warning' | 'success'> = {
  TO_DO: 'default',
  IN_PROGRESS: 'warning',
  DONE: 'success',
};

const statusLabelMap: Record<TaskStatus, string> = {
  TO_DO: 'Por Hacer',
  IN_PROGRESS: 'En Progreso',
  DONE: 'Hecha',
};

const statusOrder: Record<TaskStatus, number> = {
  TO_DO: 0,
  IN_PROGRESS: 1,
  DONE: 2,
};

function getStorageKey(projectId: number) {
  return `sort_tasks_${projectId}`;
}

interface SortableHeaderProps {
  field: TaskSortField;
  currentSort: TaskSortField;
  currentDir: SortDirection;
  onSort: (field: TaskSortField) => void;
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

export const TaskListView = ({ tasks, projectId, onTaskClick }: Props) => {
  const queryClient = useQueryClient();

  // Load persisted sort from localStorage
  const [sortField, setSortField] = useState<TaskSortField>(() => {
    try {
      const saved = localStorage.getItem(getStorageKey(projectId));
      if (saved) return JSON.parse(saved).field || 'name';
    } catch { /* ignore */ }
    return 'name';
  });

  const [sortDir, setSortDir] = useState<SortDirection>(() => {
    try {
      const saved = localStorage.getItem(getStorageKey(projectId));
      if (saved) return JSON.parse(saved).dir || 'asc';
    } catch { /* ignore */ }
    return 'asc';
  });

  // Persist sort to localStorage whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem(getStorageKey(projectId), JSON.stringify({ field: sortField, dir: sortDir }));
    } catch { /* ignore */ }
  }, [sortField, sortDir, projectId]);

  const handleSort = (field: TaskSortField) => {
    setSortDir(prev => (sortField === field && prev === 'asc' ? 'desc' : 'asc'));
    setSortField(field);
  };

  const { data: resources } = useQuery({
    queryKey: ['external-resources'],
    queryFn: externalApi.getResources,
    staleTime: 5 * 60 * 1000,
  });

  const getResourceName = (id: string | undefined | null) => {
    if (!id) return '—';
    const r = resources?.find(res => res.id === id);
    return r ? `${r.nombre} ${r.apellido}` : id;
  };

  const sortedTasks = useMemo(() => {
    return [...tasks].sort((a, b) => {
      let aVal: string | number = '';
      let bVal: string | number = '';
      if (sortField === 'name') { aVal = a.name.toLowerCase(); bVal = b.name.toLowerCase(); }
      else if (sortField === 'status') { aVal = statusOrder[a.status]; bVal = statusOrder[b.status]; }
      else if (sortField === 'estimatedHours') { aVal = a.estimatedHours; bVal = b.estimatedHours; }
      else if (sortField === 'assignedResourceId') {
        aVal = getResourceName(a.assignedResourceId).toLowerCase();
        bVal = getResourceName(b.assignedResourceId).toLowerCase();
      }
      if (aVal < bVal) return sortDir === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
  }, [tasks, sortField, sortDir, resources]);

  const deleteMutation = useMutation({
    mutationFn: taskApi.deleteTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', projectId] });
    },
  });

  const handleDelete = (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    if (window.confirm('¿Eliminar esta tarea? Esta acción no se puede deshacer.')) {
      deleteMutation.mutate(id);
    }
  };

  if (tasks.length === 0) {
    return (
      <GlassCard sx={{ p: 4, textAlign: 'center' }}>
        Este proyecto no tiene tareas todavía.
      </GlassCard>
    );
  }

  return (
    <TableContainer component={GlassCard}>
      <Table>
        <TableHead>
          <TableRow>
            <SortableHeader field="name" currentSort={sortField} currentDir={sortDir} onSort={handleSort}>
              Nombre
            </SortableHeader>
            <SortableHeader field="status" currentSort={sortField} currentDir={sortDir} onSort={handleSort}>
              Estado
            </SortableHeader>
            <TableCell>Etiquetas</TableCell>
            <SortableHeader field="estimatedHours" currentSort={sortField} currentDir={sortDir} onSort={handleSort} align="right">
              Horas Est.
            </SortableHeader>
            <SortableHeader field="assignedResourceId" currentSort={sortField} currentDir={sortDir} onSort={handleSort}>
              Recurso
            </SortableHeader>
            <TableCell align="right">Acciones</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {sortedTasks.map((task) => (
            <TableRow
              key={task.id}
              hover
              onClick={() => onTaskClick(task)}
              sx={{ cursor: 'pointer', '&:last-child td, &:last-child th': { border: 0 } }}
            >
              <TableCell component="th" scope="row">{task.name}</TableCell>
              <TableCell>
                <Chip
                  label={statusLabelMap[task.status]}
                  color={statusColorMap[task.status]}
                  size="small"
                  variant="outlined"
                />
              </TableCell>
              <TableCell>
                {task.tagNames && task.tagNames.length > 0 ? (
                  <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                    {task.tagNames.map(tag => (
                      <Chip key={tag} label={tag} size="small" variant="outlined" sx={{ fontSize: '0.65rem', height: 20 }} />
                    ))}
                  </Box>
                ) : '—'}
              </TableCell>
              <TableCell align="right">{task.estimatedHours}h</TableCell>
              <TableCell>{getResourceName(task.assignedResourceId)}</TableCell>
              <TableCell align="right">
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
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};
