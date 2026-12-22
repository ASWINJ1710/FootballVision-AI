import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Loader2, UploadCloud, Users } from 'lucide-react';
import { fetchAnalysisJobs, type LiveAnalysisJob } from '../api/analysis';

export const PlayerAnalyticsPage: React.FC = () => {
  const [jobs, setJobs] = useState<LiveAnalysisJob[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalysisJobs().then((res) => {
      const done = res.isLive ? res.jobs.filter((j) => j.status === 'completed') : [];
      setJobs(done);
      if (done.length > 0) setSelectedId(done[0].id);
      setLoading(false);
    });
  }, []);

  const job = jobs.find((j) => j.id === selectedId) || jobs[0] || null;
  const playerStats = job?.summary?.player_stats || [];
  const possession = job?.summary?.possession;
  const teamColors = job?.summary?.team_colors || { team_A: '#28A0FF', team_B: '#F54B3C' };

  if (loading) {
    return (
      <div className="fv-card rounded-2xl p-10 flex items-center justify-center gap-3 text-white/70">
        <Loader2 className="h-5 w-5 animate-spin text-[#7dfaa8]" />
        Loading player tracking analytics...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-ui text-xl font-bold text-white">Player Tracking Analytics</h1>
          <p className="text-xs text-white/55 mt-0.5">
            Real ball touches per Player ID, shirt-color Team A / Team B grouping, and ball possession.
          </p>
        </div>
        {jobs.length > 1 && (
          <select
            value={selectedId || ''}
            onChange={(e) => setSelectedId(e.target.value)}
            className="rounded-xl border border-white/15 bg-[#07111e] px-3 py-2 text-xs text-white outline-none"
          >
            {jobs.map((j) => (
              <option key={j.id} value={j.id}>
                {j.video_filename || j.match_title}
              </option>
            ))}
          </select>
        )}
      </div>

      {!job ? (
        <div className="fv-card rounded-2xl p-12 text-center space-y-3">
          <Users className="mx-auto h-10 w-10 text-white/25" />
          <p className="text-sm text-white/70 font-medium">No completed analyses yet</p>
          <Link
            to="/upload"
            className="inline-flex items-center gap-2 rounded-xl bg-[#7dfaa8] px-4 py-2 text-xs font-bold text-[#04170f]"
          >
            <UploadCloud className="h-4 w-4" />
            Upload Video
          </Link>
        </div>
      ) : (
        <>
          {/* Team A vs Team B Ball Possession Bar (actual shirt colors) */}
          <div className="fv-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-ui text-sm font-bold text-white">Ball Possession (Team A vs Team B)</h2>
              <Link to={`/analysis?job=${job.id}`} className="text-xs text-[#7dfaa8] hover:underline">
                Open Annotated Video
              </Link>
            </div>
            {possession && possession.total_possessed_frames > 0 ? (
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="flex items-center gap-2 text-white">
                    <span
                      className="inline-block h-3 w-3 rounded-full border border-white/40"
                      style={{ backgroundColor: teamColors.team_A }}
                    />
                    Team A: {possession.team_A_pct ?? 0}% ({possession.team_A_frames} frames)
                  </span>
                  <span className="flex items-center gap-2 text-white">
                    Team B: {possession.team_B_pct ?? 0}% ({possession.team_B_frames} frames)
                    <span
                      className="inline-block h-3 w-3 rounded-full border border-white/40"
                      style={{ backgroundColor: teamColors.team_B }}
                    />
                  </span>
                </div>
                <div className="h-3.5 w-full overflow-hidden rounded-full bg-white/10 flex">
                  <div
                    style={{
                      width: `${possession.team_A_pct ?? 0}%`,
                      backgroundColor: teamColors.team_A,
                    }}
                  />
                  <div
                    style={{
                      width: `${possession.team_B_pct ?? 0}%`,
                      backgroundColor: teamColors.team_B,
                    }}
                  />
                </div>
              </div>
            ) : (
              <p className="text-xs text-white/50">
                No possession frames computed for this run yet. Re-run analysis on this video to compute shirt-color teams, ball touches, and possession.
              </p>
            )}
          </div>

          {/* Ball Touches per Player ID Table */}
          <div className="fv-card rounded-2xl p-5 space-y-3">
            <h2 className="font-ui text-sm font-bold text-white">
              Ball Touches by Player ID ({playerStats.length} tracked)
            </h2>
            {playerStats.length === 0 ? (
              <p className="text-xs text-white/50">
                Re-run analysis to populate per-player ball touch counts.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="text-white/45 border-b border-white/10">
                    <tr>
                      <th className="py-2 pr-4">Player ID</th>
                      <th className="py-2 pr-4">Team</th>
                      <th className="py-2 pr-4">Role</th>
                      <th className="py-2 pr-4">Ball Touches</th>
                      <th className="py-2">Frames Tracked</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-white/85">
                    {playerStats.map((p) => (
                      <tr key={p.player_id}>
                        <td className="py-2.5 pr-4 font-mono font-semibold flex items-center gap-2">
                          <span
                            className="inline-block h-3 w-3 rounded-full border border-white/30"
                            style={{ backgroundColor: p.color_hex }}
                          />
                          {p.player_id}
                        </td>
                        <td className="py-2.5 pr-4">
                          {p.team === 'team_A'
                            ? 'Team A'
                            : p.team === 'team_B'
                            ? 'Team B'
                            : p.team}
                        </td>
                        <td className="py-2.5 pr-4 capitalize">{p.role}</td>
                        <td className="py-2.5 pr-4 font-bold text-amber-300">{p.ball_touches}</td>
                        <td className="py-2.5 font-mono text-white/60">{p.frames_tracked}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};
