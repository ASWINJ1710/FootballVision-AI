import React from 'react';
import type { TeamAnalyticsSummary } from '../../types';

interface TacticalPitchProps {
  teamData?: TeamAnalyticsSummary;
  heatmapZones?: number[][]; // 6 cols x 4 rows
  showPassingNetwork?: boolean;
  showDefensiveLine?: boolean;
  showWidthGuides?: boolean;
  accentColor?: string;
  compact?: boolean;
}

export const TacticalPitch: React.FC<TacticalPitchProps> = ({
  teamData,
  heatmapZones,
  showPassingNetwork = true,
  showDefensiveLine = false,
  showWidthGuides = false,
  accentColor = '#7dfaa8',
  compact = false,
}) => {
  const nodesMap = new Map<number, { x: number; y: number; label: string; touches: number }>();
  teamData?.passingNodes.forEach((n) => nodesMap.set(n.id, n));

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl border border-white/10 bg-[#061815] ${
        compact ? 'p-2' : 'p-3 sm:p-4'
      }`}
    >
      <svg
        viewBox="0 0 105 68"
        className="w-full h-auto block"
        role="img"
        aria-label="Interactive tactical football pitch"
      >
        <defs>
          <linearGradient id="pitchTurf" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#09241c" />
            <stop offset="50%" stopColor="#0b2d22" />
            <stop offset="100%" stopColor="#071d17" />
          </linearGradient>
        </defs>

        {/* Pitch turf */}
        <rect x="0" y="0" width="105" height="68" fill="url(#pitchTurf)" rx="2" />

        {/* Subtle mowing stripes */}
        {[0, 2, 4, 6, 8].map((i) => (
          <rect
            key={i}
            x={i * 10.5}
            y="0"
            width="10.5"
            height="68"
            fill="#ffffff"
            fillOpacity="0.018"
          />
        ))}

        {/* Heatmap overlay (6 cols x 4 rows) */}
        {heatmapZones &&
          heatmapZones.map((col, ci) =>
            col.map((intensity, ri) => {
              const x = (ci * 105) / heatmapZones.length;
              const y = (ri * 68) / col.length;
              const w = 105 / heatmapZones.length;
              const h = 68 / col.length;
              const alpha = Math.min(0.62, (intensity / 100) * 0.62);
              return (
                <rect
                  key={`${ci}-${ri}`}
                  x={x}
                  y={y}
                  width={w}
                  height={h}
                  fill={intensity > 75 ? '#ef4444' : intensity > 45 ? '#f59e0b' : accentColor}
                  fillOpacity={alpha}
                />
              );
            })
          )}

        {/* Pitch markings */}
        <g stroke="#ffffff" strokeOpacity="0.28" strokeWidth="0.35" fill="none">
          <rect x="2" y="2" width="101" height="64" />
          <line x1="52.5" y1="2" x2="52.5" y2="66" />
          <circle cx="52.5" cy="34" r="9.15" />
          <circle cx="52.5" cy="34" r="0.45" fill="#ffffff" fillOpacity="0.4" />
          {/* Left penalty area */}
          <rect x="2" y="13.84" width="16.5" height="40.32" />
          <rect x="2" y="24.84" width="5.5" height="18.32" />
          {/* Right penalty area */}
          <rect x="86.5" y="13.84" width="16.5" height="40.32" />
          <rect x="97.5" y="24.84" width="5.5" height="18.32" />
        </g>

        {/* Defensive Line Overlay */}
        {showDefensiveLine && teamData && (
          <g>
            <line
              x1={teamData.team === 'home' ? 24 : 74}
              y1="4"
              x2={teamData.team === 'home' ? 24 : 74}
              y2="64"
              stroke="#38bdf8"
              strokeWidth="0.6"
              strokeDasharray="1.8 1.2"
            />
            <text
              x={teamData.team === 'home' ? 25.5 : 61}
              y="7.5"
              fill="#38bdf8"
              fontSize="2.4"
              fontWeight="700"
            >
              DEF LINE {teamData.defensiveLineHeightM}m
            </text>
          </g>
        )}

        {/* Width & Compactness Guides */}
        {showWidthGuides && teamData && (
          <g>
            <line
              x1="45"
              y1="14"
              x2="45"
              y2="54"
              stroke="#fbbf24"
              strokeWidth="0.5"
              strokeDasharray="1.2 1.2"
            />
            <text x="46.5" y="16" fill="#fbbf24" fontSize="2.3" fontWeight="700">
              WIDTH {teamData.teamWidthM}m • COMPACT {teamData.compactnessM}m
            </text>
          </g>
        )}

        {/* Passing Network Links */}
        {showPassingNetwork &&
          teamData?.passingLinks.map((link, idx) => {
            const from = nodesMap.get(link.from);
            const to = nodesMap.get(link.to);
            if (!from || !to) return null;
            const strokeW = Math.max(0.35, Math.min(1.6, link.count / 18));
            return (
              <line
                key={idx}
                x1={from.x}
                y1={(from.y / 100) * 68}
                x2={to.x}
                y2={(to.y / 100) * 68}
                stroke={accentColor}
                strokeOpacity="0.48"
                strokeWidth={strokeW}
              />
            );
          })}

        {/* Player Nodes */}
        {teamData?.passingNodes.map((node) => {
          const cy = (node.y / 100) * 68;
          const radius = Math.max(2.1, Math.min(3.5, node.touches / 28));
          return (
            <g key={node.id}>
              <circle
                cx={node.x}
                cy={cy}
                r={radius}
                fill="#071521"
                stroke={accentColor}
                strokeWidth="0.65"
              />
              <text
                x={node.x}
                y={cy + 0.8}
                textAnchor="middle"
                fill="#ffffff"
                fontSize="2.1"
                fontWeight="700"
              >
                {node.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
