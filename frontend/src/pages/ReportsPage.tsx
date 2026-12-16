import React, { useState } from 'react';
import { Download, FileText, Printer } from 'lucide-react';
import {
  DEMO_ANALYSIS_JOBS,
  DEMO_MATCHES,
  DEMO_PLAYERS,
  DEMO_TEAM_ANALYTICS,
} from '../data/demoData';
import { DataSourceBadge } from '../components/common/StatusBadge';

export const ReportsPage: React.FC = () => {
  const [selectedMatchId, setSelectedMatchId] = useState(DEMO_MATCHES[0].id);
  const match = DEMO_MATCHES.find((m) => m.id === selectedMatchId) || DEMO_MATCHES[0];
  const events = DEMO_ANALYSIS_JOBS[0].events;

  const handleExportJson = () => {
    const payload = {
      generatedAt: new Date().toISOString(),
      source: 'demo_preview',
      match,
      teamAnalytics: DEMO_TEAM_ANALYTICS,
      topPlayers: DEMO_PLAYERS,
      keyEvents: events,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${match.homeTeam.shortName}_${match.awayTeam.shortName}_report.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="fv-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4 print:hidden">
        <div className="flex items-center gap-3">
          <select
            value={selectedMatchId}
            onChange={(e) => setSelectedMatchId(e.target.value)}
            className="rounded-xl border border-white/15 bg-[#07111e] px-3.5 py-2 text-sm text-white outline-none focus:border-[#7dfaa8]"
          >
            {DEMO_MATCHES.map((m) => (
              <option key={m.id} value={m.id}>
                {m.title} ({m.matchDate})
              </option>
            ))}
          </select>
          <DataSourceBadge mode="demo" />
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10 transition"
          >
            <Printer className="h-3.5 w-3.5" />
            Print / Save PDF
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-2 rounded-xl bg-[#7dfaa8] px-4 py-2 text-xs font-bold text-[#04170f] hover:bg-[#9ff0e2] transition"
          >
            <Download className="h-3.5 w-3.5" />
            Export JSON
          </button>
        </div>
      </div>

      {/* Report Document */}
      <div className="fv-card rounded-2xl p-6 sm:p-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#7dfaa8]">
              <FileText className="h-4 w-4" />
              Post-Match Intelligence Brief
            </div>
            <h2 className="mt-2 font-ui text-2xl font-bold text-white">{match.title}</h2>
            <p className="text-xs text-white/55 mt-1">
              {match.competition} • {match.venue} • {match.matchDate}
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-6 py-4 text-center">
            <div className="text-[11px] uppercase tracking-wider text-white/45">Final Score</div>
            <div className="mt-1 font-brand text-2xl text-[#7dfaa8]">
              {match.homeTeam.shortName} {match.homeTeam.score} — {match.awayTeam.score}{' '}
              {match.awayTeam.shortName}
            </div>
          </div>
        </div>

        {/* Team Performance Summary */}
        <div>
          <h3 className="font-ui text-sm font-bold uppercase tracking-wider text-white/60 mb-3">
            Team Performance Summary
          </h3>
          <div className="grid gap-4 sm:grid-cols-2">
            {(['home', 'away'] as const).map((side) => {
              const t = DEMO_TEAM_ANALYTICS[side];
              return (
                <div key={side} className="rounded-xl border border-white/10 bg-white/[0.03] p-4 space-y-2 text-xs">
                  <div className="font-ui text-sm font-bold text-white">
                    {t.name} ({t.formation})
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-white/70">
                    <span>Possession: <strong className="text-white">{t.possessionPct}%</strong></span>
                    <span>Pass Accuracy: <strong className="text-white">{t.passAccuracyPct}%</strong></span>
                    <span>xG: <strong className="text-white">{t.xg}</strong></span>
                    <span>Shots (OT): <strong className="text-white">{t.shotsTotal} ({t.shotsOnTarget})</strong></span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Top Player Performance */}
        <div>
          <h3 className="font-ui text-sm font-bold uppercase tracking-wider text-white/60 mb-3">
            Standout Player Telemetry
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 text-white/45 uppercase">
                  <th className="pb-2 pr-4">Player</th>
                  <th className="pb-2 pr-4">Role</th>
                  <th className="pb-2 pr-4">Distance</th>
                  <th className="pb-2 pr-4">Top Speed</th>
                  <th className="pb-2">Pass Acc.</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {DEMO_PLAYERS.map((p) => (
                  <tr key={p.id}>
                    <td className="py-2.5 pr-4 font-semibold text-white">#{p.number} {p.name}</td>
                    <td className="py-2.5 pr-4 text-white/70">{p.role}</td>
                    <td className="py-2.5 pr-4 text-white/80">{p.distanceKm} km</td>
                    <td className="py-2.5 pr-4 text-[#7dfaa8]">{p.topSpeedKmh} km/h</td>
                    <td className="py-2.5 text-white/80">{p.passAccuracyPct}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Important Events */}
        <div>
          <h3 className="font-ui text-sm font-bold uppercase tracking-wider text-white/60 mb-3">
            Important Match Events &amp; Tactical Notes
          </h3>
          <div className="space-y-2">
            {events.map((ev) => (
              <div
                key={ev.id}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.02] px-4 py-2.5 text-xs"
              >
                <div className="flex items-center gap-3">
                  <span className="font-mono font-bold text-[#7dfaa8]">{ev.minuteLabel}</span>
                  <span className="text-white/85">{ev.label}</span>
                </div>
                <span className="text-white/45 uppercase">{ev.type.replace('_', ' ')}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
