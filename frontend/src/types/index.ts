export type DataSourceMode = 'live' | 'demo';

export interface HealthResponse {
  status: 'healthy' | 'offline' | 'unconfigured';
  service?: string;
  version?: string;
  latencyMs?: number;
  message: string;
  checkedAt: string;
}

export type MatchStatus = 'completed' | 'processing' | 'queued' | 'pending' | 'failed';

export interface TeamInfo {
  name: string;
  shortName: string;
  primaryColor: string;
  formation: string;
  score: number;
}

export interface Match {
  id: string;
  title: string;
  competition: string;
  venue: string;
  matchDate: string;
  durationMinutes: number;
  homeTeam: TeamInfo;
  awayTeam: TeamInfo;
  status: MatchStatus;
  videoFilename?: string;
  playersDetected?: number;
  possessionHome?: number;
  possessionAway?: number;
  source: DataSourceMode;
}

export interface AnalysisConfig {
  playerDetection: boolean;
  ballTracking: boolean;
  playerReId: boolean;
  teamClassification: boolean;
  poseEstimation: boolean;
  actionRecognition: boolean;
  tacticalFormation: boolean;
  offsideEstimation: boolean;
  confidenceThreshold: number;
}

export interface AnalysisEvent {
  id: string;
  timestampSec: number;
  minuteLabel: string;
  type: 'goal' | 'shot' | 'pass_sequence' | 'turnover' | 'offside' | 'save' | 'pressing';
  team: 'home' | 'away';
  label: string;
  confidence: number;
}

export interface DetectionBox {
  trackId: number;
  team: 'home' | 'away' | 'referee' | 'ball';
  label: string;
  xPct: number;
  yPct: number;
  wPct: number;
  hPct: number;
  speedKmh?: number;
  confidence: number;
}

export interface AnalysisJob {
  id: string;
  matchId: string;
  matchTitle: string;
  status: MatchStatus;
  progressPct: number;
  currentStage: string;
  fpsProcessed: number;
  startedAt: string;
  events: AnalysisEvent[];
  source: DataSourceMode;
}

export interface PlayerMetric {
  id: string;
  trackId: number;
  name: string;
  number: number;
  team: 'home' | 'away';
  teamName: string;
  role: 'GK' | 'CB' | 'FB' | 'CM' | 'AM' | 'W' | 'ST';
  topSpeedKmh: number;
  avgSpeedKmh: number;
  distanceKm: number;
  sprintCount: number;
  passesCompleted: number;
  passAccuracyPct: number;
  actionsCount: number;
  heatmapZones: number[][]; // 6x4 pitch grid intensity 0..100
  speedTimeline: { minute: string; speed: number }[];
}

export interface TeamAnalyticsSummary {
  team: 'home' | 'away';
  name: string;
  formation: string;
  possessionPct: number;
  passAccuracyPct: number;
  totalPasses: number;
  shotsTotal: number;
  shotsOnTarget: number;
  xg: number;
  ppda: number;
  highTurnovers: number;
  recoveries: number;
  defensiveLineHeightM: number;
  teamWidthM: number;
  compactnessM: number;
  passingNodes: { id: number; label: string; x: number; y: number; touches: number }[];
  passingLinks: { from: number; to: number; count: number }[];
}

export interface UserProfile {
  name: string;
  email: string;
  role: string;
  club: string;
  isDemoSession: boolean;
}
