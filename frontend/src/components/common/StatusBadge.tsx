import React from 'react';
import type { DataSourceMode, MatchStatus } from '../../types';

export const DataSourceBadge: React.FC<{ mode: DataSourceMode }> = ({ mode }) => {
  if (mode === 'live') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#7dfaa8]/30 bg-[#7dfaa8]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#7dfaa8]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#7dfaa8]" />
        Live API
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-400/10 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
      <span className="h-1.5 w-1.5 rounded-full bg-amber-300" />
      Demo Preview
    </span>
  );
};

export const MatchStatusBadge: React.FC<{ status: MatchStatus }> = ({ status }) => {
  const styles: Record<MatchStatus, string> = {
    completed: 'border-[#7dfaa8]/30 bg-[#7dfaa8]/10 text-[#7dfaa8]',
    processing: 'border-sky-400/30 bg-sky-400/10 text-sky-300',
    queued: 'border-amber-400/30 bg-amber-400/10 text-amber-300',
    pending: 'border-white/20 bg-white/5 text-white/70',
    failed: 'border-rose-400/30 bg-rose-400/10 text-rose-300',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${styles[status]}`}
    >
      {status === 'processing' && (
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-sky-300" />
      )}
      {status}
    </span>
  );
};
