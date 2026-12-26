import { ChipProps } from '@mui/material';

export const QUESTION_STATUS_COLOR: Record<string, ChipProps['color']> = {
  PUBLISHED: 'success',
  DRAFT: 'default',
  REJECTED: 'error',
};

export const QUESTION_DOMAIN_COLOR: Record<number, ChipProps['color']> = {
  1: 'primary',
  2: 'info',
  3: 'secondary',
  4: 'success',
};

// Error codes of aild-service (ErrorCode.java)
const QUESTION_ERROR_KEY: Record<number, string> = {
  1900: 'form.errorInUse',
  1901: 'form.errorBackToDraft',
};

/** Translation key (under admin_question) for a failed save or delete. */
export const getQuestionErrorKey = (error: unknown, fallback: string): string => {
  const code = (error as { payload?: { code?: number } } | null)?.payload?.code;
  return (code !== undefined && QUESTION_ERROR_KEY[code]) || fallback;
};
