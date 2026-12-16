import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Activity,
  Eye,
  EyeOff,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Target,
} from 'lucide-react';
import {
  DEMO_ANALYSIS_JOBS,
  DEMO_DETECTIONS,
  DEMO_MATCHES,
} from '../data/demoData';
import { DataSourceBadge, MatchStatusBadge } from '../components/common/StatusBadge';

export const AnalysisPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const matchId = searchParams.get('match') || DEMO_MATCHES[0].id;
  const match = DEMO_MATCHES.find((m) => m.id === matchId) || DEMO_MATCHES[0];
  const job = DEMO_ANALYSIS_JOBS.find((j) => j.matchId === match.id) || DEMO_ANALYSIS_JOBS[0];

  const [playing, setPlaying] = useState(false);
  const [currentSec, setCurrentSec] = useState(28);
  const durationSec = 90;
  const [showBoxes, setShowBoxes] = useState(true);
  const [showIds, setShowIds] = useState(true);
  const [showBallTrail, setShowBallTrail] = useState(true);

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      setCurrentSec((s) => (s >= durationSec ? 0 : s + 1));
    }, 1000);
    return () => clearInterval(id);
  }, [playing]);

  // Subtle deterministic motion for demo bounding boxes based on currentSec
  const animatedDetections = DEMO_DETECTIONS.map((d, idx) => {
    const dx = Math.sin((currentSec + idx * 3) * 0.25) * 3.2;
    const dy = Math.cos((currentSec + idx * 2) * 0.2) * 2.2;
    return {
      ...d,
      xPct: Math.max(5, Math.min(90, d.xPct + dx)),
      yPct: Math.max(12, Math.min(82, d.yPct + dy)),
    };
  });

  const ball = animatedDetections.find((d) => d.team === 'ball');

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="fv-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-ui text-base font-bold text-white">{match.title}</h2>
            <MatchStatusBadge status={job.status} />
            <DataSourceBadge mode="demo" />
          </div>
          <p className="text-xs text-white/55 mt-0.5">
            Stage: {job.currentStage} • {job.fpsProcessed} FPS
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowBoxes((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
              showBoxes
                ? 'border-[#7dfaa8]/40 bg-[#7dfaa8]/15 text-[#7dfaa8]'
                : 'border-white/15 bg-white/5 text-white/60'
            }`}
          >
            {showBoxes ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            Detections
          </button>
          <button
            type="button"
            onClick={() => setShowIds((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
              showIds
                ? 'border-[#7dfaa8]/40 bg-[#7dfaa8]/15 text-[#7dfaa8]'
                : 'border-white/15 bg-white/5 text-white/60'
            }`}
          >
            Player IDs
          </button>
          <button
            type="button"
            onClick={() => setShowBallTrail((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
              showBallTrail
                ? 'border-amber-400/40 bg-amber-400/15 text-amber-300'
                : 'border-white/15 bg-white/5 text-white/60'
            }`}
          >
            <Target className="h-3.5 w-3.5" />
            Ball Track
          </button>
        </div>
      </div>

      {/* Main Video + Overlay Stage + Event Markers */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          {/* Annotated Video Viewport */}
          <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-white/15 bg-[#061815] shadow-2xl">
            {/* Simulated Broadcast Pitch Feed */}
            <svg
              viewBox="0 0 160 90"
              className="h-full w-full block opacity-85"
              preserveAspectRatio="none"
            >
              <rect width="160" height="90" fill="#08241d" />
              <path d="M12 12 L148 12 L156 82 L4 82 Z" fill="#0b2f24" stroke="#ffffff" strokeOpacity="0.22" strokeWidth="0.4" />
              <line x1="80" y1="12" x2="80" y2="82" stroke="#ffffff" strokeOpacity="0.22" strokeWidth="0.4" />
              <ellipse cx="80" cy="47" rx="16" ry="11" fill="none" stroke="#ffffff" strokeOpacity="0.22" strokeWidth="0.4" />
              <path d="M8 28 L28 28 L26 66 L5 66" fill="none" stroke="#ffffff" strokeOpacity="0.22" strokeWidth="0.4" />
              <path d="M152 28 L132 28 L134 66 L155 66" fill="none" stroke="#ffffff" strokeOpacity="0.22" strokeWidth="0.4" />
            </svg>

            {/* Ball Trajectory Trail */}
            {showBallTrail && ball && (
              <svg viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 h-full w-full">
                <path
                  d={`M ${ball.xPct - 12} ${ball.yPct + 6} Q ${ball.xPct - 5} ${ball.yPct - 4}, ${ball.xPct} ${ball.yPct}`}
                  fill="none"
                  stroke="#fbbf24"
                  strokeWidth="0.5"
                  strokeDasharray="1.5 1"
                />
              </svg>
            )}

            {/* Detection Bounding Boxes */}
            {showBoxes &&
              animatedDetections.map((det) => {
                const color =
                  det.team === 'home'
                    ? '#7dfaa8'
                    : det.team === 'away'
                    ? '#38bdf8'
                    : det.team === 'ball'
                    ? '#fbbf24'
                    : '#e2e8f0';
                return (
                  <div
                    key={det.trackId}
                    className="pointer-events-none absolute transition-all duration-700 ease-linear"
                    style={{
                      left: `${det.xPct}%`,
                      top: `${det.yPct}%`,
                      width: `${det.wPct}%`,
                      height: `${det.hPct}%`,
                      border: `1.5px solid ${color}`,
                      borderRadius: det.team === 'ball' ? '999px' : '4px',
                    }}
                  >
                    {showIds && (
                      <span
                        className="absolute -top-5 left-0 whitespace-nowrap rounded px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#04170f]"
                        style={{ backgroundColor: color }}
                      >
                        {det.label}
                        {det.speedKmh ? ` • ${det.speedKmh}km/h` : ''}
                      </span>
                    )}
                  </div>
                );
              })}

            {/* Top-left HUD */}
            <div className="absolute left-3 top-3 rounded-lg bg-black/65 px-2.5 py-1 text-[11px] font-mono text-white/85 backdrop-blur-md border border-white/10">
              CAM-01 TACTICAL • {Math.floor(currentSec / 60)}:{String(currentSec % 60).padStart(2, '0')} / 01:30 • DEMO OVERLAY
            </div>
          </div>

          {/* Playback Controls & Event Timeline */}
          <div className="fv-card rounded-2xl p-4 space-y-3">
            <div className="relative pt-2">
              {/* Event Marker Dots */}
              <div className="relative h-4 mb-1">
                {job.events.map((ev) => (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => setCurrentSec(ev.timestampSec)}
                    title={`${ev.minuteLabel} — ${ev.label}`}
                    className="absolute -translate-x-1/2 h-3 w-3 rounded-full border border-[#040a14] bg-[#7dfaa8] hover:scale-125 transition"
                    style={{ left: `${(ev.timestampSec / durationSec) * 100}%` }}
                  />
                ))}
              </div>
              <input
                type="range"
                min={0}
                max={durationSec}
                value={currentSec}
                onChange={(e) => setCurrentSec(Number(e.target.value))}
                className="w-full accent-[#7dfaa8]"
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCurrentSec((s) => Math.max(0, s - 10))}
                  className="rounded-lg border border-white/10 bg-white/5 p-2 text-white/80 hover:bg-white/10"
                  aria-label="Back 10 seconds"
                >
                  <SkipBack className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[#7dfaa8] text-[#04170f] hover:bg-[#9ff0e2] transition"
                  aria-label={playing ? 'Pause' : 'Play'}
                >
                  {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentSec((s) => Math.min(durationSec, s + 10))}
                  className="rounded-lg border border-white/10 bg-white/5 p-2 text-white/80 hover:bg-white/10"
                  aria-label="Forward 10 seconds"
                >
                  <SkipForward className="h-4 w-4" />
                </button>
              </div>
              <span className="font-mono text-xs text-white/60">
                {animatedDetections.length} active tracks
              </span>
            </div>
          </div>
        </div>

        {/* Event Markers & Detection Feed */}
        <div className="fv-card rounded-2xl p-5 space-y-4 h-fit">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-[#7dfaa8]" />
            <h3 className="font-ui text-sm font-bold text-white">Detected Match Events</h3>
          </div>

          <div className="space-y-2.5">
            {job.events.map((ev) => {
              const active = Math.abs(currentSec - ev.timestampSec) <= 4;
              return (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => setCurrentSec(ev.timestampSec)}
                  className={`w-full text-left rounded-xl border p-3 transition ${
                    active
                      ? 'border-[#7dfaa8]/60 bg-[#7dfaa8]/10'
                      : 'border-white/10 bg-white/[0.03] hover:border-white/25'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-bold text-[#7dfaa8]">{ev.minuteLabel}</span>
                    <span className="text-[11px] uppercase tracking-wider text-white/50">
                      {ev.type.replace('_', ' ')} • {Math.round(ev.confidence * 100)}%
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-white/85 leading-snug">{ev.label}</p>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
