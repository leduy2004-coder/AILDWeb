import { z } from 'zod';

/** Every multiple-choice question has exactly this many options (same rule as the backend). */
export const OPTION_COUNT = 4;

export const emptyOptions = () =>
  Array.from({ length: OPTION_COUNT }, (_, i) => ({ content: '', isCorrect: false, displayOrder: i + 1 }));

export const getQuestionSchema = (t: (key: string, options?: any) => string) => {
  return z.object({
    content: z.string().optional(),
    domainId: z.number({ message: t('form.validation.domainRequired') }),
    levelId: z.number({ message: t('form.validation.levelRequired') }),
    type: z.enum(['MULTIPLE_CHOICE']),
    status: z.string(),
    options: z.array(
      z.object({
        id: z.number().optional(),
        content: z.string().optional(),
        isCorrect: z.boolean(),
        displayOrder: z.number()
      })
    ).optional(),
    correctOptionIndex: z.number().nullable().optional(),
    difficultyIndex: z.number()
      .min(0, { message: t('form.validation.difficultyMinMax') })
      .max(1, { message: t('form.validation.difficultyMinMax') })
      .nullable()
      .optional(),
  }).superRefine((data, ctx) => {
    if (data.status === 'PUBLISHED') {
      if (!data.content || data.content.trim() === '') {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: t('form.validation.contentRequired'), path: ['content'] });
      }
      if (data.difficultyIndex === null || data.difficultyIndex === undefined) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: t('form.validation.difficultyRequired'), path: ['difficultyIndex'] });
      }
      if (!data.options || data.options.length !== OPTION_COUNT) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: t('form.validation.optionsRequired'), path: ['options'] });
      } else {
        data.options.forEach((opt, idx) => {
          if (!opt.content || opt.content.trim() === '') {
            ctx.addIssue({ code: z.ZodIssueCode.custom, message: t('form.validation.contentRequired'), path: ['options', idx, 'content'] });
          }
        });
      }
      if (data.correctOptionIndex === null || data.correctOptionIndex === undefined) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: t('form.validation.oneCorrectRequired'), path: ['correctOptionIndex'] });
      }
    }
  });
};

// Dummy schema for type inference
const dummySchema = getQuestionSchema((key) => key);
export type QuestionFormValues = z.infer<typeof dummySchema>;
