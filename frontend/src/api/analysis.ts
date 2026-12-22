import { apiClient, normalizeApiError } from './client';
import type { AnalysisConfig } from '../types';

export interface LiveAnalysisJob {
  id: string;
  match: string;
  match_title?: string;
  video: string | null;
  video_filename?: string;
  status: 'pending' | 'queued' | 'processing' | 'encoding' | 'completed' | 'failed';
  progress: number;
  frames_processed: number;
  total_frames: number;
  current_stage: string;
  config: Record<string, unknown>;
  summary: {
    device?: string;
    gpu_name?: string;
    frames_processed?: number;
    total_frames?: number;
    processing_fps?: number;
    elapsed_seconds?: number;
    unique_players?: number;
    unique_goalkeepers?: number;
    unique_referees?: number;
    ball_detections?: number;
    pitch_segmentation_used?: boolean;
    pitch_filtered_detections?: number;
    player_model_classes?: Record<string, string>;
    output_file_size_bytes?: number;
    team_colors?: {
      team_A?: string;
      team_B?: string;
    };
    possession?: {
      team_A_pct: number | null;
      team_B_pct: number | null;
      team_A_frames: number;
      team_B_frames: number;
      total_possessed_frames: number;
    };
    score?: {
      team_A: number;
      team_B: number;
    };
    goal_events?: Array<{
      frame_number: number;
      timestamp_sec: number;
      team: string;
      scorer_player_id: string | null;
      side: 'left' | 'right';
      ball_speed_px_per_sec: number;
      method: string;
    }>;
    player_stats?: Array<{
      player_id: string;
      team: string;
      role: string;
      ball_touches: number;
      frames_tracked: number;
      color_hex: string;
    }>;
  };
  annotated_video_url: string | null;
  live_preview_url: string | null;
  error_message: string;
  started_at: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface UploadVideoParams {
  file: File;
  config: Partial<AnalysisConfig> & {
    show_pitch_boundary?: boolean;
    show_ball_trajectory?: boolean;
    frame_stride?: number;
  };
  onProgress?: (pct: number) => void;
}

export async function uploadMatchVideo({
  file,
  config,
  onProgress,
}: UploadVideoParams): Promise<{ job?: LiveAnalysisJob; error?: string }> {
  const formData = new FormData();
  formData.append('video', file);
  formData.append('config', JSON.stringify(config));

  try {
    const response = await apiClient.post<LiveAnalysisJob>('/analysis/upload/', formData, {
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
  jobs: LiveAnalysisJob[];
  isLive: boolean;
  error?: string;
}> {
  try {
    const response = await apiClient.get<LiveAnalysisJob[]>('/analysis/jobs/');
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

export async function fetchAnalysisJob(jobId: string): Promise<{
  job?: LiveAnalysisJob;
  error?: string;
}> {
  try {
    const response = await apiClient.get<LiveAnalysisJob>(`/analysis/jobs/${jobId}/`);
    return { job: response.data };
  } catch (err) {
    return { error: normalizeApiError(err).message };
  }
}

export async function rerunAnalysisJob(jobId: string): Promise<{
  job?: LiveAnalysisJob;
  error?: string;
}> {
  try {
    const response = await apiClient.post<LiveAnalysisJob>(`/analysis/jobs/${jobId}/process/`);
    return { job: response.data };
  } catch (err) {
    return { error: normalizeApiError(err).message };
  }
}
