import axios, { AxiosError } from 'axios';
import type {
  ExtractResumeResponse,
  HealthResponse,
  ResumeAnalysisResult,
} from '../types/analysis';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.toString().trim() || '/api';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 120_000,
});

export interface ApiErrorDetail {
  message: string;
  code: string;
  status?: number;
}

export function extractApiError(error: unknown): ApiErrorDetail {
  if (axios.isAxiosError(error)) {
    const axiosErr = error as AxiosError<{
      detail?: string | { message?: string; code?: string };
      message?: string;
      code?: string;
    }>;

    if (!axiosErr.response) {
      return {
        message:
          'Unable to reach the CareerLens AI backend server. Ensure FastAPI is running on port 8000.',
        code: 'BACKEND_UNREACHABLE',
      };
    }

    const status = axiosErr.response.status;
    const data = axiosErr.response.data;

    if (data) {
      if (typeof data.detail === 'string') {
        return { message: data.detail, code: data.code || 'API_ERROR', status };
      }
      if (data.detail && typeof data.detail === 'object') {
        return {
          message: data.detail.message || 'Analysis request failed.',
          code: data.detail.code || 'API_ERROR',
          status,
        };
      }
      if (data.message) {
        return { message: data.message, code: data.code || 'API_ERROR', status };
      }
    }

    return {
      message: axiosErr.message || `Request failed with status ${status}.`,
      code: 'HTTP_ERROR',
      status,
    };
  }

  if (error instanceof Error) {
    return { message: error.message, code: 'CLIENT_ERROR' };
  }

  return {
    message: 'An unexpected error occurred while processing your request.',
    code: 'UNKNOWN_ERROR',
  };
}

export async function checkHealth(): Promise<HealthResponse> {
  const response = await apiClient.get<HealthResponse>('/health');
  return response.data;
}

export async function extractResumeText(
  file: File,
  onUploadProgress?: (percent: number) => void
): Promise<ExtractResumeResponse> {
  const formData = new FormData();
  formData.append('file', file);

  const response = await apiClient.post<ExtractResumeResponse>(
    '/resume/extract',
    formData,
    {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (evt) => {
        if (evt.total && onUploadProgress) {
          onUploadProgress(Math.round((evt.loaded * 100) / evt.total));
        }
      },
    }
  );
  return response.data;
}

export async function analyzeResumeFile(
  file: File,
  onUploadProgress?: (percent: number) => void
): Promise<ResumeAnalysisResult> {
  const formData = new FormData();
  formData.append('file', file);

  const response = await apiClient.post<ResumeAnalysisResult>(
    '/resume/analyze',
    formData,
    {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (evt) => {
        if (evt.total && onUploadProgress) {
          onUploadProgress(Math.round((evt.loaded * 100) / evt.total));
        }
      },
    }
  );
  return response.data;
}

export async function downloadCareerReportPdf(
  analysis: ResumeAnalysisResult
): Promise<Blob> {
  const response = await apiClient.post('/report/pdf', analysis, {
    responseType: 'blob',
  });
  return response.data as Blob;
}
