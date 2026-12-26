import http from '@/lib/http';
import { IApiResponse } from '@/types/shared';
import { API_PREFIX } from '@/apis/constants/api.constant';
import { IDomain, IDomainRequest, ILevel, ILevelRequest } from '@/types/admin/config.type';

export const CONFIG_QUERY_KEYS = {
  domains: ['config-domains'] as const,
  levels: ['config-levels'] as const,
};

// ===== Domains =====
export async function getDomains(): Promise<IApiResponse<IDomain[]>> {
  const { payload } = await http.get<IApiResponse<IDomain[]>>(`${API_PREFIX.AILD_ADMIN}/configs/domains`);
  return payload;
}

export async function updateDomain(id: number, data: IDomainRequest): Promise<IApiResponse<IDomain>> {
  const { payload } = await http.put<IApiResponse<IDomain>>(`${API_PREFIX.AILD_ADMIN}/configs/domains/${id}`, data);
  return payload;
}

// ===== Levels =====
export async function getLevels(): Promise<IApiResponse<ILevel[]>> {
  const { payload } = await http.get<IApiResponse<ILevel[]>>(`${API_PREFIX.AILD_ADMIN}/configs/levels`);
  return payload;
}

export async function updateLevel(id: number, data: ILevelRequest): Promise<IApiResponse<ILevel>> {
  const { payload } = await http.put<IApiResponse<ILevel>>(`${API_PREFIX.AILD_ADMIN}/configs/levels/${id}`, data);
  return payload;
}

export const ConfigApi = {
  getDomains,
  updateDomain,
  getLevels,
  updateLevel,
};
