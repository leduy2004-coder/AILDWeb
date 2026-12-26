import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  AdminAssessmentApi,
  ADMIN_ASSESSMENT_QUERY_KEYS,
} from '../admin-assessment.api';

/** Admin: grade again an interview the AI could not grade (status PENDING_REVIEW). */
export function useRegradeAssessment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => AdminAssessmentApi.regradeAssessment(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ADMIN_ASSESSMENT_QUERY_KEYS.all,
      });
    },
  });
}
