import { useEffect, useRef } from 'react';
import { usePlaygroundStore } from '../store/playgroundStore';

interface Star {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  color: string;
}

const STAR_COLORS = ['#22d3ee', '#a855f7', '#38bdf8', '#ec4899', '#10b981'];

export function CosmicCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0.5,
    y: 0.5,
    active: false,
  });

  const theme = usePlaygroundStore((s) => s.theme);
  const speed = usePlaygroundStore((s) => s.speed);
  const speedRef = useRef(speed);
  speedRef.current = speed;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const stars: Star[] = Array.from({ length: 42 }, (_, i) => ({
      x: (i * 73 % 100) / 100,
      y: (i * 47 % 100) / 100,
      vx: (((i % 7) - 3) * 0.00018),
      vy: (((i % 5) - 2) * 0.00016),
      r: 1.2 + (i % 3) * 0.85,
      color: STAR_COLORS[i % STAR_COLORS.length],
    }));

    let raf = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(240, Math.floor(parent.clientWidth * dpr));
      canvas.height = Math.max(200, Math.floor(parent.clientHeight * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const onMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointerRef.current = {
        x: (e.clientX - rect.left) / Math.max(1, rect.width),
        y: (e.clientY - rect.top) / Math.max(1, rect.height),
        active: true,
      };
    };

    const onLeave = () => {
      pointerRef.current.active = false;
    };

    const parent = canvas.parentElement;
    parent?.addEventListener('mousemove', onMove);
    parent?.addEventListener('mouseleave', onLeave);

    const draw = () => {
      const w = canvas.parentElement?.clientWidth ?? 600;
      const h = canvas.parentElement?.clientHeight ?? 360;
      const isDark = theme === 'dark';

      ctx.clearRect(0, 0, w, h);

      // Subtle cosmic grid
      ctx.save();
      ctx.strokeStyle = isDark ? 'rgba(148, 163, 184, 0.06)' : 'rgba(15, 23, 42, 0.05)';
      ctx.lineWidth = 1;
      const step = 36;
      for (let gx = 0; gx < w; gx += step) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }
      for (let gy = 0; gy < h; gy += step) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
        ctx.stroke();
      }
      ctx.restore();

      const ptr = pointerRef.current;

      // Update & draw constellation particles
      const mult = speedRef.current;
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        s.x += s.vx * mult;
        s.y += s.vy * mult;
        if (s.x < 0) s.x = 1;
        if (s.x > 1) s.x = 0;
        if (s.y < 0) s.y = 1;
        if (s.y > 1) s.y = 0;

        let px = s.x * w;
        let py = s.y * h;

        if (ptr.active) {
          const mx = ptr.x * w;
          const my = ptr.y * h;
          const dx = mx - px;
          const dy = my - py;
          const dist = Math.hypot(dx, dy);
          if (dist < 140 && dist > 1) {
            px += (dx / dist) * 10;
            py += (dy / dist) * 10;
          }
        }

        // Connect nearby stars softly
        for (let j = i + 1; j < stars.length; j++) {
          const o = stars[j];
          const ox = o.x * w;
          const oy = o.y * h;
          const d = Math.hypot(ox - px, oy - py);
          if (d < 95) {
            ctx.save();
            ctx.globalAlpha = (1 - d / 95) * (isDark ? 0.16 : 0.12);
            ctx.strokeStyle = s.color;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(ox, oy);
            ctx.stroke();
            ctx.restore();
          }
        }

        ctx.save();
        ctx.globalAlpha = isDark ? 0.72 : 0.55;
        ctx.fillStyle = s.color;
        ctx.shadowColor = s.color;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(px, py, s.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      parent?.removeEventListener('mousemove', onMove);
      parent?.removeEventListener('mouseleave', onLeave);
    };
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      aria-label="Interactive cosmic neural canvas"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
