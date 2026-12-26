import http from '@/lib/http';
import { IApiResponse } from '@/types/shared';
import { API_PREFIX } from '@/apis/constants/api.constant';
import { ISettingVersion, ISystemSetting, ISystemSettingUpdateRequest } from '@/types/admin/system-setting.type';

export async function getSystemSettings(): Promise<IApiResponse<ISystemSetting[]>> {
  const { payload } = await http.get<IApiResponse<ISystemSetting[]>>(
    `${API_PREFIX.AILD}/admin/system-settings`
  );
  return payload;
}

export async function updateSystemSetting(
  key: string,
  data: ISystemSettingUpdateRequest
): Promise<IApiResponse<ISystemSetting>> {
  const { payload } = await http.put<IApiResponse<ISystemSetting>>(
    `${API_PREFIX.AILD}/admin/system-settings/${key}`,
    data
  );
  return payload;
}

/** Saves the whole form at once: the server makes at most one new settings version. */
export async function updateSystemSettings(
  settings: Record<string, string>
): Promise<IApiResponse<ISystemSetting[]>> {
  const { payload } = await http.put<IApiResponse<ISystemSetting[]>>(
    `${API_PREFIX.AILD}/admin/system-settings`,
    settings
  );
  return payload;
}

export async function getSettingVersions(): Promise<IApiResponse<ISettingVersion[]>> {
  const { payload } = await http.get<IApiResponse<ISettingVersion[]>>(
    `${API_PREFIX.AILD}/admin/system-settings/versions`
  );
  return payload;
}

export async function getSettingVersion(version: number): Promise<IApiResponse<ISettingVersion>> {
  const { payload } = await http.get<IApiResponse<ISettingVersion>>(
    `${API_PREFIX.AILD}/admin/system-settings/versions/${version}`
  );
  return payload;
}

export const SystemSettingApi = {
  getSystemSettings,
  updateSystemSetting,
  updateSystemSettings,
  getSettingVersions,
  getSettingVersion,
};
