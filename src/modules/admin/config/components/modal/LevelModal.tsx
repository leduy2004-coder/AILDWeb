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
import { ILevel } from '@/types/admin/config.type';
import { LevelFormValues, getLevelSchema } from '../../schema/config.schema';

interface LevelModalProps {
  /** The level being edited; null closes the dialog. */
  level: ILevel | null;
  onClose: () => void;
  onSubmit: (data: LevelFormValues) => void;
  isLoading?: boolean;
}

const LevelModal: React.FC<LevelModalProps> = ({ level, onClose, onSubmit, isLoading }) => {
  const { t } = useTranslation('translation', { keyPrefix: 'admin_configs' });

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<LevelFormValues>({
    resolver: zodResolver(getLevelSchema(t)) as any,
    defaultValues: {
      name: '',
    },
  });

  React.useEffect(() => {
    if (level) {
      reset({ name: level.name });
    }
  }, [level, reset]);

  return (
    <Dialog open={!!level} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{t('modal.editLevel')}</DialogTitle>
      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogContent dividers>
          <Stack spacing={3}>
            <TextField label={t('levels.code')} value={level?.code ?? ''} fullWidth disabled />
            <Controller
              name="name"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label={t('levels.name')}
                  fullWidth
                  error={!!errors.name}
                  helperText={errors.name?.message}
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

export default LevelModal;
