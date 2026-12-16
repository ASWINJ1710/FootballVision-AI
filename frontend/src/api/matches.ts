import { apiClient, normalizeApiError } from './client';
import type { Match } from '../types';

export interface MatchesResult {
  matches: Match[];
  isLive: boolean;
  error?: string;
}

export async function fetchMatches(): Promise<MatchesResult> {
  try {
    const response = await apiClient.get<Match[]>('/matches/');
    return {
      matches: Array.isArray(response.data) ? response.data : [],
      isLive: true,
    };
  } catch (err) {
    const info = normalizeApiError(err);
    return {
      matches: [],
      isLive: false,
      error: info.message,
    };
  }
}

export async function createMatch(
  payload: Omit<Match, 'id' | 'status' | 'source'>
): Promise<{ match?: Match; error?: string }> {
  try {
    const response = await apiClient.post<Match>('/matches/', payload);
    return { match: response.data };
  } catch (err) {
    return { error: normalizeApiError(err).message };
  }
}

export async function updateMatch(
  id: string,
  payload: Partial<Match>
): Promise<{ match?: Match; error?: string }> {
  try {
    const response = await apiClient.patch<Match>(`/matches/${id}/`, payload);
    return { match: response.data };
  } catch (err) {
    return { error: normalizeApiError(err).message };
  }
}
