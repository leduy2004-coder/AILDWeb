import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ILevelRequest } from '@/types/admin/config.type';
import { ConfigApi, CONFIG_QUERY_KEYS } from '../config.api';

export function useUpdateLevel() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: ILevelRequest }) => ConfigApi.updateLevel(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CONFIG_QUERY_KEYS.levels });
    },
  });
}
