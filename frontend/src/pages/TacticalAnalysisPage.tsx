import React, { useState } from 'react';
import { Crosshair, Layers, Shield } from 'lucide-react';
import { DEMO_PLAYERS, DEMO_TEAM_ANALYTICS } from '../data/demoData';
import { TacticalPitch } from '../components/football-pitch/TacticalPitch';
import { DataSourceBadge } from '../components/common/StatusBadge';

export const TacticalAnalysisPage: React.FC = () => {
  const [teamSide, setTeamSide] = useState<'home' | 'away'>('home');
  const [showPassing, setShowPassing] = useState(true);
  const [showDefLine, setShowDefLine] = useState(true);
  const [showWidth, setShowWidth] = useState(true);
  const [showHeatmap, setShowHeatmap] = useState(false);

  const teamData = DEMO_TEAM_ANALYTICS[teamSide];

  const observations = [
    `${teamData.name} maintained a ${teamData.formation} base structure with ${teamData.teamWidthM}m effective horizontal spread.`,
    `Average defensive line height held at ${teamData.defensiveLineHeightM}m from goal, limiting central Zone 14 entries.`,
    `Vertical compactness measured at ${teamData.compactnessM}m between back four and striker line during mid-block phases.`,
    `Primary progression channel routed through central pivot into right half-space (#10 -> #7).`,
  ];

  return (
    <div className="space-y-6">
      {/* Controls Bar */}
      <div className="fv-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {(['home', 'away'] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setTeamSide(s)}
              className={`rounded-xl px-4 py-2 text-xs font-ui font-semibold transition ${
                teamSide === s
                  ? 'bg-[#7dfaa8] text-[#04170f] font-bold'
                  : 'border border-white/10 bg-white/[0.04] text-white/75 hover:bg-white/10'
              }`}
            >
              {DEMO_TEAM_ANALYTICS[s].name} ({DEMO_TEAM_ANALYTICS[s].formation})
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[
            { label: 'Passing Network', active: showPassing, toggle: () => setShowPassing((v) => !v) },
            { label: 'Defensive Line', active: showDefLine, toggle: () => setShowDefLine((v) => !v) },
            { label: 'Width & Compactness', active: showWidth, toggle: () => setShowWidth((v) => !v) },
            { label: 'Zone Heatmap', active: showHeatmap, toggle: () => setShowHeatmap((v) => !v) },
          ].map((btn) => (
            <button
              key={btn.label}
              type="button"
              onClick={btn.toggle}
              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                btn.active
                  ? 'border-[#7dfaa8]/50 bg-[#7dfaa8]/15 text-[#7dfaa8]'
                  : 'border-white/15 bg-white/5 text-white/60 hover:text-white'
              }`}
            >
              {btn.label}
            </button>
          ))}
          <DataSourceBadge mode="demo" />
        </div>
      </div>

      {/* Interactive Pitch + Tactical Metrics */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="fv-card rounded-2xl p-5 lg:col-span-2 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Crosshair className="h-4 w-4 text-[#7dfaa8]" />
              <h2 className="font-ui text-base font-bold text-white">
                Interactive Tactical Board — {teamData.name}
              </h2>
            </div>
            <span className="text-xs text-white/50">Formation: {teamData.formation}</span>
          </div>

          <TacticalPitch
            teamData={teamData}
            heatmapZones={showHeatmap ? DEMO_PLAYERS[0].heatmapZones : undefined}
            showPassingNetwork={showPassing}
            showDefensiveLine={showDefLine}
            showWidthGuides={showWidth}
            accentColor={teamSide === 'home' ? '#7dfaa8' : '#38bdf8'}
          />
        </div>

        <div className="space-y-4">
          <div className="fv-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#7dfaa8]">
              <Layers className="h-4 w-4" />
              Spatial Geometry
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-white/[0.04] p-3 border border-white/10">
                <span className="text-[11px] text-white/50">Team Width</span>
                <div className="mt-1 font-ui text-xl font-bold text-white">
                  {teamData.teamWidthM} m
                </div>
              </div>
              <div className="rounded-xl bg-white/[0.04] p-3 border border-white/10">
                <span className="text-[11px] text-white/50">Compactness</span>
                <div className="mt-1 font-ui text-xl font-bold text-white">
                  {teamData.compactnessM} m
                </div>
              </div>
              <div className="rounded-xl bg-white/[0.04] p-3 border border-white/10 col-span-2">
                <span className="text-[11px] text-white/50">Defensive Line Height</span>
                <div className="mt-1 font-ui text-xl font-bold text-sky-300">
                  {teamData.defensiveLineHeightM} m from goal line
                </div>
              </div>
            </div>
          </div>

          <div className="fv-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white/75">
              <Shield className="h-4 w-4 text-[#7dfaa8]" />
              Tactical Observations
            </div>
            <ul className="space-y-2.5 text-xs text-white/75 leading-relaxed">
              {observations.map((obs, idx) => (
                <li key={idx} className="flex gap-2 rounded-xl bg-white/[0.03] p-3 border border-white/5">
                  <span className="font-mono font-bold text-[#7dfaa8]">0{idx + 1}</span>
                  <span>{obs}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
