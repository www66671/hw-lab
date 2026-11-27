import React, { useEffect, useMemo, useState } from 'react';
import { Activity, RotateCcw } from 'lucide-react';
import {
  formatCapacitance,
  formatFrequency,
  formatInductance,
  formatResistance
} from '../../utils/e24';
import { drawScopeGrid, formatTimeUnit, useScopeCanvas } from './scopeCanvas';

export type FilterMode = 'rc-lp' | 'rc-hp' | 'rlc-lp' | 'rlc-bp';

interface RcRlcSimulatorProps {
  preset?: Record<string, number | string>;
  compact?: boolean;
}

const MODE_LABELS: { id: FilterMode; label: string; short: string }[] = [
  { id: 'rc-lp', label: 'RC 低通', short: 'RC-LP' },
  { id: 'rc-hp', label: 'RC 高通', short: 'RC-HP' },
  { id: 'rlc-lp', label: 'RLC 低通', short: 'RLC-LP' },
  { id: 'rlc-bp', label: 'RLC 带通', short: 'RLC-BP' }
];

const QUICK_PRESETS: {
  name: string;
  mode: FilterMode;
  r: number;
  c: number;
  l: number;
}[] = [
  { name: 'I2C 4.7kΩ / 150pF', mode: 'rc-lp', r: 4700, c: 150e-12, l: 10e-6 },
  { name: 'ADC 抗混叠 100Ω / 10nF', mode: 'rc-lp', r: 100, c: 10e-9, l: 10e-6 },
  { name: '音频 AC 耦合 10kΩ / 1µF', mode: 'rc-hp', r: 10_000, c: 1e-6, l: 10e-6 },
  { name: 'LC 谐振欠阻尼', mode: 'rlc-lp', r: 2.2, c: 100e-9, l: 10e-6 },
  { name: 'RLC 带通选频', mode: 'rlc-bp', r: 10, c: 10e-9, l: 100e-6 }
];

const R_MIN = 1;
const R_MAX = 1_000_000;
const C_MIN = 10e-12;
const C_MAX = 100e-6;
const L_MIN = 100e-9;
const L_MAX = 100e-3;

const F_BODE_MIN = 1;
const F_BODE_MAX = 1e8;

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

function toLogSlider(value: number, min: number, max: number): number {
  const clamped = clamp(value, min, max);
  return ((Math.log10(clamped) - Math.log10(min)) / (Math.log10(max) - Math.log10(min))) * 1000;
}

function fromLogSlider(pos: number, min: number, max: number): number {
  const ratio = clamp(pos / 1000, 0, 1);
  return Math.pow(10, Math.log10(min) + ratio * (Math.log10(max) - Math.log10(min)));
}

function evalTransfer(
  mode: FilterMode,
  freqHz: number,
  r: number,
  c: number,
  l: number
): { magDb: number; phaseDeg: number } {
  const w = 2 * Math.PI * freqHz;
  let mag = 1;
  let phaseDeg = 0;

  if (mode === 'rc-lp') {
    const x = w * r * c;
    mag = 1 / Math.sqrt(1 + x * x);
    phaseDeg = (-Math.atan(x) * 180) / Math.PI;
  } else if (mode === 'rc-hp') {
    const x = w * r * c;
    mag = x / Math.sqrt(1 + x * x);
    phaseDeg = (Math.atan2(1, x) * 180) / Math.PI;
  } else {
    const w0 = 1 / Math.sqrt(l * c);
    const zeta = (r / 2) * Math.sqrt(c / l);
    const u = w / w0;
    const realDen = 1 - u * u;
    const imagDen = 2 * zeta * u;
    const denom = Math.sqrt(realDen * realDen + imagDen * imagDen);

    if (mode === 'rlc-lp') {
      mag = 1 / denom;
      phaseDeg = (-Math.atan2(imagDen, realDen) * 180) / Math.PI;
    } else {
      mag = imagDen / denom;
      phaseDeg = 90 - (Math.atan2(imagDen, realDen) * 180) / Math.PI;
    }
  }

  const magDb = 20 * Math.log10(Math.max(mag, 1e-8));
  return { magDb, phaseDeg };
}

/**
 * Exact analytical step propagation for 2nd-order system:
 * d2y/dt2 + 2*zeta*w0*dy/dt + w0^2*(y - target) = 0
 */
function stepSecondOrder(
  y0: number,
  dy0: number,
  target: number,
  dt: number,
  w0: number,
  zeta: number
): { y: number; dy: number } {
  const e0 = y0 - target;
  let e = 0;
  let dy = 0;

  if (zeta < 1 - 1e-4) {
    const wd = w0 * Math.sqrt(1 - zeta * zeta);
    const decay = Math.exp(-zeta * w0 * dt);
    const c1 = e0;
    const c2 = (dy0 + zeta * w0 * e0) / wd;
    const cosT = Math.cos(wd * dt);
    const sinT = Math.sin(wd * dt);
    e = decay * (c1 * cosT + c2 * sinT);
    dy =
      decay *
      (dy0 * cosT - ((w0 * w0 * e0 + zeta * w0 * dy0) / wd) * sinT);
  } else if (zeta <= 1 + 1e-4) {
    const decay = Math.exp(-w0 * dt);
    const k = dy0 + w0 * e0;
    e = decay * (e0 + k * dt);
    dy = decay * (dy0 - w0 * k * dt);
  } else {
    const root = Math.sqrt(zeta * zeta - 1);
    const s1 = -w0 * (zeta - root);
    const s2 = -w0 * (zeta + root);
    const a = (dy0 - s2 * e0) / (s1 - s2);
    const b = e0 - a;
    const exp1 = Math.exp(s1 * dt);
    const exp2 = Math.exp(s2 * dt);
    e = a * exp1 + b * exp2;
    dy = a * s1 * exp1 + b * s2 * exp2;
  }

  return { y: target + e, dy };
}

export const RcRlcSimulator: React.FC<RcRlcSimulatorProps> = ({
  preset,
  compact = false
}) => {
  const [mode, setMode] = useState<FilterMode>('rc-lp');
  const [r, setR] = useState<number>(4700);
  const [c, setC] = useState<number>(150e-12);
  const [l, setL] = useState<number>(10e-6);
  const [hoverInfo, setHoverInfo] = useState<{
    xRatio: number;
    freq: number;
    magDb: number;
    phaseDeg: number;
  } | null>(null);

  useEffect(() => {
    if (!preset) return;
    const m = preset.mode ?? preset.topology;
    if (
      m === 'rc-lp' ||
      m === 'rc-hp' ||
      m === 'rlc-lp' ||
      m === 'rlc-bp'
    ) {
      setMode(m);
    }
    const rawR = preset.r ?? preset.R;
    if (typeof rawR === 'number' && Number.isFinite(rawR)) {
      setR(clamp(rawR, R_MIN, R_MAX));
    }
    const rawC = preset.c ?? preset.C;
    if (typeof rawC === 'number' && Number.isFinite(rawC)) {
      setC(clamp(rawC, C_MIN, C_MAX));
    }
    const rawL = preset.l ?? preset.L;
    if (typeof rawL === 'number' && Number.isFinite(rawL)) {
      setL(clamp(rawL, L_MIN, L_MAX));
    }
  }, [preset]);

  const isRlc = mode === 'rlc-lp' || mode === 'rlc-bp';

  const metrics = useMemo(() => {
    const tau = r * c;
    const fcRc = 1 / (2 * Math.PI * tau);
    const w0 = 1 / Math.sqrt(l * c);
    const f0 = w0 / (2 * Math.PI);
    const zeta = (r / 2) * Math.sqrt(c / l);
    const q = 1 / (2 * Math.max(zeta, 1e-6));
    const bw = f0 / q;

    let tr = Math.log(9) * tau;
    let overshootPct = 0;

    if (mode === 'rlc-lp') {
      if (zeta < 1) {
        overshootPct = Math.exp((-Math.PI * zeta) / Math.sqrt(1 - zeta * zeta)) * 100;
      }
      const tEnd =
        zeta < 1
          ? Math.max(4 / f0, 5 / (zeta * w0))
          : 8 / (w0 * (zeta - Math.sqrt(Math.max(0, zeta * zeta - 1))));
      const samples = 1500;
      let t10 = 0;
      let t90 = 0;
      let found10 = false;
      let found90 = false;
      for (let i = 1; i <= samples; i++) {
        const t = (tEnd * i) / samples;
        const { y } = stepSecondOrder(0, 0, 1, t, w0, zeta);
        if (!found10 && y >= 0.1) {
          t10 = t;
          found10 = true;
        }
        if (!found90 && y >= 0.9) {
          t90 = t;
          found90 = true;
          break;
        }
      }
      tr = found90 ? Math.max(0, t90 - t10) : tEnd;
    } else if (mode === 'rlc-bp') {
      tr = 0.35 / Math.max(bw, 1e-3);
      overshootPct = 0;
    } else if (mode === 'rc-hp') {
      tr = tau;
      overshootPct = 0;
    }

    const dampingRegime =
      zeta < 0.98
        ? { label: '欠阻尼 (ζ < 1)', tone: 'amber' as const }
        : zeta <= 1.02
          ? { label: '临界阻尼 (ζ ≈ 1)', tone: 'green' as const }
          : { label: '过阻尼 (ζ > 1)', tone: 'cyan' as const };

    return {
      tau,
      fc: isRlc ? f0 : fcRc,
      w0,
      f0,
      zeta,
      q,
      bw,
      tr,
      overshootPct,
      dampingRegime
    };
  }, [mode, r, c, l, isRlc]);

  // Bode Plot Canvas
  const bodeCanvas = useScopeCanvas(
    (ctx, width, height, colors) => {
      const padL = 44;
      const padR = 40;
      const padT = 18;
      const padB = 26;
      const plotW = Math.max(40, width - padL - padR);
      const plotH = Math.max(40, height - padT - padB);

      drawScopeGrid(ctx, padL, padT, plotW, plotH, 8, 6, colors);

      const minDb = -60;
      const maxDb = 20;
      const minDeg = -180;
      const maxDeg = 90;

      const logMin = Math.log10(F_BODE_MIN);
      const logMax = Math.log10(F_BODE_MAX);

      const xOfFreq = (f: number) =>
        padL + ((Math.log10(f) - logMin) / (logMax - logMin)) * plotW;
      const yOfDb = (db: number) =>
        padT + ((maxDb - clamp(db, minDb, maxDb)) / (maxDb - minDb)) * plotH;
      const yOfDeg = (deg: number) =>
        padT + ((maxDeg - clamp(deg, minDeg, maxDeg)) / (maxDeg - minDeg)) * plotH;

      // -3 dB horizontal reference
      const y3db = yOfDb(-3);
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = colors.amber;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padL, y3db);
      ctx.lineTo(padL + plotW, y3db);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = colors.amber;
      ctx.font = '10px JetBrains Mono, monospace';
      ctx.fillText('-3dB', padL + 4, y3db - 3);

      // Cutoff marker fc / f0
      if (metrics.fc >= F_BODE_MIN && metrics.fc <= F_BODE_MAX) {
        const xFc = xOfFreq(metrics.fc);
        ctx.save();
        ctx.setLineDash([3, 3]);
        ctx.strokeStyle = colors.red;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(xFc, padT);
        ctx.lineTo(xFc, padT + plotH);
        ctx.stroke();
        ctx.restore();

        const tag = `${isRlc ? 'f₀' : 'fc'} ${formatFrequency(metrics.fc)}`;
        ctx.fillStyle = colors.red;
        const tw = ctx.measureText(tag).width;
        const tx = clamp(xFc - tw / 2, padL + 2, padL + plotW - tw - 2);
        ctx.fillText(tag, tx, padT + 12);
      }

      const steps = Math.max(220, Math.floor(plotW));
      // Magnitude trace (green)
      ctx.beginPath();
      ctx.strokeStyle = colors.green;
      ctx.lineWidth = 2;
      for (let i = 0; i <= steps; i++) {
        const ratio = i / steps;
        const f = Math.pow(10, logMin + ratio * (logMax - logMin));
        const { magDb } = evalTransfer(mode, f, r, c, l);
        const x = padL + ratio * plotW;
        const y = yOfDb(magDb);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Phase trace (cyan dashed)
      ctx.save();
      ctx.setLineDash([5, 3]);
      ctx.beginPath();
      ctx.strokeStyle = colors.cyan;
      ctx.lineWidth = 1.6;
      for (let i = 0; i <= steps; i++) {
        const ratio = i / steps;
        const f = Math.pow(10, logMin + ratio * (logMax - logMin));
        const { phaseDeg } = evalTransfer(mode, f, r, c, l);
        const x = padL + ratio * plotW;
        const y = yOfDeg(phaseDeg);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();

      // Axis Labels
      ctx.fillStyle = colors.muted;
      ctx.font = '10px JetBrains Mono, monospace';
      ctx.textAlign = 'right';
      for (const db of [20, 0, -20, -40, -60]) {
        ctx.fillText(`${db}`, padL - 5, yOfDb(db) + 3);
      }
      ctx.textAlign = 'left';
      for (const deg of [90, 0, -90, -180]) {
        ctx.fillText(`${deg}°`, padL + plotW + 4, yOfDeg(deg) + 3);
      }
      ctx.textAlign = 'center';
      const decades = [1, 1e2, 1e4, 1e6, 1e8];
      const decLabels = ['1Hz', '100', '10k', '1M', '100M'];
      decades.forEach((f, idx) => {
        ctx.fillText(decLabels[idx], xOfFreq(f), padT + plotH + 15);
      });

      // Hover Crosshair
      if (hoverInfo) {
        const hx = padL + clamp(hoverInfo.xRatio, 0, 1) * plotW;
        const hy = yOfDb(hoverInfo.magDb);
        ctx.save();
        ctx.strokeStyle = colors.ink;
        ctx.globalAlpha = 0.45;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(hx, padT);
        ctx.lineTo(hx, padT + plotH);
        ctx.moveTo(padL, hy);
        ctx.lineTo(padL + plotW, hy);
        ctx.stroke();
        ctx.restore();

        ctx.fillStyle = colors.green;
        ctx.beginPath();
        ctx.arc(hx, hy, 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = colors.cyan;
        ctx.beginPath();
        ctx.arc(hx, yOfDeg(hoverInfo.phaseDeg), 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    },
    [mode, r, c, l, metrics.fc, isRlc, hoverInfo]
  );

  // Step Response Canvas
  const stepCanvas = useScopeCanvas(
    (ctx, width, height, colors) => {
      const padL = 40;
      const padR = 14;
      const padT = 18;
      const padB = 26;
      const plotW = Math.max(40, width - padL - padR);
      const plotH = Math.max(40, height - padT - padB);

      drawScopeGrid(ctx, padL, padT, plotW, plotH, 8, 6, colors);

      let tHalf = 5 * metrics.tau;
      if (isRlc) {
        const t0 = 1 / metrics.f0;
        if (metrics.zeta < 1) {
          tHalf = clamp(4.5 / (Math.max(metrics.zeta, 0.05) * metrics.w0), 3 * t0, 12 * t0);
        } else {
          const sSlow =
            metrics.w0 * (metrics.zeta - Math.sqrt(Math.max(0, metrics.zeta * metrics.zeta - 1)));
          tHalf = clamp(4.5 / Math.max(sSlow, 1e-6), 3 * t0, 30 * t0);
        }
      }
      const totalTime = 4 * tHalf; // 2 complete square-wave cycles
      const samples = Math.max(360, Math.floor(plotW * 1.5));

      const inputVals = new Float64Array(samples + 1);
      const outputVals = new Float64Array(samples + 1);

      let yMin = -0.15;
      let yMax = 1.25;

      if (mode === 'rc-lp' || mode === 'rc-hp') {
        const segStartVc: number[] = [];
        let vcEnd = 0;
        for (let seg = 0; seg < 4; seg++) {
          segStartVc.push(vcEnd);
          const sTarget = seg % 2 === 0 ? 1 : 0;
          vcEnd = sTarget + (vcEnd - sTarget) * Math.exp(-tHalf / metrics.tau);
        }
        for (let i = 0; i <= samples; i++) {
          const t = (totalTime * i) / samples;
          const seg = Math.min(3, Math.floor(t / tHalf));
          const target = seg % 2 === 0 ? 1 : 0;
          const dtLocal = t - seg * tHalf;
          const curVc = target + (segStartVc[seg] - target) * Math.exp(-dtLocal / metrics.tau);
          inputVals[i] = target;
          outputVals[i] = mode === 'rc-lp' ? curVc : target - curVc;
          yMin = Math.min(yMin, outputVals[i]);
          yMax = Math.max(yMax, outputVals[i]);
        }
      } else {
        // Exact analytical 2nd-order state propagation across each half-cycle
        const segStates: { y: number; dy: number; target: number }[] = [];
        let curY = 0;
        let curDy = 0;
        for (let seg = 0; seg < 4; seg++) {
          const target = seg % 2 === 0 ? 1 : 0;
          segStates.push({ y: curY, dy: curDy, target });
          const next = stepSecondOrder(curY, curDy, target, tHalf, metrics.w0, metrics.zeta);
          curY = next.y;
          curDy = next.dy;
        }

        for (let i = 0; i <= samples; i++) {
          const t = (totalTime * i) / samples;
          const seg = Math.min(3, Math.floor(t / tHalf));
          const dtLocal = t - seg * tHalf;
          const st = segStates[seg];
          const res = stepSecondOrder(st.y, st.dy, st.target, dtLocal, metrics.w0, metrics.zeta);
          inputVals[i] = st.target;
          outputVals[i] =
            mode === 'rlc-lp' ? res.y : ((2 * metrics.zeta) / metrics.w0) * res.dy;
          yMin = Math.min(yMin, outputVals[i]);
          yMax = Math.max(yMax, outputVals[i]);
        }
      }

      const span = Math.max(1.2, yMax - yMin);
      const dispMin = yMin - span * 0.08;
      const dispMax = yMax + span * 0.08;

      const xOf = (i: number) => padL + (i / samples) * plotW;
      const yOf = (v: number) =>
        padT + ((dispMax - v) / (dispMax - dispMin)) * plotH;

      // Zero reference line
      const yZero = yOf(0);
      if (yZero >= padT && yZero <= padT + plotH) {
        ctx.strokeStyle = colors.line;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(padL, yZero);
        ctx.lineTo(padL + plotW, yZero);
        ctx.stroke();
      }

      // Square-wave input (amber dashed)
      ctx.save();
      ctx.setLineDash([4, 3]);
      ctx.strokeStyle = colors.amber;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      for (let i = 0; i <= samples; i++) {
        const x = xOf(i);
        const y = yOf(inputVals[i]);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();

      // Output waveform (green)
      ctx.strokeStyle = colors.green;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i <= samples; i++) {
        const x = xOf(i);
        const y = yOf(outputVals[i]);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Axis ticks
      ctx.fillStyle = colors.muted;
      ctx.font = '10px JetBrains Mono, monospace';
      ctx.textAlign = 'right';
      ctx.fillText('1.0', padL - 5, yOf(1) + 3);
      ctx.fillText('0.0', padL - 5, yOf(0) + 3);
      if (dispMin < -0.35) {
        ctx.fillText('-0.5', padL - 5, yOf(-0.5) + 3);
      }

      ctx.textAlign = 'center';
      for (let k = 0; k <= 4; k++) {
        const tx = padL + (plotW * k) / 4;
        ctx.fillText(formatTimeUnit((totalTime * k) / 4), tx, padT + plotH + 15);
      }
    },
    [mode, r, c, l, metrics, isRlc]
  );

  const handleBodePointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const padL = 44;
    const padR = 40;
    const plotW = Math.max(40, rect.width - padL - padR);
    const xRel = e.clientX - rect.left - padL;
    if (xRel < 0 || xRel > plotW) {
      setHoverInfo(null);
      return;
    }
    const xRatio = xRel / plotW;
    const freq = Math.pow(
      10,
      Math.log10(F_BODE_MIN) + xRatio * (Math.log10(F_BODE_MAX) - Math.log10(F_BODE_MIN))
    );
    const { magDb, phaseDeg } = evalTransfer(mode, freq, r, c, l);
    setHoverInfo({ xRatio, freq, magDb, phaseDeg });
  };

  const applyPreset = (p: (typeof QUICK_PRESETS)[number]) => {
    setMode(p.mode);
    setR(p.r);
    setC(p.c);
    setL(p.l);
  };

  return (
    <div className="space-y-4">
      {/* Header & Mode Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {MODE_LABELS.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                mode === m.id
                  ? 'bg-amber/15 border-amber text-amber'
                  : 'bg-panel border-line text-muted hover:text-ink'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => applyPreset(QUICK_PRESETS[0])}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs border border-line bg-panel text-muted hover:text-ink"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          重置
        </button>
      </div>

      {/* Quick Presets */}
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] font-mono text-muted mr-1">典型预设:</span>
        {QUICK_PRESETS.map((p) => (
          <button
            key={p.name}
            type="button"
            onClick={() => applyPreset(p)}
            className="px-2 py-1 rounded border border-line bg-surface hover:border-amber/60 text-[11px] text-ink transition-colors"
          >
            {p.name}
          </button>
        ))}
      </div>

      {/* Controls Grid */}
      <div
        className={`grid gap-3 p-3 rounded-xl bg-panel border border-line ${
          compact ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-3'
        }`}
      >
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="text-muted">电阻 R</span>
            <span className="font-mono text-amber font-semibold">
              {formatResistance(r)}
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={1000}
            value={Math.round(toLogSlider(r, R_MIN, R_MAX))}
            onChange={(e) => setR(fromLogSlider(Number(e.target.value), R_MIN, R_MAX))}
            className="hw-slider"
            aria-label="电阻 R"
          />
          <div className="flex justify-between text-[10px] font-mono text-muted">
            <span>1 Ω</span>
            <span>1 MΩ</span>
          </div>
        </div>

        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="text-muted">电容 C</span>
            <span className="font-mono text-cyan font-semibold">
              {formatCapacitance(c)}
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={1000}
            value={Math.round(toLogSlider(c, C_MIN, C_MAX))}
            onChange={(e) => setC(fromLogSlider(Number(e.target.value), C_MIN, C_MAX))}
            className="hw-slider"
            aria-label="电容 C"
          />
          <div className="flex justify-between text-[10px] font-mono text-muted">
            <span>10 pF</span>
            <span>100 µF</span>
          </div>
        </div>

        <div className={isRlc ? '' : 'opacity-45'}>
          <div className="flex justify-between text-xs mb-1">
            <span className="text-muted">
              电感 L {!isRlc && '(仅 RLC 有效)'}
            </span>
            <span className="font-mono text-green font-semibold">
              {formatInductance(l)}
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={1000}
            disabled={!isRlc}
            value={Math.round(toLogSlider(l, L_MIN, L_MAX))}
            onChange={(e) => setL(fromLogSlider(Number(e.target.value), L_MIN, L_MAX))}
            className="hw-slider disabled:cursor-not-allowed"
            aria-label="电感 L"
          />
          <div className="flex justify-between text-[10px] font-mono text-muted">
            <span>100 nH</span>
            <span>100 mH</span>
          </div>
        </div>
      </div>

      {/* Live Metrics Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        <div className="p-2.5 rounded-lg bg-surface border border-line">
          <div className="text-[11px] text-muted">{isRlc ? '谐振频率 f₀' : '截止频率 fc'}</div>
          <div className="font-mono text-sm font-semibold text-amber mt-0.5">
            {formatFrequency(metrics.fc)}
          </div>
        </div>

        <div className="p-2.5 rounded-lg bg-surface border border-line">
          <div className="text-[11px] text-muted">
            {isRlc ? '品质因数 Q' : '时间常数 τ = RC'}
          </div>
          <div className="font-mono text-sm font-semibold text-ink mt-0.5">
            {isRlc ? metrics.q.toFixed(2) : formatTimeUnit(metrics.tau)}
          </div>
        </div>

        <div className="p-2.5 rounded-lg bg-surface border border-line">
          <div className="text-[11px] text-muted">
            {isRlc ? '阻尼比 ζ' : '系统阶数'}
          </div>
          <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
            <span className="font-mono text-sm font-semibold text-ink">
              {isRlc ? metrics.zeta.toFixed(3) : '1 阶'}
            </span>
            {isRlc && (
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${
                  metrics.dampingRegime.tone === 'amber'
                    ? 'bg-amber/15 text-amber'
                    : metrics.dampingRegime.tone === 'green'
                      ? 'bg-green/15 text-green'
                      : 'bg-cyan/15 text-cyan'
                }`}
              >
                {metrics.dampingRegime.label.split(' ')[0]}
              </span>
            )}
          </div>
        </div>

        <div className="p-2.5 rounded-lg bg-surface border border-line">
          <div className="text-[11px] text-muted">
            {mode === 'rlc-bp' ? '3dB 带宽 BW' : '10%-90% 上升时间 tr'}
          </div>
          <div className="font-mono text-sm font-semibold text-green mt-0.5">
            {mode === 'rlc-bp'
              ? formatFrequency(metrics.bw)
              : formatTimeUnit(metrics.tr)}
          </div>
        </div>

        <div className="p-2.5 rounded-lg bg-surface border border-line col-span-2 sm:col-span-1">
          <div className="text-[11px] text-muted">阶跃过冲 Overshoot</div>
          <div className="font-mono text-sm font-semibold text-cyan mt-0.5">
            {metrics.overshootPct > 0.05
              ? `${metrics.overshootPct.toFixed(1)}%`
              : '0.0%'}
          </div>
        </div>
      </div>

      {/* Dual Retina Plots */}
      <div className={`grid gap-3 ${compact ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-2'}`}>
        {/* Bode Plot */}
        <div className="rounded-xl bg-surface border border-line p-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2 px-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-ink">
              <Activity className="w-3.5 h-3.5 text-green" />
              <span>波特图 Bode Plot (1Hz – 100MHz)</span>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-mono">
              <span className="text-green">━ 幅频 (dB)</span>
              <span className="text-cyan">╍ 相频 (°)</span>
            </div>
          </div>

          <div className="relative h-52 sm:h-60 w-full" ref={bodeCanvas.containerRef}>
            <canvas
              ref={bodeCanvas.canvasRef}
              onPointerMove={handleBodePointer}
              onPointerLeave={() => setHoverInfo(null)}
              className="block w-full h-full rounded cursor-crosshair touch-none"
            />
            {hoverInfo && (
              <div className="pointer-events-none absolute top-2 right-12 px-2 py-1 rounded bg-surface/90 border border-line text-[10px] font-mono text-ink shadow">
                <span>f: {formatFrequency(hoverInfo.freq)}</span>
                <span className="mx-1.5 text-green">
                  |H|: {hoverInfo.magDb.toFixed(1)} dB
                </span>
                <span className="text-cyan">
                  ∠: {hoverInfo.phaseDeg.toFixed(1)}°
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Step Response Plot */}
        <div className="rounded-xl bg-surface border border-line p-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2 px-1">
            <div className="text-xs font-semibold text-ink">
              方波瞬态响应 (2 Cycles)
            </div>
            <div className="flex items-center gap-3 text-[11px] font-mono">
              <span className="text-amber">╍ Vin(t)</span>
              <span className="text-green">━ Vout(t)</span>
            </div>
          </div>

          <div className="relative h-52 sm:h-60 w-full" ref={stepCanvas.containerRef}>
            <canvas ref={stepCanvas.canvasRef} className="block w-full h-full rounded" />
          </div>
        </div>
      </div>
    </div>
  );
};
