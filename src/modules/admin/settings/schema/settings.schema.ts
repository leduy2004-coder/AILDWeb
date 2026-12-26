import { z } from 'zod';
import {
  MAX_MAX_VIOLATIONS,
  MAX_QUESTION_COUNT,
  MIN_MAX_VIOLATIONS,
  MIN_QUESTION_COUNT,
  SETTING_KEYS,
} from '../constants/settings.constant';

export const getSettingsSchema = (t: (key: string) => string) => {
  return z.object({
    [SETTING_KEYS.CHAT_MAX_TURNS]: z.coerce
      .number({ message: t('admin_settings.validation.chat_max_turns.invalid') })
      .min(1, { message: t('admin_settings.validation.chat_max_turns.min') })
      .max(20, { message: t('admin_settings.validation.chat_max_turns.max') }),
    
    [SETTING_KEYS.CHAT_SYSTEM_PROMPT]: z
      .string()
      .min(1, { message: t('admin_settings.validation.chat_system_prompt.required') })
      .max(2000, { message: t('admin_settings.validation.chat_system_prompt.maxLength') }),
      
    [SETTING_KEYS.MCQ_WEIGHT]: z.coerce
      .number({ message: t('admin_settings.validation.mcq_weight.invalid') })
      .min(0, { message: t('admin_settings.validation.mcq_weight.min') })
      .max(1, { message: t('admin_settings.validation.mcq_weight.max') }),
      
    [SETTING_KEYS.INTERVIEW_WEIGHT]: z.coerce
      .number({ message: t('admin_settings.validation.interview_weight.invalid') })
      .min(0, { message: t('admin_settings.validation.interview_weight.min') })
      .max(1, { message: t('admin_settings.validation.interview_weight.max') }),
      
    [SETTING_KEYS.ASSESSMENT_QUESTION_COUNT]: z.coerce
      .number({ message: t('admin_settings.validation.question_count.invalid') })
      .min(MIN_QUESTION_COUNT, { message: t('admin_settings.validation.question_count.min') })
      .max(MAX_QUESTION_COUNT, { message: t('admin_settings.validation.question_count.max') }),
      
    [SETTING_KEYS.ASSESSMENT_DURATION_MINUTES]: z.coerce
      .number({ message: t('admin_settings.validation.duration_minutes.invalid') })
      .min(5, { message: t('admin_settings.validation.duration_minutes.min') })
      .max(180, { message: t('admin_settings.validation.duration_minutes.max') }),

    [SETTING_KEYS.ASSESSMENT_MAX_VIOLATIONS]: z.coerce
      .number({ message: t('admin_settings.validation.max_violations.invalid') })
      .int({ message: t('admin_settings.validation.max_violations.invalid') })
      .min(MIN_MAX_VIOLATIONS, { message: t('admin_settings.validation.max_violations.min') })
      .max(MAX_MAX_VIOLATIONS, { message: t('admin_settings.validation.max_violations.max') }),

    [SETTING_KEYS.ASSESSMENT_REQUIRE_FULLSCREEN]: z.boolean(),
  }).refine(
    (data) => {
      const sum = data[SETTING_KEYS.MCQ_WEIGHT] + data[SETTING_KEYS.INTERVIEW_WEIGHT];
      return Math.abs(sum - 1.0) < 0.0001;
    },
    {
      message: t('admin_settings.validation.weights_sum'),
      path: [SETTING_KEYS.INTERVIEW_WEIGHT],
    }
  );
};

export type SettingsFormValues = z.infer<ReturnType<typeof getSettingsSchema>>;
