import { z } from 'zod';
import { TFunction } from 'i18next';

export const getDomainSchema = (t: TFunction) =>
  z.object({
    name: z.string().trim().max(100, t('validation.nameTooLong', { max: 100 })).min(1, t('validation.nameRequired', 'Vui lòng nhập tên')),
    description: z.string().optional(),
  });

export type DomainFormValues = z.infer<ReturnType<typeof getDomainSchema>>;

export const getLevelSchema = (t: TFunction) =>
  z.object({
    name: z.string().trim().max(50, t('validation.nameTooLong', { max: 50 })).min(1, t('validation.nameRequired', 'Vui lòng nhập tên')),
  });

export type LevelFormValues = z.infer<ReturnType<typeof getLevelSchema>>;
