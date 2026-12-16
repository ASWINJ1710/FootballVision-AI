import React, { useState } from 'react';
import { DEMO_TEAM_ANALYTICS } from '../data/demoData';
import { TacticalPitch } from '../components/football-pitch/TacticalPitch';
import { DataSourceBadge } from '../components/common/StatusBadge';

export const TeamAnalyticsPage: React.FC = () => {
  const [side, setSide] = useState<'home' | 'away'>('home');
  const home = DEMO_TEAM_ANALYTICS.home;
  const away = DEMO_TEAM_ANALYTICS.away;
  const active = DEMO_TEAM_ANALYTICS[side];

  const comparisons = [
    { label: 'Possession %', home: home.possessionPct, away: away.possessionPct, unit: '%' },
    { label: 'Pass Accuracy', home: home.passAccuracyPct, away: away.passAccuracyPct, unit: '%' },
    { label: 'Expected Goals (xG)', home: home.xg, away: away.xg, unit: '' },
    { label: 'Total Shots', home: home.shotsTotal, away: away.shotsTotal, unit: '' },
    { label: 'High Turnovers', home: home.highTurnovers, away: away.highTurnovers, unit: '' },
    { label: 'Ball Recoveries', home: home.recoveries, away: away.recoveries, unit: '' },
  ];

  return (
    <div className="space-y-6">
      <div className="fv-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex gap-2">
          {(['home', 'away'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setSide(t)}
              className={`rounded-xl px-4 py-2 text-xs font-ui font-semibold transition ${
                side === t
                  ? 'bg-[#7dfaa8] text-[#04170f] font-bold'
                  : 'border border-white/10 bg-white/[0.04] text-white/75 hover:bg-white/10'
              }`}
            >
              {DEMO_TEAM_ANALYTICS[t].name} ({DEMO_TEAM_ANALYTICS[t].formation})
            </button>
          ))}
        </div>
        <DataSourceBadge mode="demo" />
      </div>

      {/* Team Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Possession', value: `${active.possessionPct}%`, sub: `Formation ${active.formation}` },
          { label: 'Passing Accuracy', value: `${active.passAccuracyPct}%`, sub: `${active.totalPasses} total passes` },
          { label: 'Attacking Output', value: `${active.xg} xG`, sub: `${active.shotsOnTarget}/${active.shotsTotal} shots on target` },
          { label: 'Defensive PPDA', value: String(active.ppda), sub: `${active.recoveries} recoveries` },
        ].map((card) => (
          <div key={card.label} className="fv-card rounded-2xl p-5">
            <span className="text-xs font-semibold text-white/55 font-ui">{card.label}</span>
            <div className="mt-2 font-ui text-2xl font-bold text-white">{card.value}</div>
            <div className="mt-1 text-xs text-white/50">{card.sub}</div>
          </div>
        ))}
      </div>

      {/* Passing Network & Head-to-Head Bars */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="fv-card rounded-2xl p-5 space-y-3">
          <div>
            <h2 className="font-ui text-base font-bold text-white">
              {active.name} Passing Network
            </h2>
            <p className="text-xs text-white/50">
              Node size reflects touches; edge thickness reflects pass frequency
            </p>
          </div>
          <TacticalPitch
            teamData={active}
            showPassingNetwork
            accentColor={side === 'home' ? '#7dfaa8' : '#38bdf8'}
          />
        </div>

        <div className="fv-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-ui text-base font-bold text-white">
              Attacking &amp; Defensive Comparison
            </h2>
            <span className="text-xs text-white/50">
              {home.name} vs {away.name}
            </span>
          </div>

          <div className="space-y-4 pt-1">
            {comparisons.map((row) => {
              const total = row.home + row.away || 1;
              const homePct = (row.home / total) * 100;
              return (
                <div key={row.label} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-[#7dfaa8]">
                      {row.home}
                      {row.unit}
                    </span>
                    <span className="text-white/70">{row.label}</span>
                    <span className="text-sky-300">
                      {row.away}
                      {row.unit}
                    </span>
                  </div>
                  <div className="flex h-2 w-full overflow-hidden rounded-full bg-white/10">
                    <div className="bg-[#7dfaa8]" style={{ width: `${homePct}%` }} />
                    <div className="bg-sky-400 flex-1" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
