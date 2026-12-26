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
import { useGetDomains, useUpdateDomain } from '@/apis/config/hook';
import { IDomain } from '@/types/admin/config.type';
import DomainModal from '../modal/DomainModal';
import { DomainFormValues } from '../../schema/config.schema';
import { toast } from 'react-toastify';

const DomainTable = () => {
  const { t } = useTranslation('translation', { keyPrefix: 'admin_configs' });
  const [editing, setEditing] = useState<IDomain | null>(null);

  const { data: domainsRes, isLoading } = useGetDomains();
  const updateDomain = useUpdateDomain();

  const domains = domainsRes?.result || [];

  const handleUpdate = (data: DomainFormValues) => {
    if (!editing) return;
    updateDomain.mutate(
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
      <Typography variant="h6" mb={2}>{t('tabs.domains')}</Typography>

      <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 1 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>{t('domains.code')}</TableCell>
              <TableCell>{t('domains.name')}</TableCell>
              <TableCell>{t('domains.description')}</TableCell>
              <TableCell>{t('domains.displayOrder')}</TableCell>
              <TableCell align="right">{t('domains.actions')}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={5} align="center">{t('table.loading')}</TableCell>
              </TableRow>
            ) : domains.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} align="center">{t('table.noData')}</TableCell>
              </TableRow>
            ) : (
              domains.map((row) => (
                <TableRow key={row.id}>
                  <TableCell>{row.code}</TableCell>
                  <TableCell>{row.name}</TableCell>
                  <TableCell>{row.description}</TableCell>
                  <TableCell>{row.displayOrder}</TableCell>
                  <TableCell align="right">
                    <IconButton color="primary" aria-label={t('domains.edit')} onClick={() => setEditing(row)}>
                      <Edit />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <DomainModal
        domain={editing}
        onClose={() => setEditing(null)}
        onSubmit={handleUpdate}
        isLoading={updateDomain.isPending}
      />
    </Box>
  );
};

export default DomainTable;
