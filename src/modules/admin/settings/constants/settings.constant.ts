export const SETTING_KEYS = {
  CHAT_MAX_TURNS: 'CHAT_MAX_TURNS',
  CHAT_SYSTEM_PROMPT: 'CHAT_SYSTEM_PROMPT',
  MCQ_WEIGHT: 'MCQ_WEIGHT',
  INTERVIEW_WEIGHT: 'INTERVIEW_WEIGHT',
  ASSESSMENT_QUESTION_COUNT: 'ASSESSMENT_QUESTION_COUNT',
  ASSESSMENT_DURATION_MINUTES: 'ASSESSMENT_DURATION_MINUTES',
  ASSESSMENT_REQUIRE_FULLSCREEN: 'ASSESSMENT_REQUIRE_FULLSCREEN',
  ASSESSMENT_MAX_VIOLATIONS: 'ASSESSMENT_MAX_VIOLATIONS',
} as const;

// Must match SystemSettingServiceImpl: 4 domains x at least 6 questions so each domain can reach level 3 (Create)
export const MIN_QUESTION_COUNT = 24;
export const MAX_QUESTION_COUNT = 50;

// Must match SystemSettingServiceImpl
export const DEFAULT_MAX_VIOLATIONS = 3;
export const MIN_MAX_VIOLATIONS = 1;
export const MAX_MAX_VIOLATIONS = 10;

// Settings in display order, each with its label under admin_settings.fields
export const SETTING_FIELDS: { key: string; field: string }[] = [
  { key: SETTING_KEYS.ASSESSMENT_QUESTION_COUNT, field: 'question_count' },
  { key: SETTING_KEYS.ASSESSMENT_DURATION_MINUTES, field: 'duration_minutes' },
  { key: SETTING_KEYS.ASSESSMENT_MAX_VIOLATIONS, field: 'max_violations' },
  { key: SETTING_KEYS.ASSESSMENT_REQUIRE_FULLSCREEN, field: 'require_fullscreen' },
  { key: SETTING_KEYS.CHAT_MAX_TURNS, field: 'chat_max_turns' },
  { key: SETTING_KEYS.MCQ_WEIGHT, field: 'mcq_weight' },
  { key: SETTING_KEYS.INTERVIEW_WEIGHT, field: 'interview_weight' },
  { key: SETTING_KEYS.CHAT_SYSTEM_PROMPT, field: 'chat_system_prompt' },
];

export type SettingKey = typeof SETTING_KEYS[keyof typeof SETTING_KEYS];
