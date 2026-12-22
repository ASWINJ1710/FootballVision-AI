import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, FileText, Loader2, UploadCloud } from 'lucide-react';
import { fetchAnalysisJobs, type LiveAnalysisJob } from '../api/analysis';

export const ReportsPage: React.FC = () => {
  const [jobs, setJobs] = useState<LiveAnalysisJob[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalysisJobs().then((res) => {
      setJobs(res.isLive ? res.jobs.filter((j) => j.status === 'completed') : []);
      setLoading(false);
    });
  }, []);

  const exportJson = (job: LiveAnalysisJob) => {
    const blob = new Blob([JSON.stringify(job, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `footballvision_report_${job.id.slice(0, 8)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="fv-card rounded-2xl p-10 flex items-center justify-center gap-3 text-white/70">
        <Loader2 className="h-5 w-5 animate-spin text-[#7dfaa8]" />
        Loading analysis reports...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-ui text-xl font-bold text-white">Analysis Reports</h1>
        <p className="text-xs text-white/55 mt-0.5">
          Export real JSON reports and annotated MP4 videos from completed runs only.
        </p>
      </div>

      {jobs.length === 0 ? (
        <div className="fv-card rounded-2xl p-12 text-center space-y-3">
          <FileText className="mx-auto h-10 w-10 text-white/25" />
          <p className="text-sm text-white/70 font-medium">No reports available yet</p>
          <Link
            to="/upload"
            className="inline-flex items-center gap-2 rounded-xl bg-[#7dfaa8] px-4 py-2 text-xs font-bold text-[#04170f]"
          >
            <UploadCloud className="h-4 w-4" />
            Upload Video
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {jobs.map((j) => (
            <div key={j.id} className="fv-card rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-white">{j.video_filename || j.match_title}</p>
                <p className="text-xs text-white/50 mt-0.5">
                  {j.summary?.frames_processed ?? 0} frames • {j.summary?.unique_players ?? 0} players •{' '}
                  {j.summary?.ball_detections ?? 0} ball detections • {j.summary?.processing_fps ?? 0} FPS
                </p>
              </div>
              <div className="flex items-center gap-2">
                {j.annotated_video_url && (
                  <a
                    href={j.annotated_video_url}
                    download
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-white hover:bg-white/10"
                  >
                    <Download className="h-3.5 w-3.5" />
                    MP4
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => exportJson(j)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#7dfaa8] px-3 py-2 text-xs font-bold text-[#04170f]"
                >
                  <Download className="h-3.5 w-3.5" />
                  Export JSON
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
