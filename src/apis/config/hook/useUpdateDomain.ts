import { useMutation, useQueryClient } from '@tanstack/react-query';
import { IDomainRequest } from '@/types/admin/config.type';
import { ConfigApi, CONFIG_QUERY_KEYS } from '../config.api';

export function useUpdateDomain() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: IDomainRequest }) => ConfigApi.updateDomain(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CONFIG_QUERY_KEYS.domains });
    },
  });
}
