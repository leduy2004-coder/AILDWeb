import React, { useEffect } from 'react';
import { Box, Button, Grid, TextField, Typography, Paper, Divider, FormControlLabel, Switch } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { IconDeviceFloppy, IconHistory } from '@tabler/icons-react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { getSettingsSchema, SettingsFormValues } from '../schema/settings.schema';
import { MAX_MAX_VIOLATIONS, MAX_QUESTION_COUNT, MIN_MAX_VIOLATIONS, MIN_QUESTION_COUNT, SETTING_KEYS } from '../constants/settings.constant';

interface SettingsFormProps {
  initialValues: SettingsFormValues;
  isSaving: boolean;
  onSave: (values: SettingsFormValues) => void;
  onShowHistory: () => void;
}

export default function SettingsForm({ initialValues, isSaving, onSave, onShowHistory }: SettingsFormProps) {
  const { t } = useTranslation();
  const schema = getSettingsSchema(t);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SettingsFormValues>({
    resolver: zodResolver(schema) as any,
    defaultValues: initialValues,
  });

  useEffect(() => {
    reset(initialValues);
  }, [initialValues, reset]);

  return (
    <Box component="form" onSubmit={handleSubmit(onSave)} display="flex" flexDirection="column" gap={4}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
        <Box>
          <Typography variant="h4" fontWeight={700} mb={1}>
            {t('admin_settings.title', 'Cài đặt Hệ thống')}
          </Typography>
          <Typography variant="body1" color="text.secondary">
            {t('admin_settings.subtitle', 'Quản lý các cấu hình cốt lõi của hệ thống, bao gồm đánh giá AI và trọng số điểm.')}
          </Typography>
        </Box>
        <Box display="flex" gap={1.5} flexShrink={0}>
          <Button
            type="button"
            variant="outlined"
            color="primary"
            size="large"
            startIcon={<IconHistory size={20} />}
            onClick={onShowHistory}
          >
            {t('admin_settings.versions.viewHistory', 'Xem lịch sử')}
          </Button>
          <Button
            type="submit"
            variant="contained"
            color="primary"
            size="large"
            startIcon={<IconDeviceFloppy size={20} />}
            disabled={isSaving}
          >
            {isSaving ? t('admin_settings.saving', 'Đang lưu...') : t('admin_settings.save', 'Lưu cài đặt')}
          </Button>
        </Box>
      </Box>

      {/* Test Config Group */}
      <Paper elevation={0} sx={{ border: '1px solid #E2E8F0', borderRadius: '1px', overflow: 'hidden' }}>
        <Box bgcolor="#F8FAFC" p={2} borderBottom="1px solid #E2E8F0">
          <Typography variant="h6" fontWeight={600} color="primary.main">
            {t('admin_settings.group.test_config', 'Cấu hình chung Bài thi')}
          </Typography>
        </Box>
        <Box p={3}>
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, md: 6 }}>
              <Controller
                name={SETTING_KEYS.ASSESSMENT_QUESTION_COUNT}
                control={control}
                render={({ field }) => (
                  <TextField required
                    {...field}
                    fullWidth
                    label={t('admin_settings.fields.question_count.label', 'Tổng số câu hỏi')}
                    error={!!errors[SETTING_KEYS.ASSESSMENT_QUESTION_COUNT]}
                    helperText={errors[SETTING_KEYS.ASSESSMENT_QUESTION_COUNT]?.message
                      ?? t('admin_settings.fields.question_count.hint', 'Tối thiểu 24 câu để mỗi miền có ít nhất 6 câu, đủ đánh giá đến mức Sáng tạo.')}
                    inputProps={{ min: MIN_QUESTION_COUNT, max: MAX_QUESTION_COUNT }}
                    type="number" InputLabelProps={{ sx: { fontSize: '1.05rem', fontWeight: 600, '& .MuiFormLabel-asterisk': { color: 'error.main' } } }}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <Controller
                name={SETTING_KEYS.ASSESSMENT_DURATION_MINUTES}
                control={control}
                render={({ field }) => (
                  <TextField required
                    {...field}
                    fullWidth
                    label={t('admin_settings.fields.duration_minutes.label', 'Thời gian làm bài (Phút)')}
                    error={!!errors[SETTING_KEYS.ASSESSMENT_DURATION_MINUTES]}
                    helperText={errors[SETTING_KEYS.ASSESSMENT_DURATION_MINUTES]?.message}
                    type="number" InputLabelProps={{ sx: { fontSize: '1.05rem', fontWeight: 600, '& .MuiFormLabel-asterisk': { color: 'error.main' } } }}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <Controller
                name={SETTING_KEYS.ASSESSMENT_MAX_VIOLATIONS}
                control={control}
                render={({ field }) => (
                  <TextField required
                    {...field}
                    fullWidth
                    label={t('admin_settings.fields.max_violations.label', 'Số lần vi phạm tối đa')}
                    error={!!errors[SETTING_KEYS.ASSESSMENT_MAX_VIOLATIONS]}
                    helperText={errors[SETTING_KEYS.ASSESSMENT_MAX_VIOLATIONS]?.message
                      ?? t('admin_settings.fields.max_violations.hint', 'Đạt số lần này thì bài thi bị nộp tự động. Chỉ áp dụng cho bài thi bắt đầu sau khi lưu.')}
                    inputProps={{ min: MIN_MAX_VIOLATIONS, max: MAX_MAX_VIOLATIONS }}
                    type="number" InputLabelProps={{ sx: { fontSize: '1.05rem', fontWeight: 600, '& .MuiFormLabel-asterisk': { color: 'error.main' } } }}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <Controller
                name={SETTING_KEYS.ASSESSMENT_REQUIRE_FULLSCREEN}
                control={control}
                render={({ field }) => (
                  <Box>
                    <FormControlLabel
                      control={<Switch checked={!!field.value} onChange={(e) => field.onChange(e.target.checked)} />}
                      label={
                        <Typography fontWeight={600}>
                          {t('admin_settings.fields.require_fullscreen.label', 'Bắt buộc chế độ toàn màn hình')}
                        </Typography>
                      }
                    />
                    <Typography variant="body2" color="text.secondary" ml={6}>
                      {t('admin_settings.fields.require_fullscreen.description', 'Thí sinh phải vào toàn màn hình mới thấy đề; thoát toàn màn hình bị tính là vi phạm. Không áp dụng trên iPhone (Safari không hỗ trợ).')}
                    </Typography>
                  </Box>
                )}
              />
            </Grid>
          </Grid>
        </Box>
      </Paper>

      {/* AI Assessment Group */}
      <Paper elevation={0} sx={{ border: '1px solid #E2E8F0', borderRadius: '1px', overflow: 'hidden' }}>
        <Box bgcolor="#F8FAFC" p={2} borderBottom="1px solid #E2E8F0">
          <Typography variant="h6" fontWeight={600} color="primary.main">
            {t('admin_settings.group.ai_assessment', 'Cấu hình Phỏng vấn AI')}
          </Typography>
        </Box>
        <Box p={3}>
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, md: 6 }}>
              <Controller
                name={SETTING_KEYS.CHAT_MAX_TURNS}
                control={control}
                render={({ field }) => (
                  <TextField required
                    {...field}
                    fullWidth
                    label={t('admin_settings.fields.chat_max_turns.label', 'Số lượt hỏi tối đa (AI Chat)')}
                    error={!!errors[SETTING_KEYS.CHAT_MAX_TURNS]}
                    helperText={errors[SETTING_KEYS.CHAT_MAX_TURNS]?.message}
                    type="number" InputLabelProps={{ sx: { fontSize: '1.05rem', fontWeight: 600, '& .MuiFormLabel-asterisk': { color: 'error.main' } } }}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <Controller
                name={SETTING_KEYS.CHAT_SYSTEM_PROMPT}
                control={control}
                render={({ field }) => (
                  <TextField required
                    {...field}
                    fullWidth
                    multiline
                    spellCheck={false}
                    minRows={4} InputLabelProps={{ sx: { fontSize: '1.05rem', fontWeight: 600, '& .MuiFormLabel-asterisk': { color: 'error.main' } } }}
                    label={t('admin_settings.fields.chat_system_prompt.label', 'Prompt Hệ thống AI (System Prompt)')}
                    error={!!errors[SETTING_KEYS.CHAT_SYSTEM_PROMPT]}
                    helperText={errors[SETTING_KEYS.CHAT_SYSTEM_PROMPT]?.message}
                  />
                )}
              />
            </Grid>
          </Grid>
        </Box>
      </Paper>

      {/* Scoring Group */}
      <Paper elevation={0} sx={{ border: '1px solid #E2E8F0', borderRadius: '1px', overflow: 'hidden' }}>
        <Box bgcolor="#F8FAFC" p={2} borderBottom="1px solid #E2E8F0">
          <Typography variant="h6" fontWeight={600} color="primary.main">
            {t('admin_settings.group.scoring', 'Cấu hình Điểm số')}
          </Typography>
        </Box>
        <Box p={3}>
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, md: 6 }}>
              <Controller
                name={SETTING_KEYS.MCQ_WEIGHT}
                control={control}
                render={({ field }) => (
                  <TextField required
                    {...field}
                    fullWidth
                    label={t('admin_settings.fields.mcq_weight.label', 'Trọng số phần Trắc nghiệm (VD: 0.6 = 60%)')}
                    error={!!errors[SETTING_KEYS.MCQ_WEIGHT]}
                    helperText={errors[SETTING_KEYS.MCQ_WEIGHT]?.message}
                    type="number" InputLabelProps={{ sx: { fontSize: '1.05rem', fontWeight: 600, '& .MuiFormLabel-asterisk': { color: 'error.main' } } }}
                    inputProps={{ step: 0.1, min: 0, max: 1 }}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <Controller
                name={SETTING_KEYS.INTERVIEW_WEIGHT}
                control={control}
                render={({ field }) => (
                  <TextField required
                    {...field}
                    fullWidth
                    label={t('admin_settings.fields.interview_weight.label', 'Trọng số phần Phỏng vấn (VD: 0.4 = 40%)')}
                    error={!!errors[SETTING_KEYS.INTERVIEW_WEIGHT]}
                    helperText={errors[SETTING_KEYS.INTERVIEW_WEIGHT]?.message}
                    type="number" InputLabelProps={{ sx: { fontSize: '1.05rem', fontWeight: 600, '& .MuiFormLabel-asterisk': { color: 'error.main' } } }}
                    inputProps={{ step: 0.1, min: 0, max: 1 }}
                  />
                )}
              />
            </Grid>
          </Grid>
        </Box>
      </Paper>
    </Box>
  );
}


