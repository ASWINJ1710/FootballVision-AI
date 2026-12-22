import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Compass, Loader2, UploadCloud } from 'lucide-react';
import { fetchAnalysisJobs, type LiveAnalysisJob } from '../api/analysis';

export const TacticalAnalysisPage: React.FC = () => {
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
        Loading pitch analysis...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-ui text-xl font-bold text-white">Pitch &amp; Tactical Analysis</h1>
        <p className="text-xs text-white/55 mt-0.5">
          Real pitch segmentation results from your uploaded videos (no demo tactical boards).
        </p>
      </div>

      {jobs.length === 0 ? (
        <div className="fv-card rounded-2xl p-12 text-center space-y-3">
          <Compass className="mx-auto h-10 w-10 text-white/25" />
          <p className="text-sm text-white/70 font-medium">No completed pitch analyses yet</p>
          <Link
            to="/upload"
            className="inline-flex items-center gap-2 rounded-xl bg-[#7dfaa8] px-4 py-2 text-xs font-bold text-[#04170f]"
          >
            <UploadCloud className="h-4 w-4" />
            Upload Video
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {jobs.map((j) => (
            <Link
              key={j.id}
              to={`/analysis?job=${j.id}`}
              className="fv-card rounded-2xl p-5 space-y-2 hover:border-[#7dfaa8]/40 transition"
            >
              <p className="text-sm font-bold text-white truncate">{j.video_filename || j.match_title}</p>
              <p className="text-xs text-white/60">
                Pitch segmentation:{' '}
                <span className="text-[#7dfaa8] font-semibold">
                  {j.summary?.pitch_segmentation_used ? 'Active' : 'Inactive'}
                </span>
              </p>
              <p className="text-xs text-white/50">
                Outside-pitch detections filtered: {j.summary?.pitch_filtered_detections ?? 0}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};
