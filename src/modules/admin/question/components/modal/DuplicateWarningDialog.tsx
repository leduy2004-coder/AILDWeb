import React from 'react';
import { Dialog, DialogTitle, DialogContent, Typography, DialogActions, Button, Stack, Box } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { ISimilarQuestion } from '@/types/admin/question.type';

interface Props {
  /** Questions the new one looks like; null keeps the dialog closed. */
  similar: ISimilarQuestion[] | null;
  onClose: () => void;
  onConfirm: () => void;
}

const toPercent = (score: number) => Math.round(score * 100);

export default function DuplicateWarningDialog({ similar, onClose, onConfirm }: Props) {
  const { t } = useTranslation('translation', { keyPrefix: 'admin_question.form.duplicate' });

  return (
    <Dialog open={similar !== null} onClose={onClose} maxWidth="sm" fullWidth sx={{ zIndex: 1400 }}>
      <DialogTitle>{t('title')}</DialogTitle>
      <DialogContent dividers>
        <Typography variant="body1" mb={2}>{t('content')}</Typography>
        <Stack spacing={1.5}>
          {similar?.map((q) => (
            <Box key={q.id} p={1.5} border="1px solid" borderColor="divider" borderRadius={1}>
              <Typography variant="body2">{q.content}</Typography>
              <Typography variant="caption" color="text.secondary">
                {t('lexical', { score: toPercent(q.jaccard) })}
                {q.cosine !== null && ` · ${t('semantic', { score: toPercent(q.cosine) })}`}
              </Typography>
            </Box>
          ))}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} variant="contained">{t('back')}</Button>
        <Button onClick={onConfirm} color="warning">{t('saveAnyway')}</Button>
      </DialogActions>
    </Dialog>
  );
}
