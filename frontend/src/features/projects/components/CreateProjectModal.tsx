import { useState } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Button, Box, MenuItem, Typography, CircularProgress,
  Divider, Chip, Autocomplete
} from '@mui/material';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { projectApi } from '../api/projectApi';
import { externalApi } from '../api/externalApi';
import { tagApi } from '../api/tagApi';
import DOMPurify from 'dompurify';
import type { ProjectType, FinancingType } from '~types/project';

interface Props {
  open: boolean;
  onClose: () => void;
}

interface FormState {
  name: string;
  type: ProjectType | '';
  billingType: FinancingType | '';
  clientId: number | '';
  startDate: string;
  endDate: string;
  leaderId: string;
  tagNames: string[];
}

const INITIAL_STATE: FormState = {
  name: '',
  type: '',
  billingType: '',
  clientId: '',
  startDate: '',
  endDate: '',
  leaderId: '',
  tagNames: [],
};

/** Etiqueta de campo — muestra "* obligatorio" u "opcional" con diseño coherente */
const FieldLabel = ({ text, required }: { text: string; required?: boolean }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
    <span>{text}</span>
    {required ? (
      <Chip label="obligatorio" size="small" color="primary" variant="outlined" sx={{ fontSize: '0.65rem', height: 18, borderRadius: '4px' }} />
    ) : (
      <Chip label="opcional" size="small" variant="outlined" sx={{ fontSize: '0.65rem', height: 18, borderRadius: '4px', color: 'text.disabled', borderColor: 'divider' }} />
    )}
  </Box>
);

export const CreateProjectModal = ({ open, onClose }: Props) => {
  const queryClient = useQueryClient();
  const [form, setForm] = useState<FormState>(INITIAL_STATE);
  const [error, setError] = useState('');
  const [nameError, setNameError] = useState('');

  // Carga de clientes desde nuestro backend (proxy hacia CLIENTS_API_URL)
  // Si la API externa cae, degradamos gracefully: clientesCaidos=true, lista vacía.
  const {
    data: clients = [],
    isLoading: loadingClients,
    isError: clientesCaidos,
  } = useQuery({
    queryKey: ['external-clients'],
    queryFn: externalApi.getClients,
    staleTime: 5 * 60 * 1000, // 5 min cache
    retry: 1,
    enabled: open, // solo cargamos cuando el modal está abierto
  });

  // Carga de recursos desde nuestro backend (proxy hacia RESOURCES_API_URL)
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

  const { data: projectTags = [] } = useQuery({
    queryKey: ['tags', 'projects'],
    queryFn: tagApi.getProjectTags,
    staleTime: 5 * 60 * 1000,
    enabled: open,
  });

  const createMutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) => projectApi.createProject(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      handleClose();
    },
    onError: (err: any) => {
      const status = err?.response?.status;
      const msg = err?.response?.data?.message || 'No se pudo crear el proyecto. Verificá los datos.';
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
    setForm(INITIAL_STATE);
    setError('');
    setNameError('');
    onClose();
  };

  const set = (field: keyof FormState, value: any) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (field === 'name') setNameError('');
    // Al cambiar billingType, limpiar endDate si pasamos a TIME_AND_MATERIAL
    if (field === 'billingType' && value === 'TIME_AND_MATERIAL') {
      setForm((prev) => ({ ...prev, billingType: value as FinancingType, endDate: '' }));
      return;
    }
  };

  const handleSubmit = () => {
    setError('');
    const sanitizedName = DOMPurify.sanitize(form.name.trim());

    if (!sanitizedName) return setError('El nombre es obligatorio.');
    if (!form.type) return setError('El tipo de proyecto es obligatorio.');
    if (!form.billingType) return setError('El tipo de financiación es obligatorio.');
    if (!form.clientId || Number(form.clientId) < 1) return setError('El cliente es obligatorio.');
    if (!form.startDate) return setError('La fecha de inicio es obligatoria.');
    if (form.billingType === 'FIXED_PRICE' && !form.endDate)
      return setError('Para proyectos Fixed Price, la fecha de fin es obligatoria (Regla 2.1.3.1).');

    const payload: Record<string, unknown> = {
      name: sanitizedName,
      type: form.type,
      billingType: form.billingType,
      clientId: Number(form.clientId),
      startDate: form.startDate,
    };
    if (form.endDate) payload.endDate = form.endDate;
    if (form.leaderId.trim()) payload.leaderId = form.leaderId.trim();
    if (form.tagNames.length > 0) payload.tagNames = form.tagNames;

    createMutation.mutate(payload);
  };

  const isFixedPrice = form.billingType === 'FIXED_PRICE';

  // Determinar el nombre a mostrar de un cliente — la API usa "razon social" con espacio
  const getClientLabel = (c: typeof clients[0]) =>
    String(c['razon social'] ?? `Cliente #${c.id}`);

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      slotProps={{
        paper: {
          sx: {
            backgroundColor: 'rgba(12, 12, 15, 0.98)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(212, 175, 55, 0.25)',
            boxShadow: '0 32px 80px rgba(0,0,0,0.6)',
          },
        },
      }}
    >
      <DialogTitle sx={{ pb: 1 }}>
        <Typography variant="h5" color="primary" sx={{ fontFamily: "'Cinzel', serif", letterSpacing: '0.08em' }}>
          Nuevo Proyecto
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          Los campos marcados como <strong style={{ color: '#D4AF37' }}>obligatorio</strong> son necesarios para continuar.
        </Typography>
      </DialogTitle>

      <Divider sx={{ borderColor: 'rgba(212, 175, 55, 0.12)' }} />

      <DialogContent>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, pt: 2 }}>

          {/* Error global */}
          {error && (
            <Box sx={{
              color: 'error.main',
              fontSize: '0.875rem',
              p: 1.5,
              border: '1px solid',
              borderColor: 'error.dark',
              borderRadius: 1,
              backgroundColor: 'rgba(211, 47, 47, 0.08)',
            }}>
              {error}
            </Box>
          )}

          {/* ── SECCIÓN: Datos principales ── */}
          <Box>
            <Typography variant="overline" color="text.disabled" sx={{ letterSpacing: '0.12em' }}>
              Datos del Proyecto
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
              <TextField
                label={<FieldLabel text="Nombre" required />}
                value={form.name}
                onChange={(e) => set('name', e.target.value)}
                fullWidth
                error={!!nameError}
                helperText={nameError || `${form.name.length}/100 caracteres`}
                slotProps={{ htmlInput: { maxLength: 100 } }}
                sx={nameError ? { '& .MuiOutlinedInput-root': { '& fieldset': { borderColor: 'error.main' } } } : {}}
              />

              <TextField
                select
                label={<FieldLabel text="Tipo de Proyecto" required />}
                value={form.type}
                onChange={(e) => set('type', e.target.value)}
                fullWidth
              >
                <MenuItem value="IMPLEMENTATION">Implementación</MenuItem>
                <MenuItem value="DEVELOPMENT">Desarrollo</MenuItem>
              </TextField>

              <TextField
                select
                label={<FieldLabel text="Tipo de Financiación" required />}
                value={form.billingType}
                onChange={(e) => set('billingType', e.target.value)}
                fullWidth
              >
                <MenuItem value="FIXED_PRICE">Fixed Price</MenuItem>
                <MenuItem value="TIME_AND_MATERIAL">Time &amp; Material</MenuItem>
              </TextField>
            </Box>
          </Box>

          <Divider sx={{ borderColor: 'rgba(212, 175, 55, 0.08)' }} />

          {/* ── SECCIÓN: Cliente ── */}
          <Box>
            <Typography variant="overline" color="text.disabled" sx={{ letterSpacing: '0.12em' }}>
              Cliente
            </Typography>

            {/* Banner de degradación graceful cuando la API externa está caída */}
            {clientesCaidos && (
              <Box sx={{
                display: 'flex', alignItems: 'center', gap: 1,
                p: 1.5, mt: 1, mb: 1,
                border: '1px solid',
                borderColor: 'warning.dark',
                borderRadius: 1,
                backgroundColor: 'rgba(237, 108, 2, 0.08)',
              }}>
                <WarningAmberIcon sx={{ fontSize: 18, color: 'warning.main' }} />
                <Typography variant="caption" color="warning.light">
                  El servicio de clientes no está disponible. Ingresá el ID manualmente.
                </Typography>
              </Box>
            )}

            <Box sx={{ mt: 1 }}>
              {/* Si hay clientes disponibles → selector. Si no → campo manual de ID */}
              {!clientesCaidos && clients.length > 0 ? (
                <TextField
                  select
                  label={<FieldLabel text="Cliente" required />}
                  value={form.clientId}
                  onChange={(e) => set('clientId', Number(e.target.value))}
                  fullWidth
                  slotProps={{
                    select: {
                      renderValue: (val) => {
                        const c = clients.find((c) => c.id === val);
                        return c ? getClientLabel(c) : '';
                      },
                    },
                  }}
                >
                  {loadingClients ? (
                    <MenuItem disabled>
                      <CircularProgress size={16} sx={{ mr: 1 }} /> Cargando clientes...
                    </MenuItem>
                  ) : (
                    clients.map((c) => (
                      <MenuItem key={c.id} value={c.id}>
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                          <Typography variant="body2">{getClientLabel(c)}</Typography>
                          <Typography variant="caption" color="text.secondary">
                            ID #{c.id}{c.CUIT ? ` · CUIT ${c.CUIT}` : ''}
                          </Typography>
                        </Box>
                      </MenuItem>
                    ))
                  )}
                </TextField>
              ) : (
                <TextField
                  label={<FieldLabel text="ID de Cliente" required />}
                  type="number"
                  value={form.clientId}
                  onChange={(e) => set('clientId', e.target.value === '' ? '' : Number(e.target.value))}
                  fullWidth
                  slotProps={{ htmlInput: { min: 1 } }}
                  helperText="Ingresá el ID numérico del cliente"
                />
              )}
            </Box>
          </Box>

          <Divider sx={{ borderColor: 'rgba(212, 175, 55, 0.08)' }} />

          {/* ── SECCIÓN: Fechas ── */}
          <Box>
            <Typography variant="overline" color="text.disabled" sx={{ letterSpacing: '0.12em' }}>
              Fechas
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
              <TextField
                label={<FieldLabel text="Fecha de Inicio" required />}
                type="date"
                value={form.startDate}
                onChange={(e) => set('startDate', e.target.value)}
                fullWidth
                slotProps={{ inputLabel: { shrink: true } }}
              />

              <TextField
                label={<FieldLabel text={`Fecha de Fin${isFixedPrice ? '' : ''}`} required={isFixedPrice} />}
                type="date"
                value={form.endDate}
                onChange={(e) => set('endDate', e.target.value)}
                fullWidth
                disabled={!isFixedPrice && form.billingType === 'TIME_AND_MATERIAL'}
                slotProps={{ inputLabel: { shrink: true } }}
                helperText={
                  form.billingType === 'TIME_AND_MATERIAL'
                    ? 'Time & Material permite omitir la fecha de fin'
                    : isFixedPrice
                    ? 'Requerida para proyectos Fixed Price'
                    : 'Seleccioná el tipo de financiación primero'
                }
              />
            </Box>
          </Box>

          <Divider sx={{ borderColor: 'rgba(212, 175, 55, 0.08)' }} />

          {/* ── SECCIÓN: Líder ── */}
          <Box>
            <Typography variant="overline" color="text.disabled" sx={{ letterSpacing: '0.12em' }}>
              Asignación
            </Typography>

            {recursosCaidos && (
              <Box sx={{
                display: 'flex', alignItems: 'center', gap: 1,
                p: 1.5, mt: 1, mb: 1,
                border: '1px solid',
                borderColor: 'warning.dark',
                borderRadius: 1,
                backgroundColor: 'rgba(237, 108, 2, 0.08)',
              }}>
                <WarningAmberIcon sx={{ fontSize: 18, color: 'warning.main' }} />
                <Typography variant="caption" color="warning.light">
                  El servicio de recursos no está disponible. Ingresá el UUID manualmente.
                </Typography>
              </Box>
            )}

            <Box sx={{ mt: 1 }}>
              {!recursosCaidos && resources.length > 0 ? (
                <TextField
                  select
                  label={<FieldLabel text="Líder de Proyecto" />}
                  value={form.leaderId}
                  onChange={(e) => set('leaderId', e.target.value)}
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
                      <CircularProgress size={16} sx={{ mr: 1 }} /> Cargando recursos...
                    </MenuItem>
                  ) : (
                    resources.map((r) => (
                      <MenuItem key={r.id} value={r.id}>
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                          <Typography variant="body2">{r.nombre} {r.apellido}</Typography>
                          <Typography variant="caption" color="text.secondary">DNI: {r.dni}</Typography>
                        </Box>
                      </MenuItem>
                    ))
                  )}
                </TextField>
              ) : (
                <TextField
                  label={<FieldLabel text="UUID del Líder de Proyecto" />}
                  value={form.leaderId}
                  onChange={(e) => set('leaderId', e.target.value)}
                  fullWidth
                  placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                  helperText="Recurso de PSA responsable del proyecto"
                />
              )}
            </Box>
          </Box>

          <Divider sx={{ borderColor: 'rgba(212, 175, 55, 0.08)' }} />

          {/* ── SECCIÓN: Etiquetas ── */}
          <Box>
            <Typography variant="overline" color="text.disabled" sx={{ letterSpacing: '0.12em' }}>
              Clasificación
            </Typography>
            <Box sx={{ mt: 1 }}>
              <Autocomplete
                multiple
                freeSolo
                options={projectTags}
                value={form.tagNames}
                onChange={(_, newValue) => {
                  const validTags = newValue
                    .map((v) => (typeof v === 'string' ? v.trim() : ''))
                    .filter((v) => v !== '');
                  set('tagNames', validTags);
                }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label={<FieldLabel text="Etiquetas (Tags)" />}
                    placeholder="Escribí y presioná Enter..."
                    helperText="Permite categorizar el proyecto (Ej: ERP, Backend, Migración)"
                  />
                )}
              />
            </Box>
          </Box>

        </Box>
      </DialogContent>

      <Divider sx={{ borderColor: 'rgba(212, 175, 55, 0.12)' }} />

      <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
        <Button onClick={handleClose} variant="outlined" color="inherit" sx={{ color: 'text.secondary' }}>
          Cancelar
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          color="primary"
          disabled={createMutation.isPending}
          sx={{ minWidth: 140 }}
        >
          {createMutation.isPending ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <CircularProgress size={16} color="inherit" />
              Creando...
            </Box>
          ) : (
            'Crear Proyecto'
          )}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
