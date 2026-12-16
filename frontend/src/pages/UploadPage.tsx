import React, { useRef, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  FileVideo,
  Play,
  Sliders,
  UploadCloud,
  X,
} from 'lucide-react';
import { uploadMatchVideo } from '../api/analysis';
import { DEMO_MATCHES } from '../data/demoData';
import type { AnalysisConfig } from '../types';

const ALLOWED_TYPES = ['video/mp4', 'video/quicktime', 'video/x-msvideo', 'video/webm'];
const MAX_SIZE_BYTES = 2 * 1024 * 1024 * 1024; // 2GB

export const UploadPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialMatch = searchParams.get('match') || DEMO_MATCHES[0].id;

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [selectedMatchId, setSelectedMatchId] = useState(initialMatch);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState<{ ok: boolean; message: string } | null>(null);

  const [config, setConfig] = useState<AnalysisConfig>({
    playerDetection: true,
    ballTracking: true,
    playerReId: true,
    teamClassification: true,
    poseEstimation: false,
    actionRecognition: true,
    tacticalFormation: true,
    offsideEstimation: true,
    confidenceThreshold: 0.55,
  });

  const validateAndSetFile = (candidate: File) => {
    setValidationError(null);
    setUploadResult(null);
    if (!ALLOWED_TYPES.includes(candidate.type) && !candidate.name.match(/\.(mp4|mov|avi|webm)$/i)) {
      setValidationError('Unsupported file format. Please upload MP4, MOV, AVI, or WebM footage.');
      return;
    }
    if (candidate.size > MAX_SIZE_BYTES) {
      setValidationError('File exceeds the 2 GB upload limit.');
      return;
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(candidate);
    setPreviewUrl(URL.createObjectURL(candidate));
    setUploadProgress(0);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files?.[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const clearFile = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(null);
    setPreviewUrl(null);
    setUploadProgress(0);
    setUploadResult(null);
  };

  const handleStartAnalysis = async () => {
    if (!file) {
      setValidationError('Select a match video file before starting analysis.');
      return;
    }
    setUploading(true);
    setUploadResult(null);

    const res = await uploadMatchVideo({
      file,
      matchId: selectedMatchId,
      config,
      onProgress: (pct) => setUploadProgress(pct),
    });

    setUploading(false);
    if (res.job) {
      setUploadResult({
        ok: true,
        message: `Analysis job ${res.job.id} started on Django backend.`,
      });
    } else {
      setUploadResult({
        ok: false,
        message: `Upload could not reach Django endpoint (/api/analysis/upload/): ${res.error}. Your video preview and configuration are validated and ready.`,
      });
    }
  };

  const toggleOption = (key: keyof Omit<AnalysisConfig, 'confidenceThreshold'>) => {
    setConfig((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* Left 2 Columns: Drag & Drop + Video Preview */}
      <div className="lg:col-span-2 space-y-6">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={handleDrop}
          className={`fv-card rounded-2xl p-8 text-center transition-all ${
            dragActive
              ? 'border-[#7dfaa8] bg-[#7dfaa8]/10'
              : 'border-dashed border-white/20 hover:border-white/35'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="video/mp4,video/quicktime,video/x-msvideo,video/webm"
            className="hidden"
            onChange={(e) => {
              if (e.target.files?.[0]) validateAndSetFile(e.target.files[0]);
            }}
          />

          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#7dfaa8]/10 border border-[#7dfaa8]/30 text-[#7dfaa8]">
            <UploadCloud className="h-7 w-7" />
          </div>
          <h2 className="font-ui text-lg font-bold text-white">
            Drag &amp; Drop Match Footage
          </h2>
          <p className="mt-1.5 text-xs text-white/60">
            Supports MP4, MOV, AVI, and WebM up to 2 GB (1080p / 4K tactical or broadcast feeds).
          </p>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white/10 border border-white/15 px-5 py-2.5 text-xs font-semibold text-white hover:bg-white/15 transition"
          >
            <FileVideo className="h-4 w-4 text-[#7dfaa8]" />
            Browse Files
          </button>
        </div>

        {validationError && (
          <div className="flex items-center gap-2.5 rounded-xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{validationError}</span>
          </div>
        )}

        {file && previewUrl && (
          <div className="fv-card rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-ui text-sm font-bold text-white">{file.name}</h3>
                <p className="text-xs text-white/50">
                  {(file.size / (1024 * 1024)).toFixed(2)} MB • {file.type || 'video'}
                </p>
              </div>
              <button
                type="button"
                onClick={clearFile}
                className="rounded-lg p-1.5 text-white/50 hover:bg-white/10 hover:text-white"
                aria-label="Remove video"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <video
              src={previewUrl}
              controls
              className="w-full max-h-[380px] rounded-xl bg-black border border-white/10"
            />

            {(uploading || uploadProgress > 0) && (
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs text-white/70">
                  <span>Uploading to Django REST...</span>
                  <span>{uploadProgress}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full bg-[#7dfaa8] transition-all"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {uploadResult && (
          <div
            className={`flex items-start gap-3 rounded-2xl border p-4 text-xs ${
              uploadResult.ok
                ? 'border-[#7dfaa8]/30 bg-[#7dfaa8]/10 text-[#7dfaa8]'
                : 'border-amber-400/30 bg-amber-400/10 text-amber-200'
            }`}
          >
            {uploadResult.ok ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            )}
            <div className="space-y-2">
              <p>{uploadResult.message}</p>
              <Link
                to={`/analysis?match=${selectedMatchId}`}
                className="inline-block font-semibold underline"
              >
                Open Match Analysis Workspace
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Right Column: Match Selection & AI Config */}
      <div className="fv-card rounded-2xl p-6 space-y-6 h-fit">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-white/55 mb-2 font-ui">
            Target Match
          </label>
          <select
            value={selectedMatchId}
            onChange={(e) => setSelectedMatchId(e.target.value)}
            className="w-full rounded-xl border border-white/15 bg-[#07111e] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#7dfaa8]"
          >
            {DEMO_MATCHES.map((m) => (
              <option key={m.id} value={m.id}>
                {m.title} ({m.matchDate})
              </option>
            ))}
          </select>
        </div>

        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white/55 mb-3 font-ui">
            <Sliders className="h-3.5 w-3.5 text-[#7dfaa8]" />
            AI Pipeline Modules
          </div>

          <div className="space-y-2.5">
            {(
              [
                ['playerDetection', 'Player Detection (YOLO)'],
                ['ballTracking', 'Ball Detection & Tracking'],
                ['playerReId', 'Player Tracking & ReID'],
                ['teamClassification', 'Team Kit Classification'],
                ['poseEstimation', 'Pose Estimation'],
                ['actionRecognition', 'Action Recognition'],
                ['tacticalFormation', 'Formation & Tactical Lines'],
                ['offsideEstimation', 'Offside Geometry Estimation'],
              ] as const
            ).map(([key, label]) => (
              <label
                key={key}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-xs cursor-pointer hover:border-white/20"
              >
                <span className="font-medium text-white/85">{label}</span>
                <input
                  type="checkbox"
                  checked={config[key]}
                  onChange={() => toggleOption(key)}
                  className="h-4 w-4 accent-[#7dfaa8] rounded"
                />
              </label>
            ))}
          </div>
        </div>

        <div>
          <div className="flex justify-between text-xs mb-1.5">
            <span className="text-white/70 font-medium">Detection Confidence</span>
            <span className="font-mono text-[#7dfaa8]">
              {Math.round(config.confidenceThreshold * 100)}%
            </span>
          </div>
          <input
            type="range"
            min={0.25}
            max={0.9}
            step={0.05}
            value={config.confidenceThreshold}
            onChange={(e) =>
              setConfig((prev) => ({ ...prev, confidenceThreshold: parseFloat(e.target.value) }))
            }
            className="w-full accent-[#7dfaa8]"
          />
        </div>

        <button
          type="button"
          disabled={uploading}
          onClick={() => void handleStartAnalysis()}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#7dfaa8] py-3 text-sm font-bold text-[#04170f] transition hover:bg-[#9ff0e2] disabled:opacity-60"
        >
          <Play className="h-4 w-4" />
          {uploading ? 'Uploading...' : 'Start Analysis'}
        </button>
      </div>
    </div>
  );
};
