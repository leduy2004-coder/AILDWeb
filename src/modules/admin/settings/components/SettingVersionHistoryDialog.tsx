import React, { useState } from 'react';
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Link,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import dayjs from 'dayjs';
import { useSettingVersions } from '@/apis/system-setting/hook/useSettingVersions';
import { settingLabel, settingValueText } from '../utils/settingValue';
import SettingVersionDialog from './SettingVersionDialog';

const PROMPT_PREVIEW_LENGTH = 40;

interface SettingVersionHistoryDialogProps {
  open: boolean;
  onClose: () => void;
}

/** All settings versions, newest first, with what each one changed. A version number opens its full settings. */
export default function SettingVersionHistoryDialog({ open, onClose }: SettingVersionHistoryDialogProps) {
  const { t } = useTranslation();
  const { data, isLoading, error } = useSettingVersions(open);
  const versions = data?.result ?? [];
  const [selectedVersion, setSelectedVersion] = useState<number | null>(null);

  return (
    <>
      <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth scroll="paper">
        <DialogTitle>
          {t('admin_settings.versions.historyTitle', 'Lịch sử phiên bản cấu hình')}
          <Typography variant="body2" color="text.secondary" mt={0.5}>
            {t('admin_settings.versions.description')}
          </Typography>
        </DialogTitle>
        <DialogContent dividers sx={{ p: 0 }}>
          {isLoading ? (
            <Box display="flex" justifyContent="center" p={3}>
              <CircularProgress size={24} />
            </Box>
          ) : error ? (
            <Typography color="error" p={3}>
              {t('admin_settings.versions.errorFetch', 'Lỗi khi tải lịch sử phiên bản.')}
            </Typography>
          ) : versions.length === 0 ? (
            <Typography color="text.secondary" p={3}>
              {t('admin_settings.versions.empty', 'Chưa có phiên bản nào.')}
            </Typography>
          ) : (
            <Table size="small" stickyHeader>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ width: 130 }}>{t('admin_settings.versions.version', 'Phiên bản')}</TableCell>
                  <TableCell sx={{ width: 150 }}>{t('admin_settings.versions.createdDate', 'Thời điểm')}</TableCell>
                  <TableCell sx={{ width: 150 }}>{t('admin_settings.versions.createdBy', 'Người lưu')}</TableCell>
                  <TableCell>{t('admin_settings.versions.changes', 'Thay đổi')}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {versions.map((v, index) => {
                  // Newest first: the previous version is the next row
                  const previous = versions[index + 1];
                  return (
                    <TableRow key={v.version} hover>
                      <TableCell>
                        <Stack direction="row" spacing={1} alignItems="center">
                          <Link component="button" type="button" fontWeight={600} onClick={() => setSelectedVersion(v.version)}>
                            v{v.version}
                          </Link>
                          {index === 0 && (
                            <Chip size="small" color="primary" label={t('admin_settings.versions.current', 'Hiện tại')} />
                          )}
                        </Stack>
                      </TableCell>
                      <TableCell>{v.createdDate ? dayjs(v.createdDate).format('DD/MM/YYYY HH:mm') : '—'}</TableCell>
                      <TableCell>{v.createdBy || t('admin_settings.versions.system', 'Hệ thống')}</TableCell>
                      <TableCell>
                        {v.changedKeys.length === 0 || !previous ? (
                          <Typography variant="body2" color="text.secondary">
                            {t('admin_settings.versions.initial', 'Cấu hình ban đầu')}
                          </Typography>
                        ) : (
                          <Stack spacing={0.5}>
                            {v.changedKeys.map((key) => (
                              <Typography key={key} variant="body2">
                                <b>{settingLabel(t, key)}:</b>{' '}
                                {settingValueText(t, key, previous.values[key], PROMPT_PREVIEW_LENGTH)} →{' '}
                                {settingValueText(t, key, v.values[key], PROMPT_PREVIEW_LENGTH)}
                              </Typography>
                            ))}
                          </Stack>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>{t('admin_settings.versions.close', 'Đóng')}</Button>
        </DialogActions>
      </Dialog>

      <SettingVersionDialog version={selectedVersion} onClose={() => setSelectedVersion(null)} />
    </>
  );
}
