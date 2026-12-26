import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Stack,
} from '@mui/material';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { IDomain } from '@/types/admin/config.type';
import { DomainFormValues, getDomainSchema } from '../../schema/config.schema';

interface DomainModalProps {
  /** The domain being edited; null closes the dialog. */
  domain: IDomain | null;
  onClose: () => void;
  onSubmit: (data: DomainFormValues) => void;
  isLoading?: boolean;
}

const DomainModal: React.FC<DomainModalProps> = ({ domain, onClose, onSubmit, isLoading }) => {
  const { t } = useTranslation('translation', { keyPrefix: 'admin_configs' });

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<DomainFormValues>({
    resolver: zodResolver(getDomainSchema(t)) as any,
    defaultValues: {
      name: '',
      description: '',
    },
  });

  React.useEffect(() => {
    if (domain) {
      reset({ name: domain.name, description: domain.description ?? '' });
    }
  }, [domain, reset]);

  return (
    <Dialog open={!!domain} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{t('modal.editDomain')}</DialogTitle>
      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogContent dividers>
          <Stack spacing={3}>
            <TextField label={t('domains.code')} value={domain?.code ?? ''} fullWidth disabled />
            <Controller
              name="name"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label={t('domains.name')}
                  fullWidth
                  error={!!errors.name}
                  helperText={errors.name?.message}
                />
              )}
            />
            <Controller
              name="description"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label={t('domains.description')}
                  fullWidth
                  multiline
                  rows={3}
                  error={!!errors.description}
                  helperText={errors.description?.message}
                />
              )}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} color="inherit" disabled={isLoading}>
            {t('modal.cancel')}
          </Button>
          <Button type="submit" variant="contained" color="primary" disabled={isLoading}>
            {t('modal.save')}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default DomainModal;
