import { useMutation } from '@tanstack/react-query';
import { checkDuplicate } from '../question.api';
import { IQuestionRequest } from '@/types/admin/question.type';

export const useCheckDuplicate = () => {
  return useMutation({
    mutationFn: (data: IQuestionRequest) => checkDuplicate(data),
  });
};
