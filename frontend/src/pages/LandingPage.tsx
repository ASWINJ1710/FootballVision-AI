import React from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  Cpu,
  Crosshair,
  Eye,
  Flame,
  Network,
  ShieldCheck,
  Video,
  ArrowUpRight,
} from 'lucide-react';
import { HeroSection } from '../components/hero/HeroSection';

const FEATURES = [
  {
    icon: Eye,
    title: 'Player & Ball Detection',
    desc: 'YOLO-powered multi-object detection with sub-frame ball tracking and goalkeeper/referee separation.',
  },
  {
    icon: Activity,
    title: 'Player ReID & Kinematics',
    desc: 'Persistent track IDs across camera cuts, extracting sprint counts, top speed, and distance covered.',
  },
  {
    icon: Flame,
    title: 'Positional Heatmaps',
    desc: 'Homography-projected pitch coordinates generating zone intensity maps for players and units.',
  },
  {
    icon: Network,
    title: 'Passing Networks',
    desc: 'Automated ball possession attribution, pass link weighting, and progressive transition graphs.',
  },
  {
    icon: Crosshair,
    title: 'Formation & Tactical Lines',
    desc: 'Dynamic 4-3-3 / 3-2-4-1 shape recognition, defensive line height, team width, and compactness.',
  },
  {
    icon: ShieldCheck,
    title: 'Offside & Set-Piece Geometry',
    desc: 'Calibrated pitch-plane offside line estimation, shot xG angles, and defensive block analysis.',
  },
];

export const LandingPage: React.FC = () => {
  const scrollToFeatures = () => {
    document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#040a14] text-white">
      <HeroSection onExploreFeatures={scrollToFeatures} />

      {/* Product Feature Highlights */}
      <section id="features" className="relative z-10 border-t border-white/10 bg-[#040a14] py-24 px-6">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div>
              <span className="font-ui text-xs font-bold uppercase tracking-[0.2em] text-[#7dfaa8]">
                Computer Vision &amp; Tactical Intelligence
              </span>
              <h2 className="mt-3 font-ui text-3xl sm:text-4xl font-bold tracking-tight text-white">
                Built for Match Analysts, Coaches &amp; Performance Labs
              </h2>
            </div>
            <p className="max-w-md text-sm text-white/65 leading-relaxed">
              Every uploaded broadcast or tactical camera feed is processed through PyTorch,
              YOLO, OpenCV, and SciPy spatial pipelines.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="fv-card fv-card-hover rounded-2xl p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#7dfaa8]/10 border border-[#7dfaa8]/25 text-[#7dfaa8]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="font-ui text-lg font-bold text-white">{feat.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-white/65">{feat.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Architecture Strip */}
          <div className="mt-16 rounded-2xl border border-white/10 bg-gradient-to-r from-[#081a24] via-[#0b232a] to-[#081822] p-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#7dfaa8] font-ui">
                <Cpu className="h-4 w-4" />
                FULL-STACK ARCHITECTURE
              </div>
              <h3 className="font-ui text-xl font-bold text-white">
                React + TypeScript Workspace Connected to Django REST &amp; PyTorch
              </h3>
              <p className="text-sm text-white/65 max-w-2xl">
                Upload match footage, monitor real-time job queues, inspect bounding-box overlays,
                and export tactical match reports from one unified command center.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 rounded-full bg-[#7dfaa8] px-6 py-3 text-sm font-bold text-[#04170f] transition hover:bg-[#9ff0e2]"
              >
                Launch Dashboard
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link
                to="/upload"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                <Video className="h-4 w-4" />
                Upload Video
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Professional Footer */}
      <footer className="border-t border-white/10 bg-[#03070f] py-10 px-6">
        <div className="mx-auto max-w-6xl flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/50">
          <div className="flex items-center gap-3">
            <span className="font-brand text-base text-white">FootballVision-AI</span>
            <span>•</span>
            <span>See the Game. Understand the Intelligence.</span>
          </div>
          <div className="flex items-center gap-5">
            <Link to="/dashboard" className="hover:text-white transition">Dashboard</Link>
            <Link to="/matches" className="hover:text-white transition">Matches</Link>
            <Link to="/tactics" className="hover:text-white transition">Tactics</Link>
            <Link to="/reports" className="hover:text-white transition">Reports</Link>
            <Link to="/login" className="hover:text-white transition">Sign in</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};
