import http from '@/lib/http';
import { IApiResponse, IPageResponse } from '@/types/shared';
import { API_PREFIX } from '@/apis/constants/api.constant';
import { IQuestion, IQuestionFilter, IQuestionRequest, IAIGenerateQuestionRequest, IDuplicateCheck } from '@/types/admin/question.type';

export const QUESTION_QUERY_KEYS = {
  all: ['questions'] as const,
  list: (filter: IQuestionFilter) => ['questions', filter] as const,
  detail: (id: number) => ['questions', id] as const,
};

export async function getQuestions(filter: IQuestionFilter): Promise<IApiResponse<IPageResponse<IQuestion>>> {
  const queryParams = new URLSearchParams();
  Object.entries(filter).forEach(([key, value]) => {
    if (value !== null && value !== undefined && value !== '') {
      queryParams.append(key, value.toString());
    }
  });

  const { payload } = await http.get<IApiResponse<IPageResponse<IQuestion>>>(
    `${API_PREFIX.AILD_ADMIN}/questions?${queryParams.toString()}`
  );
  return payload;
}

export async function getQuestion(id: number): Promise<IApiResponse<IQuestion>> {
  const { payload } = await http.get<IApiResponse<IQuestion>>(`${API_PREFIX.AILD_ADMIN}/questions/${id}`);
  return payload;
}

export async function createQuestion(data: IQuestionRequest): Promise<IApiResponse<IQuestion>> {
  const { payload } = await http.post<IApiResponse<IQuestion>>(`${API_PREFIX.AILD_ADMIN}/questions`, data);
  return payload;
}

export async function updateQuestion(id: number, data: IQuestionRequest): Promise<IApiResponse<IQuestion>> {
  const { payload } = await http.put<IApiResponse<IQuestion>>(`${API_PREFIX.AILD_ADMIN}/questions/${id}`, data);
  return payload;
}

export async function deleteQuestion(id: number): Promise<IApiResponse<void>> {
  const { payload } = await http.delete<IApiResponse<void>>(`${API_PREFIX.AILD_ADMIN}/questions/${id}`);
  return payload;
}

export async function deleteQuestions(ids: number[]): Promise<IApiResponse<void>> {
  const { payload } = await http.delete<IApiResponse<void>>(`${API_PREFIX.AILD_ADMIN}/questions/bulk`, ids);
  return payload;
}

export async function generateQuestionAI(data: IAIGenerateQuestionRequest): Promise<IApiResponse<any>> {
  const { payload } = await http.post<IApiResponse<any>>(`${API_PREFIX.AILD_ADMIN}/questions/generate-ai`, data);
  return payload;
}

export async function syncDifficulty(): Promise<IApiResponse<string>> {
  const { payload } = await http.post<IApiResponse<string>>(`${API_PREFIX.AILD_ADMIN}/questions/sync-difficulty`);
  return payload;
}

export async function triggerMLTrain(): Promise<IApiResponse<any>> {
  const { payload } = await http.post<IApiResponse<any>>(`${API_PREFIX.AILD_ADMIN}/questions/trigger-ml-train`);
  return payload;
}

export async function predictDifficulty(data: IQuestionRequest): Promise<IApiResponse<any>> {
  const { payload } = await http.post<IApiResponse<any>>(`${API_PREFIX.AILD_ADMIN}/questions/predict-difficulty`, data);
  return payload;
}

export async function checkDuplicate(data: IQuestionRequest): Promise<IApiResponse<IDuplicateCheck>> {
  const { payload } = await http.post<IApiResponse<IDuplicateCheck>>(`${API_PREFIX.AILD_ADMIN}/questions/check-duplicate`, data);
  return payload;
}

export const QuestionApi = {
  getQuestions,
  getQuestion,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  generateQuestionAI,
  syncDifficulty,
  predictDifficulty,
  checkDuplicate,
  triggerMLTrain,
};

