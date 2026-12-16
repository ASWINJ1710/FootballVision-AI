import { apiClient, normalizeApiError } from './client';
import type { HealthResponse } from '../types';

export async function checkBackendHealth(): Promise<HealthResponse> {
  const start = performance.now();
  try {
    const response = await apiClient.get<{
      status?: string;
      service?: string;
      version?: string;
      message?: string;
    }>('/health/');
    const latencyMs = Math.round(performance.now() - start);
    return {
      status: 'healthy',
      service: response.data?.service ?? 'FootballVision-AI Django API',
      version: response.data?.version,
      latencyMs,
      message: response.data?.message ?? 'Connected to Django REST backend',
      checkedAt: new Date().toISOString(),
    };
  } catch (err) {
    const info = normalizeApiError(err);
    const latencyMs = Math.round(performance.now() - start);
    if (info.status === 404) {
      return {
        status: 'unconfigured',
        latencyMs,
        message: 'Django responded, but /api/health/ is not yet implemented (404)',
        checkedAt: new Date().toISOString(),
      };
    }
    return {
      status: 'offline',
      latencyMs,
      message: info.message,
      checkedAt: new Date().toISOString(),
    };
  }
}
