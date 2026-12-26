'use client';

import React, { useMemo, useState } from 'react';
import { Box, Typography, CircularProgress } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';

import { useQueryClient } from '@tanstack/react-query';

import { PageContainer } from '@/modules/shared/components/container/PageContainer';
import { useSystemSettings } from '@/apis/system-setting/hook/useSystemSettings';
import { SystemSettingApi } from '@/apis/system-setting/system-setting.api';
import SettingsForm from './components/SettingsForm';
import SettingVersionHistoryDialog from './components/SettingVersionHistoryDialog';
import { SettingsFormValues } from './schema/settings.schema';
import { DEFAULT_MAX_VIOLATIONS, MIN_QUESTION_COUNT, SETTING_KEYS } from './constants/settings.constant';

export default function AdminSettingsModule() {
  const { t } = useTranslation();
  const { data: settingsData, isLoading, error } = useSystemSettings();
  const queryClient = useQueryClient();

  const [isSaving, setIsSaving] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);

  const initialValues = useMemo<SettingsFormValues>(() => {
    if (!settingsData?.result) {
      return {
        [SETTING_KEYS.CHAT_MAX_TURNS]: 4,
        [SETTING_KEYS.CHAT_SYSTEM_PROMPT]: 'Bạn là giám khảo...',
        [SETTING_KEYS.MCQ_WEIGHT]: 0.6,
        [SETTING_KEYS.INTERVIEW_WEIGHT]: 0.4,
        [SETTING_KEYS.ASSESSMENT_QUESTION_COUNT]: MIN_QUESTION_COUNT,
        [SETTING_KEYS.ASSESSMENT_DURATION_MINUTES]: 15,
        [SETTING_KEYS.ASSESSMENT_MAX_VIOLATIONS]: DEFAULT_MAX_VIOLATIONS,
        [SETTING_KEYS.ASSESSMENT_REQUIRE_FULLSCREEN]: false,
      };
    }

    const data: Record<string, string> = {};
    settingsData.result.forEach((setting) => {
      data[setting.settingKey] = setting.settingValue;
    });

    return {
      [SETTING_KEYS.CHAT_MAX_TURNS]: Number(data[SETTING_KEYS.CHAT_MAX_TURNS]) || 4,
      [SETTING_KEYS.CHAT_SYSTEM_PROMPT]: data[SETTING_KEYS.CHAT_SYSTEM_PROMPT] || 'Bạn là giám khảo...',
      [SETTING_KEYS.MCQ_WEIGHT]: Number(data[SETTING_KEYS.MCQ_WEIGHT]) || 0.6,
      [SETTING_KEYS.INTERVIEW_WEIGHT]: Number(data[SETTING_KEYS.INTERVIEW_WEIGHT]) || 0.4,
      [SETTING_KEYS.ASSESSMENT_QUESTION_COUNT]: Number(data[SETTING_KEYS.ASSESSMENT_QUESTION_COUNT]) || MIN_QUESTION_COUNT,
      [SETTING_KEYS.ASSESSMENT_DURATION_MINUTES]: Number(data[SETTING_KEYS.ASSESSMENT_DURATION_MINUTES]) || 15,
      [SETTING_KEYS.ASSESSMENT_MAX_VIOLATIONS]: Number(data[SETTING_KEYS.ASSESSMENT_MAX_VIOLATIONS]) || DEFAULT_MAX_VIOLATIONS,
      [SETTING_KEYS.ASSESSMENT_REQUIRE_FULLSCREEN]: data[SETTING_KEYS.ASSESSMENT_REQUIRE_FULLSCREEN] === 'true',
    };
  }, [settingsData]);

  const handleSave = async (values: SettingsFormValues) => {
    setIsSaving(true);
    try {
      // One request for the whole form, so one save makes at most one new settings version
      const settings = Object.fromEntries(Object.entries(values).map(([key, value]) => [key, String(value)]));
      await SystemSettingApi.updateSystemSettings(settings);
      queryClient.invalidateQueries({ queryKey: ['system-settings'] });
      toast.success(t('admin_settings.success', 'Đã lưu cài đặt hệ thống thành công!'));
    } catch (err) {
      toast.error(t('admin_settings.error', 'Lỗi khi lưu cài đặt.'));
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" height="50vh">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" height="50vh">
        <Typography color="error">{t('admin_settings.errorFetch', 'Lỗi khi tải cài đặt.')}</Typography>
      </Box>
    );
  }

  return (
    <PageContainer title={t('admin_settings.title', 'Cài đặt Hệ thống')} description="Settings">
      <SettingsForm
        initialValues={initialValues}
        isSaving={isSaving}
        onSave={handleSave}
        onShowHistory={() => setHistoryOpen(true)}
      />
      <SettingVersionHistoryDialog open={historyOpen} onClose={() => setHistoryOpen(false)} />
    </PageContainer>
  );
}
