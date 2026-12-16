import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowUpRight,
  Cpu,
  Film,
  Gauge,
  Trophy,
  UploadCloud,
  Users,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { fetchMatches } from '../api/matches';
import { fetchAnalysisJobs } from '../api/analysis';
import { checkBackendHealth } from '../api/health';
import { DEMO_ANALYSIS_JOBS, DEMO_MATCHES } from '../data/demoData';
import type { AnalysisJob, HealthResponse, Match } from '../types';
import { DataSourceBadge, MatchStatusBadge } from '../components/common/StatusBadge';

const DEMO_PERFORMANCE_SERIES = [
  { minute: '0\'', homePoss: 48, awayPoss: 52, intensity: 64 },
  { minute: '15\'', homePoss: 54, awayPoss: 46, intensity: 78 },
  { minute: '30\'', homePoss: 58, awayPoss: 42, intensity: 85 },
  { minute: '45\'', homePoss: 51, awayPoss: 49, intensity: 72 },
  { minute: '60\'', homePoss: 55, awayPoss: 45, intensity: 88 },
  { minute: '75\'', homePoss: 52, awayPoss: 48, intensity: 91 },
  { minute: '90\'', homePoss: 53, awayPoss: 47, intensity: 79 },
];

export const DashboardPage: React.FC = () => {
  const [matches, setMatches] = useState<Match[]>([]);
  const [jobs, setJobs] = useState<AnalysisJob[]>([]);
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [isLiveMatches, setIsLiveMatches] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      const [hRes, mRes, jRes] = await Promise.all([
        checkBackendHealth(),
        fetchMatches(),
        fetchAnalysisJobs(),
      ]);
      if (!mounted) return;
      setHealth(hRes);
      if (mRes.isLive && mRes.matches.length > 0) {
        setMatches(mRes.matches);
        setIsLiveMatches(true);
      } else {
        setMatches(DEMO_MATCHES);
        setIsLiveMatches(false);
      }
      setJobs(jRes.isLive && jRes.jobs.length > 0 ? jRes.jobs : DEMO_ANALYSIS_JOBS);
      setLoading(false);
    }
    void load();
    return () => {
      mounted = false;
    };
  }, []);

  const totalPlayers = matches.reduce((acc, m) => acc + (m.playersDetected || 0), 0);
  const completedCount = matches.filter((m) => m.status === 'completed').length;
  const avgHomePoss = matches.length
    ? Math.round(matches.reduce((acc, m) => acc + (m.possessionHome || 50), 0) / matches.length)
    : 50;

  return (
    <div className="space-y-6">
      {/* Honest Backend Status Banner */}
      <div className="fv-card rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className={`flex h-9 w-9 items-center justify-center rounded-xl border ${
              health?.status === 'healthy'
                ? 'border-[#7dfaa8]/30 bg-[#7dfaa8]/10 text-[#7dfaa8]'
                : 'border-amber-400/30 bg-amber-400/10 text-amber-300'
            }`}
          >
            <Cpu className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-ui text-sm font-semibold text-white">
                {health?.status === 'healthy'
                  ? 'Django REST Backend Connected'
                  : 'Preview Mode — Displaying Labeled Demo Data'}
              </span>
              <DataSourceBadge mode={isLiveMatches ? 'live' : 'demo'} />
            </div>
            <p className="text-xs text-white/60">
              {health?.message || 'Checking http://127.0.0.1:8000/api/health/...'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/upload"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#7dfaa8] px-3.5 py-2 text-xs font-bold text-[#04170f] transition hover:bg-[#9ff0e2]"
          >
            <UploadCloud className="h-3.5 w-3.5" />
            New Analysis
          </Link>
          <Link
            to="/matches"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/10"
          >
            Manage Matches
          </Link>
        </div>
      </div>

      {/* Executive KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: 'Total Matches Analyzed',
            value: loading ? '—' : `${completedCount} / ${matches.length}`,
            sub: isLiveMatches ? 'From Django API' : 'Demo dataset',
            icon: Trophy,
          },
          {
            label: 'Players Detected & Tracked',
            value: loading ? '—' : String(totalPlayers),
            sub: 'YOLO + ReID identities',
            icon: Users,
          },
          {
            label: 'Active Analysis Jobs',
            value: loading ? '—' : String(jobs.length),
            sub: `${jobs.filter((j) => j.status === 'processing').length} currently processing`,
            icon: Activity,
          },
          {
            label: 'Avg. Home Possession',
            value: loading ? '—' : `${avgHomePoss}%`,
            sub: `vs ${100 - avgHomePoss}% away`,
            icon: Gauge,
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="fv-card fv-card-hover rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-white/60 font-ui">{kpi.label}</span>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#7dfaa8]/10 text-[#7dfaa8]">
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-3 font-ui text-2xl font-bold text-white">{kpi.value}</div>
              <div className="mt-1 text-xs text-white/50">{kpi.sub}</div>
            </div>
          );
        })}
      </div>

      {/* Performance Chart + Active Jobs */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="fv-card rounded-2xl p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-ui text-base font-bold text-white">
                Match Possession &amp; Pressing Intensity
              </h2>
              <p className="text-xs text-white/50">
                15-minute interval telemetry (Arsenal FC vs Manchester City — Demo Preview)
              </p>
            </div>
            <DataSourceBadge mode="demo" />
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={DEMO_PERFORMANCE_SERIES}>
                <defs>
                  <linearGradient id="homeFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7dfaa8" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#7dfaa8" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="intFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#38bdf8" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="minute" stroke="rgba(255,255,255,0.45)" fontSize={12} />
                <YAxis stroke="rgba(255,255,255,0.45)" fontSize={12} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#07111e',
                    border: '1px solid rgba(255,255,255,0.15)',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="homePoss"
                  name="Home Possession %"
                  stroke="#7dfaa8"
                  fill="url(#homeFill)"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="intensity"
                  name="Pressing Index"
                  stroke="#38bdf8"
                  fill="url(#intFill)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Processing Status & Recent Activity */}
        <div className="fv-card rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-ui text-base font-bold text-white">Analysis Pipeline Jobs</h2>
              <Link
                to="/analysis"
                className="text-xs font-semibold text-[#7dfaa8] hover:underline inline-flex items-center gap-1"
              >
                Workspace <ArrowUpRight className="h-3 w-3" />
              </Link>
            </div>

            <div className="space-y-3">
              {jobs.map((job) => (
                <div
                  key={job.id}
                  className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-white truncate">
                      {job.matchTitle}
                    </span>
                    <MatchStatusBadge status={job.status} />
                  </div>
                  <div className="text-[11px] text-white/55">{job.currentStage}</div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-[#7dfaa8] transition-all"
                      style={{ width: `${job.progressPct}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[11px] text-white/45">
                    <span>{job.fpsProcessed} FPS</span>
                    <span>{job.progressPct}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-white/10 grid grid-cols-2 gap-2">
            <Link
              to="/players"
              className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-center text-xs font-semibold text-white/85 hover:bg-white/10 transition"
            >
              Player Analytics
            </Link>
            <Link
              to="/tactics"
              className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-center text-xs font-semibold text-white/85 hover:bg-white/10 transition"
            >
              Tactical Pitch
            </Link>
          </div>
        </div>
      </div>

      {/* Recent Matches Table */}
      <div className="fv-card rounded-2xl p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-ui text-base font-bold text-white">Recent Matches</h2>
            <p className="text-xs text-white/50">Click any match to inspect analysis workspace</p>
          </div>
          <Link
            to="/matches"
            className="text-xs font-semibold text-[#7dfaa8] hover:underline inline-flex items-center gap-1"
          >
            View all matches <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-[11px] uppercase tracking-wider text-white/45 font-ui">
                <th className="pb-3 pr-4">Fixture</th>
                <th className="pb-3 pr-4">Competition</th>
                <th className="pb-3 pr-4">Formations</th>
                <th className="pb-3 pr-4">Possession</th>
                <th className="pb-3 pr-4">Status</th>
                <th className="pb-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {matches.map((m) => (
                <tr key={m.id} className="hover:bg-white/[0.02] transition">
                  <td className="py-3.5 pr-4">
                    <div className="font-semibold text-white">{m.title}</div>
                    <div className="text-xs text-white/50">{m.matchDate} • {m.venue}</div>
                  </td>
                  <td className="py-3.5 pr-4 text-xs text-white/75">{m.competition}</td>
                  <td className="py-3.5 pr-4 text-xs text-white/75">
                    {m.homeTeam.formation} vs {m.awayTeam.formation}
                  </td>
                  <td className="py-3.5 pr-4 text-xs text-white/80">
                    {m.possessionHome ?? 50}% / {m.possessionAway ?? 50}%
                  </td>
                  <td className="py-3.5 pr-4">
                    <MatchStatusBadge status={m.status} />
                  </td>
                  <td className="py-3.5 text-right">
                    <Link
                      to={`/analysis?match=${m.id}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white hover:border-[#7dfaa8]/40 hover:text-[#7dfaa8] transition"
                    >
                      <Film className="h-3.5 w-3.5" />
                      Inspect
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
