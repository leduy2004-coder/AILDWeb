export interface ISystemSetting {
  settingKey: string;
  settingValue: string;
  description: string;
}

export interface ISystemSettingUpdateRequest {
  settingValue: string;
}

/** One row of system_setting_histories, grouped: the full settings of a version. Newest first. */
export interface ISettingVersion {
  version: number;
  createdBy: string | null;
  createdDate: string | null;
  values: Record<string, string>;
  /** Keys changed against the previous version; empty for version 1. */
  changedKeys: string[];
}
