import React from 'react';
import { Box, Button, TextField, InputAdornment, Typography, Select, MenuItem, FormControl, InputLabel } from '@mui/material';
import { useTranslation } from 'react-i18next';
import SearchIcon from '@mui/icons-material/Search';
import DeleteIcon from '@mui/icons-material/Delete';

interface SubmissionFilterProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  statusQuery: string;
  onStatusChange: (status: string) => void;
  sortQuery: string;
  onSortChange: (sort: string) => void;
  selectedCount: number;
  onBulkDeleteClick: () => void;
}

export default function SubmissionFilter({
  searchQuery,
  onSearchChange,
  statusQuery,
  onStatusChange,
  sortQuery,
  onSortChange,
  selectedCount,
  onBulkDeleteClick,
}: SubmissionFilterProps) {
  const { t } = useTranslation('translation', { keyPrefix: 'admin_submission' });

  return (
    <Box
      display="flex"
      justifyContent="space-between"
      alignItems="center"
      mb={3}
      flexWrap="wrap"
      gap={2}
    >
      <Box display="flex" gap={2} flex={1} minWidth={300}>
        <TextField
          size="small"
          placeholder={t('filter.search', 'Tìm kiếm theo tên hoặc email...')}
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          fullWidth
          sx={{ maxWidth: 400 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
        />
        <FormControl size="small" sx={{ minWidth: 200 }}>
          <InputLabel>{t('filter.status', 'Trạng thái')}</InputLabel>
          <Select
            value={statusQuery}
            label={t('filter.status', 'Trạng thái')}
            onChange={(e) => onStatusChange(e.target.value)}
          >
            <MenuItem value=""><em>{t('filter.all', 'Tất cả')}</em></MenuItem>
            <MenuItem value="IN_PROGRESS">{t('status.IN_PROGRESS', 'Đang làm')}</MenuItem>
            <MenuItem value="INTERVIEWING">{t('status.INTERVIEWING', 'Đang phỏng vấn')}</MenuItem>
            <MenuItem value="SUBMITTED">{t('status.SUBMITTED', 'Đã nộp')}</MenuItem>
            <MenuItem value="REVIEWED">{t('status.REVIEWED', 'Đã chấm điểm')}</MenuItem>
            <MenuItem value="PENDING_REVIEW">{t('status.PENDING_REVIEW', 'Chờ chấm lại')}</MenuItem>
            <MenuItem value="COMPLETED">{t('status.COMPLETED', 'Hoàn thành')}</MenuItem>
          </Select>
        </FormControl>
        <FormControl size="small" sx={{ minWidth: 200 }}>
          <InputLabel>{t('filter.sort', 'Sắp xếp')}</InputLabel>
          <Select
            value={sortQuery}
            label={t('filter.sort', 'Sắp xếp')}
            onChange={(e) => onSortChange(e.target.value)}
          >
            <MenuItem value="">{t('filter.sortNewest', 'Mới nhất')}</MenuItem>
            <MenuItem value="score_desc">{t('filter.sortScoreDesc', 'Điểm cao → thấp')}</MenuItem>
            <MenuItem value="score_asc">{t('filter.sortScoreAsc', 'Điểm thấp → cao')}</MenuItem>
          </Select>
        </FormControl>
      </Box>
      <Box display="flex" gap={2} alignItems="center">
        {selectedCount > 0 && (
          <>
            <Typography variant="body2" color="text.secondary">
              {t('filter.selected', 'Đã chọn {{count}}', { count: selectedCount })}
            </Typography>
            <Button
              variant="outlined"
              color="error"
              startIcon={<DeleteIcon />}
              onClick={onBulkDeleteClick}
            >
              {t('action.deleteSelected', 'Xóa')}
            </Button>
          </>
        )}
      </Box>
    </Box>
  );
}
