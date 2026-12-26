import { TFunction } from 'i18next';
import { SETTING_FIELDS, SETTING_KEYS } from '../constants/settings.constant';

/** Label of a setting key, as shown on the settings form. */
export function settingLabel(t: TFunction, key: string): string {
  const field = SETTING_FIELDS.find((f) => f.key === key)?.field;
  return field ? t(`admin_settings.fields.${field}.label`, key) : key;
}

/** Stored setting value in a readable form; the prompt is cut to `maxPromptLength` characters when given. */
export function settingValueText(t: TFunction, key: string, value: string | undefined, maxPromptLength?: number): string {
  if (value == null || value === '') return '—';
  switch (key) {
    case SETTING_KEYS.MCQ_WEIGHT:
    case SETTING_KEYS.INTERVIEW_WEIGHT: {
      const weight = Number(value);
      return Number.isNaN(weight) ? value : `${Math.round(weight * 100)}%`;
    }
    case SETTING_KEYS.ASSESSMENT_DURATION_MINUTES:
      return t('admin_settings.versions.minutes', { count: Number(value), defaultValue: `${value} phút` });
    case SETTING_KEYS.ASSESSMENT_REQUIRE_FULLSCREEN:
      return value === 'true' ? t('admin_settings.versions.yes', 'Có') : t('admin_settings.versions.no', 'Không');
    case SETTING_KEYS.CHAT_SYSTEM_PROMPT:
      return maxPromptLength && value.length > maxPromptLength ? `${value.slice(0, maxPromptLength)}…` : value;
    default:
      return value;
  }
}
