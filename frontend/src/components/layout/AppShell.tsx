import React, { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { Menu, UploadCloud } from 'lucide-react';
import { motion } from 'framer-motion';
import { Sidebar } from '../navigation/Sidebar';
import { BackendHealthPill } from '../common/BackendHealthPill';

const PAGE_TITLES: Record<string, { title: string; subtitle: string }> = {
  '/dashboard': {
    title: 'Executive Intelligence Dashboard',
    subtitle: 'Match pipeline overview, model telemetry & squad KPIs',
  },
  '/matches': {
    title: 'Match Center',
    subtitle: 'Manage fixtures, video assets, and analysis readiness',
  },
  '/upload': {
    title: 'Video Upload & Pipeline Config',
    subtitle: 'Ingest match footage and configure AI computer vision modules',
  },
  '/analysis': {
    title: 'Match Analysis Workspace',
    subtitle: 'Annotated player tracking, ball trajectory & event timeline',
  },
  '/players': {
    title: 'Player Performance Analytics',
    subtitle: 'Individual speed profiles, sprint loads & positional heatmaps',
  },
  '/teams': {
    title: 'Team Analytics',
    subtitle: 'Possession structure, passing accuracy & attacking/defensive output',
  },
  '/tactics': {
    title: 'Tactical Pitch Intelligence',
    subtitle: 'Formations, defensive line height, width, compactness & passing networks',
  },
  '/reports': {
    title: 'Intelligence Reports',
    subtitle: 'Executive match summaries and exportable tactical briefs',
  },
  '/settings': {
    title: 'System & AI Settings',
    subtitle: 'Profile, backend connection, and computer vision inference preferences',
  },
};

export const AppShell: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const meta = PAGE_TITLES[location.pathname] ?? {
    title: 'FootballVision-AI',
    subtitle: 'See the Game. Understand the Intelligence.',
  };

  return (
    <div className="fv-app-bg min-h-screen flex text-white">
      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((c) => !c)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-white/10 bg-[#040a14]/80 px-4 sm:px-6 backdrop-blur-xl">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white/80 hover:bg-white/10"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-ui text-sm sm:text-base font-bold text-white truncate">
                {meta.title}
              </h1>
              <p className="hidden sm:block text-xs text-white/50 truncate">
                {meta.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:block">
              <BackendHealthPill />
            </div>
            <div className="md:hidden">
              <BackendHealthPill compact />
            </div>
            <Link
              to="/upload"
              className="inline-flex items-center gap-2 rounded-full bg-[#7dfaa8] px-3.5 py-1.5 text-xs font-bold text-[#04170f] transition hover:bg-[#9ff0e2]"
            >
              <UploadCloud className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Upload Match</span>
            </Link>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="mx-auto max-w-7xl"
          >
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  );
};
