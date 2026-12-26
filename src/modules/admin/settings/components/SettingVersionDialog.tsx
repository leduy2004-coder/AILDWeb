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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import { useTranslation } from 'react-i18next';
import dayjs from 'dayjs';
import { useSettingVersion } from '@/apis/system-setting/hook/useSettingVersions';
import { SETTING_FIELDS, SETTING_KEYS } from '../constants/settings.constant';
import { settingLabel, settingValueText } from '../utils/settingValue';

interface SettingVersionDialogProps {
  /** Version to show; the dialog is closed while it is null. */
  version: number | null;
  onClose: () => void;
}

/** Every setting of one version, with the ones changed from the previous version marked. */
export default function SettingVersionDialog({ version, onClose }: SettingVersionDialogProps) {
  const { t } = useTranslation();
  // Keep showing the last version while the dialog fades out after `version` turns null
  const [shownVersion, setShownVersion] = useState(version);
  if (version != null && version !== shownVersion) setShownVersion(version);
  const { data, isLoading, error } = useSettingVersion(shownVersion);
  const detail = data?.result;

  return (
    <Dialog open={version != null} onClose={onClose} maxWidth="sm" fullWidth scroll="paper">
      <DialogTitle>
        {t('admin_settings.versions.detailTitle', { version: shownVersion, defaultValue: `Cấu hình phiên bản v${shownVersion}` })}
        {detail && (
          <Typography variant="body2" color="text.secondary" mt={0.5}>
            {t('admin_settings.versions.savedInfo', {
              date: detail.createdDate ? dayjs(detail.createdDate).format('DD/MM/YYYY HH:mm') : '—',
              by: detail.createdBy || t('admin_settings.versions.system', 'Hệ thống'),
            })}
          </Typography>
        )}
      </DialogTitle>
      <DialogContent dividers sx={{ p: 0 }}>
        {isLoading ? (
          <Box display="flex" justifyContent="center" p={3}>
            <CircularProgress size={24} />
          </Box>
        ) : error || !detail ? (
          <Typography color="error" p={3}>
            {t('admin_settings.versions.notFound', 'Không tải được phiên bản cấu hình này.')}
          </Typography>
        ) : (
          <>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell sx={{ width: '45%' }}>{t('admin_settings.versions.setting', 'Cài đặt')}</TableCell>
                  <TableCell>{t('admin_settings.versions.value', 'Giá trị')}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {SETTING_FIELDS.map(({ key }) => {
                  const changed = detail.changedKeys.includes(key);
                  return (
                    <TableRow key={key} sx={changed ? { bgcolor: (theme) => alpha(theme.palette.warning.main, 0.08) } : undefined}>
                      <TableCell sx={{ verticalAlign: 'top' }}>
                        <Typography variant="body2" fontWeight={500}>{settingLabel(t, key)}</Typography>
                        {changed && (
                          <Chip size="small" color="warning" label={t('admin_settings.versions.changed', 'Đã đổi')} sx={{ mt: 0.5 }} />
                        )}
                      </TableCell>
                      <TableCell
                        sx={{
                          verticalAlign: 'top',
                          whiteSpace: key === SETTING_KEYS.CHAT_SYSTEM_PROMPT ? 'pre-wrap' : undefined,
                          wordBreak: 'break-word',
                        }}
                      >
                        {settingValueText(t, key, detail.values[key])}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
            {detail.changedKeys.length > 0 && (
              <Typography variant="caption" color="text.secondary" display="block" px={2} py={1}>
                {t('admin_settings.versions.changedHint', 'Dòng được đánh dấu là cài đặt đã đổi so với phiên bản trước.')}
              </Typography>
            )}
          </>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{t('admin_settings.versions.close', 'Đóng')}</Button>
      </DialogActions>
    </Dialog>
  );
}
