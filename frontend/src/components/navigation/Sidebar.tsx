import React from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Trophy,
  UploadCloud,
  Film,
  UserCheck,
  Users,
  Crosshair,
  FileBarChart2,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface NavItem {
  label: string;
  to: string;
  icon: React.FC<{ className?: string }>;
}

interface NavGroup {
  heading: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    heading: 'OVERVIEW',
    items: [{ label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard }],
  },
  {
    heading: 'MATCH CENTER',
    items: [
      { label: 'Matches', to: '/matches', icon: Trophy },
      { label: 'Upload Match', to: '/upload', icon: UploadCloud },
      { label: 'Match Analysis', to: '/analysis', icon: Film },
    ],
  },
  {
    heading: 'PERFORMANCE',
    items: [
      { label: 'Player Analytics', to: '/players', icon: UserCheck },
      { label: 'Team Analytics', to: '/teams', icon: Users },
      { label: 'Tactical Analysis', to: '/tactics', icon: Crosshair },
    ],
  },
  {
    heading: 'INTELLIGENCE',
    items: [{ label: 'Reports', to: '/reports', icon: FileBarChart2 }],
  },
  {
    heading: 'SYSTEM',
    items: [{ label: 'Settings', to: '/settings', icon: Settings }],
  },
];

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const content = (
    <div className="flex h-full flex-col justify-between border-r border-white/10 bg-[#050d18]/95 backdrop-blur-xl">
      <div>
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
          <Link
            to="/"
            className="flex items-center gap-2.5 overflow-hidden"
            onClick={onCloseMobile}
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#7dfaa8]/15 border border-[#7dfaa8]/40 text-[#7dfaa8] font-brand text-sm">
              FV
            </div>
            {!collapsed && (
              <span className="font-brand text-base tracking-tight bg-gradient-to-b from-[#f4fffd] to-[#9ff0e2] bg-clip-text text-transparent whitespace-nowrap">
                FootballVision-AI
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={onToggleCollapse}
            className="hidden lg:flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 text-white/60 transition hover:bg-white/10 hover:text-white"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden flex h-7 w-7 items-center justify-center rounded-lg text-white/60 hover:bg-white/10 hover:text-white"
            aria-label="Close navigation"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation Groups */}
        <nav className="space-y-5 px-3 py-5 overflow-y-auto max-h-[calc(100vh-11rem)]">
          {NAV_GROUPS.map((group) => (
            <div key={group.heading}>
              {!collapsed && (
                <div className="mb-2 px-3 text-[10px] font-bold tracking-[0.16em] text-white/40 font-ui">
                  {group.heading}
                </div>
              )}
              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={onCloseMobile}
                      title={collapsed ? item.label : undefined}
                      className={({ isActive }) =>
                        `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-ui font-medium transition-all ${
                          isActive
                            ? 'bg-[#7dfaa8] text-[#04170f] font-semibold shadow-sm shadow-[#7dfaa8]/20'
                            : 'text-white/70 hover:bg-white/[0.06] hover:text-white'
                        } ${collapsed ? 'justify-center px-2' : ''}`
                      }
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>

      {/* User Profile & Logout */}
      <div className="border-t border-white/10 p-3">
        <div
          className={`flex items-center gap-3 rounded-xl bg-white/[0.04] p-2.5 border border-white/5 ${
            collapsed ? 'justify-center' : ''
          }`}
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#10704a] text-xs font-bold text-[#7dfaa8] border border-[#7dfaa8]/40">
            {user?.name?.charAt(0) || 'A'}
          </div>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <div className="truncate text-xs font-semibold text-white">
                {user?.name || 'Guest Analyst'}
              </div>
              <div className="truncate text-[11px] text-white/50">
                {user?.role || 'Preview Session'}
              </div>
            </div>
          )}
          {!collapsed && (
            <button
              type="button"
              onClick={handleLogout}
              title="Sign out"
              className="rounded-lg p-1.5 text-white/50 transition hover:bg-white/10 hover:text-rose-300"
            >
              <LogOut className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 transition-all duration-300 ${
          collapsed ? 'w-[76px]' : 'w-64'
        }`}
      >
        <div className="sticky top-0 h-screen">{content}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={onCloseMobile}
          />
          <div className="relative h-full w-68 max-w-[82vw]">{content}</div>
        </div>
      )}
    </>
  );
};
