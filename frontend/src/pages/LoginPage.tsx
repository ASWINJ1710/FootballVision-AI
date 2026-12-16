import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, Lock, Mail, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';

export const LoginPage: React.FC = () => {
  const { login, loginDemo } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('analyst@footballvision.ai');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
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
    navigate('/dashboard');
  };

  const handleDemoAccess = () => {
    loginDemo();
    navigate('/dashboard');
  };

  return (
    <div className="fv-hero-bg relative min-h-screen flex flex-col justify-between px-6 py-8">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between">
        <Link
          to="/"
          className="font-brand text-xl sm:text-2xl bg-gradient-to-b from-[#f4fffd] to-[#9ff0e2] bg-clip-text text-transparent"
        >
          FootballVision-AI
        </Link>
        <Link
          to="/"
          className="rounded-full fv-glass-pill px-4 py-2 text-xs font-semibold text-white/85 hover:bg-white/15 transition"
        >
          Back to Hero
        </Link>
      </header>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="mx-auto w-full max-w-md my-10"
      >
        <div className="fv-card rounded-3xl p-7 sm:p-9 shadow-2xl">
          <div className="mb-6">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#7dfaa8]/30 bg-[#7dfaa8]/10 px-3 py-1 text-[11px] font-semibold text-[#7dfaa8]">
              <Sparkles className="h-3 w-3" />
              Performance Studio Access
            </div>
            <h1 className="mt-4 font-ui text-2xl font-bold text-white">
              Sign in to FootballVision-AI
            </h1>
            <p className="mt-1.5 text-sm text-white/60">
              Access match intelligence, player ReID telemetry, and tactical reports.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-200"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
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
                  className="w-full rounded-xl border border-white/15 bg-white/[0.04] py-3 pl-10 pr-4 text-sm text-white placeholder-white/30 outline-none transition focus:border-[#7dfaa8]"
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
                  className="w-full rounded-xl border border-white/15 bg-white/[0.04] py-3 pl-10 pr-11 text-sm text-white placeholder-white/30 outline-none transition focus:border-[#7dfaa8]"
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

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#7dfaa8] py-3 text-sm font-bold text-[#04170f] transition hover:bg-[#9ff0e2] disabled:opacity-60"
            >
              {submitting ? 'Signing in...' : 'Sign In'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="my-5 flex items-center gap-3 text-xs text-white/35">
            <div className="h-px flex-1 bg-white/10" />
            <span>OR</span>
            <div className="h-px flex-1 bg-white/10" />
          </div>

          <button
            type="button"
            onClick={handleDemoAccess}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.05] py-2.5 text-xs font-semibold text-white/85 transition hover:bg-white/10"
          >
            Continue with Demo Analyst Session
          </button>

          <p className="mt-4 text-center text-[11px] text-white/45">
            Auth-ready client. Connects to Django token auth when backend auth endpoints are enabled.
          </p>
        </div>
      </motion.div>

      <footer className="text-center text-xs text-white/40">
        FootballVision-AI • See the Game. Understand the Intelligence.
      </footer>
    </div>
  );
};
