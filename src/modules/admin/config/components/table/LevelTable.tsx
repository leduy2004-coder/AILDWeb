import React, { useState } from 'react';
import {
  Box,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { Edit } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import { useGetLevels, useUpdateLevel } from '@/apis/config/hook';
import { ILevel } from '@/types/admin/config.type';
import LevelModal from '../modal/LevelModal';
import { LevelFormValues } from '../../schema/config.schema';
import { toast } from 'react-toastify';

const LevelTable = () => {
  const { t } = useTranslation('translation', { keyPrefix: 'admin_configs' });
  const [editing, setEditing] = useState<ILevel | null>(null);

  const { data: levelsRes, isLoading } = useGetLevels();
  const updateLevel = useUpdateLevel();

  const levels = levelsRes?.result || [];

  const handleUpdate = (data: LevelFormValues) => {
    if (!editing) return;
    updateLevel.mutate(
      { id: editing.id, data },
      {
        onSuccess: () => {
          toast.success(t('toast.updateSuccess'));
          setEditing(null);
        },
        onError: () => {
          toast.error(t('toast.error'));
        },
      }
    );
  };

  return (
    <Box>
      <Typography variant="h6" mb={2}>{t('tabs.levels')}</Typography>

      <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 1 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>{t('levels.code')}</TableCell>
              <TableCell>{t('levels.name')}</TableCell>
              <TableCell>{t('levels.displayOrder')}</TableCell>
              <TableCell align="right">{t('levels.actions')}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={4} align="center">{t('table.loading')}</TableCell>
              </TableRow>
            ) : levels.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} align="center">{t('table.noData')}</TableCell>
              </TableRow>
            ) : (
              levels.map((row) => (
                <TableRow key={row.id}>
                  <TableCell>{row.code}</TableCell>
                  <TableCell>{row.name}</TableCell>
                  <TableCell>{row.displayOrder}</TableCell>
                  <TableCell align="right">
                    <IconButton color="primary" aria-label={t('levels.edit')} onClick={() => setEditing(row)}>
                      <Edit />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <LevelModal
        level={editing}
        onClose={() => setEditing(null)}
        onSubmit={handleUpdate}
        isLoading={updateLevel.isPending}
      />
    </Box>
  );
};

export default LevelTable;
