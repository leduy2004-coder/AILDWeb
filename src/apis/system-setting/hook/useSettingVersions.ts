import { useQuery } from '@tanstack/react-query';
import { SystemSettingApi } from '../system-setting.api';

/** All versions, newest first. Fetched only while `enabled` (e.g. the history dialog is open). */
export function useSettingVersions(enabled = true) {
  return useQuery({
    queryKey: ['system-settings', 'versions'],
    queryFn: () => SystemSettingApi.getSettingVersions(),
    enabled,
  });
}

/** One version; nothing is fetched while `version` is null. A version never changes once saved. */
export function useSettingVersion(version: number | null) {
  return useQuery({
    queryKey: ['system-settings', 'versions', version],
    queryFn: () => SystemSettingApi.getSettingVersion(version as number),
    enabled: version != null,
    staleTime: Infinity,
  });
}
