import React, { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { checkBackendHealth } from '../../api/health';
import type { HealthResponse } from '../../types';

export const BackendHealthPill: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [checking, setChecking] = useState(true);

  const runCheck = useCallback(async () => {
    setChecking(true);
    const res = await checkBackendHealth();
    setHealth(res);
    setChecking(false);
  }, []);

  useEffect(() => {
    void runCheck();
    const id = setInterval(() => void runCheck(), 30000);
    return () => clearInterval(id);
  }, [runCheck]);

  const statusColor =
    health?.status === 'healthy'
      ? 'bg-[#7dfaa8]'
      : health?.status === 'unconfigured'
      ? 'bg-amber-400'
      : 'bg-rose-400';

  const statusLabel = checking
    ? 'Checking API...'
    : health?.status === 'healthy'
    ? `Django API Online (${health.latencyMs}ms)`
    : health?.status === 'unconfigured'
    ? 'Django Online • /health/ 404'
    : 'Backend Offline';

  return (
    <div
      className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-white/80"
      title={health?.message || 'Checking Django REST backend'}
    >
      <span className={`h-2 w-2 rounded-full ${statusColor}`} />
      {!compact && <span className="font-ui font-medium">{statusLabel}</span>}
      <button
        type="button"
        onClick={() => void runCheck()}
        className="ml-0.5 rounded-full p-0.5 text-white/50 transition hover:bg-white/10 hover:text-white"
        aria-label="Refresh backend health"
      >
        <RefreshCw className={`h-3 w-3 ${checking ? 'animate-spin' : ''}`} />
      </button>
    </div>
  );
};
