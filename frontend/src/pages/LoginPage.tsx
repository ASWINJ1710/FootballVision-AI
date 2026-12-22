import React, { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Radar,
  ShieldCheck,
  Sparkles,
  Target,
  User,
} from 'lucide-react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from 'framer-motion';
import { useAuth } from '../context/AuthContext';

const FLOATING_BADGES = [
  { icon: Radar, label: 'YOLO Detection', className: 'top-8 -left-6', delay: 0 },
  { icon: Activity, label: 'ByteTrack IDs', className: 'top-20 -right-8', delay: 0.8 },
  { icon: Target, label: 'Ball Possession', className: 'bottom-20 -left-8', delay: 1.6 },
  { icon: ShieldCheck, label: 'Pitch Vision', className: 'bottom-8 -right-4', delay: 2.2 },
];

/** Custom 3D holographic football emblem with rotating orbital rings */
const FootballCrest3D: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [16, -16]), { stiffness: 160, damping: 18 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-16, 16]), { stiffness: 160, damping: 18 });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    mx.set((e.clientX - rect.left) / rect.width - 0.5);
    my.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleLeave = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className="relative mx-auto flex h-[340px] w-[340px] sm:h-[390px] sm:w-[390px] items-center justify-center select-none"
      style={{ perspective: 1100 }}
    >
      {/* Ambient Radial Core Glow */}
      <motion.div
        animate={{ scale: [1, 1.12, 1], opacity: [0.45, 0.7, 0.45] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(125,250,168,0.42)_0%,rgba(56,189,248,0.16)_45%,transparent_72%)] blur-2xl"
      />

      {/* Mouse-reactive 3D Tilting Stage */}
      <motion.div
        style={{ rotateX: rx, rotateY: ry, transformStyle: 'preserve-3d' }}
        className="relative flex h-full w-full items-center justify-center"
      >
        {/* Outer Orbit Ring (Emerald) */}
        <motion.div
          animate={{ rotateZ: 360 }}
          transition={{ duration: 22, repeat: Infinity, ease: 'linear' }}
          style={{
            transform: 'rotateX(68deg) translateZ(10px)',
            transformStyle: 'preserve-3d',
          }}
          className="absolute h-72 w-72 sm:h-80 sm:w-80 rounded-full border border-[#7dfaa8]/45 shadow-[0_0_28px_rgba(125,250,168,0.25)]"
        >
          <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 h-3 w-3 rounded-full bg-[#7dfaa8] shadow-[0_0_14px_#7dfaa8]" />
          <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 h-2 w-2 rounded-full bg-[#38bdf8] shadow-[0_0_10px_#38bdf8]" />
        </motion.div>

        {/* Secondary Orbit Ring (Cyan, opposite tilt) */}
        <motion.div
          animate={{ rotateZ: -360 }}
          transition={{ duration: 16, repeat: Infinity, ease: 'linear' }}
          style={{
            transform: 'rotateX(66deg) rotateY(42deg) translateZ(20px)',
          }}
          className="absolute h-60 w-60 sm:h-68 sm:w-68 rounded-full border border-[#38bdf8]/40 border-dashed"
        >
          <span className="absolute top-1/2 -right-1.5 -translate-y-1/2 h-2.5 w-2.5 rounded-full bg-[#38bdf8] shadow-[0_0_12px_#38bdf8]" />
        </motion.div>

        {/* Floating 3D Hexagonal Football Crest Sphere */}
        <motion.div
          animate={{ y: [-8, 8, -8] }}
          transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transform: 'translateZ(48px)' }}
          className="relative flex h-36 w-36 sm:h-40 sm:w-40 items-center justify-center rounded-full border border-[#7dfaa8]/50 bg-gradient-to-br from-[#0e3a2d] via-[#061b18] to-[#040d16] shadow-[0_24px_60px_rgba(0,0,0,0.65),inset_0_2px_22px_rgba(125,250,168,0.28)]"
        >
          {/* Specular Gloss Highlight */}
          <div className="pointer-events-none absolute top-3 left-6 h-10 w-16 rounded-full bg-white/15 blur-md -rotate-24" />

          {/* Crisp Geometric Football SVG */}
          <motion.svg
            viewBox="0 0 120 120"
            className="h-24 w-24 sm:h-28 sm:w-28 drop-shadow-[0_0_14px_rgba(125,250,168,0.55)]"
            animate={{ rotate: 360 }}
            transition={{ duration: 36, repeat: Infinity, ease: 'linear' }}
          >
            <defs>
              <linearGradient id="fvBallGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#9ff0e2" />
                <stop offset="55%" stopColor="#7dfaa8" />
                <stop offset="100%" stopColor="#38bdf8" />
              </linearGradient>
            </defs>
            <circle cx="60" cy="60" r="46" fill="none" stroke="url(#fvBallGrad)" strokeWidth="2.4" />
            <polygon
              points="60,36 79,50 72,72 48,72 41,50"
              fill="rgba(125,250,168,0.18)"
              stroke="url(#fvBallGrad)"
              strokeWidth="2.2"
            />
            <line x1="60" y1="36" x2="60" y2="14" stroke="url(#fvBallGrad)" strokeWidth="2" />
            <line x1="79" y1="50" x2="103" y2="45" stroke="url(#fvBallGrad)" strokeWidth="2" />
            <line x1="72" y1="72" x2="87" y2="96" stroke="url(#fvBallGrad)" strokeWidth="2" />
            <line x1="48" y1="72" x2="33" y2="96" stroke="url(#fvBallGrad)" strokeWidth="2" />
            <line x1="41" y1="50" x2="17" y2="45" stroke="url(#fvBallGrad)" strokeWidth="2" />
            <circle cx="60" cy="60" r="4.5" fill="#7dfaa8" />
          </motion.svg>
        </motion.div>

        {/* Depth-Layered Floating Feature Pills */}
        {FLOATING_BADGES.map(({ icon: Icon, label, className, delay }) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1, y: [0, -6, 0] }}
            transition={{
              opacity: { duration: 0.5, delay: delay * 0.2 },
              scale: { duration: 0.5, delay: delay * 0.2 },
              y: { duration: 4.2, repeat: Infinity, ease: 'easeInOut', delay },
            }}
            style={{ transform: 'translateZ(68px)' }}
            className={`hidden sm:flex items-center gap-2 absolute ${className} rounded-full border border-white/15 bg-[#06181a]/80 backdrop-blur-md px-3.5 py-1.5 text-[11px] font-semibold text-white/90 shadow-[0_12px_28px_rgba(0,0,0,0.45)]`}
          >
            <Icon className="h-3.5 w-3.5 text-[#7dfaa8]" />
            <span>{label}</span>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
};

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (mode === 'register' && name.trim().length < 2) {
      setError('Please enter your name.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setSubmitting(true);
    const res = await login(email.trim(), password);
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error ?? 'Authentication failed.');
      return;
    }
    navigate('/upload');
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#030b14] text-white flex flex-col justify-between">
      {/* Subtle Animated Pitch Grid & Aurora Backdrop */}
      <div
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            'linear-gradient(rgba(125,250,168,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(125,250,168,0.12) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />
      <div className="pointer-events-none absolute -top-40 -left-40 h-[520px] w-[520px] rounded-full bg-[#7dfaa8]/12 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-40 -right-40 h-[520px] w-[520px] rounded-full bg-[#38bdf8]/12 blur-[120px]" />

      {/* Top Header */}
      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-6">
        <Link
          to="/"
          className="flex items-center gap-2.5 font-brand text-xl sm:text-2xl bg-gradient-to-b from-[#f4fffd] to-[#9ff0e2] bg-clip-text text-transparent"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#7dfaa8]/40 bg-[#7dfaa8]/15">
            <Sparkles className="h-4 w-4 text-[#7dfaa8]" />
          </span>
          FootballVision-AI
        </Link>
        <Link
          to="/"
          className="rounded-full border border-white/15 bg-white/[0.06] backdrop-blur px-4 py-2 text-xs font-semibold text-white/85 hover:bg-white/12 transition"
        >
          Back to Home
        </Link>
      </header>

      {/* Main Split-Screen 3D Showcase + Glass Login Card */}
      <main className="relative z-10 mx-auto grid w-full max-w-6xl flex-1 items-center gap-10 px-6 py-6 lg:grid-cols-2">
        {/* Left: 3D Animated FootballVision-AI Emblem Stage */}
        <motion.div
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="flex flex-col items-center text-center"
        >
          <FootballCrest3D />
          <h2 className="mt-2 font-ui text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            See the Game in{' '}
            <span className="bg-gradient-to-r from-[#7dfaa8] to-[#38bdf8] bg-clip-text text-transparent">
              Real-Time 3D Vision
            </span>
          </h2>
          <p className="mt-2 max-w-md text-xs sm:text-sm text-white/55">
            Upload match footage for YOLO detection, persistent ByteTrack IDs, shirt-color team splits, ball possession, and live annotated video tracking.
          </p>
        </motion.div>

        {/* Right: Frosted-Glass Login / Register Card */}
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="mx-auto w-full max-w-md"
        >
          <div className="relative rounded-3xl border border-white/15 bg-white/[0.05] backdrop-blur-xl p-7 sm:p-9 shadow-[0_30px_90px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.12)]">
            {/* Subtle top glow border */}
            <div className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#7dfaa8]/70 to-transparent" />

            {/* Mode Switcher */}
            <div className="mb-6 grid grid-cols-2 rounded-2xl border border-white/10 bg-black/30 p-1 text-xs font-semibold">
              {(['login', 'register'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    setMode(tab);
                    setError(null);
                  }}
                  className={`relative rounded-xl py-2 transition ${
                    mode === tab ? 'text-[#04170f]' : 'text-white/60 hover:text-white'
                  }`}
                >
                  {mode === tab && (
                    <motion.span
                      layoutId="loginTabPill"
                      className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#7dfaa8] to-[#5eead4]"
                      transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                    />
                  )}
                  <span className="relative z-10">
                    {tab === 'login' ? 'Sign In' : 'Create Account'}
                  </span>
                </button>
              ))}
            </div>

            <div className="mb-5">
              <h1 className="font-ui text-2xl font-bold text-white">
                {mode === 'login' ? 'Welcome back' : 'Create your workspace'}
              </h1>
              <p className="mt-1 text-xs text-white/55">
                {mode === 'login'
                  ? 'Sign in to analyze football footage and view live tracking.'
                  : 'Get started with FootballVision-AI video analytics.'}
              </p>
            </div>

            <AnimatePresence mode="wait">
              {error && (
                <motion.div
                  key="error"
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  role="alert"
                  className="mb-4 rounded-xl border border-rose-400/35 bg-rose-500/10 px-4 py-2.5 text-xs font-medium text-rose-200"
                >
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <AnimatePresence initial={false}>
                {mode === 'register' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <label htmlFor="name" className="block text-xs font-semibold text-white/75 mb-1.5">
                      Full Name
                    </label>
                    <div className="relative">
                      <User className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40" />
                      <input
                        id="name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Alex Morgan"
                        className="w-full rounded-xl border border-white/15 bg-black/30 py-3 pl-10 pr-4 text-sm text-white placeholder-white/30 outline-none transition focus:border-[#7dfaa8] focus:ring-2 focus:ring-[#7dfaa8]/20"
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div>
                <label htmlFor="email" className="block text-xs font-semibold text-white/75 mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40" />
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="analyst@club.com"
                    className="w-full rounded-xl border border-white/15 bg-black/30 py-3 pl-10 pr-4 text-sm text-white placeholder-white/30 outline-none transition focus:border-[#7dfaa8] focus:ring-2 focus:ring-[#7dfaa8]/20"
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="block text-xs font-semibold text-white/75 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40" />
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-white/15 bg-black/30 py-3 pl-10 pr-11 text-sm text-white placeholder-white/30 outline-none transition focus:border-[#7dfaa8] focus:ring-2 focus:ring-[#7dfaa8]/20"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-white/45 hover:text-white"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <motion.button
                whileHover={{ scale: 1.015 }}
                whileTap={{ scale: 0.985 }}
                type="submit"
                disabled={submitting}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#7dfaa8] to-[#5eead4] py-3.5 text-sm font-bold text-[#04170f] shadow-[0_10px_30px_rgba(125,250,168,0.3)] transition hover:brightness-110 disabled:opacity-60"
              >
                {submitting
                  ? 'Please wait...'
                  : mode === 'login'
                  ? 'Sign In to Studio'
                  : 'Create Account & Continue'}
                <ArrowRight className="h-4 w-4" />
              </motion.button>
            </form>
          </div>
        </motion.div>
      </main>

      <footer className="relative z-10 text-center py-5 text-xs text-white/35">
        FootballVision-AI • Computer Vision Football Analytics Platform
      </footer>
    </div>
  );
};
