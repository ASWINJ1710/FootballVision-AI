import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart3, Loader2, UploadCloud } from 'lucide-react';
import { fetchAnalysisJobs, type LiveAnalysisJob } from '../api/analysis';

export const TeamAnalyticsPage: React.FC = () => {
  const [jobs, setJobs] = useState<LiveAnalysisJob[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalysisJobs().then((res) => {
      setJobs(res.isLive ? res.jobs.filter((j) => j.status === 'completed') : []);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return (
      <div className="fv-card rounded-2xl p-10 flex items-center justify-center gap-3 text-white/70">
        <Loader2 className="h-5 w-5 animate-spin text-[#7dfaa8]" />
        Loading team analytics...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-ui text-xl font-bold text-white">Team A vs Team B Analytics</h1>
        <p className="text-xs text-white/55 mt-0.5">
          Teams automatically separated by jersey shirt color; possession &amp; touches come from real tracking.
        </p>
      </div>

      {jobs.length === 0 ? (
        <div className="fv-card rounded-2xl p-12 text-center space-y-3">
          <BarChart3 className="mx-auto h-10 w-10 text-white/25" />
          <p className="text-sm text-white/70 font-medium">No analyzed data available yet</p>
          <Link
            to="/upload"
            className="inline-flex items-center gap-2 rounded-xl bg-[#7dfaa8] px-4 py-2 text-xs font-bold text-[#04170f]"
          >
            <UploadCloud className="h-4 w-4" />
            Upload Video
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {jobs.map((j) => {
            const p = j.summary?.possession;
            const c = j.summary?.team_colors || { team_A: '#28A0FF', team_B: '#F54B3C' };
            const stats = j.summary?.player_stats || [];
            const touchesA = stats
              .filter((s) => s.team === 'team_A')
              .reduce((acc, s) => acc + s.ball_touches, 0);
            const touchesB = stats
              .filter((s) => s.team === 'team_B')
              .reduce((acc, s) => acc + s.ball_touches, 0);

            return (
              <div key={j.id} className="fv-card rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-bold text-white truncate">
                    {j.video_filename || j.match_title}
                  </p>
                  <Link to={`/analysis?job=${j.id}`} className="text-xs text-[#7dfaa8] hover:underline">
                    Open Video
                  </Link>
                </div>

                {p && p.total_possessed_frames > 0 ? (
                  <>
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div className="rounded-xl bg-white/[0.04] p-3 flex items-center justify-between">
                        <span className="flex items-center gap-2">
                          <span
                            className="h-3.5 w-3.5 rounded-full border border-white/40"
                            style={{ backgroundColor: c.team_A }}
                          />
                          Team A
                        </span>
                        <span className="font-bold text-white">
                          {p.team_A_pct}% • {touchesA} touches
                        </span>
                      </div>
                      <div className="rounded-xl bg-white/[0.04] p-3 flex items-center justify-between">
                        <span className="flex items-center gap-2">
                          <span
                            className="h-3.5 w-3.5 rounded-full border border-white/40"
                            style={{ backgroundColor: c.team_B }}
                          />
                          Team B
                        </span>
                        <span className="font-bold text-white">
                          {p.team_B_pct}% • {touchesB} touches
                        </span>
                      </div>
                    </div>
                    <div className="h-3 w-full overflow-hidden rounded-full bg-white/10 flex">
                      <div style={{ width: `${p.team_A_pct ?? 0}%`, backgroundColor: c.team_A }} />
                      <div style={{ width: `${p.team_B_pct ?? 0}%`, backgroundColor: c.team_B }} />
                    </div>
                  </>
                ) : (
                  <p className="text-xs text-white/50">
                    Re-run analysis on this video to generate Team A vs Team B shirt-color possession &amp; touches.
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
