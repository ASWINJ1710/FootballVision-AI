import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Film, Loader2, UploadCloud } from 'lucide-react';
import { fetchAnalysisJobs, type LiveAnalysisJob } from '../api/analysis';

export const MatchesPage: React.FC = () => {
  const [jobs, setJobs] = useState<LiveAnalysisJob[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalysisJobs().then((res) => {
      setJobs(res.isLive ? res.jobs : []);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return (
      <div className="fv-card rounded-2xl p-10 flex items-center justify-center gap-3 text-white/70">
        <Loader2 className="h-5 w-5 animate-spin text-[#7dfaa8]" />
        Loading analyzed videos...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-ui text-xl font-bold text-white">Analyzed Videos</h1>
          <p className="text-xs text-white/55 mt-0.5">
            Only your real uploaded &amp; analyzed videos are shown here.
          </p>
        </div>
        <Link
          to="/upload"
          className="inline-flex items-center gap-2 rounded-xl bg-[#7dfaa8] px-4 py-2 text-xs font-bold text-[#04170f]"
        >
          <UploadCloud className="h-4 w-4" />
          Upload Video
        </Link>
      </div>

      {jobs.length === 0 ? (
        <div className="fv-card rounded-2xl p-12 text-center space-y-3">
          <Film className="mx-auto h-10 w-10 text-white/25" />
          <p className="text-sm text-white/70 font-medium">No analyzed videos yet</p>
          <Link
            to="/upload"
            className="inline-flex items-center gap-2 rounded-xl bg-[#7dfaa8] px-4 py-2 text-xs font-bold text-[#04170f]"
          >
            Upload First Video
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {jobs.map((j) => (
            <Link
              key={j.id}
              to={`/analysis?job=${j.id}`}
              className="fv-card rounded-2xl p-5 space-y-3 hover:border-[#7dfaa8]/40 transition"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="font-ui text-sm font-bold text-white truncate">
                  {j.video_filename || j.match_title || 'Uploaded Video'}
                </p>
                <span className="text-[11px] uppercase font-semibold text-[#7dfaa8]">
                  {j.status}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="rounded-lg bg-white/[0.04] p-2">
                  <p className="text-white/45 text-[10px]">Players</p>
                  <p className="font-bold text-white">{j.summary?.unique_players ?? '—'}</p>
                </div>
                <div className="rounded-lg bg-white/[0.04] p-2">
                  <p className="text-white/45 text-[10px]">Ball</p>
                  <p className="font-bold text-amber-300">{j.summary?.ball_detections ?? '—'}</p>
                </div>
                <div className="rounded-lg bg-white/[0.04] p-2">
                  <p className="text-white/45 text-[10px]">FPS</p>
                  <p className="font-bold text-teal-300">{j.summary?.processing_fps ?? '—'}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};
