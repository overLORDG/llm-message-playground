import { useEffect, useRef, useState } from 'react';
import { STAGE_METADATA } from '../engine/simulation';
import { useSimulationStore } from '../store/simulationStore';
import { StageId } from '../types';

interface Particle {
  progress: number; // 0..1 along pipeline
  speed: number;
  laneOffset: number;
  size: number;
  color: string;
}

const PARTICLE_COLORS = ['#22d3ee', '#a855f7', '#3b82f6', '#10b981', '#ec4899'];

export function PipelineCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [hoveredStage, setHoveredStage] = useState<StageId | null>(null);
  const nodePositionsRef = useRef<{ id: StageId; x: number; y: number }[]>([]);

  const currentStage = useSimulationStore((s) => s.currentStage);
  const isPlaying = useSimulationStore((s) => s.isPlaying);
  const animationSpeed = useSimulationStore((s) => s.animationSpeed);
  const theme = useSimulationStore((s) => s.theme);
  const goToStage = useSimulationStore((s) => s.goToStage);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const particles: Particle[] = Array.from({ length: 34 }, (_, i) => ({
      progress: i / 34,
      speed: 0.0018 + (i % 5) * 0.00045,
      laneOffset: ((i % 3) - 1) * 7,
      size: 2 + (i % 3) * 0.9,
      color: PARTICLE_COLORS[i % PARTICLE_COLORS.length],
    }));

    let rafId = 0;
    let time = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = parent.getBoundingClientRect();
      canvas.width = Math.max(300, Math.floor(rect.width * dpr));
      canvas.height = Math.max(120, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const draw = () => {
      const parent = canvas.parentElement;
      const width = parent ? parent.clientWidth : 800;
      const height = parent ? parent.clientHeight : 140;
      const isDark = theme === 'dark';

      ctx.clearRect(0, 0, width, height);

      // Compute 9 node coordinates along an organic undulating wave
      const paddingX = Math.max(38, width * 0.06);
      const usableW = width - paddingX * 2;
      const centerY = height * 0.52;
      const waveAmp = Math.min(18, height * 0.14);

      const nodes = STAGE_METADATA.map((stage, idx) => {
        const t = idx / (STAGE_METADATA.length - 1);
        const x = paddingX + t * usableW;
        const y = centerY + Math.sin(t * Math.PI * 2.5) * waveAmp;
        return { id: stage.id, x, y, color: stage.accentColor, label: stage.shortTitle };
      });
      nodePositionsRef.current = nodes.map((n) => ({ id: n.id, x: n.x, y: n.y }));

      // Ambient neural web lines in background
      ctx.save();
      ctx.strokeStyle = isDark ? 'rgba(56, 189, 248, 0.08)' : 'rgba(59, 130, 246, 0.1)';
      ctx.lineWidth = 1;
      for (let i = 0; i < nodes.length - 2; i++) {
        ctx.beginPath();
        ctx.moveTo(nodes[i].x, nodes[i].y);
        ctx.quadraticCurveTo(
          (nodes[i].x + nodes[i + 2].x) / 2,
          centerY - waveAmp * 1.9,
          nodes[i + 2].x,
          nodes[i + 2].y
        );
        ctx.stroke();
      }
      ctx.restore();

      // Draw glowing pipeline segments
      for (let i = 0; i < nodes.length - 1; i++) {
        const a = nodes[i];
        const b = nodes[i + 1];
        const cpX = (a.x + b.x) / 2;
        const isActiveSeg = i + 1 < currentStage;
        const isCurrentSeg = i + 1 === currentStage;

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.bezierCurveTo(cpX, a.y, cpX, b.y, b.x, b.y);

        if (isActiveSeg || isCurrentSeg) {
          const grad = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
          grad.addColorStop(0, a.color);
          grad.addColorStop(1, b.color);
          ctx.strokeStyle = grad;
          ctx.lineWidth = isCurrentSeg ? 3.5 : 2.5;
          ctx.shadowColor = b.color;
          ctx.shadowBlur = isCurrentSeg ? 14 : 7;
        } else {
          ctx.strokeStyle = isDark ? 'rgba(148, 163, 184, 0.22)' : 'rgba(100, 116, 139, 0.25)';
          ctx.lineWidth = 2;
        }
        ctx.stroke();
        ctx.restore();
      }

      // Draw autoregressive feedback loop arc when Stage 8 is active
      if (currentStage === 8) {
        const n7 = nodes[6];
        const n8 = nodes[7];
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(n8.x, n8.y - 12);
        ctx.bezierCurveTo(n8.x + 12, n8.y - 46, n7.x - 12, n7.y - 46, n7.x, n7.y - 12);
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 4]);
        ctx.lineDashOffset = -time * 18;
        ctx.shadowColor = '#10b981';
        ctx.shadowBlur = 10;
        ctx.stroke();
        ctx.restore();
      }

      // Advance and draw information particles along the curve
      const maxProgress = Math.max(0.08, (currentStage - 1) / (nodes.length - 1));
      const speedFactor = isPlaying ? animationSpeed * 1.4 : animationSpeed * 0.55;

      for (const p of particles) {
        p.progress += p.speed * speedFactor;
        if (p.progress > 1) p.progress -= 1;

        // Concentrate bright particles up to currentStage, dimmer ahead
        const segFloat = p.progress * (nodes.length - 1);
        const segIdx = Math.min(nodes.length - 2, Math.floor(segFloat));
        const localT = segFloat - segIdx;
        const a = nodes[segIdx];
        const b = nodes[segIdx + 1];
        const cpX = (a.x + b.x) / 2;

        // Cubic bezier interpolation
        const u = 1 - localT;
        const px =
          u * u * u * a.x +
          3 * u * u * localT * cpX +
          3 * u * localT * localT * cpX +
          localT * localT * localT * b.x;
        const py =
          u * u * u * a.y +
          3 * u * u * localT * a.y +
          3 * u * localT * localT * b.y +
          localT * localT * localT * b.y +
          Math.sin(p.progress * 18 + time * 2) * (p.laneOffset * 0.45);

        const withinActive = p.progress <= maxProgress + 0.04;
        ctx.save();
        ctx.globalAlpha = withinActive ? 0.92 : isDark ? 0.2 : 0.18;
        ctx.fillStyle = withinActive ? p.color : '#94a3b8';
        ctx.shadowColor = p.color;
        ctx.shadowBlur = withinActive ? 10 : 0;
        ctx.beginPath();
        ctx.arc(px, py, withinActive ? p.size : p.size * 0.7, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Draw stage nodes
      for (const node of nodes) {
        const isCurrent = node.id === currentStage;
        const isPassed = node.id < currentStage;
        const isHovered = node.id === hoveredStage;
        const radius = isCurrent ? 14 : isHovered ? 12 : 9.5;

        // Pulsing halo for active stage
        if (isCurrent) {
          const pulse = 18 + Math.sin(time * 4.5) * 4;
          ctx.save();
          ctx.beginPath();
          ctx.arc(node.x, node.y, pulse, 0, Math.PI * 2);
          ctx.fillStyle = `${node.color}28`;
          ctx.fill();
          ctx.restore();
        }

        ctx.save();
        ctx.beginPath();
        ctx.arc(node.x, node.y, radius, 0, Math.PI * 2);
        ctx.fillStyle = isCurrent
          ? node.color
          : isPassed
            ? isDark
              ? '#0f172a'
              : '#ffffff'
            : isDark
              ? '#0b1026'
              : '#f1f5f9';
        ctx.lineWidth = isCurrent ? 3 : 2;
        ctx.strokeStyle =
          isCurrent || isPassed
            ? node.color
            : isDark
              ? 'rgba(148, 163, 184, 0.35)'
              : 'rgba(100, 116, 139, 0.4)';
        if (isCurrent || isHovered) {
          ctx.shadowColor = node.color;
          ctx.shadowBlur = 14;
        }
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // Number inside node
        ctx.save();
        ctx.font = `700 ${isCurrent ? 11 : 10}px Inter, system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = isCurrent
          ? '#020617'
          : isPassed
            ? node.color
            : isDark
              ? '#94a3b8'
              : '#475569';
        ctx.fillText(String(node.id), node.x, node.y + 0.5);
        ctx.restore();

        // Compact label underneath (hide some labels on narrow screens)
        const showLabel = width >= 640 || isCurrent || isHovered;
        if (showLabel) {
          ctx.save();
          ctx.font = `${isCurrent ? '700' : '500'} 10px Inter, system-ui, sans-serif`;
          ctx.textAlign = 'center';
          ctx.fillStyle = isCurrent
            ? isDark
              ? '#f8fafc'
              : '#0f172a'
            : isDark
              ? '#94a3b8'
              : '#475569';
          ctx.fillText(node.label, node.x, node.y + 26);
          ctx.restore();
        }
      }

      time += 0.016 * animationSpeed;
      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [currentStage, isPlaying, animationSpeed, theme, hoveredStage]);

  const findNearestNode = (clientX: number, clientY: number): StageId | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    for (const node of nodePositionsRef.current) {
      const dist = Math.hypot(node.x - x, node.y - y);
      if (dist <= 22) return node.id;
    }
    return null;
  };

  return (
    <div className="relative h-28 sm:h-32 w-full select-none overflow-hidden rounded-2xl border border-slate-200/70 dark:border-cyan-500/20 bg-white/75 dark:bg-slate-950/75 backdrop-blur-md shadow-sm dark:shadow-glow-cyan">
      <canvas
        ref={canvasRef}
        aria-label="Animated AI Message Pipeline Canvas"
        className="h-full w-full cursor-pointer"
        onMouseMove={(e) => setHoveredStage(findNearestNode(e.clientX, e.clientY))}
        onMouseLeave={() => setHoveredStage(null)}
        onClick={(e) => {
          const hit = findNearestNode(e.clientX, e.clientY);
          if (hit) goToStage(hit);
        }}
      />
      <div className="pointer-events-none absolute top-2 left-3 flex items-center gap-2 text-[11px] font-medium text-slate-500 dark:text-cyan-300/80">
        <span className="inline-block h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
        Live Neural Pipeline · Click any node (1–9) to jump
      </div>
    </div>
  );
}
