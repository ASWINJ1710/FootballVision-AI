import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Play, Sparkles } from 'lucide-react';
import { HERO_THEMES, renderBallSprite } from '../../assets/ballSprites';
import { HERO_MEDIA_SRC } from '../../assets/heroMedia';
import { useAuth } from '../../context/AuthContext';

interface BallSpec {
  size: number;
  topPct: number;
  leftPct: number;
  isBack: boolean;
}

const BALL_SPECS: BallSpec[] = [
  { size: 95, topPct: 17, leftPct: 25, isBack: false },
  { size: 55, topPct: 64, leftPct: 23, isBack: false },
  { size: 105, topPct: 45, leftPct: 71, isBack: false },
  { size: 60, topPct: 15, leftPct: 68, isBack: false },
  { size: 65, topPct: 80, leftPct: 19, isBack: false },
  { size: 75, topPct: 63, leftPct: 75, isBack: false },
  { size: 40, topPct: 18, leftPct: 35, isBack: true },
  { size: 34, topPct: 52, leftPct: 29, isBack: true },
  { size: 45, topPct: 80, leftPct: 68, isBack: true },
];

const FLOAT_PERIODS = [5, 7, 6, 8, 5.5, 6.5, 9, 11, 10];

interface BubbleItem {
  id: number;
  size: number;
  leftPct: number;
  duration: number;
}

export const HeroSection: React.FC<{ onExploreFeatures: () => void }> = ({
  onExploreFeatures,
}) => {
  const [mode, setMode] = useState<0 | 1>(0);
  const [bubbles, setBubbles] = useState<BubbleItem[]>([]);
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const stageRef = useRef<HTMLDivElement>(null);
  const frontRef = useRef<HTMLDivElement>(null);
  const backRef = useRef<HTMLDivElement>(null);
  const ballImgRefs = useRef<(HTMLImageElement | null)[]>([]);
  const pointerRef = useRef({ x: 0, y: 0, px: -999, py: -999 });
  const cameraRef = useRef({ x: 0, y: 0 });
  const ballStateRef = useRef(
    BALL_SPECS.map((s, i) => ({
      rx: 0,
      ry: 0,
      angle: i * 40,
      baseOpacity: s.isBack ? 0.6 : 1,
    }))
  );

  const activeTheme = HERO_THEMES[mode];

  // Generate shaded 3D football sprites once per theme
  const spritesByTheme = useMemo(
    () =>
      HERO_THEMES.map((theme) =>
        [0, 1, 2].map((i) => renderBallSprite(theme.ballColor, i * 0.9, i * 1.7))
      ),
    []
  );

  // Sync CSS custom properties when switching between Squad Poster & Team Lineup
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--fv-in', activeTheme.inColor);
    root.style.setProperty('--fv-mid', activeTheme.midColor);
    root.style.setProperty('--fv-out', activeTheme.outColor);
    root.style.setProperty('--fv-accent', activeTheme.accent);
  }, [activeTheme]);

  // Pointer parallax & 3D ball repulsion animation loop (preserved from hero index)
  useEffect(() => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const handlePointerMove = (e: PointerEvent) => {
      pointerRef.current.x = e.clientX / window.innerWidth - 0.5;
      pointerRef.current.y = e.clientY / window.innerHeight - 0.5;
      pointerRef.current.px = e.clientX;
      pointerRef.current.py = e.clientY;
    };

    window.addEventListener('pointermove', handlePointerMove);

    let rafId = 0;
    const loop = () => {
      const t = performance.now() / 1000;
      const m = pointerRef.current;
      const c = cameraRef.current;
      c.x += (m.x - c.x) * 0.05;
      c.y += (m.y - c.y) * 0.05;

      if (stageRef.current) {
        stageRef.current.style.translate = `${c.x * 24}px ${c.y * 16}px`;
      }
      if (frontRef.current) {
        frontRef.current.style.transform = `translate(${c.x * 60}px, ${c.y * 60}px)`;
      }
      if (backRef.current) {
        backRef.current.style.transform = `translate(${c.x * -30}px, ${c.y * -30}px)`;
      }

      ballStateRef.current.forEach((b, i) => {
        const el = ballImgRefs.current[i];
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const dx = m.px - rect.left - rect.width / 2;
        const dy = m.py - rect.top - rect.height / 2;
        const dist = Math.hypot(dx, dy) || 1;
        const force = Math.max(0, (400 - dist) / 400);

        b.rx += ((-80 * force * dx) / dist - b.rx) * 0.1;
        b.ry += ((-80 * force * dy) / dist - b.ry) * 0.1;
        b.angle += 0.2 * (1 + force * 5);

        const phase = ((t + i * 0.7) * Math.PI * 2) / FLOAT_PERIODS[i];
        const floatY = calm ? 0 : Math.sin(phase) * 15;
        el.style.transform = `translate(${b.rx}px, ${b.ry + floatY}px) rotate(${b.angle}deg)`;
        el.style.opacity = String(b.baseOpacity);
      });

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      cancelAnimationFrame(rafId);
    };
  }, []);

  // Rising glowing bubbles (preserved from hero index)
  useEffect(() => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (calm) return;

    let nextId = 1;
    const interval = setInterval(() => {
      if (document.hidden) return;
      const id = nextId++;
      const duration = Math.random() * 6 + 4;
      setBubbles((prev) => [
        ...prev.slice(-18),
        {
          id,
          size: Math.random() * 14 + 6,
          leftPct: Math.random() * 100,
          duration,
        },
      ]);
    }, 450);

    return () => clearInterval(interval);
  }, []);

  const handleGetStarted = () => {
    navigate(isAuthenticated ? '/dashboard' : '/login');
  };

  return (
    <section className="fv-hero-bg relative h-screen min-h-[680px] w-full overflow-hidden select-none">
      {/* Rising Bubbles Layer */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {bubbles.map((b) => (
          <i
            key={b.id}
            className="fv-bubble"
            style={{
              width: `${b.size}px`,
              height: `${b.size}px`,
              left: `${b.leftPct}%`,
              animationDuration: `${b.duration}s`,
              background: `radial-gradient(circle at 35% 30%, #fff, ${activeTheme.accent} 45%, transparent 70%)`,
            }}
          />
        ))}
      </div>

      {/* Back Balls Layer */}
      <div ref={backRef} className="pointer-events-none absolute inset-0 z-0">
        {BALL_SPECS.map((spec, i) =>
          spec.isBack ? (
            <img
              key={i}
              ref={(el) => {
                ballImgRefs.current[i] = el;
              }}
              src={spritesByTheme[mode][i % 3]}
              alt=""
              className="absolute drop-shadow-[0_12px_18px_rgba(0,0,0,0.45)]"
              style={{
                width: `${spec.size}px`,
                top: `${spec.topPct}%`,
                left: `${spec.leftPct}%`,
                opacity: 0.6,
              }}
            />
          ) : null
        )}
      </div>

      {/* Centered Animated Visual Stage */}
      <div
        ref={stageRef}
        className="fv-stage-anim pointer-events-none absolute inset-x-0 bottom-0 top-22 z-[1] flex items-end justify-center"
      >
        <AnimatePresence mode="wait">
          <motion.img
            key={mode}
            src={HERO_MEDIA_SRC[mode]}
            alt={mode === 0 ? 'Squad tracking visual' : 'Team lineup tactical board'}
            initial={{ opacity: 0, scale: 0.88, filter: 'blur(12px)' }}
            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, scale: 0.9, filter: 'blur(12px)' }}
            transition={{ duration: 0.55, ease: 'easeOut' }}
            className={`h-[60vh] lg:h-[calc(100vh-6rem)] max-w-[92vw] lg:max-w-[46vw] object-contain object-bottom drop-shadow-[0_25px_30px_rgba(0,0,0,0.55)] ${
              mode === 0 ? 'fv-photo-poster' : ''
            }`}
          />
        </AnimatePresence>
      </div>

      {/* Header (Preserved Pill Nav + FootballVision-AI Brand + Auth CTA) */}
      <header className="relative z-30 flex w-full items-center justify-between px-[4%] py-6">
        <Link
          to="/"
          className="font-brand text-xl sm:text-2xl lg:text-[1.9rem] tracking-tight bg-gradient-to-b from-[#f4fffd] via-[#d7fff5] to-[#9ff0e2] bg-clip-text text-transparent"
        >
          FootballVision-AI
        </Link>

        <nav className="hidden lg:flex items-center gap-1.5 rounded-full fv-glass-pill p-1.5">
          {[
            { label: 'Dashboard', to: '/dashboard', active: true },
            { label: 'Matches', to: '/matches' },
            { label: 'Upload', to: '/upload' },
            { label: 'Players', to: '/players' },
            { label: 'Tactics', to: '/tactics' },
          ].map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`font-ui text-[0.85rem] font-medium px-5 py-2 rounded-full transition-all duration-300 ${
                item.active
                  ? 'text-[#04170f] font-bold'
                  : 'text-white/75 hover:text-[#04170f]'
              }`}
              style={
                item.active
                  ? { backgroundColor: activeTheme.accent }
                  : undefined
              }
              onMouseEnter={(e) => {
                if (!item.active) {
                  e.currentTarget.style.backgroundColor = activeTheme.accent;
                }
              }}
              onMouseLeave={(e) => {
                if (!item.active) {
                  e.currentTarget.style.backgroundColor = 'transparent';
                }
              }}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <button
          type="button"
          onClick={handleGetStarted}
          className="rounded-full bg-black/50 border border-white/15 px-6 py-2.5 text-sm font-semibold text-white backdrop-blur-md transition duration-300 hover:-translate-y-0.5 hover:border-white/30"
        >
          {isAuthenticated ? 'Open Studio' : 'Sign in'}
        </button>
      </header>

      {/* Left Column: Tagline, Headline, Description, Primary & Secondary CTAs */}
      <div className="pointer-events-none absolute inset-y-0 left-[4%] z-20 flex flex-col justify-end pb-8 sm:pb-10 pt-24 max-w-[380px] sm:max-w-[420px]">
        <div className="pointer-events-auto space-y-4">
          <div
            className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-ui font-semibold backdrop-blur-md"
            style={{
              borderColor: `${activeTheme.accent}55`,
              backgroundColor: `${activeTheme.accent}18`,
              color: activeTheme.accent,
            }}
          >
            <Sparkles className="h-3.5 w-3.5" />
            See the Game. Understand the Intelligence.
          </div>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-[4.2rem] leading-[1.02] text-white drop-shadow-md">
            See the Game
          </h1>

          <p className="text-sm sm:text-[15px] leading-relaxed text-white/75">
            Computer vision, player ReID, ball tracking, and automated tactical analytics
            built for elite football performance teams.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={handleGetStarted}
              className="group inline-flex items-center gap-4 rounded-full bg-black/60 border border-white/15 pl-5 pr-1.5 py-1.5 text-sm font-semibold text-white backdrop-blur-md transition duration-300 hover:-translate-y-0.5"
            >
              <span>Get Started</span>
              <span
                className="flex h-9 w-9 items-center justify-center rounded-full text-[#04170f] transition-transform duration-300 group-hover:translate-x-0.5"
                style={{ backgroundColor: activeTheme.accent }}
              >
                <ArrowRight className="h-4 w-4" />
              </span>
            </button>

            <button
              type="button"
              onClick={onExploreFeatures}
              className="inline-flex items-center gap-2 rounded-full fv-glass-pill px-5 py-3 text-sm font-semibold text-white/90 transition duration-300 hover:-translate-y-0.5 hover:bg-white/15"
            >
              <Play className="h-3.5 w-3.5" />
              Explore Features
            </button>
          </div>

          <p className="text-xs text-white/55 pt-1">
            Preview workspace ready. Connect Django REST &amp; PyTorch pipelines via{' '}
            <code className="text-white/80">/api/health/</code>.
          </p>
        </div>
      </div>

      {/* Right Column: Interactive Mode Switcher Cards + "Understand the Play" */}
      <div className="pointer-events-none absolute inset-y-0 right-[4%] z-20 hidden md:flex flex-col items-end justify-end pb-10 pt-24 text-right gap-6">
        <div className="pointer-events-auto flex gap-4">
          {HERO_THEMES.map((theme, idx) => {
            const active = mode === idx;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => setMode(idx as 0 | 1)}
                className="group relative w-[135px] rounded-[28px] bg-white/[0.06] px-4 pb-4 pt-20 text-center backdrop-blur-md transition-all duration-300 hover:-translate-y-1"
                style={{
                  border: `1px solid ${active ? theme.accent : 'rgba(255,255,255,0.12)'}`,
                }}
              >
                <img
                  src={HERO_MEDIA_SRC[idx]}
                  alt={theme.label}
                  className="pointer-events-none mx-auto -mt-28 mb-2 h-[140px] w-[108px] object-contain drop-shadow-[0_20px_25px_rgba(0,0,0,0.65)] transition-transform duration-500 group-hover:-translate-y-5 group-hover:-rotate-6 group-hover:scale-110"
                />
                <span className="block font-ui text-xs font-semibold text-white">
                  {theme.label}
                </span>
              </button>
            );
          })}
        </div>

        <h2 className="font-display text-5xl lg:text-[4.8rem] leading-[1.02] text-white drop-shadow-md">
          Understand
          <br />
          the Play
        </h2>
      </div>

      {/* Front Balls Layer */}
      <div ref={frontRef} className="pointer-events-none absolute inset-0 z-20">
        {BALL_SPECS.map((spec, i) =>
          !spec.isBack ? (
            <img
              key={i}
              ref={(el) => {
                ballImgRefs.current[i] = el;
              }}
              src={spritesByTheme[mode][i % 3]}
              alt=""
              className="absolute drop-shadow-[0_12px_18px_rgba(0,0,0,0.45)]"
              style={{
                width: `${spec.size}px`,
                top: `${spec.topPct}%`,
                left: `${spec.leftPct}%`,
                opacity: 1,
              }}
            />
          ) : null
        )}
      </div>
    </section>
  );
};
