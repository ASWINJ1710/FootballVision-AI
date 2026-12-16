import { apiClient, normalizeApiError } from './client';
import type { AnalysisConfig, AnalysisJob } from '../types';

export interface UploadVideoParams {
  file: File;
  matchId: string;
  config: AnalysisConfig;
  onProgress?: (pct: number) => void;
}

export async function uploadMatchVideo({
  file,
  matchId,
  config,
  onProgress,
}: UploadVideoParams): Promise<{ job?: AnalysisJob; error?: string }> {
  const formData = new FormData();
  formData.append('video', file);
  formData.append('match_id', matchId);
  formData.append('config', JSON.stringify(config));

  try {
    const response = await apiClient.post<AnalysisJob>('/analysis/upload/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (evt) => {
        if (evt.total && onProgress) {
          onProgress(Math.round((evt.loaded * 100) / evt.total));
        }
      },
    });
    return { job: response.data };
  } catch (err) {
    return { error: normalizeApiError(err).message };
  }
}

export async function fetchAnalysisJobs(): Promise<{
  jobs: AnalysisJob[];
  isLive: boolean;
  error?: string;
}> {
  try {
    const response = await apiClient.get<AnalysisJob[]>('/analysis/jobs/');
    return {
      jobs: Array.isArray(response.data) ? response.data : [],
      isLive: true,
    };
  } catch (err) {
    return {
      jobs: [],
      isLive: false,
      error: normalizeApiError(err).message,
    };
  }
}
