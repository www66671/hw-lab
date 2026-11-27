import { useEffect, useRef, useState, type DependencyList } from 'react';

export interface ScopeColors {
  canvas: string;
  surface: string;
  panel: string;
  line: string;
  ink: string;
  muted: string;
  amber: string;
  green: string;
  cyan: string;
  red: string;
  isDark: boolean;
}

export function readScopeColors(): ScopeColors {
  if (typeof window === 'undefined') {
    return {
      canvas: '#0B0F14',
      surface: '#121821',
      panel: '#17202B',
      line: '#253244',
      ink: '#E6EDF3',
      muted: '#8B9BB0',
      amber: '#F59E0B',
      green: '#10B981',
      cyan: '#06B6D4',
      red: '#EF4444',
      isDark: true
    };
  }
  const root = document.documentElement;
  const style = getComputedStyle(root);
  const get = (name: string, fallback: string) =>
    style.getPropertyValue(name).trim() || fallback;

  return {
    canvas: get('--canvas', '#0B0F14'),
    surface: get('--surface', '#121821'),
    panel: get('--panel', '#17202B'),
    line: get('--line', '#253244'),
    ink: get('--ink', '#E6EDF3'),
    muted: get('--muted', '#8B9BB0'),
    amber: get('--amber', '#F59E0B'),
    green: get('--green', '#10B981'),
    cyan: get('--cyan', '#06B6D4'),
    red: get('--red', '#EF4444'),
    isDark: root.classList.contains('dark')
  };
}

export function useScopeCanvas(
  draw: (
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    colors: ScopeColors
  ) => void,
  deps: DependencyList
) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [themeTick, setThemeTick] = useState(0);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      const w = Math.max(0, Math.floor(rect.width));
      const h = Math.max(0, Math.floor(rect.height));
      setSize((prev) => (prev.width === w && prev.height === h ? prev : { width: w, height: h }));
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);

    const mo = new MutationObserver(() => {
      setThemeTick((t) => t + 1);
    });
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class']
    });

    return () => {
      ro.disconnect();
      mo.disconnect();
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || size.width <= 0 || size.height <= 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    canvas.width = Math.floor(size.width * dpr);
    canvas.height = Math.floor(size.height * dpr);
    canvas.style.width = `${size.width}px`;
    canvas.style.height = `${size.height}px`;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size.width, size.height);
    const colors = readScopeColors();
    draw(ctx, size.width, size.height, colors);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size.width, size.height, themeTick, ...deps]);

  return { containerRef, canvasRef, size };
}

export function drawScopeGrid(
  ctx: CanvasRenderingContext2D,
  padL: number,
  padT: number,
  plotW: number,
  plotH: number,
  cols: number,
  rows: number,
  colors: ScopeColors
) {
  ctx.fillStyle = colors.isDark ? '#090D12' : '#F8FAFC';
  ctx.fillRect(padL, padT, plotW, plotH);

  ctx.strokeStyle = colors.isDark ? 'rgba(37, 50, 68, 0.55)' : 'rgba(203, 213, 225, 0.75)';
  ctx.lineWidth = 1;

  for (let i = 0; i <= cols; i++) {
    const x = Math.round(padL + (plotW * i) / cols) + 0.5;
    ctx.beginPath();
    ctx.moveTo(x, padT);
    ctx.lineTo(x, padT + plotH);
    ctx.stroke();
  }

  for (let j = 0; j <= rows; j++) {
    const y = Math.round(padT + (plotH * j) / rows) + 0.5;
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(padL + plotW, y);
    ctx.stroke();
  }

  ctx.strokeStyle = colors.line;
  ctx.strokeRect(padL + 0.5, padT + 0.5, plotW - 1, plotH - 1);
}

export function formatTimeUnit(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '-';
  if (seconds >= 1) return `${seconds.toFixed(2)} s`;
  if (seconds >= 1e-3) return `${(seconds * 1e3).toFixed(2)} ms`;
  if (seconds >= 1e-6) return `${(seconds * 1e6).toFixed(2)} µs`;
  if (seconds >= 1e-9) return `${(seconds * 1e9).toFixed(1)} ns`;
  return `${(seconds * 1e12).toFixed(0)} ps`;
}
