import React, { useState } from 'react';
import { Activity, Gauge, Navigation, Zap } from 'lucide-react';
import {
  Line,
  LineChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DEMO_PLAYERS } from '../data/demoData';
import { TacticalPitch } from '../components/football-pitch/TacticalPitch';
import { DataSourceBadge } from '../components/common/StatusBadge';

export const PlayerAnalyticsPage: React.FC = () => {
  const [selectedId, setSelectedId] = useState(DEMO_PLAYERS[0].id);
  const player = DEMO_PLAYERS.find((p) => p.id === selectedId) || DEMO_PLAYERS[0];

  return (
    <div className="space-y-6">
      {/* Player Selector Strip */}
      <div className="fv-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {DEMO_PLAYERS.map((p) => {
            const active = p.id === player.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedId(p.id)}
                className={`rounded-xl px-4 py-2 text-xs font-ui font-semibold transition ${
                  active
                    ? 'bg-[#7dfaa8] text-[#04170f] font-bold'
                    : 'border border-white/10 bg-white/[0.04] text-white/75 hover:bg-white/10'
                }`}
              >
                #{p.number} {p.name} ({p.role})
              </button>
            );
          })}
        </div>
        <DataSourceBadge mode="demo" />
      </div>

      {/* Player Profile & KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Top Speed', value: `${player.topSpeedKmh} km/h`, sub: `Avg ${player.avgSpeedKmh} km/h`, icon: Zap },
          { label: 'Distance Covered', value: `${player.distanceKm} km`, sub: `${player.sprintCount} high-speed sprints`, icon: Navigation },
          { label: 'Pass Accuracy', value: `${player.passAccuracyPct}%`, sub: `${player.passesCompleted} passes completed`, icon: Activity },
          { label: 'Recognized Actions', value: String(player.actionsCount), sub: `${player.teamName} • ${player.role}`, icon: Gauge },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="fv-card rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-white/55 font-ui">{stat.label}</span>
                <Icon className="h-4 w-4 text-[#7dfaa8]" />
              </div>
              <div className="mt-2.5 font-ui text-2xl font-bold text-white">{stat.value}</div>
              <div className="mt-1 text-xs text-white/50">{stat.sub}</div>
            </div>
          );
        })}
      </div>

      {/* Heatmap + Speed Movement Chart */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="fv-card rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-ui text-base font-bold text-white">
                Positional Heatmap — {player.name}
              </h2>
              <p className="text-xs text-white/50">
                Track ID #{player.trackId} • {player.teamName} ({player.role})
              </p>
            </div>
          </div>
          <TacticalPitch heatmapZones={player.heatmapZones} showPassingNetwork={false} />
        </div>

        <div className="fv-card rounded-2xl p-5 space-y-4">
          <div>
            <h2 className="font-ui text-base font-bold text-white">
              Match Speed &amp; Sprint Profile (km/h)
            </h2>
            <p className="text-xs text-white/50">Peak velocity intervals across 90 minutes</p>
          </div>
          <div className="h-68 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={player.speedTimeline}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="minute" stroke="rgba(255,255,255,0.45)" fontSize={12} />
                <YAxis stroke="rgba(255,255,255,0.45)" fontSize={12} domain={[0, 38]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#07111e',
                    border: '1px solid rgba(255,255,255,0.15)',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="speed"
                  name="Speed (km/h)"
                  stroke="#7dfaa8"
                  strokeWidth={2.5}
                  dot={{ fill: '#7dfaa8', r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
