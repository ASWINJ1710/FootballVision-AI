import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Cpu,
  Download,
  Film,
  Loader2,
  RefreshCw,
  UploadCloud,
} from 'lucide-react';
import {
  fetchAnalysisJob,
  fetchAnalysisJobs,
  rerunAnalysisJob,
  type LiveAnalysisJob,
} from '../api/analysis';

export const AnalysisPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeJobId = searchParams.get('job');

  const [jobs, setJobs] = useState<LiveAnalysisJob[]>([]);
  const [selectedJob, setSelectedJob] = useState<LiveAnalysisJob | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [rerunning, setRerunning] = useState(false);
  const [previewTick, setPreviewTick] = useState(Date.now());

  const loadJobs = async () => {
    const res = await fetchAnalysisJobs();
    if (!res.isLive) {
      setError(res.error || 'Could not connect to Django backend.');
      setLoading(false);
      return;
    }
    setError(null);
    setJobs(res.jobs);

    if (activeJobId) {
      const detail = await fetchAnalysisJob(activeJobId);
      if (detail.job) setSelectedJob(detail.job);
    } else if (res.jobs.length > 0) {
      setSelectedJob(res.jobs[0]);
    } else {
      setSelectedJob(null);
    }
    setLoading(false);
  };

  useEffect(() => {
    void loadJobs();
  }, [activeJobId]);

  // Poll live progress & live annotated preview frame while processing
  useEffect(() => {
    if (!selectedJob) return;
    if (!['queued', 'pending', 'processing', 'encoding'].includes(selectedJob.status)) return;

    const timer = setInterval(async () => {
      const detail = await fetchAnalysisJob(selectedJob.id);
      if (detail.job) {
        setSelectedJob(detail.job);
        setPreviewTick(Date.now());
        setJobs((prev) => prev.map((j) => (j.id === detail.job!.id ? detail.job! : j)));
      }
    }, 1200);
    return () => clearInterval(timer);
  }, [selectedJob?.id, selectedJob?.status]);

  const handleRerun = async (jobId: string) => {
    setRerunning(true);
    const res = await rerunAnalysisJob(jobId);
    setRerunning(false);
    if (res.job) {
      setSelectedJob(res.job);
      setJobs((prev) => prev.map((j) => (j.id === res.job!.id ? res.job! : j)));
    } else {
      setError(res.error || 'Failed to restart analysis.');
    }
  };

  if (loading) {
    return (
      <div className="fv-card rounded-2xl p-10 text-center text-white/70 flex items-center justify-center gap-3">
        <Loader2 className="h-5 w-5 animate-spin text-[#7dfaa8]" />
        Loading video analyses from Django backend...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-ui text-xl font-bold text-white">Video Analysis &amp; Tracking</h1>
          <p className="text-xs text-white/55 mt-0.5">
            Real YOLO detection, ByteTrack tracking, pitch segmentation, and annotated H.264 video output.
          </p>
        </div>
        <Link
          to="/upload"
          className="inline-flex items-center gap-2 rounded-xl bg-[#7dfaa8] px-4 py-2 text-xs font-bold text-[#04170f] hover:bg-[#9ff0e2] transition"
        >
          <UploadCloud className="h-4 w-4" />
          Upload New Video
        </Link>
      </div>

      {error && (
        <div className="flex items-center gap-2.5 rounded-xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {jobs.length === 0 ? (
        <div className="fv-card rounded-2xl p-12 text-center space-y-4">
          <Film className="mx-auto h-10 w-10 text-white/30" />
          <h2 className="font-ui text-base font-bold text-white">No Videos Analyzed Yet</h2>
          <p className="text-xs text-white/55 max-w-md mx-auto">
            Upload any football video to start real player/goalkeeper/referee detection, ball tracking, and pitch segmentation.
          </p>
          <Link
            to="/upload"
            className="inline-flex items-center gap-2 rounded-xl bg-[#7dfaa8] px-5 py-2.5 text-xs font-bold text-[#04170f]"
          >
            <UploadCloud className="h-4 w-4" />
            Upload Video
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Main Stage: Progress + Annotated Video + Real Stats */}
          <div className="lg:col-span-2 space-y-5">
            {selectedJob && (
              <>
                <div className="fv-card rounded-2xl p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="font-ui text-base font-bold text-white">
                        {selectedJob.video_filename || selectedJob.match_title || 'Uploaded Video'}
                      </h2>
                      <p className="text-xs text-white/50 mt-0.5">
                        Job ID: <span className="font-mono">{selectedJob.id}</span> • Stage:{' '}
                        <span className="text-white/80">{selectedJob.current_stage}</span>
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                        selectedJob.status === 'completed'
                          ? 'bg-[#7dfaa8]/15 text-[#7dfaa8] border border-[#7dfaa8]/30'
                          : selectedJob.status === 'failed'
                          ? 'bg-rose-500/15 text-rose-300 border border-rose-400/30'
                          : 'bg-amber-400/15 text-amber-200 border border-amber-400/30'
                      }`}
                    >
                      {selectedJob.status === 'completed' && <CheckCircle2 className="h-3.5 w-3.5" />}
                      {['processing', 'queued', 'encoding'].includes(selectedJob.status) && (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      )}
                      {selectedJob.status === 'failed' && <AlertCircle className="h-3.5 w-3.5" />}
                      {selectedJob.status.toUpperCase()}
                    </span>
                  </div>

                  {/* Live Progress Bar */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs text-white/70">
                      <span>
                        Frames processed: {selectedJob.frames_processed} / {selectedJob.total_frames || '?'}
                      </span>
                      <span className="font-mono text-[#7dfaa8]">{Math.round(selectedJob.progress)}%</span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full bg-[#7dfaa8] transition-all duration-300"
                        style={{ width: `${Math.min(100, selectedJob.progress)}%` }}
                      />
                    </div>
                  </div>

                  {/* Error + Retry */}
                  {selectedJob.status === 'failed' && (
                    <div className="rounded-xl border border-rose-400/30 bg-rose-500/10 p-4 text-xs text-rose-200 space-y-3">
                      <p className="font-semibold">Processing failed:</p>
                      <p className="font-mono text-[11px] break-all">{selectedJob.error_message}</p>
                      <button
                        type="button"
                        disabled={rerunning}
                        onClick={() => void handleRerun(selectedJob.id)}
                        className="inline-flex items-center gap-2 rounded-lg bg-white/15 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/25"
                      >
                        <RefreshCw className={`h-3.5 w-3.5 ${rerunning ? 'animate-spin' : ''}`} />
                        Retry Analysis
                      </button>
                    </div>
                  )}

                  {/* LIVE Detection & Tracking Preview Monitor while processing */}
                  {['processing', 'encoding', 'queued'].includes(selectedJob.status) &&
                    selectedJob.live_preview_url && (
                      <div className="relative overflow-hidden rounded-xl border border-[#7dfaa8]/40 bg-black">
                        <div className="absolute top-3 left-3 z-10 flex items-center gap-2 rounded-full bg-black/75 backdrop-blur px-3 py-1 text-[11px] font-bold text-[#7dfaa8] border border-[#7dfaa8]/40">
                          <span className="h-2 w-2 rounded-full bg-[#7dfaa8] animate-pulse" />
                          LIVE TRACKING
                          {selectedJob.summary?.processing_fps
                            ? ` • ${selectedJob.summary.processing_fps} FPS`
                            : ''}
                        </div>
                        <div className="absolute bottom-3 left-3 right-3 z-10 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-black/70 backdrop-blur px-3 py-1.5 text-[11px] text-white/90 border border-white/10">
                          <span>
                            Players: <strong className="text-[#7dfaa8]">{selectedJob.summary?.unique_players ?? 0}</strong> • GK:{' '}
                            <strong className="text-teal-300">{selectedJob.summary?.unique_goalkeepers ?? 0}</strong> • Ref:{' '}
                            <strong>{selectedJob.summary?.unique_referees ?? 0}</strong> • Ball:{' '}
                            <strong className="text-amber-300">{selectedJob.summary?.ball_detections ?? 0}</strong>
                          </span>
                          {selectedJob.summary?.score && (
                            <span className="font-mono font-bold text-[#7dfaa8]">
                              A {selectedJob.summary.score.team_A} — {selectedJob.summary.score.team_B} B
                            </span>
                          )}
                        </div>
                        <img
                          src={`${selectedJob.live_preview_url}?t=${previewTick}`}
                          alt="Live detection and tracking annotation frame"
                          className="w-full aspect-video object-contain block"
                        />
                      </div>
                    )}

                  {/* REAL Annotated H.264 Video Player */}
                  {selectedJob.status === 'completed' && selectedJob.annotated_video_url && (
                    <div className="space-y-3">
                      <video
                        id="annotated-video-player"
                        key={selectedJob.annotated_video_url}
                        src={selectedJob.annotated_video_url}
                        controls
                        className="w-full rounded-xl bg-black border border-white/15 aspect-video"
                      />
                      <div className="flex justify-end">
                        <a
                          href={selectedJob.annotated_video_url}
                          download
                          className="inline-flex items-center gap-2 rounded-xl border border-[#7dfaa8]/30 bg-[#7dfaa8]/10 px-4 py-2 text-xs font-semibold text-[#7dfaa8] hover:bg-[#7dfaa8]/20"
                        >
                          <Download className="h-4 w-4" />
                          Download Annotated MP4
                        </a>
                      </div>
                    </div>
                  )}
                </div>

                {/* LIVE & Completed Scoreboard, Possession, Stats & Ball Touches */}
                {selectedJob.summary &&
                  ['processing', 'encoding', 'completed'].includes(selectedJob.status) && (
                    <>
                      {/* Real-time Scoreboard & Goal Moments */}
                      {selectedJob.summary.score && (
                        <div className="fv-card rounded-2xl p-5 space-y-4">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="font-ui text-sm font-bold text-white flex items-center gap-2">
                              {selectedJob.status !== 'completed' && (
                                <span className="h-2 w-2 rounded-full bg-[#7dfaa8] animate-pulse" />
                              )}
                              Score &amp; Goal Analysis{' '}
                              {selectedJob.status !== 'completed' ? '(LIVE)' : '(Estimated)'}
                            </h3>
                            <span className="text-[11px] text-amber-300/80">
                              Heuristic goal-zone detection — verify on video
                            </span>
                          </div>
                          <div className="grid grid-cols-3 items-center text-center rounded-xl bg-white/[0.04] p-4">
                            <div className="flex items-center justify-center gap-2 text-sm font-semibold text-white">
                              <span
                                className="h-3.5 w-3.5 rounded-full border border-white/40"
                                style={{ backgroundColor: selectedJob.summary.team_colors?.team_A || '#28A0FF' }}
                              />
                              Team A
                            </div>
                            <div className="font-mono text-2xl font-bold text-[#7dfaa8]">
                              {selectedJob.summary.score.team_A} — {selectedJob.summary.score.team_B}
                            </div>
                            <div className="flex items-center justify-center gap-2 text-sm font-semibold text-white">
                              Team B
                              <span
                                className="h-3.5 w-3.5 rounded-full border border-white/40"
                                style={{ backgroundColor: selectedJob.summary.team_colors?.team_B || '#F54B3C' }}
                              />
                            </div>
                          </div>

                          {/* Live Ball Possession Bar */}
                          {selectedJob.summary.possession &&
                            selectedJob.summary.possession.total_possessed_frames > 0 && (
                              <div className="space-y-1.5">
                                <div className="flex justify-between text-xs text-white/80 font-semibold">
                                  <span>Team A: {selectedJob.summary.possession.team_A_pct ?? 0}%</span>
                                  <span className="text-white/50 text-[11px]">Ball Possession</span>
                                  <span>Team B: {selectedJob.summary.possession.team_B_pct ?? 0}%</span>
                                </div>
                                <div className="h-3 w-full overflow-hidden rounded-full bg-white/10 flex">
                                  <div
                                    className="transition-all duration-300"
                                    style={{
                                      width: `${selectedJob.summary.possession.team_A_pct ?? 0}%`,
                                      backgroundColor: selectedJob.summary.team_colors?.team_A || '#28A0FF',
                                    }}
                                  />
                                  <div
                                    className="transition-all duration-300"
                                    style={{
                                      width: `${selectedJob.summary.possession.team_B_pct ?? 0}%`,
                                      backgroundColor: selectedJob.summary.team_colors?.team_B || '#F54B3C',
                                    }}
                                  />
                                </div>
                              </div>
                            )}

                          {selectedJob.summary.goal_events && selectedJob.summary.goal_events.length > 0 ? (
                            <div className="space-y-2">
                              {selectedJob.summary.goal_events.map((g, idx) => (
                                <button
                                  key={idx}
                                  type="button"
                                  onClick={() => {
                                    const el = document.getElementById('annotated-video-player') as HTMLVideoElement | null;
                                    if (el) {
                                      el.currentTime = Math.max(0, g.timestamp_sec - 2);
                                      void el.play();
                                    }
                                  }}
                                  className="w-full flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-xs hover:border-[#7dfaa8]/40 transition"
                                >
                                  <span className="font-semibold text-white">
                                    Goal Candidate #{idx + 1} • {g.team === 'team_A' ? 'Team A' : 'Team B'} ({g.scorer_player_id || 'Unknown'})
                                  </span>
                                  <span className="font-mono text-[#7dfaa8]">
                                    {Math.floor(g.timestamp_sec / 60)}:{String(Math.floor(g.timestamp_sec % 60)).padStart(2, '0')} ({g.side})
                                  </span>
                                </button>
                              ))}
                            </div>
                          ) : (
                            <p className="text-xs text-white/50">
                              No high-speed goal-zone entries detected yet.
                            </p>
                          )}
                        </div>
                      )}

                      {/* Live CV Summary Stats */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <div className="fv-card rounded-xl p-4">
                          <p className="text-[11px] text-white/50">Players Tracked</p>
                          <p className="text-xl font-bold text-[#7dfaa8] mt-1">
                            {selectedJob.summary.unique_players ?? 0}
                          </p>
                        </div>
                        <div className="fv-card rounded-xl p-4">
                          <p className="text-[11px] text-white/50">Goalkeepers</p>
                          <p className="text-xl font-bold text-teal-300 mt-1">
                            {selectedJob.summary.unique_goalkeepers ?? 0}
                          </p>
                        </div>
                        <div className="fv-card rounded-xl p-4">
                          <p className="text-[11px] text-white/50">Referees</p>
                          <p className="text-xl font-bold text-white mt-1">
                            {selectedJob.summary.unique_referees ?? 0}
                          </p>
                        </div>
                        <div className="fv-card rounded-xl p-4">
                          <p className="text-[11px] text-white/50">Ball Detections</p>
                          <p className="text-xl font-bold text-amber-300 mt-1">
                            {selectedJob.summary.ball_detections ?? 0}
                          </p>
                        </div>
                        <div className="fv-card rounded-xl p-4 col-span-2">
                          <p className="text-[11px] text-white/50 flex items-center gap-1.5">
                            <Cpu className="h-3.5 w-3.5" /> Compute Device &amp; Speed
                          </p>
                          <p className="text-sm font-semibold text-white mt-1">
                            {selectedJob.summary.gpu_name || selectedJob.summary.device || 'cpu'} •{' '}
                            {selectedJob.summary.processing_fps ?? 0} FPS
                          </p>
                        </div>
                        <div className="fv-card rounded-xl p-4 col-span-2">
                          <p className="text-[11px] text-white/50">Pitch Segmentation</p>
                          <p className="text-sm font-semibold text-white mt-1">
                            {selectedJob.summary.pitch_segmentation_used
                              ? `Active (${selectedJob.summary.pitch_filtered_detections ?? 0} outside detections filtered)`
                              : 'Not used'}
                          </p>
                        </div>
                      </div>

                      {/* Live Ball Touches by Player ID */}
                      {selectedJob.summary.player_stats && selectedJob.summary.player_stats.length > 0 && (
                        <div className="fv-card rounded-2xl p-5 space-y-3">
                          <h3 className="font-ui text-sm font-bold text-white">
                            Ball Touches by Player ID {selectedJob.status !== 'completed' ? '(Updating Live)' : ''}
                          </h3>
                          <div className="overflow-x-auto max-h-64 overflow-y-auto">
                            <table className="w-full text-left text-xs">
                              <thead className="text-white/45 border-b border-white/10">
                                <tr>
                                  <th className="py-2 pr-4">Player ID</th>
                                  <th className="py-2 pr-4">Team</th>
                                  <th className="py-2 pr-4">Role</th>
                                  <th className="py-2 pr-4">Touches</th>
                                  <th className="py-2">Frames</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-white/5 text-white/85">
                                {selectedJob.summary.player_stats.slice(0, 15).map((p) => (
                                  <tr key={p.player_id}>
                                    <td className="py-2 pr-4 font-mono font-semibold flex items-center gap-2">
                                      <span
                                        className="inline-block h-2.5 w-2.5 rounded-full border border-white/30"
                                        style={{ backgroundColor: p.color_hex }}
                                      />
                                      {p.player_id}
                                    </td>
                                    <td className="py-2 pr-4">
                                      {p.team === 'team_A' ? 'Team A' : p.team === 'team_B' ? 'Team B' : p.team}
                                    </td>
                                    <td className="py-2 pr-4 capitalize">{p.role}</td>
                                    <td className="py-2 pr-4 font-bold text-amber-300">{p.ball_touches}</td>
                                    <td className="py-2 font-mono text-white/60">{p.frames_tracked}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )}
                    </>
                  )}
              </>
            )}
          </div>

          {/* Sidebar: All Uploaded Video Jobs */}
          <div className="fv-card rounded-2xl p-5 space-y-3 h-fit">
            <h3 className="font-ui text-xs font-bold uppercase tracking-wider text-white/55">
              Recent Video Analyses ({jobs.length})
            </h3>
            <div className="space-y-2">
              {jobs.map((j) => {
                const isActive = selectedJob?.id === j.id;
                return (
                  <button
                    key={j.id}
                    type="button"
                    onClick={() => {
                      setSelectedJob(j);
                      setSearchParams({ job: j.id });
                    }}
                    className={`w-full text-left rounded-xl border p-3 transition ${
                      isActive
                        ? 'border-[#7dfaa8]/50 bg-[#7dfaa8]/10'
                        : 'border-white/10 bg-white/[0.03] hover:border-white/25'
                    }`}
                  >
                    <p className="text-xs font-semibold text-white truncate">
                      {j.video_filename || j.match_title || 'Uploaded Video'}
                    </p>
                    <div className="flex items-center justify-between mt-1 text-[11px] text-white/55">
                      <span>{j.status}</span>
                      <span className="font-mono">{Math.round(j.progress)}%</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
