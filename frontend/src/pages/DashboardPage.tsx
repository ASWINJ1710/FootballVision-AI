import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  CheckCircle2,
  Cpu,
  Film,
  Loader2,
  Play,
  UploadCloud,
} from 'lucide-react';
import { checkBackendHealth } from '../api/health';
import { fetchAnalysisJobs, type LiveAnalysisJob } from '../api/analysis';

export const DashboardPage: React.FC = () => {
  const [jobs, setJobs] = useState<LiveAnalysisJob[]>([]);
  const [backendOk, setBackendOk] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function load() {
      const [hRes, jRes] = await Promise.all([
        checkBackendHealth(),
        fetchAnalysisJobs(),
      ]);
      if (!mounted) return;
      setBackendOk(hRes.status === 'healthy');
      setJobs(jRes.isLive ? jRes.jobs : []);
      setLoading(false);
    }
    void load();
    return () => {
      mounted = false;
    };
  }, []);

  const completed = jobs.filter((j) => j.status === 'completed');
  const totalPlayers = completed.reduce((acc, j) => acc + (j.summary?.unique_players ?? 0), 0);
  const totalBall = completed.reduce((acc, j) => acc + (j.summary?.ball_detections ?? 0), 0);
  const avgFps =
    completed.length > 0
      ? (
          completed.reduce((acc, j) => acc + (j.summary?.processing_fps ?? 0), 0) /
          completed.length
        ).toFixed(1)
      : '—';

  if (loading) {
    return (
      <div className="fv-card rounded-2xl p-10 flex items-center justify-center gap-3 text-white/70">
        <Loader2 className="h-5 w-5 animate-spin text-[#7dfaa8]" />
        Loading analyzed data...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-ui text-2xl font-bold text-white">FootballVision-AI Dashboard</h1>
          <p className="text-xs text-white/55 mt-1">
            Live analyzed data only — no pre-recorded or demo matches.{' '}
            <span className={backendOk ? 'text-[#7dfaa8]' : 'text-rose-300'}>
              {backendOk ? 'Backend Online' : 'Backend Offline'}
            </span>
          </p>
        </div>
        <Link
          to="/upload"
          className="inline-flex items-center gap-2 rounded-xl bg-[#7dfaa8] px-5 py-2.5 text-xs font-bold text-[#04170f] hover:bg-[#9ff0e2] transition"
        >
          <UploadCloud className="h-4 w-4" />
          Upload Video
        </Link>
      </div>

      {/* Real KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="fv-card rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-white/55">
            <span>Completed Analyses</span>
            <CheckCircle2 className="h-4 w-4 text-[#7dfaa8]" />
          </div>
          <p className="text-2xl font-bold text-white mt-2">{completed.length}</p>
        </div>
        <div className="fv-card rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-white/55">
            <span>Total Players Tracked</span>
            <Activity className="h-4 w-4 text-sky-400" />
          </div>
          <p className="text-2xl font-bold text-white mt-2">{totalPlayers}</p>
        </div>
        <div className="fv-card rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-white/55">
            <span>Ball Detections</span>
            <Film className="h-4 w-4 text-amber-300" />
          </div>
          <p className="text-2xl font-bold text-white mt-2">{totalBall}</p>
        </div>
        <div className="fv-card rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-white/55">
            <span>Avg Processing Speed</span>
            <Cpu className="h-4 w-4 text-teal-300" />
          </div>
          <p className="text-2xl font-bold text-white mt-2">{avgFps} FPS</p>
        </div>
      </div>

      {/* Real Analyzed Videos Table */}
      <div className="fv-card rounded-2xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-ui text-sm font-bold text-white">Analyzed Videos</h2>
          <Link to="/analysis" className="text-xs text-[#7dfaa8] hover:underline">
            Open Analysis Workspace
          </Link>
        </div>

        {jobs.length === 0 ? (
          <div className="py-12 text-center space-y-3">
            <Film className="mx-auto h-9 w-9 text-white/25" />
            <p className="text-sm text-white/70 font-medium">No analyzed videos yet</p>
            <p className="text-xs text-white/45">
              Upload a football video to run YOLO detection, ByteTrack tracking, and pitch segmentation.
            </p>
            <Link
              to="/upload"
              className="inline-flex items-center gap-2 rounded-xl bg-[#7dfaa8] px-4 py-2 text-xs font-bold text-[#04170f]"
            >
              <Play className="h-3.5 w-3.5" />
              Upload First Video
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-white/45 border-b border-white/10">
                <tr>
                  <th className="py-2.5 pr-4">Video</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5 pr-4">Progress</th>
                  <th className="py-2.5 pr-4">Players</th>
                  <th className="py-2.5 pr-4">Ball</th>
                  <th className="py-2.5 pr-4">FPS</th>
                  <th className="py-2.5">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-white/85">
                {jobs.map((j) => (
                  <tr key={j.id}>
                    <td className="py-3 pr-4 font-medium">{j.video_filename || j.match_title || 'Uploaded Video'}</td>
                    <td className="py-3 pr-4 uppercase text-[11px]">{j.status}</td>
                    <td className="py-3 pr-4 font-mono">{Math.round(j.progress)}%</td>
                    <td className="py-3 pr-4">{j.summary?.unique_players ?? '—'}</td>
                    <td className="py-3 pr-4">{j.summary?.ball_detections ?? '—'}</td>
                    <td className="py-3 pr-4">{j.summary?.processing_fps ?? '—'}</td>
                    <td className="py-3">
                      <Link
                        to={`/analysis?job=${j.id}`}
                        className="text-[#7dfaa8] font-semibold hover:underline"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
