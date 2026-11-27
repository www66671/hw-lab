import { useId } from 'react';
import type { DiagramId } from '../../types';

const MONO = "'JetBrains Mono', 'Fira Code', ui-monospace, monospace";
const SANS = "system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif";

function sampleCurve(
  fn: (u: number) => [number, number],
  steps = 80
): string {
  const pts: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const [x, y] = fn(i / steps);
    pts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return pts.join(' ');
}

function Panel({
  x,
  y,
  w,
  h,
  title,
  accent = 'var(--cyan)',
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  title?: string;
  accent?: string;
}) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={6}
        fill="var(--canvas)"
        stroke="var(--line)"
        strokeWidth={1}
      />
      {title && (
        <g>
          <rect
            x={x + 8}
            y={y + 6}
            width={Math.min(w - 16, title.length * 7.5 + 16)}
            height={17}
            rx={3}
            fill={accent}
            fillOpacity={0.14}
            stroke={accent}
            strokeWidth={0.7}
          />
          <text
            x={x + 15}
            y={y + 18}
            fill={accent}
            fontSize={9.5}
            fontWeight="600"
            fontFamily={SANS}
          >
            {title}
          </text>
        </g>
      )}
    </g>
  );
}

function ResH({
  x,
  y,
  label,
  sub,
  color = 'var(--amber)',
}: {
  x: number;
  y: number;
  label?: string;
  sub?: string;
  color?: string;
}) {
  const d = `M${x - 20},${y} L${x - 14},${y} L${x - 11},${y - 5} L${x - 5},${y + 5} L${x + 1},${y - 5} L${x + 7},${y + 5} L${x + 12},${y - 5} L${x + 15},${y} L${x + 20},${y}`;
  return (
    <g>
      <path d={d} fill="none" stroke={color} strokeWidth={1.7} strokeLinejoin="round" />
      {label && (
        <text x={x} y={y - 9} textAnchor="middle" fill="var(--ink)" fontSize={9.5} fontFamily={MONO}>
          {label}
        </text>
      )}
      {sub && (
        <text x={x} y={y + 15} textAnchor="middle" fill="var(--muted)" fontSize={8.5} fontFamily={MONO}>
          {sub}
        </text>
      )}
    </g>
  );
}

function ResV({
  x,
  y,
  label,
  side = 'right',
  color = 'var(--amber)',
}: {
  x: number;
  y: number;
  label?: string;
  side?: 'left' | 'right';
  color?: string;
}) {
  const d = `M${x},${y - 20} L${x},${y - 14} L${x - 5},${y - 11} L${x + 5},${y - 5} L${x - 5},${y + 1} L${x + 5},${y + 7} L${x - 5},${y + 12} L${x},${y + 15} L${x},${y + 20}`;
  return (
    <g>
      <path d={d} fill="none" stroke={color} strokeWidth={1.7} strokeLinejoin="round" />
      {label && (
        <text
          x={side === 'right' ? x + 9 : x - 9}
          y={y + 3}
          textAnchor={side === 'right' ? 'start' : 'end'}
          fill="var(--ink)"
          fontSize={9}
          fontFamily={MONO}
        >
          {label}
        </text>
      )}
    </g>
  );
}

function CapH({
  x,
  y,
  label,
  color = 'var(--cyan)',
}: {
  x: number;
  y: number;
  label?: string;
  color?: string;
}) {
  return (
    <g>
      <line x1={x - 16} y1={y} x2={x - 3} y2={y} stroke="var(--ink)" strokeWidth={1.4} />
      <line x1={x + 3} y1={y} x2={x + 16} y2={y} stroke="var(--ink)" strokeWidth={1.4} />
      <line x1={x - 3} y1={y - 8} x2={x - 3} y2={y + 8} stroke={color} strokeWidth={2} />
      <line x1={x + 3} y1={y - 8} x2={x + 3} y2={y + 8} stroke={color} strokeWidth={2} />
      {label && (
        <text x={x} y={y - 12} textAnchor="middle" fill="var(--ink)" fontSize={9.5} fontFamily={MONO}>
          {label}
        </text>
      )}
    </g>
  );
}

function CapV({
  x,
  y,
  label,
  side = 'right',
  color = 'var(--cyan)',
}: {
  x: number;
  y: number;
  label?: string;
  side?: 'left' | 'right';
  color?: string;
}) {
  return (
    <g>
      <line x1={x} y1={y - 15} x2={x} y2={y - 3} stroke="var(--ink)" strokeWidth={1.4} />
      <line x1={x} y1={y + 3} x2={x} y2={y + 15} stroke="var(--ink)" strokeWidth={1.4} />
      <line x1={x - 8} y1={y - 3} x2={x + 8} y2={y - 3} stroke={color} strokeWidth={2} />
      <line x1={x - 8} y1={y + 3} x2={x + 8} y2={y + 3} stroke={color} strokeWidth={2} />
      {label && (
        <text
          x={side === 'right' ? x + 11 : x - 11}
          y={y + 3}
          textAnchor={side === 'right' ? 'start' : 'end'}
          fill="var(--ink)"
          fontSize={9}
          fontFamily={MONO}
        >
          {label}
        </text>
      )}
    </g>
  );
}

function IndH({
  x,
  y,
  label,
  color = 'var(--green)',
}: {
  x: number;
  y: number;
  label?: string;
  color?: string;
}) {
  const d = `M${x - 20},${y} L${x - 16},${y} A4,5 0 0,1 ${x - 8},${y} A4,5 0 0,1 ${x},${y} A4,5 0 0,1 ${x + 8},${y} A4,5 0 0,1 ${x + 16},${y} L${x + 20},${y}`;
  return (
    <g>
      <path d={d} fill="none" stroke={color} strokeWidth={1.8} />
      {label && (
        <text x={x} y={y - 10} textAnchor="middle" fill="var(--ink)" fontSize={9.5} fontFamily={MONO}>
          {label}
        </text>
      )}
    </g>
  );
}

function Gnd({ x, y, label }: { x: number; y: number; label?: string }) {
  return (
    <g>
      <line x1={x} y1={y} x2={x} y2={y + 6} stroke="var(--muted)" strokeWidth={1.4} />
      <line x1={x - 9} y1={y + 6} x2={x + 9} y2={y + 6} stroke="var(--muted)" strokeWidth={1.6} />
      <line x1={x - 6} y1={y + 10} x2={x + 6} y2={y + 10} stroke="var(--muted)" strokeWidth={1.4} />
      <line x1={x - 3} y1={y + 14} x2={x + 3} y2={y + 14} stroke="var(--muted)" strokeWidth={1.2} />
      {label && (
        <text x={x} y={y + 24} textAnchor="middle" fill="var(--muted)" fontSize={8.5} fontFamily={MONO}>
          {label}
        </text>
      )}
    </g>
  );
}

function Dot({ x, y, color = 'var(--ink)' }: { x: number; y: number; color?: string }) {
  return <circle cx={x} cy={y} r={2.6} fill={color} />;
}

function Term({ x, y, color = 'var(--ink)' }: { x: number; y: number; color?: string }) {
  return <circle cx={x} cy={y} r={3} fill="var(--canvas)" stroke={color} strokeWidth={1.5} />;
}

function OpAmp({
  x,
  y,
  w = 46,
  h = 44,
  label,
  flip = false,
  color = 'var(--cyan)',
}: {
  x: number;
  y: number;
  w?: number;
  h?: number;
  label?: string;
  flip?: boolean;
  color?: string;
}) {
  const yTop = y - h / 2;
  const yBot = y + h / 2;
  return (
    <g>
      <polygon
        points={`${x},${yTop} ${x},${yBot} ${x + w},${y}`}
        fill="var(--surface)"
        stroke={color}
        strokeWidth={1.7}
      />
      <text x={x + 6} y={y - 7} fill="var(--ink)" fontSize={10} fontWeight="700" fontFamily={MONO}>
        {flip ? '−' : '+'}
      </text>
      <text x={x + 6} y={y + 13} fill="var(--ink)" fontSize={10} fontWeight="700" fontFamily={MONO}>
        {flip ? '+' : '−'}
      </text>
      {label && (
        <text x={x + w * 0.42} y={y + 3} textAnchor="middle" fill="var(--muted)" fontSize={8.5} fontFamily={MONO}>
          {label}
        </text>
      )}
    </g>
  );
}

function DiodeSym({
  x,
  y,
  dir = 'right',
  variant = 'std',
  color = 'var(--amber)',
}: {
  x: number;
  y: number;
  dir?: 'right' | 'left' | 'up' | 'down';
  variant?: 'std' | 'schottky' | 'zener' | 'tvs';
  color?: string;
}) {
  const rot = dir === 'right' ? 0 : dir === 'down' ? 90 : dir === 'left' ? 180 : -90;
  return (
    <g transform={`translate(${x},${y}) rotate(${rot})`}>
      <line x1={-14} y1={0} x2={-6} y2={0} stroke="var(--ink)" strokeWidth={1.4} />
      <line x1={6} y1={0} x2={14} y2={0} stroke="var(--ink)" strokeWidth={1.4} />
      {variant === 'tvs' ? (
        <>
          <polygon points="-9,-6 -9,6 0,0" fill={color} fillOpacity={0.25} stroke={color} strokeWidth={1.4} />
          <polygon points="9,-6 9,6 0,0" fill={color} fillOpacity={0.25} stroke={color} strokeWidth={1.4} />
          <polyline points="-2,-8 0,-6 0,6 2,8" fill="none" stroke={color} strokeWidth={1.4} />
        </>
      ) : (
        <>
          <polygon points="-6,-6 -6,6 5,0" fill={color} fillOpacity={0.22} stroke={color} strokeWidth={1.5} />
          <line x1={5} y1={-6} x2={5} y2={6} stroke={color} strokeWidth={1.6} />
          {variant === 'schottky' && (
            <polyline points="2,-6 5,-6 5,6 8,6" fill="none" stroke={color} strokeWidth={1.3} />
          )}
          {variant === 'zener' && (
            <polyline points="2,-8 5,-6 5,6 8,8" fill="none" stroke={color} strokeWidth={1.4} />
          )}
        </>
      )}
    </g>
  );
}

function DiagramContent({ type, uid }: { type: DiagramId; uid: string }) {
  const mAmber = `url(#arr-amber-${uid})`;
  const mCyan = `url(#arr-cyan-${uid})`;
  const mRed = `url(#arr-red-${uid})`;
  const mGreen = `url(#arr-green-${uid})`;
  const mInk = `url(#arr-ink-${uid})`;

  switch (type) {
    /* =========================== STAGE 1 =========================== */
    case 's1-resistor': {
      // Left: Power derating curve 0-150C; Right: HF equivalent model (R + Ls) // Cp
      const ax = 48;
      const ay = 230;
      const aw = 240;
      const ah = 160;
      const x70 = ax + (70 / 150) * aw; // 160
      const x150 = ax + aw; // 288
      const y100 = ay - ah; // 70

      return (
        <g>
          <Panel x={10} y={10} w={302} h={260} title="功率降额曲线 (0~150°C)" accent="var(--amber)" />
          <rect x={ax} y={y100} width={x70 - ax} height={ah} fill="var(--green)" fillOpacity={0.07} />
          <polygon points={`${x70},${y100} ${x150},${ay} ${x70},${ay}`} fill="var(--amber)" fillOpacity={0.08} />
          <line x1={ax} y1={ay} x2={x150 + 10} y2={ay} stroke="var(--muted)" strokeWidth={1.2} />
          <line x1={ax} y1={ay} x2={ax} y2={y100 - 12} stroke="var(--muted)" strokeWidth={1.2} />
          <line x1={ax} y1={y100} x2={x70} y2={y100} stroke="var(--green)" strokeWidth={2.5} />
          <line x1={x70} y1={y100} x2={x150} y2={ay} stroke="var(--amber)" strokeWidth={2.5} />
          <line x1={x70} y1={y100} x2={x70} y2={ay} stroke="var(--green)" strokeWidth={1} strokeDasharray="3 3" />
          <circle cx={x70} cy={y100} r={4} fill="var(--amber)" stroke="var(--canvas)" strokeWidth={1.2} />
          <text x={ax - 6} y={y100 + 3} textAnchor="end" fill="var(--ink)" fontSize={9} fontFamily={MONO}>100%</text>
          <text x={ax - 6} y={ay - ah / 2 + 3} textAnchor="end" fill="var(--muted)" fontSize={9} fontFamily={MONO}>50%</text>
          <text x={ax - 6} y={ay + 3} textAnchor="end" fill="var(--muted)" fontSize={9} fontFamily={MONO}>0%</text>
          <text x={ax} y={ay + 14} textAnchor="middle" fill="var(--muted)" fontSize={9} fontFamily={MONO}>0°C</text>
          <text x={x70} y={ay + 14} textAnchor="middle" fill="var(--green)" fontSize={9.5} fontWeight="700" fontFamily={MONO}>70°C</text>
          <text x={x150} y={ay + 14} textAnchor="middle" fill="var(--red)" fontSize={9.5} fontWeight="700" fontFamily={MONO}>150°C</text>
          <text x={x70 + 8} y={y100 - 6} fill="var(--amber)" fontSize={9} fontFamily={SANS}>额定满载拐点 (T_rated)</text>
          <text x={x70 + 36} y={ay - 44} fill="var(--amber)" fontSize={9} fontFamily={MONO}>-1.25%/°C</text>
          <text x={ax + 54} y={ay - 22} textAnchor="middle" fill="var(--green)" fontSize={9.5} fontFamily={SANS}>100% 额定功率区</text>
          <text x={162} y={258} textAnchor="middle" fill="var(--muted)" fontSize={9} fontFamily={SANS}>环境温度 T_A (°C) · 厚膜贴片典型值</text>

          <Panel x={324} y={10} w={306} h={260} title="高频寄生等效模型 (R + L_s) // C_p" accent="var(--cyan)" />
          {/* Circuit schematic */}
          <line x1={352} y1={105} x2={382} y2={105} stroke="var(--ink)" strokeWidth={1.5} />
          <line x1={382} y1={78} x2={382} y2={136} stroke="var(--ink)" strokeWidth={1.5} />
          <line x1={572} y1={78} x2={572} y2={136} stroke="var(--ink)" strokeWidth={1.5} />
          <line x1={572} y1={105} x2={602} y2={105} stroke="var(--ink)" strokeWidth={1.5} />
          <Term x={352} y={105} color="var(--amber)" />
          <Term x={602} y={105} color="var(--amber)" />
          <Dot x={382} y={105} />
          <Dot x={572} y={105} />
          {/* Top branch: R + Ls */}
          <line x1={382} y1={78} x2={414} y2={78} stroke="var(--ink)" strokeWidth={1.5} />
          <ResH x={434} y={78} label="R_nom" color="var(--amber)" />
          <line x1={454} y1={78} x2={500} y2={78} stroke="var(--ink)" strokeWidth={1.5} />
          <IndH x={520} y={78} label="L_s (0.5-2nH)" color="var(--green)" />
          <line x1={540} y1={78} x2={572} y2={78} stroke="var(--ink)" strokeWidth={1.5} />
          {/* Bottom branch: Cp */}
          <line x1={382} y1={136} x2={461} y2={136} stroke="var(--ink)" strokeWidth={1.5} />
          <CapH x={477} y={136} label="C_p (0.05-0.3pF)" color="var(--cyan)" />
          <line x1={493} y1={136} x2={572} y2={136} stroke="var(--ink)" strokeWidth={1.5} />

          {/* Summary notes box */}
          <rect x={342} y={168} width={270} height={84} rx={5} fill="var(--surface)" stroke="var(--line)" strokeWidth={0.9} />
          <text x={354} y={187} fill="var(--green)" fontSize={9.5} fontWeight="600" fontFamily={SANS}>
            • 低阻 (&lt;100Ω)：L_s 主导高频感性上升 (+20dB/dec)
          </text>
          <text x={354} y={206} fill="var(--cyan)" fontSize={9.5} fontWeight="600" fontFamily={SANS}>
            • 高阻 (&gt;10kΩ)：C_p 旁路导致高频阻抗滚降
          </text>
          <text x={354} y={225} fill="var(--amber)" fontSize={9.5} fontFamily={SANS}>
            • 射频/高速选无感薄膜电阻 (0402/倒装宽电极)
          </text>
          <text x={354} y={242} fill="var(--muted)" fontSize={9} fontFamily={MONO}>
            Z(jω) = (R + jωL_s) // (1 / jωC_p)
          </text>
        </g>
      );
    }

    case 's1-capacitor': {
      // Left top: RLC model; Left bottom: X7R vs C0G DC Bias; Right: |Z| vs f V-curve
      const px = 264;
      const py = 54;
      const pw = 346;
      const ph = 186;
      const zCurve = (f0: number, esr: number, c: number) => {
        const l = 1 / (Math.pow(2 * Math.PI * f0, 2) * c);
        return sampleCurve((u) => {
          const logF = 4 + u * 5; // 10kHz .. 1GHz
          const w = 2 * Math.PI * Math.pow(10, logF);
          const z = Math.sqrt(esr * esr + Math.pow(w * l - 1 / (w * c), 2));
          const logZ = Math.max(-2, Math.min(2, Math.log10(z)));
          return [px + u * pw, py + ((2 - logZ) / 4) * ph];
        }, 120);
      };

      const p100n = zCurve(22e6, 0.025, 100e-9);
      const p10u = zCurve(2.2e6, 0.015, 10e-6);

      return (
        <g>
          {/* Top-Left: Series RLC */}
          <Panel x={10} y={10} w={218} h={104} title="电容串联等效 (ESR + ESL + C)" accent="var(--amber)" />
          <line x1={24} y1={68} x2={38} y2={68} stroke="var(--ink)" strokeWidth={1.4} />
          <ResH x={58} y={68} label="ESR" color="var(--red)" />
          <line x1={78} y1={68} x2={96} y2={68} stroke="var(--ink)" strokeWidth={1.4} />
          <IndH x={116} y={68} label="ESL" color="var(--green)" />
          <line x1={136} y1={68} x2={156} y2={68} stroke="var(--ink)" strokeWidth={1.4} />
          <CapH x={172} y={68} label="C" color="var(--cyan)" />
          <line x1={188} y1={68} x2={212} y2={68} stroke="var(--ink)" strokeWidth={1.4} />
          <Term x={24} y={68} />
          <Term x={212} y={68} />
          <text x={119} y={102} textAnchor="middle" fill="var(--muted)" fontSize={8.5} fontFamily={MONO}>
            SRF = 1 / (2π√(ESL·C))
          </text>

          {/* Bottom-Left: DC Bias */}
          <Panel x={10} y={122} w={218} h={148} title="直流偏置效应 (DC Bias)" accent="var(--red)" />
          <line x1={42} y1={242} x2={212} y2={242} stroke="var(--muted)" strokeWidth={1.1} />
          <line x1={42} y1={242} x2={42} y2={156} stroke="var(--muted)" strokeWidth={1.1} />
          <line x1={42} y1={164} x2={204} y2={164} stroke="var(--green)" strokeWidth={2} />
          <path d="M42,164 Q108,168 138,200 T204,228" fill="none" stroke="var(--red)" strokeWidth={2.2} />
          <text x={38} y={168} textAnchor="end" fill="var(--ink)" fontSize={8.5} fontFamily={MONO}>0%</text>
          <text x={38} y={204} textAnchor="end" fill="var(--muted)" fontSize={8.5} fontFamily={MONO}>-40%</text>
          <text x={38} y={232} textAnchor="end" fill="var(--red)" fontSize={8.5} fontFamily={MONO}>-70%</text>
          <text x={148} y={158} fill="var(--green)" fontSize={8.5} fontFamily={MONO}>C0G/NP0 (稳定)</text>
          <text x={128} y={222} fill="var(--red)" fontSize={8.5} fontFamily={MONO}>X7R/X5R (0402)</text>
          <text x={126} y={258} textAnchor="middle" fill="var(--muted)" fontSize={8.5} fontFamily={MONO}>0V → V_rated</text>

          {/* Right: Impedance V-curve */}
          <Panel x={236} y={10} w={394} h={260} title="阻抗 |Z| - 频率特性曲线 (SRF 与 ESR 谷底)" accent="var(--cyan)" />
          <line x1={px} y1={py + ph} x2={px + pw} y2={py + ph} stroke="var(--muted)" strokeWidth={1.1} />
          <line x1={px} y1={py} x2={px} y2={py + ph} stroke="var(--muted)" strokeWidth={1.1} />
          {['10k', '100k', '1M', '10M', '100M', '1G'].map((f, i) => {
            const x = px + (i / 5) * pw;
            return (
              <g key={f}>
                <line x1={x} y1={py} x2={x} y2={py + ph} stroke="var(--line)" strokeWidth={0.7} strokeDasharray="2 3" />
                <text x={x} y={py + ph + 13} textAnchor="middle" fill="var(--muted)" fontSize={8.5} fontFamily={MONO}>{f}</text>
              </g>
            );
          })}
          {['100Ω', '1Ω', '10mΩ'].map((z, i) => {
            const y = py + (i / 2) * ph;
            return (
              <g key={z}>
                <line x1={px} y1={y} x2={px + pw} y2={y} stroke="var(--line)" strokeWidth={0.7} strokeDasharray="2 3" />
                <text x={px - 4} y={y + 3} textAnchor="end" fill="var(--muted)" fontSize={8} fontFamily={MONO}>{z}</text>
              </g>
            );
          })}
          <path d={p10u} fill="none" stroke="var(--cyan)" strokeWidth={2} strokeDasharray="5 3" />
          <path d={p100n} fill="none" stroke="var(--amber)" strokeWidth={2.3} />
          <text x={px + 92} y={py + 150} fill="var(--cyan)" fontSize={9} fontFamily={MONO}>10µF (SRF~2.2MHz)</text>
          <text x={px + 205} y={py + 128} fill="var(--amber)" fontSize={9} fontFamily={MONO}>100nF (SRF~22MHz)</text>
          <text x={px + 65} y={py + 52} fill="var(--muted)" fontSize={8.5} fontFamily={MONO}>容性区 (-20dB/dec)</text>
          <text x={px + 258} y={py + 52} fill="var(--green)" fontSize={8.5} fontFamily={MONO}>感性区 (+20dB/dec)</text>
          <text x={px + 210} y={py + 178} textAnchor="middle" fill="var(--red)" fontSize={8.5} fontFamily={MONO}>谷底 = ESR</text>
        </g>
      );
    }

    case 's1-inductor': {
      // Left: L vs I_DC saturation curve; Right: B-H loop + Core/Copper losses
      const ax = 48;
      const ay = 222;
      const aw = 246;
      const ah = 152;
      const y70 = ay - 0.7 * ah;
      const ferritePath = sampleCurve((u) => {
        const drop = 1 / (1 + Math.exp((u - 0.56) * 14));
        return [ax + u * aw, ay - (0.15 + 0.85 * drop) * ah];
      }, 60);
      const powderPath = sampleCurve((u) => {
        const drop = 1 - 0.52 * Math.pow(u, 1.55);
        return [ax + u * aw, ay - drop * ah];
      }, 60);

      return (
        <g>
          <Panel x={10} y={10} w={306} h={260} title="电感饱和曲线 L vs I_DC" accent="var(--green)" />
          <line x1={ax} y1={ay} x2={ax + aw} y2={ay} stroke="var(--muted)" strokeWidth={1.2} />
          <line x1={ax} y1={ay} x2={ax} y2={ay - ah - 10} stroke="var(--muted)" strokeWidth={1.2} />
          <line x1={ax} y1={y70} x2={ax + aw} y2={y70} stroke="var(--red)" strokeWidth={1} strokeDasharray="4 3" />
          <path d={powderPath} fill="none" stroke="var(--cyan)" strokeWidth={2.2} />
          <path d={ferritePath} fill="none" stroke="var(--amber)" strokeWidth={2.3} />
          <line x1={ax + 0.62 * aw} y1={y70} x2={ax + 0.62 * aw} y2={ay} stroke="var(--red)" strokeWidth={1} strokeDasharray="3 2" />
          <circle cx={ax + 0.62 * aw} cy={y70} r={3.5} fill="var(--red)" />
          <text x={ax - 5} y={ay - ah + 4} textAnchor="end" fill="var(--ink)" fontSize={8.5} fontFamily={MONO}>100%</text>
          <text x={ax - 5} y={y70 + 3} textAnchor="end" fill="var(--red)" fontSize={8.5} fontFamily={MONO}>70%</text>
          <text x={ax + 0.62 * aw} y={ay + 14} textAnchor="middle" fill="var(--red)" fontSize={9} fontWeight="700" fontFamily={MONO}>I_sat (-30%)</text>
          <text x={ax + 70} y={ay - ah + 20} fill="var(--amber)" fontSize={9} fontFamily={SANS}>铁氧体 (陡峭饱和)</text>
          <text x={ax + 115} y={ay - 0.56 * ah} fill="var(--cyan)" fontSize={9} fontFamily={SANS}>一体成型合金粉芯 (软饱和)</text>
          <text x={165} y={256} textAnchor="middle" fill="var(--muted)" fontSize={9} fontFamily={SANS}>直流偏置电流 I_DC (A) · 严禁超过 I_sat</text>

          <Panel x={326} y={10} w={304} h={260} title="B-H 磁滞回线与功率损耗" accent="var(--amber)" />
          {/* B-H loop centered at (478, 118) */}
          <line x1={380} y1={118} x2={576} y2={118} stroke="var(--line)" strokeWidth={1.1} />
          <line x1={478} y1={46} x2={478} y2={188} stroke="var(--line)" strokeWidth={1.1} />
          <path
            d="M400,158 C435,156 462,140 478,100 C494,68 525,68 556,66 C522,68 498,90 482,126 C468,154 435,158 400,158 Z"
            fill="var(--amber)"
            fillOpacity={0.14}
            stroke="var(--amber)"
            strokeWidth={2}
          />
          <text x={560} y={64} fill="var(--amber)" fontSize={9} fontFamily={MONO}>+B_sat</text>
          <text x={398} y={170} textAnchor="end" fill="var(--amber)" fontSize={9} fontFamily={MONO}>-B_sat</text>
          <text x={484} y={56} fill="var(--muted)" fontSize={9} fontFamily={MONO}>B (T)</text>
          <text x={582} y={121} fill="var(--muted)" fontSize={9} fontFamily={MONO}>H</text>
          <text x={478} y={120} textAnchor="middle" fill="var(--ink)" fontSize={8.5} fontFamily={SANS}>面积=磁滞损耗</text>

          <rect x={342} y={194} width={272} height={64} rx={5} fill="var(--surface)" stroke="var(--line)" strokeWidth={0.9} />
          <text x={352} y={213} fill="var(--cyan)" fontSize={9.5} fontFamily={MONO}>P_cu = I_rms²·DCR + I_ac²·R_ac(趋肤)</text>
          <text x={352} y={232} fill="var(--amber)" fontSize={9.5} fontFamily={MONO}>P_core = k · f^α · (ΔB)^β (Steinmetz)</text>
          <text x={352} y={249} fill="var(--muted)" fontSize={8.5} fontFamily={SANS}>I_rms 由温升 ΔT=40°C 定义；I_sat 由感量跌落定义</text>
        </g>
      );
    }

    case 's1-diode': {
      // Left: I-V curves (Schottky vs Si PN vs Zener); Right: Reverse recovery trr/Qrr
      const ox = 186;
      const oy = 148;
      return (
        <g>
          <Panel x={10} y={10} w={314} h={260} title="伏安特性 (Schottky / Si PN / Zener)" accent="var(--amber)" />
          <line x1={32} y1={oy} x2={306} y2={oy} stroke="var(--muted)" strokeWidth={1.1} />
          <line x1={ox} y1={42} x2={ox} y2={252} stroke="var(--muted)" strokeWidth={1.1} />
          {/* Schottky */}
          <path d={`M38,162 L${ox},148 L${ox + 26},146 Q${ox + 40},140 ${ox + 56},52`} fill="none" stroke="var(--amber)" strokeWidth={2.2} />
          {/* Si PN */}
          <path d={`M38,150 L${ox},148 L${ox + 56},147 Q${ox + 72},140 ${ox + 88},52`} fill="none" stroke="var(--cyan)" strokeWidth={2.2} />
          {/* Zener breakdown */}
          <path d={`M76,246 L94,151 L${ox},148`} fill="none" stroke="var(--green)" strokeWidth={2.2} strokeDasharray="4 2" />
          <text x={ox + 54} y={48} fill="var(--amber)" fontSize={9} fontFamily={MONO}>Schottky (~0.3V)</text>
          <text x={ox + 90} y={64} fill="var(--cyan)" fontSize={9} fontFamily={MONO}>Si (~0.7V)</text>
          <text x={44} y={240} fill="var(--green)" fontSize={9} fontFamily={MONO}>Zener -V_z</text>
          <text x={40} y={175} fill="var(--amber)" fontSize={8.5} fontFamily={SANS}>漏电流 I_R 较大</text>
          <text x={304} y={oy - 6} textAnchor="end" fill="var(--muted)" fontSize={9} fontFamily={MONO}>+V</text>
          <text x={ox + 6} y={48} fill="var(--muted)" fontSize={9} fontFamily={MONO}>+I</text>

          <Panel x={334} y={10} w={296} h={260} title="反向恢复波形 (t_rr & Q_rr)" accent="var(--red)" />
          {/* Zero axis at y=128 */}
          <line x1={356} y1={128} x2={610} y2={128} stroke="var(--muted)" strokeWidth={1.1} />
          <line x1={370} y1={52} x2={370} y2={236} stroke="var(--muted)" strokeWidth={1.1} />
          {/* Shaded Qrr */}
          <polygon points="444,128 476,214 552,128" fill="var(--red)" fillOpacity={0.2} />
          {/* Si PN recovery */}
          <path d="M370,70 L420,70 L476,214 Q504,136 556,128 L606,128" fill="none" stroke="var(--red)" strokeWidth={2.3} />
          {/* Schottky near-zero Qrr */}
          <path d="M370,70 L420,70 L446,138 L462,128 L606,128" fill="none" stroke="var(--amber)" strokeWidth={1.7} strokeDasharray="4 3" />
          {/* trr bracket */}
          <line x1={444} y1={128} x2={444} y2={232} stroke="var(--cyan)" strokeWidth={0.9} strokeDasharray="3 2" />
          <line x1={552} y1={128} x2={552} y2={232} stroke="var(--cyan)" strokeWidth={0.9} strokeDasharray="3 2" />
          <line x1={444} y1={226} x2={552} y2={226} stroke="var(--cyan)" strokeWidth={1.2} />
          <text x={498} y={241} textAnchor="middle" fill="var(--cyan)" fontSize={9.5} fontWeight="600" fontFamily={MONO}>t_rr = t_a + t_b</text>
          <text x={492} y={156} textAnchor="middle" fill="var(--red)" fontSize={9.5} fontWeight="700" fontFamily={MONO}>Q_rr</text>
          <text x={378} y={64} fill="var(--ink)" fontSize={9} fontFamily={MONO}>+I_F</text>
          <text x={480} y={215} fill="var(--red)" fontSize={9} fontFamily={MONO}>-I_RM</text>
          <text x={534} y={90} fill="var(--amber)" fontSize={8.5} fontFamily={SANS}>Schottky (无少子存贮)</text>
        </g>
      );
    }

    case 's1-transistor': {
      // Left: N-MOSFET symbol with Cgs/Cgd/Cds; Right: Qg vs Vgs Miller plateau
      return (
        <g>
          <Panel x={10} y={10} w={278} h={260} title="N-MOSFET 寄生电容模型" accent="var(--cyan)" />
          {/* MOSFET structure around (145, 130) */}
          <line x1={165} y1={46} x2={165} y2={100} stroke="var(--ink)" strokeWidth={1.6} />
          <line x1={165} y1={160} x2={165} y2={220} stroke="var(--ink)" strokeWidth={1.6} />
          <line x1={44} y1={145} x2={116} y2={145} stroke="var(--ink)" strokeWidth={1.6} />
          {/* Gate plate & Channel */}
          <line x1={120} y1={96} x2={120} y2={164} stroke="var(--amber)" strokeWidth={2.2} />
          <line x1={132} y1={96} x2={132} y2={114} stroke="var(--ink)" strokeWidth={2.2} />
          <line x1={132} y1={122} x2={132} y2={138} stroke="var(--ink)" strokeWidth={2.2} />
          <line x1={132} y1={146} x2={132} y2={164} stroke="var(--ink)" strokeWidth={2.2} />
          <line x1={132} y1={105} x2={165} y2={105} stroke="var(--ink)" strokeWidth={1.5} />
          <line x1={132} y1={130} x2={165} y2={130} stroke="var(--ink)" strokeWidth={1.5} />
          <line x1={132} y1={155} x2={165} y2={155} stroke="var(--ink)" strokeWidth={1.5} />
          <polygon points="145,126 135,130 145,134" fill="var(--ink)" />
          <line x1={165} y1={130} x2={165} y2={160} stroke="var(--ink)" strokeWidth={1.5} />
          {/* Parasitic caps: Cgd, Cgs, Cds */}
          <path d="M84,145 L84,78 L165,78" fill="none" stroke="var(--red)" strokeWidth={1.1} strokeDasharray="3 2" />
          <CapH x={125} y={78} label="C_gd (米勒)" color="var(--red)" />
          <path d="M84,145 L84,192 L165,192" fill="none" stroke="var(--cyan)" strokeWidth={1.1} strokeDasharray="3 2" />
          <CapH x={125} y={192} label="C_gs" color="var(--cyan)" />
          <path d="M165,100 L225,100 L225,165 L165,165" fill="none" stroke="var(--green)" strokeWidth={1.1} strokeDasharray="3 2" />
          <CapV x={225} y={132} label="C_ds" color="var(--green)" />
          <text x={32} y={149} fill="var(--amber)" fontSize={10} fontWeight="700" fontFamily={MONO}>G</text>
          <text x={173} y={54} fill="var(--ink)" fontSize={10} fontWeight="700" fontFamily={MONO}>D</text>
          <text x={173} y={222} fill="var(--ink)" fontSize={10} fontWeight="700" fontFamily={MONO}>S</text>
          <text x={148} y={252} textAnchor="middle" fill="var(--muted)" fontSize={8.5} fontFamily={MONO}>
            C_iss=C_gs+C_gd · C_oss=C_ds+C_gd · C_rss=C_gd
          </text>

          <Panel x={298} y={10} w={332} h={260} title="栅极电荷曲线 Q_g vs V_gs (米勒平台)" accent="var(--amber)" />
          <line x1={336} y1={226} x2={606} y2={226} stroke="var(--muted)" strokeWidth={1.2} />
          <line x1={336} y1={226} x2={336} y2={48} stroke="var(--muted)" strokeWidth={1.2} />
          {/* Miller plateau shaded zone */}
          <rect x={418} y={58} width={104} height={168} fill="var(--red)" fillOpacity={0.09} />
          {/* Qg curve */}
          <path d="M336,226 L380,190 L418,154 L522,154 L594,68" fill="none" stroke="var(--amber)" strokeWidth={2.5} />
          <line x1={336} y1={190} x2={380} y2={190} stroke="var(--muted)" strokeWidth={0.9} strokeDasharray="3 2" />
          <line x1={336} y1={154} x2={418} y2={154} stroke="var(--red)" strokeWidth={0.9} strokeDasharray="3 2" />
          <line x1={418} y1={154} x2={418} y2={226} stroke="var(--red)" strokeWidth={0.9} strokeDasharray="3 2" />
          <line x1={522} y1={154} x2={522} y2={226} stroke="var(--red)" strokeWidth={0.9} strokeDasharray="3 2" />
          <text x={332} y={193} textAnchor="end" fill="var(--muted)" fontSize={8.5} fontFamily={MONO}>V_th</text>
          <text x={332} y={157} textAnchor="end" fill="var(--red)" fontSize={8.5} fontFamily={MONO}>V_plt</text>
          <text x={332} y={72} textAnchor="end" fill="var(--ink)" fontSize={8.5} fontFamily={MONO}>10V</text>
          <text x={377} y={240} textAnchor="middle" fill="var(--cyan)" fontSize={8.5} fontFamily={MONO}>Q_gs</text>
          <text x={470} y={240} textAnchor="middle" fill="var(--red)" fontSize={9.5} fontWeight="700" fontFamily={MONO}>Q_gd (米勒)</text>
          <text x={558} y={240} textAnchor="middle" fill="var(--muted)" fontSize={8.5} fontFamily={MONO}>Q_g(tot)</text>
          <text x={470} y={144} textAnchor="middle" fill="var(--red)" fontSize={9} fontFamily={SANS}>V_ds 下降期间给 C_gd 充电</text>
          <text x={470} y={258} textAnchor="middle" fill="var(--muted)" fontSize={9} fontFamily={SANS}>栅极总电荷 Q_g (nC)</text>
        </g>
      );
    }

    /* =========================== STAGE 2 =========================== */
    case 's2-opamp-nonideal': {
      // Left: Non-ideal model (Vos, Ib+, Ib-, Zin); Right: Open-loop vs Closed-loop Bode (GBW)
      const bx = 362;
      const by = 56;
      const bw = 248;
      const bh = 170;
      return (
        <g>
          <Panel x={10} y={10} w={302} h={260} title="运放非理想直流/输入模型" accent="var(--amber)" />
          {/* Input nodes */}
          <Term x={30} y={100} color="var(--cyan)" />
          <Term x={30} y={168} color="var(--cyan)" />
          <text x={24} y={90} fill="var(--cyan)" fontSize={9} fontFamily={MONO}>IN+</text>
          <text x={24} y={184} fill="var(--cyan)" fontSize={9} fontFamily={MONO}>IN-</text>
          {/* Vos battery on IN+ */}
          <line x1={30} y1={100} x2={68} y2={100} stroke="var(--ink)" strokeWidth={1.4} />
          <circle cx={78} cy={100} r={10} fill="var(--surface)" stroke="var(--amber)" strokeWidth={1.5} />
          <text x={78} y={103} textAnchor="middle" fill="var(--amber)" fontSize={9} fontWeight="700" fontFamily={MONO}>Vos</text>
          <line x1={88} y1={100} x2={156} y2={100} stroke="var(--ink)" strokeWidth={1.4} />
          <line x1={30} y1={168} x2={156} y2={168} stroke="var(--ink)" strokeWidth={1.4} />
          {/* Ib+ and Ib- current sources to GND */}
          <Dot x={112} y={100} />
          <line x1={112} y1={100} x2={112} y2={122} stroke="var(--red)" strokeWidth={1.3} markerEnd={mRed} />
          <text x={118} y={120} fill="var(--red)" fontSize={8.5} fontFamily={MONO}>I_b+</text>
          <Dot x={112} y={168} />
          <line x1={112} y1={168} x2={112} y2={194} stroke="var(--red)" strokeWidth={1.3} markerEnd={mRed} />
          <text x={118} y={194} fill="var(--red)" fontSize={8.5} fontFamily={MONO}>I_b-</text>
          {/* Zin between + and - */}
          <Dot x={138} y={100} />
          <Dot x={138} y={168} />
          <ResV x={138} y={134} label="Z_in" color="var(--green)" />
          {/* Ideal OpAmp */}
          <OpAmp x={156} y={134} w={56} h={92} label="A_ol(s)" />
          <line x1={212} y1={134} x2={230} y2={134} stroke="var(--ink)" strokeWidth={1.4} />
          <ResH x={250} y={134} label="R_o" color="var(--muted)" />
          <line x1={270} y1={134} x2={290} y2={134} stroke="var(--ink)" strokeWidth={1.4} />
          <Term x={290} y={134} color="var(--green)" />
          <text x={286} y={124} textAnchor="end" fill="var(--green)" fontSize={9} fontFamily={MONO}>V_out</text>
          <text x={160} y={248} textAnchor="middle" fill="var(--muted)" fontSize={8.8} fontFamily={SANS}>
            输出误差 ΔV_out ≈ G·(V_os + I_os·R_eq)
          </text>

          <Panel x={322} y={10} w={308} h={260} title="开环 vs 闭环波特图 (GBW 守恒)" accent="var(--cyan)" />
          <line x1={bx} y1={by + bh} x2={bx + bw} y2={by + bh} stroke="var(--muted)" strokeWidth={1.1} />
          <line x1={bx} y1={by} x2={bx} y2={by + bh} stroke="var(--muted)" strokeWidth={1.1} />
          {/* 0dB line */}
          <line x1={bx} y1={by + 142} x2={bx + bw} y2={by + 142} stroke="var(--line)" strokeWidth={1} strokeDasharray="3 3" />
          {/* Aol: 100dB flat to f_p1, then -20dB/dec to 0dB at GBW=10MHz */}
          <path d={`M${bx},${by + 14} L${bx + 36},${by + 14} L${bx + 218},${by + 142}`} fill="none" stroke="var(--amber)" strokeWidth={2.4} />
          {/* Acl1 = 40dB (100x) -> meets Aol at 100kHz */}
          <path d={`M${bx},${by + 91} L${bx + 145},${by + 91} Q${bx + 160},${by + 91} ${bx + 218},${by + 142}`} fill="none" stroke="var(--cyan)" strokeWidth={2} />
          {/* Acl2 = 20dB (10x) -> meets Aol at 1MHz */}
          <path d={`M${bx},${by + 117} L${bx + 182},${by + 117} Q${bx + 195},${by + 117} ${bx + 218},${by + 142}`} fill="none" stroke="var(--green)" strokeWidth={2} />
          <circle cx={bx + 218} cy={by + 142} r={3.5} fill="var(--amber)" />
          <text x={bx - 4} y={by + 17} textAnchor="end" fill="var(--amber)" fontSize={8} fontFamily={MONO}>100dB</text>
          <text x={bx - 4} y={by + 94} textAnchor="end" fill="var(--cyan)" fontSize={8} fontFamily={MONO}>40dB</text>
          <text x={bx - 4} y={by + 120} textAnchor="end" fill="var(--green)" fontSize={8} fontFamily={MONO}>20dB</text>
          <text x={bx - 4} y={by + 145} textAnchor="end" fill="var(--muted)" fontSize={8} fontFamily={MONO}>0dB</text>
          <text x={bx + 128} y={by + 54} fill="var(--amber)" fontSize={8.5} fontFamily={MONO}>A_ol (-20dB/dec)</text>
          <text x={bx + 12} y={by + 84} fill="var(--cyan)" fontSize={8.5} fontFamily={MONO}>G=100 → f_-3dB=GBW/100</text>
          <text x={bx + 12} y={by + 111} fill="var(--green)" fontSize={8.5} fontFamily={MONO}>G=10 → f_-3dB=GBW/10</text>
          <text x={bx + 218} y={by + 160} textAnchor="middle" fill="var(--amber)" fontSize={8.5} fontWeight="700" fontFamily={MONO}>GBW</text>
          <text x={486} y={256} textAnchor="middle" fill="var(--muted)" fontSize={9} fontFamily={MONO}>f_-3dB = GBW / (1 + R_f / R_g)</text>
        </g>
      );
    }

    case 's2-opamp-topo': {
      // Left: 3-Op-Amp INA; Right: Photodiode TIA
      return (
        <g>
          <Panel x={10} y={10} w={374} h={260} title="三运放仪表放大器 (3-OpAmp INA)" accent="var(--cyan)" />
          {/* Input stage U1 (top) & U2 (bottom) */}
          <Term x={32} y={66} color="var(--amber)" />
          <line x1={32} y1={66} x2={72} y2={66} stroke="var(--ink)" strokeWidth={1.4} />
          <text x={24} y={62} fill="var(--amber)" fontSize={9} fontFamily={MONO}>V+</text>
          <OpAmp x={72} y={76} w={36} h={36} label="U1" />

          <Term x={32} y={178} color="var(--cyan)" />
          <line x1={32} y1={178} x2={72} y2={178} stroke="var(--ink)" strokeWidth={1.4} />
          <text x={24} y={192} fill="var(--cyan)" fontSize={9} fontFamily={MONO}>V-</text>
          <OpAmp x={72} y={168} w={36} h={36} label="U2" flip />

          {/* R1, Rg, R1 ladder at x=126 */}
          <line x1={72} y1={86} x2={56} y2={86} stroke="var(--ink)" strokeWidth={1.2} />
          <line x1={56} y1={86} x2={56} y2={108} stroke="var(--ink)" strokeWidth={1.2} />
          <line x1={56} y1={108} x2={126} y2={108} stroke="var(--ink)" strokeWidth={1.2} />
          <line x1={108} y1={76} x2={126} y2={76} stroke="var(--ink)" strokeWidth={1.4} />
          <Dot x={126} y={76} />
          <Dot x={126} y={108} />
          <ResV x={126} y={92} label="R1" side="left" color="var(--green)" />

          <ResV x={126} y={122} label="R_G" side="right" color="var(--red)" />

          <line x1={72} y1={158} x2={56} y2={158} stroke="var(--ink)" strokeWidth={1.2} />
          <line x1={56} y1={158} x2={56} y2={136} stroke="var(--ink)" strokeWidth={1.2} />
          <line x1={56} y1={136} x2={126} y2={136} stroke="var(--ink)" strokeWidth={1.2} />
          <line x1={108} y1={168} x2={126} y2={168} stroke="var(--ink)" strokeWidth={1.4} />
          <Dot x={126} y={136} />
          <Dot x={126} y={168} />
          <ResV x={126} y={152} label="R1" side="left" color="var(--green)" />

          {/* Difference stage U3 */}
          <line x1={126} y1={76} x2={180} y2={76} stroke="var(--ink)" strokeWidth={1.3} />
          <ResH x={200} y={76} label="R2" color="var(--cyan)" />
          <line x1={220} y1={76} x2={252} y2={76} stroke="var(--ink)" strokeWidth={1.3} />
          <line x1={252} y1={76} x2={252} y2={112} stroke="var(--ink)" strokeWidth={1.3} />

          <line x1={126} y1={168} x2={180} y2={168} stroke="var(--ink)" strokeWidth={1.3} />
          <ResH x={200} y={168} label="R2" color="var(--cyan)" />
          <line x1={220} y1={168} x2={252} y2={168} stroke="var(--ink)" strokeWidth={1.3} />
          <line x1={252} y1={168} x2={252} y2={132} stroke="var(--ink)" strokeWidth={1.3} />

          <OpAmp x={252} y={122} w={42} h={42} label="U3" flip />
          {/* R3 feedback */}
          <Dot x={240} y={112} />
          <line x1={240} y1={112} x2={240} y2={50} stroke="var(--ink)" strokeWidth={1.2} />
          <line x1={240} y1={50} x2={266} y2={50} stroke="var(--ink)" strokeWidth={1.2} />
          <ResH x={286} y={50} label="R3" color="var(--amber)" />
          <line x1={306} y1={50} x2={326} y2={50} stroke="var(--ink)" strokeWidth={1.2} />
          <line x1={326} y1={50} x2={326} y2={122} stroke="var(--ink)" strokeWidth={1.2} />
          {/* R3 to Vref */}
          <Dot x={240} y={132} />
          <line x1={240} y1={132} x2={240} y2={198} stroke="var(--ink)" strokeWidth={1.2} />
          <ResV x={240} y={208} label="R3" color="var(--amber)" />
          <Term x={240} y={228} color="var(--muted)" />
          <text x={250} y={231} fill="var(--muted)" fontSize={8.5} fontFamily={MONO}>V_ref</text>

          <line x1={294} y1={122} x2={358} y2={122} stroke="var(--ink)" strokeWidth={1.5} />
          <Dot x={326} y={122} />
          <Term x={358} y={122} color="var(--green)" />
          <text x={364} y={114} textAnchor="end" fill="var(--green)" fontSize={9.5} fontWeight="700" fontFamily={MONO}>V_out</text>
          <text x={197} y={258} textAnchor="middle" fill="var(--amber)" fontSize={9} fontFamily={MONO}>
            V_out = (1 + 2R1/R_G)·(R3/R2)·(V+ − V-) + V_ref
          </text>

          {/* Right: TIA */}
          <Panel x={392} y={10} w={238} h={260} title="跨阻放大器 (TIA 光电转换)" accent="var(--green)" />
          {/* Photodiode */}
          <Gnd x={422} y={168} />
          <DiodeSym x={422} y={150} dir="up" color="var(--amber)" />
          <line x1={422} y1={136} x2={422} y2={116} stroke="var(--ink)" strokeWidth={1.4} />
          <line x1={422} y1={116} x2={486} y2={116} stroke="var(--ink)" strokeWidth={1.4} />
          <text x={445} y={110} fill="var(--amber)" fontSize={9} fontFamily={MONO}>I_pd →</text>
          <Dot x={464} y={116} />
          {/* Cf // Rf feedback */}
          <line x1={464} y1={116} x2={464} y2={68} stroke="var(--ink)" strokeWidth={1.3} />
          <line x1={464} y1={68} x2={582} y2={68} stroke="var(--ink)" strokeWidth={1.3} />
          <ResH x={522} y={68} label="R_f" color="var(--amber)" />
          <line x1={484} y1={68} x2={484} y2={92} stroke="var(--ink)" strokeWidth={1.2} />
          <line x1={560} y1={68} x2={560} y2={92} stroke="var(--ink)" strokeWidth={1.2} />
          <line x1={484} y1={92} x2={506} y2={92} stroke="var(--ink)" strokeWidth={1.2} />
          <CapH x={522} y={92} label="C_f" color="var(--cyan)" />
          <line x1={538} y1={92} x2={560} y2={92} stroke="var(--ink)" strokeWidth={1.2} />
          <line x1={582} y1={68} x2={582} y2={126} stroke="var(--ink)" strokeWidth={1.3} />

          <OpAmp x={486} y={126} w={48} h={46} flip color="var(--green)" />
          <line x1={464} y1={136} x2={486} y2={136} stroke="var(--ink)" strokeWidth={1.4} />
          <line x1={464} y1={136} x2={464} y2={166} stroke="var(--ink)" strokeWidth={1.4} />
          <Gnd x={464} y={166} />
          <line x1={534} y1={126} x2={608} y2={126} stroke="var(--ink)" strokeWidth={1.5} />
          <Dot x={582} y={126} />
          <Term x={608} y={126} color="var(--green)" />
          <text x={606} y={116} textAnchor="end" fill="var(--green)" fontSize={9} fontFamily={MONO}>V_out</text>

          <rect x={406} y={196} width={210} height={60} rx={5} fill="var(--surface)" stroke="var(--line)" strokeWidth={0.9} />
          <text x={416} y={215} fill="var(--green)" fontSize={9.5} fontFamily={MONO}>V_out = −I_pd · R_f</text>
          <text x={416} y={233} fill="var(--cyan)" fontSize={8.8} fontFamily={SANS}>C_f 补偿由 C_pd 引入的相位极点</text>
          <text x={416} y={248} fill="var(--muted)" fontSize={8.5} fontFamily={MONO}>f_z = 1/(2π·R_f·C_f)</text>
        </g>
      );
    }

    case 's2-active-filter': {
      // Left: 2nd-order Sallen-Key LPF; Right: Q=0.5 / 0.707 / 2.0 response curves
      const fx = 368;
      const fy = 54;
      const fw = 244;
      const fh = 176;
      const skCurve = (Q: number) =>
        sampleCurve((u) => {
          const wRatio = Math.pow(10, -1 + u * 2.2); // 0.1 .. 15.8 * fc
          const mag = 1 / Math.sqrt(Math.pow(1 - wRatio * wRatio, 2) + Math.pow(wRatio / Q, 2));
          const db = Math.max(-36, Math.min(10, 20 * Math.log10(mag)));
          return [fx + u * fw, fy + ((10 - db) / 46) * fh];
        }, 90);

      return (
        <g>
          <Panel x={10} y={10} w={312} h={260} title="二阶 Sallen-Key 低通滤波器" accent="var(--cyan)" />
          <Term x={28} y={122} color="var(--amber)" />
          <text x={24} y={112} fill="var(--amber)" fontSize={9} fontFamily={MONO}>V_in</text>
          <line x1={28} y1={122} x2={52} y2={122} stroke="var(--ink)" strokeWidth={1.4} />
          <ResH x={72} y={122} label="R1" color="var(--amber)" />
          <line x1={92} y1={122} x2={132} y2={122} stroke="var(--ink)" strokeWidth={1.4} />
          <Dot x={112} y={122} />
          <ResH x={152} y={122} label="R2" color="var(--amber)" />
          <line x1={172} y1={122} x2={212} y2={122} stroke="var(--ink)" strokeWidth={1.4} />
          <Dot x={192} y={122} />
          {/* C2 to GND */}
          <line x1={192} y1={122} x2={192} y2={156} stroke="var(--ink)" strokeWidth={1.4} />
          <CapV x={192} y={170} label="C2" color="var(--cyan)" />
          <Gnd x={192} y={185} />
          {/* OpAmp Unity Buffer */}
          <OpAmp x={212} y={132} w={46} h={44} label="G=1" />
          <line x1={258} y1={132} x2={298} y2={132} stroke="var(--ink)" strokeWidth={1.5} />
          <Dot x={274} y={132} />
          <Dot x={274} y={70} />
          <Term x={298} y={132} color="var(--green)" />
          <text x={298} y={122} textAnchor="end" fill="var(--green)" fontSize={9} fontFamily={MONO}>V_out</text>
          {/* Unity feedback */}
          <line x1={274} y1={132} x2={274} y2={176} stroke="var(--ink)" strokeWidth={1.2} />
          <line x1={274} y1={176} x2={204} y2={176} stroke="var(--ink)" strokeWidth={1.2} />
          <line x1={204} y1={176} x2={204} y2={142} stroke="var(--ink)" strokeWidth={1.2} />
          <line x1={204} y1={142} x2={212} y2={142} stroke="var(--ink)" strokeWidth={1.2} />
          {/* C1 bootstrap feedback */}
          <line x1={112} y1={122} x2={112} y2={70} stroke="var(--ink)" strokeWidth={1.3} />
          <line x1={112} y1={70} x2={178} y2={70} stroke="var(--ink)" strokeWidth={1.3} />
          <CapH x={194} y={70} label="C1" color="var(--cyan)" />
          <line x1={210} y1={70} x2={274} y2={70} stroke="var(--ink)" strokeWidth={1.3} />
          <line x1={274} y1={70} x2={274} y2={132} stroke="var(--ink)" strokeWidth={1.3} />

          <text x={166} y={232} textAnchor="middle" fill="var(--ink)" fontSize={9} fontFamily={MONO}>f_c = 1 / (2π√(R1·R2·C1·C2))</text>
          <text x={166} y={250} textAnchor="middle" fill="var(--muted)" fontSize={8.8} fontFamily={MONO}>R1=R2 ⇒ Q = 0.5·√(C1/C2)</text>

          <Panel x={332} y={10} w={298} h={260} title="幅频响应与品质因数 Q" accent="var(--green)" />
          <line x1={fx} y1={fy + fh} x2={fx + fw} y2={fy + fh} stroke="var(--muted)" strokeWidth={1.1} />
          <line x1={fx} y1={fy} x2={fx} y2={fy + fh} stroke="var(--muted)" strokeWidth={1.1} />
          {/* 0dB line at y = fy + (10/46)*fh */}
          <line x1={fx} y1={fy + 38.3} x2={fx + fw} y2={fy + 38.3} stroke="var(--line)" strokeWidth={1} strokeDasharray="3 3" />
          {/* fc line at u = 1/2.2 = 0.454 */}
          <line x1={fx + 0.454 * fw} y1={fy} x2={fx + 0.454 * fw} y2={fy + fh} stroke="var(--line)" strokeWidth={1} strokeDasharray="3 3" />
          <path d={skCurve(2.0)} fill="none" stroke="var(--red)" strokeWidth={2.1} />
          <path d={skCurve(0.707)} fill="none" stroke="var(--green)" strokeWidth={2.3} />
          <path d={skCurve(0.5)} fill="none" stroke="var(--cyan)" strokeWidth={2} />
          <text x={fx - 4} y={fy + 41} textAnchor="end" fill="var(--muted)" fontSize={8} fontFamily={MONO}>0dB</text>
          <text x={fx - 4} y={fy + 168} textAnchor="end" fill="var(--muted)" fontSize={8} fontFamily={MONO}>-30</text>
          <text x={fx + 0.454 * fw} y={fy + fh + 13} textAnchor="middle" fill="var(--ink)" fontSize={9} fontFamily={MONO}>f_c</text>
          <text x={fx + fw - 4} y={fy + fh + 13} textAnchor="end" fill="var(--muted)" fontSize={8.5} fontFamily={MONO}>10f_c</text>
          <text x={fx + 88} y={fy + 16} fill="var(--red)" fontSize={8.5} fontFamily={MONO}>Q=2.0 (+6dB 谐振峰)</text>
          <text x={fx + 10} y={fy + 68} fill="var(--green)" fontSize={8.5} fontFamily={MONO}>Q=0.707 Butterworth</text>
          <text x={fx + 10} y={fy + 86} fill="var(--cyan)" fontSize={8.5} fontFamily={MONO}>Q=0.50 临界阻尼</text>
          <text x={fx + 160} y={fy + 145} fill="var(--muted)" fontSize={8.5} fontFamily={MONO}>-40dB/dec</text>
        </g>
      );
    }

    case 's2-adc-sampling': {
      // Left: SAR ADC Charge-Bucket RC Kickback; Right: Nyquist Aliasing Spectrum
      const sx = 374;
      const sy = 216;
      const sw = 236;
      return (
        <g>
          <Panel x={10} y={10} w={328} h={260} title="SAR ADC 电荷桶 (Charge-Bucket) 驱动" accent="var(--amber)" />
          <OpAmp x={28} y={106} w={42} h={42} label="BUF" />
          <line x1={70} y1={106} x2={92} y2={106} stroke="var(--ink)" strokeWidth={1.4} />
          <ResH x={112} y={106} label="R_flt" sub="10~47Ω" color="var(--amber)" />
          <line x1={132} y1={106} x2={198} y2={106} stroke="var(--ink)" strokeWidth={1.4} />
          <Dot x={162} y={106} />
          <line x1={162} y1={106} x2={162} y2={136} stroke="var(--ink)" strokeWidth={1.4} />
          <CapV x={162} y={150} label="C_flt≥20C_SH" color="var(--cyan)" />
          <Gnd x={162} y={165} />

          {/* ADC internal box */}
          <rect x={198} y={64} width={126} height={134} rx={5} fill="var(--surface)" stroke="var(--cyan)" strokeWidth={1.1} strokeDasharray="4 3" />
          <text x={261} y={80} textAnchor="middle" fill="var(--cyan)" fontSize={9} fontWeight="700" fontFamily={SANS}>SAR ADC 内部采样</text>
          {/* Switch */}
          <circle cx={214} cy={106} r={2.5} fill="var(--ink)" />
          <line x1={214} y1={106} x2={236} y2={96} stroke="var(--amber)" strokeWidth={1.8} />
          <circle cx={238} cy={106} r={2.5} fill="var(--ink)" />
          <text x={226} y={120} textAnchor="middle" fill="var(--muted)" fontSize={8} fontFamily={MONO}>R_on</text>
          <line x1={238} y1={106} x2={278} y2={106} stroke="var(--ink)" strokeWidth={1.4} />
          <line x1={278} y1={106} x2={278} y2={136} stroke="var(--ink)" strokeWidth={1.4} />
          <CapV x={278} y={150} label="C_SH" side="left" color="var(--red)" />
          <Gnd x={278} y={165} />

          {/* Charge kickback arrow */}
          <path d="M172,114 Q202,126 266,118" fill="none" stroke="var(--green)" strokeWidth={1.4} markerEnd={mGreen} />
          <text x={174} y={216} textAnchor="middle" fill="var(--green)" fontSize={9} fontFamily={SANS}>
            t_acq 期间由 C_flt 瞬时补电荷，抑制 Kickback 跌落
          </text>
          <text x={174} y={248} textAnchor="middle" fill="var(--muted)" fontSize={8.8} fontFamily={MONO}>
            τ_RC = R_flt·C_flt ≪ t_acq / ln(2^(N+1))
          </text>

          <Panel x={346} y={10} w={284} h={260} title="奈奎斯特采样与混叠折叠" accent="var(--red)" />
          <line x1={sx} y1={sy} x2={sx + sw} y2={sy} stroke="var(--muted)" strokeWidth={1.2} />
          <line x1={sx} y1={sy} x2={sx} y2={58} stroke="var(--muted)" strokeWidth={1.2} />
          {/* fs/2 and fs vertical markers */}
          <line x1={sx + 92} y1={62} x2={sx + 92} y2={sy} stroke="var(--cyan)" strokeWidth={1.1} strokeDasharray="4 3" />
          <line x1={sx + 184} y1={62} x2={sx + 184} y2={sy} stroke="var(--muted)" strokeWidth={1} strokeDasharray="3 3" />
          {/* Anti-aliasing LPF envelope */}
          <path d={`M${sx},84 L${sx + 54},84 Q${sx + 92},86 ${sx + 135},178 T${sx + sw},212`} fill="none" stroke="var(--green)" strokeWidth={1.8} strokeDasharray="4 3" />
          {/* Real signal spike */}
          <line x1={sx + 34} y1={sy} x2={sx + 34} y2={92} stroke="var(--cyan)" strokeWidth={3} />
          {/* High-freq interferer beyond fs/2 */}
          <line x1={sx + 150} y1={sy} x2={sx + 150} y2={122} stroke="var(--red)" strokeWidth={2.5} strokeOpacity={0.55} />
          {/* Folded alias inside baseband */}
          <line x1={sx + 34} y1={sy} x2={sx + 34} y2={122} stroke="var(--amber)" strokeWidth={0} />
          <path d={`M${sx + 150},122 Q${sx + 92},74 ${sx + 44},122`} fill="none" stroke="var(--red)" strokeWidth={1.5} strokeDasharray="3 2" markerEnd={mRed} />
          <line x1={sx + 42} y1={sy} x2={sx + 42} y2={126} stroke="var(--red)" strokeWidth={2.5} />
          <text x={sx} y={sy + 14} textAnchor="middle" fill="var(--muted)" fontSize={8.5} fontFamily={MONO}>0</text>
          <text x={sx + 92} y={sy + 14} textAnchor="middle" fill="var(--cyan)" fontSize={9} fontWeight="700" fontFamily={MONO}>f_s / 2</text>
          <text x={sx + 184} y={sy + 14} textAnchor="middle" fill="var(--muted)" fontSize={8.5} fontFamily={MONO}>f_s</text>
          <text x={sx + 34} y={84} textAnchor="middle" fill="var(--cyan)" fontSize={8.5} fontFamily={MONO}>f_in</text>
          <text x={sx + 150} y={114} textAnchor="middle" fill="var(--red)" fontSize={8.5} fontFamily={MONO}>f_noise</text>
          <text x={sx + 68} y={154} fill="var(--red)" fontSize={8.5} fontFamily={MONO}>|f_s - f_noise|</text>
          <text x={sx + 125} y={75} fill="var(--green)" fontSize={8.5} fontFamily={SANS}>抗混叠 LPF</text>
          <text x={488} y={252} textAnchor="middle" fill="var(--muted)" fontSize={8.5} fontFamily={SANS}>一旦混叠进基带，数字滤波无法分离</text>
        </g>
      );
    }

    case 's2-vref-noise': {
      // Left: AFE noise cascade; Right: 1/f corner PSD plot
      const gx = 374;
      const gy = 56;
      const gw = 236;
      const gh = 166;
      return (
        <g>
          <Panel x={10} y={10} w={322} h={260} title="AFE 噪声预算链路 (RSS 叠加)" accent="var(--cyan)" />
          {[
            { x: 24, y: 56, w: 64, t: '传感器', sub: 'e_s', c: 'var(--amber)' },
            { x: 102, y: 56, w: 64, t: '前端运放', sub: 'e_n,amp', c: 'var(--cyan)' },
            { x: 180, y: 56, w: 62, t: '抗混叠', sub: 'ENBW', c: 'var(--green)' },
            { x: 256, y: 56, w: 62, t: 'ADC', sub: 'e_q+DNL', c: 'var(--red)' },
          ].map((b, i) => (
            <g key={b.t}>
              <rect x={b.x} y={b.y} width={b.w} height={46} rx={5} fill="var(--surface)" stroke={b.c} strokeWidth={1.3} />
              <text x={b.x + b.w / 2} y={b.y + 19} textAnchor="middle" fill="var(--ink)" fontSize={9.5} fontWeight="600" fontFamily={SANS}>{b.t}</text>
              <text x={b.x + b.w / 2} y={b.y + 36} textAnchor="middle" fill={b.c} fontSize={8.5} fontFamily={MONO}>{b.sub}</text>
              {i < 3 && (
                <line x1={b.x + b.w} y1={b.y + 23} x2={b.x + b.w + 13} y2={b.y + 23} stroke="var(--muted)" strokeWidth={1.3} markerEnd={mInk} />
              )}
            </g>
          ))}
          {/* Vref feeding ADC */}
          <rect x={228} y={128} width={90} height={38} rx={5} fill="var(--surface)" stroke="var(--amber)" strokeWidth={1.3} />
          <text x={273} y={145} textAnchor="middle" fill="var(--amber)" fontSize={9} fontWeight="600" fontFamily={MONO}>V_REF + RC LPF</text>
          <text x={273} y={159} textAnchor="middle" fill="var(--muted)" fontSize={8} fontFamily={MONO}>低频 1/f 噪声源</text>
          <line x1={287} y1={128} x2={287} y2={104} stroke="var(--amber)" strokeWidth={1.3} markerEnd={mAmber} />

          <rect x={24} y={182} width={294} height={74} rx={5} fill="var(--surface)" stroke="var(--line)" strokeWidth={0.9} />
          <text x={34} y={201} fill="var(--ink)" fontSize={9.2} fontFamily={MONO}>e_in,tot = √(e_s² + e_amp² + (e_ADC/G)² + (D·e_ref)²)</text>
          <text x={34} y={220} fill="var(--green)" fontSize={9.2} fontFamily={MONO}>ENOB = (SINAD_dB - 1.76) / 6.02</text>
          <text x={34} y={240} fill="var(--muted)" fontSize={8.5} fontFamily={SANS}>第一级增益 G 可压低后级噪声折算贡献</text>

          <Panel x={342} y={10} w={288} h={260} title="噪声功率谱密度 (1/f 拐点)" accent="var(--amber)" />
          <line x1={gx} y1={gy + gh} x2={gx + gw} y2={gy + gh} stroke="var(--muted)" strokeWidth={1.1} />
          <line x1={gx} y1={gy} x2={gx} y2={gy + gh} stroke="var(--muted)" strokeWidth={1.1} />
          {/* Bipolar OpAmp curve: 1/f corner at fc=1kHz */}
          <path d={`M${gx + 8},${gy + 18} L${gx + 132},${gy + 118} L${gx + gw},${gy + 118}`} fill="none" stroke="var(--red)" strokeWidth={2.2} />
          {/* Zero-drift / Chopper OpAmp */}
          <path d={`M${gx + 8},${gy + 104} L${gx + 34},${gy + 126} L${gx + gw},${gy + 126}`} fill="none" stroke="var(--green)" strokeWidth={2.2} />
          <line x1={gx + 132} y1={gy + 118} x2={gx + 132} y2={gy + gh} stroke="var(--red)" strokeWidth={1} strokeDasharray="3 2" />
          <circle cx={gx + 132} cy={gy + 118} r={3.5} fill="var(--red)" />
          <text x={gx + 60} y={gy + 46} fill="var(--red)" fontSize={9} fontFamily={SANS}>1/f 闪烁噪声区</text>
          <text x={gx + 140} y={gy + 108} fill="var(--amber)" fontSize={9} fontFamily={SANS}>白噪声平台 (e_w)</text>
          <text x={gx + 132} y={gy + gh + 14} textAnchor="middle" fill="var(--red)" fontSize={9} fontWeight="700" fontFamily={MONO}>f_c (拐点)</text>
          <text x={gx + 40} y={gy + 146} fill="var(--green)" fontSize={8.5} fontFamily={SANS}>斩波稳零运放 (极低 1/f)</text>
          <text x={gx - 4} y={gy + 20} textAnchor="end" fill="var(--muted)" fontSize={8} fontFamily={MONO}>nV/√Hz</text>
        </g>
      );
    }

    /* =========================== STAGE 3 =========================== */
    case 's3-ldo': {
      // Left: PMOS LDO architecture; Right: PSRR vs freq
      const px = 368;
      const py = 56;
      const pw = 242;
      const ph = 166;
      return (
        <g>
          <Panel x={10} y={10} w={322} h={260} title="PMOS LDO 架构与 ESR 零点稳定" accent="var(--green)" />
          <Term x={28} y={76} color="var(--amber)" />
          <text x={24} y={66} fill="var(--amber)" fontSize={9} fontFamily={MONO}>V_in</text>
          <line x1={28} y1={76} x2={132} y2={76} stroke="var(--ink)" strokeWidth={1.6} />
          {/* PMOS Pass Element */}
          <rect x={132} y={56} width={66} height={40} rx={5} fill="var(--surface)" stroke="var(--amber)" strokeWidth={1.5} />
          <text x={165} y={74} textAnchor="middle" fill="var(--amber)" fontSize={9.5} fontWeight="700" fontFamily={SANS}>PMOS 调整管</text>
          <text x={165} y={88} textAnchor="middle" fill="var(--muted)" fontSize={8} fontFamily={MONO}>V_do = I·R_on</text>
          <line x1={198} y1={76} x2={312} y2={76} stroke="var(--ink)" strokeWidth={1.6} />
          <Term x={312} y={76} color="var(--green)" />
          <text x={312} y={66} textAnchor="end" fill="var(--green)" fontSize={9} fontFamily={MONO}>V_out</text>

          {/* Error Amp */}
          <OpAmp x={100} y={154} w={42} h={40} label="EA" />
          <line x1={142} y1={154} x2={165} y2={154} stroke="var(--cyan)" strokeWidth={1.4} />
          <line x1={165} y1={154} x2={165} y2={96} stroke="var(--cyan)" strokeWidth={1.4} markerEnd={mCyan} />
          <line x1={68} y1={144} x2={100} y2={144} stroke="var(--ink)" strokeWidth={1.3} />
          <rect x={28} y={134} width={40} height={20} rx={3} fill="var(--surface)" stroke="var(--cyan)" strokeWidth={1.1} />
          <text x={48} y={147} textAnchor="middle" fill="var(--cyan)" fontSize={8.5} fontFamily={MONO}>V_ref</text>

          {/* R1/R2 divider */}
          <Dot x={228} y={76} />
          <line x1={228} y1={76} x2={228} y2={114} stroke="var(--ink)" strokeWidth={1.3} />
          <ResV x={228} y={134} label="R1" color="var(--amber)" />
          <Dot x={228} y={162} />
          <ResV x={228} y={184} label="R2" color="var(--amber)" />
          <Gnd x={228} y={205} />
          <line x1={228} y1={162} x2={86} y2={162} stroke="var(--ink)" strokeWidth={1.2} />
          <line x1={86} y1={162} x2={86} y2={164} stroke="var(--ink)" strokeWidth={1.2} />
          <line x1={86} y1={164} x2={100} y2={164} stroke="var(--ink)" strokeWidth={1.2} />

          {/* Cout + ESR */}
          <Dot x={284} y={76} />
          <line x1={284} y1={76} x2={284} y2={110} stroke="var(--ink)" strokeWidth={1.3} />
          <CapV x={284} y={125} label="C_out" color="var(--cyan)" />
          <ResV x={284} y={162} label="ESR" color="var(--red)" />
          <Gnd x={284} y={184} />
          <text x={170} y={248} textAnchor="middle" fill="var(--red)" fontSize={8.8} fontFamily={MONO}>
            ESR 零点 f_z = 1/(2π·C_out·ESR) 决定环路稳定区间
          </text>

          <Panel x={342} y={10} w={288} h={260} title="电源纹波抑制比 PSRR vs 频率" accent="var(--amber)" />
          <line x1={px} y1={py + ph} x2={px + pw} y2={py + ph} stroke="var(--muted)" strokeWidth={1.1} />
          <line x1={px} y1={py} x2={px} y2={py + ph} stroke="var(--muted)" strokeWidth={1.1} />
          {/* Normal LDO PSRR */}
          <path d={`M${px},${py + 22} L${px + 72},${py + 22} Q${px + 134},${py + 64} ${px + 168},${py + 116} Q${px + 195},${py + 124} ${px + pw},${py + 82}`} fill="none" stroke="var(--green)" strokeWidth={2.4} />
          {/* Dropout PSRR collapse */}
          <path d={`M${px},${py + 122} L${px + 85},${py + 122} L${px + 168},${py + 148} L${px + pw},${py + 148}`} fill="none" stroke="var(--red)" strokeWidth={2} strokeDasharray="4 3" />
          <text x={px - 4} y={py + 25} textAnchor="end" fill="var(--green)" fontSize={8} fontFamily={MONO}>70dB</text>
          <text x={px - 4} y={py + 94} textAnchor="end" fill="var(--muted)" fontSize={8} fontFamily={MONO}>30dB</text>
          <text x={px - 4} y={py + 164} textAnchor="end" fill="var(--muted)" fontSize={8} fontFamily={MONO}>0dB</text>
          <text x={px + 10} y={py + 14} fill="var(--green)" fontSize={8.5} fontFamily={SANS}>足够裕量 (V_in-V_out &gt; V_do)</text>
          <text x={px + 10} y={py + 114} fill="var(--red)" fontSize={8.5} fontFamily={SANS}>压差区 PSRR 骤降</text>
          <text x={px + 164} y={py + 136} textAnchor="middle" fill="var(--amber)" fontSize={8.5} fontFamily={SANS}>C_out 旁路接管</text>
          <text x={px + 20} y={py + ph + 14} fill="var(--muted)" fontSize={8.5} fontFamily={MONO}>100Hz</text>
          <text x={px + 120} y={py + ph + 14} fill="var(--muted)" fontSize={8.5} fontFamily={MONO}>100kHz</text>
          <text x={px + pw} y={py + ph + 14} textAnchor="end" fill="var(--muted)" fontSize={8.5} fontFamily={MONO}>10MHz</text>
        </g>
      );
    }

    case 's3-dcdc-topo': {
      // Left: Sync Buck power stage + Boost note; Right: Vsw & IL steady waveforms
      const wx = 368;
      const ww = 242;
      return (
        <g>
          <Panel x={10} y={10} w={328} h={260} title="同步 Buck 功率级拓扑 (对比 Boost)" accent="var(--cyan)" />
          <Term x={32} y={78} color="var(--amber)" />
          <text x={28} y={66} fill="var(--amber)" fontSize={9.5} fontWeight="700" fontFamily={MONO}>V_in</text>
          <line x1={32} y1={78} x2={116} y2={78} stroke="var(--ink)" strokeWidth={1.6} />
          <Dot x={68} y={78} />
          <line x1={68} y1={78} x2={68} y2={106} stroke="var(--ink)" strokeWidth={1.3} />
          <CapV x={68} y={120} label="C_in" color="var(--cyan)" />
          <Gnd x={68} y={136} />
          {/* Q1 HS */}
          <rect x={116} y={62} width={44} height={30} rx={4} fill="var(--surface)" stroke="var(--amber)" strokeWidth={1.5} />
          <text x={138} y={81} textAnchor="middle" fill="var(--amber)" fontSize={9} fontWeight="700" fontFamily={MONO}>Q1 HS</text>
          <line x1={160} y1={78} x2={208} y2={78} stroke="var(--ink)" strokeWidth={1.6} />
          <Dot x={184} y={78} color="var(--red)" />
          <text x={184} y={66} textAnchor="middle" fill="var(--red)" fontSize={9} fontWeight="700" fontFamily={MONO}>SW</text>
          {/* Q2 LS */}
          <line x1={184} y1={78} x2={184} y2={108} stroke="var(--ink)" strokeWidth={1.5} />
          <rect x={162} y={108} width={44} height={30} rx={4} fill="var(--surface)" stroke="var(--cyan)" strokeWidth={1.5} />
          <text x={184} y={127} textAnchor="middle" fill="var(--cyan)" fontSize={9} fontWeight="700" fontFamily={MONO}>Q2 LS</text>
          <Gnd x={184} y={139} />
          {/* L & Cout */}
          <IndH x={228} y={78} label="L" color="var(--green)" />
          <line x1={248} y1={78} x2={316} y2={78} stroke="var(--ink)" strokeWidth={1.6} />
          <Dot x={274} y={78} />
          <line x1={274} y1={78} x2={274} y2={106} stroke="var(--ink)" strokeWidth={1.3} />
          <CapV x={274} y={120} label="C_out" color="var(--cyan)" />
          <Gnd x={274} y={136} />
          <Term x={316} y={78} color="var(--green)" />
          <text x={316} y={66} textAnchor="end" fill="var(--green)" fontSize={9.5} fontWeight="700" fontFamily={MONO}>V_out</text>

          <rect x={24} y={178} width={300} height={78} rx={5} fill="var(--surface)" stroke="var(--line)" strokeWidth={0.9} />
          <text x={34} y={197} fill="var(--amber)" fontSize={9.2} fontFamily={MONO}>Buck (降压): V_out = D·V_in  |  I_in 脉动, I_out 连续</text>
          <text x={34} y={216} fill="var(--cyan)" fontSize={9.2} fontFamily={MONO}>Boost(升压): V_out = V_in/(1-D) |  I_in 连续, I_out 脉动</text>
          <text x={34} y={235} fill="var(--red)" fontSize={8.8} fontFamily={SANS}>注：Boost 输出二极管/同步管高 di/dt，存在右半平面零点</text>

          <Panel x={346} y={10} w={284} h={260} title="稳态波形 V_SW 与电感电流 I_L" accent="var(--amber)" />
          {/* Vsw */}
          <line x1={wx} y1={118} x2={wx + ww} y2={118} stroke="var(--line)" strokeWidth={1} />
          <path d={`M${wx},118 L${wx},64 L${wx + 48},64 L${wx + 48},118 L${wx + 121},118 L${wx + 121},64 L${wx + 169},64 L${wx + 169},118 L${wx + ww},118`} fill="none" stroke="var(--amber)" strokeWidth={2.2} />
          <text x={wx + 4} y={56} fill="var(--amber)" fontSize={9} fontFamily={MONO}>V_SW (0 ~ V_in)</text>
          <text x={wx + 24} y={132} textAnchor="middle" fill="var(--amber)" fontSize={8.5} fontFamily={MONO}>D·T_s</text>
          <text x={wx + 85} y={132} textAnchor="middle" fill="var(--muted)" fontSize={8.5} fontFamily={MONO}>(1-D)·T_s</text>

          {/* IL */}
          <line x1={wx} y1={232} x2={wx + ww} y2={232} stroke="var(--line)" strokeWidth={1} />
          <line x1={wx} y1={186} x2={wx + ww} y2={186} stroke="var(--muted)" strokeWidth={0.9} strokeDasharray="3 3" />
          <path d={`M${wx},206 L${wx + 48},166 L${wx + 121},206 L${wx + 169},166 L${wx + ww},206`} fill="none" stroke="var(--cyan)" strokeWidth={2.3} />
          <line x1={wx + 174} y1={166} x2={wx + 174} y2={206} stroke="var(--red)" strokeWidth={1.3} />
          <text x={wx + 180} y={189} fill="var(--red)" fontSize={9} fontWeight="700" fontFamily={MONO}>ΔI_L</text>
          <text x={wx + 4} y={160} fill="var(--cyan)" fontSize={9} fontFamily={MONO}>I_L (平均 = I_out)</text>
          <text x={wx + 120} y={252} textAnchor="middle" fill="var(--muted)" fontSize={8.8} fontFamily={MONO}>ΔI_L = (V_in - V_out)·D / (f_sw·L)</text>
        </g>
      );
    }

    case 's3-ccm-dcm': {
      // Left: CCM / BCM / DCM IL comparison; Right: DCM D3 dead-time Vsw ringing
      const rx = 358;
      const rw = 254;
      const ringPath = sampleCurve((u) => {
        const x = rx + u * rw;
        if (u < 0.24) return [x, 68];
        if (u < 0.56) return [x, 154];
        const dt = (u - 0.56) / 0.44;
        const v = 122 + 34 * Math.exp(-dt * 3.8) * Math.cos(dt * 24);
        return [x, v];
      }, 150);

      return (
        <g>
          <Panel x={10} y={10} w={312} h={260} title="CCM / BCM / DCM 电感电流对比" accent="var(--cyan)" />
          <line x1={38} y1={222} x2={304} y2={222} stroke="var(--muted)" strokeWidth={1.1} />
          {/* CCM */}
          <path d="M40,122 L88,66 L172,122 L220,66 L300,122" fill="none" stroke="var(--green)" strokeWidth={2.2} />
          {/* BCM */}
          <path d="M40,222 L88,154 L172,222 L220,154 L300,222" fill="none" stroke="var(--cyan)" strokeWidth={2} strokeDasharray="5 3" />
          {/* DCM */}
          <path d="M40,222 L76,174 L128,222 L172,222 L208,174 L260,222 L300,222" fill="none" stroke="var(--amber)" strokeWidth={2.4} />
          <text x={34} y={225} textAnchor="end" fill="var(--muted)" fontSize={8.5} fontFamily={MONO}>0A</text>
          <text x={44} y={56} fill="var(--green)" fontSize={9} fontWeight="600" fontFamily={SANS}>CCM 连续导通 (I_min &gt; 0)</text>
          <text x={44} y={146} fill="var(--cyan)" fontSize={9} fontWeight="600" fontFamily={SANS}>BCM 临界边界 (I_min = 0)</text>
          <text x={148} y={214} fill="var(--amber)" fontSize={9} fontWeight="600" fontFamily={MONO}>D3 断续零电流</text>
          <text x={166} y={252} textAnchor="middle" fill="var(--muted)" fontSize={8.8} fontFamily={SANS}>同步整流若开启防倒灌，轻载将自动进入 DCM</text>

          <Panel x={332} y={10} w={298} h={260} title="DCM 死区 D3 期间 V_SW 谐振振铃" accent="var(--amber)" />
          <rect x={rx + 0.56 * rw} y={54} width={0.44 * rw} height={124} fill="var(--amber)" fillOpacity={0.09} />
          <line x1={rx} y1={154} x2={rx + rw} y2={154} stroke="var(--muted)" strokeWidth={1} />
          <line x1={rx} y1={122} x2={rx + rw} y2={122} stroke="var(--cyan)" strokeWidth={0.9} strokeDasharray="3 3" />
          <path d={ringPath} fill="none" stroke="var(--amber)" strokeWidth={2.2} />
          <text x={rx + 28} y={60} textAnchor="middle" fill="var(--ink)" fontSize={8.5} fontFamily={MONO}>D1 (V_in)</text>
          <text x={rx + 100} y={170} textAnchor="middle" fill="var(--muted)" fontSize={8.5} fontFamily={MONO}>D2 (0V)</text>
          <text x={rx + 198} y={66} textAnchor="middle" fill="var(--amber)" fontSize={9} fontWeight="700" fontFamily={MONO}>D3 (高低边均关断)</text>
          <text x={rx + 198} y={170} textAnchor="middle" fill="var(--cyan)" fontSize={8.5} fontFamily={MONO}>收敛至 V_out</text>
          <rect x={348} y={192} width={266} height={64} rx={5} fill="var(--surface)" stroke="var(--line)" strokeWidth={0.9} />
          <text x={358} y={211} fill="var(--amber)" fontSize={9} fontFamily={MONO}>f_ring = 1 / (2π · √(L · C_oss))</text>
          <text x={358} y={230} fill="var(--muted)" fontSize={8.5} fontFamily={SANS}>D3 期间电感能量耗尽，L 与开关节点总电容</text>
          <text x={358} y={245} fill="var(--muted)" fontSize={8.5} fontFamily={SANS}>发生自由阻尼振荡，属正常 DCM 特征非故障</text>
        </g>
      );
    }

    case 's3-gate-loss': {
      // Left: Half-bridge bootstrap driver; Right: Turn-on overlap loss (Vgs, Id, Vds, Psw)
      const ox = 356;
      const ow = 252;
      return (
        <g>
          <Panel x={10} y={10} w={304} h={260} title="半桥自举驱动电路 (Bootstrap)" accent="var(--cyan)" />
          {/* Driver IC box */}
          <rect x={28} y={76} width={76} height={142} rx={5} fill="var(--surface)" stroke="var(--cyan)" strokeWidth={1.4} />
          <text x={66} y={96} textAnchor="middle" fill="var(--cyan)" fontSize={9.5} fontWeight="700" fontFamily={SANS}>半桥驱动器</text>
          <text x={96} y={118} textAnchor="end" fill="var(--amber)" fontSize={8.5} fontFamily={MONO}>VB</text>
          <text x={96} y={138} textAnchor="end" fill="var(--amber)" fontSize={8.5} fontFamily={MONO}>HO</text>
          <text x={96} y={158} textAnchor="end" fill="var(--red)" fontSize={8.5} fontFamily={MONO}>VS</text>
          <text x={96} y={196} textAnchor="end" fill="var(--green)" fontSize={8.5} fontFamily={MONO}>LO</text>

          {/* Vcc -> Dboot -> VB */}
          <text x={54} y={54} fill="var(--amber)" fontSize={9} fontFamily={MONO}>Vcc(12V)</text>
          <line x1={104} y1={50} x2={122} y2={50} stroke="var(--ink)" strokeWidth={1.3} />
          <DiodeSym x={136} y={50} dir="right" color="var(--amber)" />
          <line x1={150} y1={50} x2={164} y2={50} stroke="var(--ink)" strokeWidth={1.3} />
          <line x1={164} y1={50} x2={164} y2={115} stroke="var(--ink)" strokeWidth={1.3} />
          <line x1={104} y1={115} x2={164} y2={115} stroke="var(--ink)" strokeWidth={1.3} />
          <Dot x={164} y={115} />
          <CapV x={164} y={134} label="C_boot" side="left" color="var(--cyan)" />
          <line x1={164} y1={149} x2={164} y2={155} stroke="var(--ink)" strokeWidth={1.3} />
          <line x1={104} y1={155} x2={252} y2={155} stroke="var(--red)" strokeWidth={1.5} />
          <Dot x={164} y={155} color="var(--red)" />
          <Dot x={252} y={155} color="var(--red)" />

          {/* HS & LS FETs */}
          <line x1={252} y1={48} x2={252} y2={92} stroke="var(--ink)" strokeWidth={1.5} />
          <text x={260} y={56} fill="var(--amber)" fontSize={9} fontFamily={MONO}>V_bus</text>
          <rect x={228} y={92} width={48} height={34} rx={4} fill="var(--surface)" stroke="var(--amber)" strokeWidth={1.4} />
          <text x={252} y={113} textAnchor="middle" fill="var(--amber)" fontSize={9} fontFamily={MONO}>Q_HS</text>
          <line x1={252} y1={126} x2={252} y2={176} stroke="var(--ink)" strokeWidth={1.5} />
          <rect x={228} y={176} width={48} height={34} rx={4} fill="var(--surface)" stroke="var(--green)" strokeWidth={1.4} />
          <text x={252} y={197} textAnchor="middle" fill="var(--green)" fontSize={9} fontFamily={MONO}>Q_LS</text>
          <Gnd x={252} y={214} />

          {/* Gate drive lines */}
          <line x1={104} y1={135} x2={182} y2={135} stroke="var(--amber)" strokeWidth={1.2} />
          <ResH x={202} y={135} label="R_g" color="var(--amber)" />
          <line x1={222} y1={135} x2={228} y2={114} stroke="var(--amber)" strokeWidth={1.2} />
          <line x1={104} y1={193} x2={228} y2={193} stroke="var(--green)" strokeWidth={1.2} />
          <text x={264} y={158} fill="var(--red)" fontSize={9} fontWeight="700" fontFamily={MONO}>SW</text>
          <text x={160} y={254} textAnchor="middle" fill="var(--muted)" fontSize={8.5} fontFamily={SANS}>
            Q_LS 导通时 SW=0V，Vcc 经 D_boot 给 C_boot 补电
          </text>

          <Panel x={324} y={10} w={306} h={260} title="开通交叠开关损耗 (V_ds × I_d)" accent="var(--red)" />
          <line x1={ox} y1={228} x2={ox + ow} y2={228} stroke="var(--muted)" strokeWidth={1.1} />
          {/* Overlap window */}
          <rect x={ox + 58} y={48} width={104} height={180} fill="var(--red)" fillOpacity={0.08} />
          {/* Vgs */}
          <path d={`M${ox},228 L${ox + 34},228 L${ox + 58},176 L${ox + 162},176 L${ox + 196},138 L${ox + ow},138`} fill="none" stroke="var(--amber)" strokeWidth={2} />
          {/* Id */}
          <path d={`M${ox},228 L${ox + 58},228 L${ox + 102},116 L${ox + 114},102 L${ox + 128},116 L${ox + ow},116`} fill="none" stroke="var(--cyan)" strokeWidth={2.1} />
          {/* Vds */}
          <path d={`M${ox},64 L${ox + 102},64 L${ox + 162},224 L${ox + ow},224`} fill="none" stroke="var(--green)" strokeWidth={2.1} />
          {/* Psw triangle */}
          <polygon
            points={`${ox + 58},228 ${ox + 102},166 ${ox + 162},228`}
            fill="var(--red)"
            fillOpacity={0.35}
            stroke="var(--red)"
            strokeWidth={1.6}
          />
          <text x={ox + 106} y={214} textAnchor="middle" fill="var(--red)" fontSize={9.5} fontWeight="700" fontFamily={MONO}>P_sw</text>
          <text x={ox + 10} y={60} fill="var(--green)" fontSize={9} fontFamily={MONO}>V_ds</text>
          <text x={ox + 216} y={110} fill="var(--cyan)" fontSize={9} fontFamily={MONO}>I_d</text>
          <text x={ox + 216} y={154} fill="var(--amber)" fontSize={9} fontFamily={MONO}>V_gs</text>
          <text x={ox + 80} y={242} textAnchor="middle" fill="var(--muted)" fontSize={8.5} fontFamily={MONO}>t_ri</text>
          <text x={ox + 132} y={242} textAnchor="middle" fill="var(--muted)" fontSize={8.5} fontFamily={MONO}>t_fv</text>
          <text x={478} y={258} textAnchor="middle" fill="var(--red)" fontSize={8.8} fontFamily={MONO}>P_sw ≈ 0.5·V_in·I_out·(t_on + t_off)·f_sw</text>
        </g>
      );
    }

    case 's3-loop-protect': {
      // Left: Bode loop gain (fc, PM, GM); Right: Input TVS + PMOS reverse polarity protection
      const bx = 48;
      const by = 52;
      const bw = 250;
      const bh = 166;
      return (
        <g>
          <Panel x={10} y={10} w={308} h={260} title="环路补偿波特图 (f_c / PM / GM)" accent="var(--cyan)" />
          <line x1={bx} y1={by + bh} x2={bx + bw} y2={by + bh} stroke="var(--muted)" strokeWidth={1.1} />
          <line x1={bx} y1={by} x2={bx} y2={by + bh} stroke="var(--muted)" strokeWidth={1.1} />
          {/* 0dB line */}
          <line x1={bx} y1={by + 74} x2={bx + bw} y2={by + 74} stroke="var(--line)" strokeWidth={1} strokeDasharray="3 3" />
          {/* -180deg line */}
          <line x1={bx} y1={by + 150} x2={bx + bw} y2={by + 150} stroke="var(--red)" strokeWidth={0.9} strokeDasharray="3 3" />
          {/* Gain T(s): starts high, -20dB/dec crossing 0dB at fc (x=bx+136), then -40dB/dec */}
          <path d={`M${bx},${by + 12} L${bx + 86},${by + 42} L${bx + 176},${by + 98} L${bx + bw},${by + 158}`} fill="none" stroke="var(--amber)" strokeWidth={2.4} />
          {/* Phase curve */}
          <path d={`M${bx},${by + 104} Q${bx + 80},${by + 112} ${bx + 136},${by + 122} T${bx + 206},${by + 150} L${bx + bw},${by + 162}`} fill="none" stroke="var(--cyan)" strokeWidth={2} />
          {/* fc vertical */}
          <line x1={bx + 136} y1={by + 74} x2={bx + 136} y2={by + 150} stroke="var(--green)" strokeWidth={1.2} strokeDasharray="3 2" />
          <circle cx={bx + 136} cy={by + 74} r={3.5} fill="var(--amber)" />
          {/* PM bracket */}
          <line x1={bx + 136} y1={by + 122} x2={bx + 136} y2={by + 150} stroke="var(--green)" strokeWidth={2.5} />
          {/* GM bracket */}
          <line x1={bx + 206} y1={by + 74} x2={bx + 206} y2={by + 120} stroke="var(--red)" strokeWidth={2} />
          <text x={bx - 4} y={by + 77} textAnchor="end" fill="var(--ink)" fontSize={8} fontFamily={MONO}>0dB</text>
          <text x={bx - 4} y={by + 153} textAnchor="end" fill="var(--red)" fontSize={8} fontFamily={MONO}>-180°</text>
          <text x={bx + 132} y={by + 64} fill="var(--amber)" fontSize={9} fontWeight="700" fontFamily={MONO}>f_c</text>
          <text x={bx + 142} y={by + 139} fill="var(--green)" fontSize={9} fontWeight="700" fontFamily={MONO}>PM≈55°</text>
          <text x={bx + 210} y={by + 100} fill="var(--red)" fontSize={9} fontWeight="700" fontFamily={MONO}>GM</text>
          <text x={164} y={248} textAnchor="middle" fill="var(--muted)" fontSize={8.5} fontFamily={SANS}>
            准则: f_c ≤ f_sw/10 · PM &gt; 45° · GM &gt; 10dB
          </text>

          <Panel x={328} y={10} w={302} h={260} title="输入 TVS 浪涌 + PMOS 防反接" accent="var(--amber)" />
          <Term x={348} y={96} color="var(--amber)" />
          <text x={346} y={84} fill="var(--amber)" fontSize={9.5} fontWeight="700" fontFamily={MONO}>V_in+</text>
          <line x1={348} y1={96} x2={458} y2={96} stroke="var(--ink)" strokeWidth={1.6} />
          {/* TVS to GND */}
          <Dot x={398} y={96} />
          <line x1={398} y1={96} x2={398} y2={116} stroke="var(--ink)" strokeWidth={1.3} />
          <DiodeSym x={398} y={130} dir="down" variant="tvs" color="var(--red)" />
          <text x={414} y={134} fill="var(--red)" fontSize={8.5} fontFamily={MONO}>TVS</text>
          <Gnd x={398} y={145} />

          {/* PMOS Reverse Polarity (Drain on input, Source on load, body diode forward!) */}
          <rect x={458} y={76} width={76} height={42} rx={5} fill="var(--surface)" stroke="var(--green)" strokeWidth={1.5} />
          <text x={496} y={94} textAnchor="middle" fill="var(--green)" fontSize={9.5} fontWeight="700" fontFamily={SANS}>PMOS 防反</text>
          <text x={496} y={109} textAnchor="middle" fill="var(--muted)" fontSize={8} fontFamily={MONO}>D→S 体二极管顺向</text>
          <line x1={534} y1={96} x2={606} y2={96} stroke="var(--ink)" strokeWidth={1.6} />
          <Term x={606} y={96} color="var(--green)" />
          <text x={608} y={84} textAnchor="end" fill="var(--green)" fontSize={9.5} fontWeight="700" fontFamily={MONO}>V_prot</text>

          {/* Gate Zener & Rg */}
          <line x1={496} y1={118} x2={496} y2={140} stroke="var(--ink)" strokeWidth={1.3} />
          <Dot x={496} y={134} />
          <line x1={496} y1={134} x2={560} y2={134} stroke="var(--ink)" strokeWidth={1.2} />
          <DiodeSym x={560} y={115} dir="up" variant="zener" color="var(--cyan)" />
          <line x1={560} y1={96} x2={560} y2={101} stroke="var(--ink)" strokeWidth={1.2} />
          <Dot x={560} y={96} />
          <text x={574} y={118} fill="var(--cyan)" fontSize={8.5} fontFamily={MONO}>12V Zener</text>
          <ResV x={496} y={160} label="R_g 100k" color="var(--amber)" />
          <Gnd x={496} y={182} />

          <rect x={344} y={206} width={270} height={50} rx={5} fill="var(--surface)" stroke="var(--line)" strokeWidth={0.9} />
          <text x={354} y={225} fill="var(--green)" fontSize={8.8} fontFamily={SANS}>• 正接: 体二极管先导通 → V_GS = −12V 彻底导通 (压降≈0)</text>
          <text x={354} y={243} fill="var(--red)" fontSize={8.8} fontFamily={SANS}>• 反接: V_GS ≥ 0 且体二极管反偏，彻底截止保护后级</text>
        </g>
      );
    }

    /* =========================== STAGE 4 =========================== */
    case 's4-mcu-min': {
      return (
        <g>
          <Panel x={10} y={10} w={620} h={260} title="MCU 最小系统四大支柱 (电源去耦 + RC复位 + 晶振 + BOOT/SWD)" accent="var(--cyan)" />
          {/* Left: Power & Decoupling */}
          <text x={32} y={56} fill="var(--amber)" fontSize={9.5} fontWeight="700" fontFamily={MONO}>+3.3V</text>
          <line x1={32} y1={62} x2={220} y2={62} stroke="var(--amber)" strokeWidth={1.6} />
          <Dot x={62} y={62} />
          <CapV x={62} y={84} label="10µF" color="var(--amber)" />
          <Gnd x={62} y={102} />
          <Dot x={118} y={62} />
          <CapV x={118} y={84} label="100nF" color="var(--cyan)" />
          <Gnd x={118} y={102} />
          <text x={94} y={132} textAnchor="middle" fill="var(--muted)" fontSize={8.5} fontFamily={SANS}>紧贴 VDD 引脚</text>

          {/* VDDA + Ferrite Bead */}
          <Dot x={152} y={62} />
          <line x1={152} y1={62} x2={152} y2={152} stroke="var(--ink)" strokeWidth={1.2} />
          <IndH x={182} y={152} label="FB 磁珠" color="var(--green)" />
          <line x1={202} y1={152} x2={220} y2={152} stroke="var(--ink)" strokeWidth={1.2} />
          <Dot x={208} y={152} />
          <CapV x={208} y={176} label="1µF" side="left" color="var(--cyan)" />
          <Gnd x={208} y={194} />

          {/* RC Reset + Diode */}
          <line x1={152} y1={180} x2={152} y2={212} stroke="var(--ink)" strokeWidth={1.2} />
          <text x={30} y={192} fill="var(--red)" fontSize={9} fontWeight="700" fontFamily={MONO}>RC复位</text>
          <line x1={74} y1={188} x2={116} y2={188} stroke="var(--amber)" strokeWidth={1.3} />
          <text x={72} y={182} fill="var(--amber)" fontSize={8} fontFamily={MONO}>3V3</text>
          <ResH x={100} y={188} label="10k" color="var(--amber)" />
          <DiodeSym x={100} y={166} dir="left" color="var(--red)" />
          <line x1={80} y1={188} x2={80} y2={166} stroke="var(--ink)" strokeWidth={1} />
          <line x1={124} y1={188} x2={124} y2={166} stroke="var(--ink)" strokeWidth={1} />
          <line x1={80} y1={166} x2={86} y2={166} stroke="var(--ink)" strokeWidth={1} />
          <line x1={114} y1={166} x2={124} y2={166} stroke="var(--ink)" strokeWidth={1} />
          <Dot x={124} y={188} />
          <line x1={124} y1={188} x2={220} y2={188} stroke="var(--ink)" strokeWidth={1.3} />
          <CapV x={124} y={214} label="100nF" side="left" color="var(--cyan)" />
          <Gnd x={124} y={232} />

          {/* Center MCU IC */}
          <rect x={220} y={48} width={166} height={192} rx={8} fill="var(--surface)" stroke="var(--cyan)" strokeWidth={2} />
          <text x={303} y={76} textAnchor="middle" fill="var(--ink)" fontSize={12} fontWeight="700" fontFamily={MONO}>MCU CORE</text>
          <text x={303} y={94} textAnchor="middle" fill="var(--muted)" fontSize={8.5} fontFamily={MONO}>ARM Cortex-M</text>
          <text x={228} y={66} fill="var(--amber)" fontSize={9} fontFamily={MONO}>VDD</text>
          <text x={228} y={156} fill="var(--green)" fontSize={9} fontFamily={MONO}>VDDA</text>
          <text x={228} y={192} fill="var(--red)" fontSize={9} fontFamily={MONO}>NRST</text>
          <text x={228} y={224} fill="var(--muted)" fontSize={9} fontFamily={MONO}>BOOT0</text>
          {/* BOOT0 pull-down */}
          <line x1={220} y1={220} x2={190} y2={220} stroke="var(--ink)" strokeWidth={1.2} />
          <ResH x={170} y={220} label="10k" color="var(--muted)" />
          <Gnd x={148} y={220} />

          <text x={378} y={94} textAnchor="end" fill="var(--cyan)" fontSize={9} fontFamily={MONO}>OSC_IN</text>
          <text x={378} y={146} textAnchor="end" fill="var(--cyan)" fontSize={9} fontFamily={MONO}>OSC_OUT</text>
          <text x={378} y={208} textAnchor="end" fill="var(--green)" fontSize={9} fontFamily={MONO}>SWDIO/CLK</text>

          {/* Right: Pierce Crystal */}
          <line x1={386} y1={90} x2={492} y2={90} stroke="var(--ink)" strokeWidth={1.4} />
          <line x1={386} y1={142} x2={418} y2={142} stroke="var(--ink)" strokeWidth={1.4} />
          <ResH x={436} y={142} label="R_ext" color="var(--amber)" />
          <line x1={456} y1={142} x2={492} y2={142} stroke="var(--ink)" strokeWidth={1.4} />
          {/* XTAL block */}
          <line x1={492} y1={90} x2={492} y2={142} stroke="var(--ink)" strokeWidth={1.4} />
          <rect x={480} y={102} width={24} height={28} rx={3} fill="var(--surface)" stroke="var(--amber)" strokeWidth={1.6} />
          <text x={510} y={119} fill="var(--amber)" fontSize={9.5} fontWeight="700" fontFamily={MONO}>8/25MHz XTAL</text>
          {/* C1 & C2 */}
          <Dot x={468} y={90} />
          <line x1={468} y1={81} x2={468} y2={90} stroke="var(--ink)" strokeWidth={1.4} />
          <CapV x={468} y={66} label="C1" color="var(--cyan)" />
          <line x1={468} y1={46} x2={468} y2={51} stroke="var(--ink)" strokeWidth={1.4} />
          <line x1={459} y1={46} x2={477} y2={46} stroke="var(--muted)" strokeWidth={1.8} />
          <text x={468} y={40} textAnchor="middle" fill="var(--muted)" fontSize={8} fontFamily={MONO}>GND</text>
          <Dot x={468} y={142} />
          <line x1={468} y1={142} x2={468} y2={153} stroke="var(--ink)" strokeWidth={1.4} />
          <CapV x={468} y={168} label="C2" color="var(--cyan)" />
          <Gnd x={468} y={183} />
          <text x={540} y={168} textAnchor="middle" fill="var(--muted)" fontSize={8.5} fontFamily={MONO}>C_L = C1·C2/(C1+C2) + C_s</text>

          {/* SWD Header */}
          <line x1={386} y1={204} x2={456} y2={204} stroke="var(--green)" strokeWidth={1.4} />
          <rect x={456} y={190} width={154} height={42} rx={5} fill="var(--surface)" stroke="var(--green)" strokeWidth={1.2} />
          <text x={533} y={208} textAnchor="middle" fill="var(--green)" fontSize={9.5} fontWeight="600" fontFamily={MONO}>SWD 调试口 (4Pin)</text>
          <text x={533} y={224} textAnchor="middle" fill="var(--muted)" fontSize={8.2} fontFamily={MONO}>VCC · SWDIO · SWCLK · GND</text>
        </g>
      );
    }

    case 's4-level-pull': {
      // BSS138 bidirectional 3.3V<->5V I2C level shifter + direction explanation
      return (
        <g>
          <Panel x={10} y={10} w={374} h={260} title="BSS138 双向 I2C 电平转换 (3.3V ↔ 5V)" accent="var(--amber)" />
          {/* 3.3V rail left, 5V rail right */}
          <line x1={52} y1={56} x2={156} y2={56} stroke="var(--cyan)" strokeWidth={1.8} />
          <text x={52} y={48} fill="var(--cyan)" fontSize={9.5} fontWeight="700" fontFamily={MONO}>VDD_LV = 3.3V</text>
          <line x1={276} y1={56} x2={364} y2={56} stroke="var(--amber)" strokeWidth={1.8} />
          <text x={364} y={48} textAnchor="end" fill="var(--amber)" fontSize={9.5} fontWeight="700" fontFamily={MONO}>VDD_HV = 5.0V</text>

          {/* Pull-up resistors */}
          <ResV x={84} y={96} label="R_PU1 4.7k" side="left" color="var(--cyan)" />
          <line x1={84} y1={56} x2={84} y2={76} stroke="var(--ink)" strokeWidth={1.3} />
          <line x1={84} y1={116} x2={84} y2={148} stroke="var(--ink)" strokeWidth={1.3} />

          <ResV x={320} y={96} label="R_PU2 4.7k" side="right" color="var(--amber)" />
          <line x1={320} y1={56} x2={320} y2={76} stroke="var(--ink)" strokeWidth={1.3} />
          <line x1={320} y1={116} x2={320} y2={148} stroke="var(--ink)" strokeWidth={1.3} />

          {/* LV & HV Bus */}
          <Term x={32} y={148} color="var(--cyan)" />
          <text x={24} y={165} fill="var(--cyan)" fontSize={9} fontWeight="700" fontFamily={MONO}>SDA_LV</text>
          <line x1={32} y1={148} x2={166} y2={148} stroke="var(--ink)" strokeWidth={1.6} />
          <Dot x={84} y={148} />

          <Term x={364} y={148} color="var(--amber)" />
          <text x={364} y={165} textAnchor="end" fill="var(--amber)" fontSize={9} fontWeight="700" fontFamily={MONO}>SDA_HV</text>
          <line x1={236} y1={148} x2={364} y2={148} stroke="var(--ink)" strokeWidth={1.6} />
          <Dot x={320} y={148} />

          {/* Horizontal BSS138 MOSFET in center (x=166..236, y=148) */}
          <rect x={164} y={108} width={76} height={74} rx={6} fill="var(--surface)" stroke="var(--green)" strokeWidth={1.4} />
          <text x={202} y={124} textAnchor="middle" fill="var(--green)" fontSize={9} fontWeight="700" fontFamily={MONO}>BSS138</text>
          <line x1={174} y1={142} x2={230} y2={142} stroke="var(--ink)" strokeWidth={1.6} />
          <line x1={180} y1={134} x2={224} y2={134} stroke="var(--cyan)" strokeWidth={2} />
          {/* Gate to 3.3V */}
          <line x1={202} y1={134} x2={202} y2={56} stroke="var(--cyan)" strokeWidth={1.4} />
          <line x1={156} y1={56} x2={202} y2={56} stroke="var(--cyan)" strokeWidth={1.8} />
          <text x={208} y={96} fill="var(--cyan)" fontSize={8.5} fontFamily={MONO}>G = 3.3V</text>
          {/* Body diode S -> D */}
          <DiodeSym x={202} y={162} dir="right" color="var(--red)" />
          <line x1={174} y1={148} x2={174} y2={162} stroke="var(--ink)" strokeWidth={1.2} />
          <line x1={174} y1={162} x2={188} y2={162} stroke="var(--ink)" strokeWidth={1.2} />
          <line x1={216} y1={162} x2={230} y2={162} stroke="var(--ink)" strokeWidth={1.2} />
          <line x1={230} y1={162} x2={230} y2={148} stroke="var(--ink)" strokeWidth={1.2} />
          <text x={170} y={196} fill="var(--cyan)" fontSize={9} fontFamily={MONO}>S</text>
          <text x={228} y={196} fill="var(--amber)" fontSize={9} fontFamily={MONO}>D</text>
          <text x={198} y={248} textAnchor="middle" fill="var(--muted)" fontSize={8.8} fontFamily={SANS}>
            仅单颗 N-MOS + 2颗上拉电阻即可实现双向电平转换
          </text>

          {/* Right: 3 states explanation */}
          <Panel x={394} y={10} w={236} h={260} title="双向导通原理 (3种状态)" accent="var(--green)" />
          <rect x={406} y={40} width={212} height={64} rx={5} fill="var(--surface)" stroke="var(--cyan)" strokeWidth={1} />
          <text x={414} y={58} fill="var(--cyan)" fontSize={9.5} fontWeight="700" fontFamily={SANS}>1. 空闲态 (均释放)</text>
          <text x={414} y={75} fill="var(--ink)" fontSize={8.5} fontFamily={MONO}>V_S=3.3V, V_GS=0V ⇒ MOS 截止</text>
          <text x={414} y={91} fill="var(--muted)" fontSize={8.5} fontFamily={MONO}>LV 上拉至 3.3V，HV 上拉至 5.0V</text>

          <rect x={406} y={114} width={212} height={64} rx={5} fill="var(--surface)" stroke="var(--amber)" strokeWidth={1} />
          <text x={414} y={132} fill="var(--amber)" fontSize={9.5} fontWeight="700" fontFamily={SANS}>2. LV 侧拉低 (3.3V → 5V)</text>
          <text x={414} y={149} fill="var(--ink)" fontSize={8.5} fontFamily={MONO}>V_S=0V ⇒ V_GS=3.3V &gt; V_th</text>
          <text x={414} y={165} fill="var(--green)" fontSize={8.5} fontFamily={MONO}>MOS 导通，将 HV 侧直接拉低至 0V</text>

          <rect x={406} y={188} width={212} height={70} rx={5} fill="var(--surface)" stroke="var(--red)" strokeWidth={1} />
          <text x={414} y={206} fill="var(--red)" fontSize={9.5} fontWeight="700" fontFamily={SANS}>3. HV 侧拉低 (5V → 3.3V)</text>
          <text x={414} y={223} fill="var(--ink)" fontSize={8.5} fontFamily={MONO}>体二极管先导通 (V_S≈0.7V)</text>
          <text x={414} y={239} fill="var(--green)" fontSize={8.5} fontFamily={MONO}>V_GS=2.6V&gt;V_th ⇒ MOS 导通拉至~0.2V</text>
        </g>
      );
    }

    case 's4-uart-i2c': {
      // Left: I2C open-drain bus; Right: RC sharkfin waveform
      const wx = 352;
      const wy0 = 208;
      const ww = 258;
      const vPx = 118;
      const fastRise = sampleCurve((u) => {
        const x = wx + u * ww;
        if (u < 0.2) return [x, wy0];
        const v = 1 - Math.exp(-(u - 0.2) / 0.14);
        return [x, wy0 - v * vPx];
      }, 80);
      const slowRise = sampleCurve((u) => {
        const x = wx + u * ww;
        if (u < 0.2) return [x, wy0];
        const v = 1 - Math.exp(-(u - 0.2) / 0.65);
        return [x, wy0 - v * vPx];
      }, 80);

      return (
        <g>
          <Panel x={10} y={10} w={298} h={260} title="I2C 开漏总线 (Open-Drain + C_bus)" accent="var(--amber)" />
          <line x1={38} y1={58} x2={278} y2={58} stroke="var(--amber)" strokeWidth={1.6} />
          <text x={38} y={50} fill="var(--amber)" fontSize={9.5} fontWeight="700" fontFamily={MONO}>VDD (3.3V)</text>
          <Dot x={102} y={58} />
          <ResV x={102} y={88} label="R_p" color="var(--amber)" />
          <line x1={102} y1={108} x2={102} y2={132} stroke="var(--ink)" strokeWidth={1.3} />

          {/* SDA Bus line */}
          <line x1={32} y1={132} x2={288} y2={132} stroke="var(--cyan)" strokeWidth={2.2} />
          <Dot x={102} y={132} color="var(--cyan)" />
          <text x={32} y={124} fill="var(--cyan)" fontSize={9.5} fontWeight="700" fontFamily={MONO}>SDA / SCL</text>

          {/* Master OD FET */}
          <Dot x={148} y={132} color="var(--cyan)" />
          <line x1={148} y1={132} x2={148} y2={160} stroke="var(--ink)" strokeWidth={1.3} />
          <rect x={122} y={160} width={52} height={32} rx={4} fill="var(--surface)" stroke="var(--green)" strokeWidth={1.3} />
          <text x={148} y={180} textAnchor="middle" fill="var(--green)" fontSize={8.8} fontFamily={MONO}>Master OD</text>
          <Gnd x={148} y={194} />

          {/* Slave OD FET */}
          <Dot x={216} y={132} color="var(--cyan)" />
          <line x1={216} y1={132} x2={216} y2={160} stroke="var(--ink)" strokeWidth={1.3} />
          <rect x={190} y={160} width={52} height={32} rx={4} fill="var(--surface)" stroke="var(--cyan)" strokeWidth={1.3} />
          <text x={216} y={180} textAnchor="middle" fill="var(--cyan)" fontSize={8.8} fontFamily={MONO}>Slave OD</text>
          <Gnd x={216} y={194} />

          {/* Lumped Cbus */}
          <Dot x={268} y={132} color="var(--red)" />
          <line x1={268} y1={132} x2={268} y2={162} stroke="var(--red)" strokeWidth={1.3} strokeDasharray="3 2" />
          <CapV x={268} y={176} label="C_bus" side="left" color="var(--red)" />
          <Gnd x={268} y={194} />
          <text x={160} y={248} textAnchor="middle" fill="var(--muted)" fontSize={8.8} fontFamily={SANS}>
            只主动拉低，高电平靠 R_p 给 C_bus 充电建立
          </text>

          <Panel x={318} y={10} w={312} h={260} title="RC 鲨鱼鳍上升沿 (t_r = 0.8473·R_p·C_bus)" accent="var(--red)" />
          <line x1={wx} y1={wy0} x2={wx + ww} y2={wy0} stroke="var(--muted)" strokeWidth={1.1} />
          <line x1={wx} y1={wy0 - vPx} x2={wx + ww} y2={wy0 - vPx} stroke="var(--muted)" strokeWidth={0.9} strokeDasharray="3 3" />
          {/* 0.7 VDD & 0.3 VDD */}
          <line x1={wx} y1={wy0 - 0.7 * vPx} x2={wx + ww} y2={wy0 - 0.7 * vPx} stroke="var(--amber)" strokeWidth={1} strokeDasharray="4 3" />
          <line x1={wx} y1={wy0 - 0.3 * vPx} x2={wx + ww} y2={wy0 - 0.3 * vPx} stroke="var(--green)" strokeWidth={1} strokeDasharray="4 3" />
          <path d={fastRise} fill="none" stroke="var(--green)" strokeWidth={2.3} />
          <path d={slowRise} fill="none" stroke="var(--red)" strokeWidth={2.4} />
          <text x={wx - 4} y={wy0 - vPx + 3} textAnchor="end" fill="var(--muted)" fontSize={8} fontFamily={MONO}>VDD</text>
          <text x={wx - 4} y={wy0 - 0.7 * vPx + 3} textAnchor="end" fill="var(--amber)" fontSize={8} fontFamily={MONO}>0.7V</text>
          <text x={wx - 4} y={wy0 - 0.3 * vPx + 3} textAnchor="end" fill="var(--green)" fontSize={8} fontFamily={MONO}>0.3V</text>
          <text x={wx + 88} y={wy0 - 94} fill="var(--green)" fontSize={9} fontWeight="600" fontFamily={MONO}>R_p = 2.2kΩ (合规)</text>
          <text x={wx + 126} y={wy0 - 44} fill="var(--red)" fontSize={9} fontWeight="600" fontFamily={MONO}>R_p = 10kΩ (超300ns!)</text>
          <text x={474} y={248} textAnchor="middle" fill="var(--muted)" fontSize={8.8} fontFamily={MONO}>
            400kHz Fast-Mode 要求 t_r ≤ 300ns
          </text>
        </g>
      );
    }

    case 's4-spi-diff': {
      // Left: SPI 33Ω source termination; Right: RS-485/CAN 120Ω diff bus + fail-safe bias
      return (
        <g>
          <Panel x={10} y={10} w={296} h={260} title="SPI 单端 33Ω 源端串联端接" accent="var(--cyan)" />
          <rect x={24} y={64} width={66} height={58} rx={5} fill="var(--surface)" stroke="var(--cyan)" strokeWidth={1.4} />
          <text x={57} y={88} textAnchor="middle" fill="var(--cyan)" fontSize={9.5} fontWeight="700" fontFamily={MONO}>MCU TX</text>
          <text x={57} y={106} textAnchor="middle" fill="var(--muted)" fontSize={8.5} fontFamily={MONO}>Z_out≈17Ω</text>
          <line x1={90} y1={93} x2={106} y2={93} stroke="var(--ink)" strokeWidth={1.5} />
          <ResH x={126} y={93} label="R_s=33Ω" sub="紧贴TX" color="var(--amber)" />
          <line x1={146} y1={93} x2={166} y2={93} stroke="var(--ink)" strokeWidth={1.5} />
          {/* 50 ohm trace */}
          <rect x={166} y={81} width={76} height={24} rx={3} fill="var(--panel)" stroke="var(--green)" strokeWidth={1.2} />
          <text x={204} y={96} textAnchor="middle" fill="var(--green)" fontSize={9} fontFamily={MONO}>Z_0=50Ω</text>
          <line x1={242} y1={93} x2={256} y2={93} stroke="var(--ink)" strokeWidth={1.5} />
          <rect x={256} y={68} width={38} height={50} rx={4} fill="var(--surface)" stroke="var(--ink)" strokeWidth={1.3} />
          <text x={275} y={96} textAnchor="middle" fill="var(--ink)" fontSize={9} fontFamily={MONO}>RX</text>

          {/* Waveform inset */}
          <rect x={26} y={148} width={264} height={106} rx={5} fill="var(--surface)" stroke="var(--line)" strokeWidth={0.9} />
          <text x={36} y={166} fill="var(--amber)" fontSize={9} fontFamily={MONO}>Z_out + R_s = 17 + 33 = 50Ω = Z_0</text>
          <path d="M40,236 L82,236 L88,180 L98,208 L108,186 L118,200 L146,194 L274,194" fill="none" stroke="var(--red)" strokeWidth={1.5} strokeDasharray="3 2" />
          <path d="M40,236 L82,236 L86,194 L274,194" fill="none" stroke="var(--green)" strokeWidth={2.2} />
          <text x={150} y={183} fill="var(--red)" fontSize={8.5} fontFamily={SANS}>无端接振铃</text>
          <text x={180} y={214} fill="var(--green)" fontSize={8.5} fontFamily={SANS}>加 R_s 阻尼吸收反射</text>

          <Panel x={316} y={10} w={314} h={260} title="RS-485 / CAN 120Ω 差分与失效保护" accent="var(--amber)" />
          <rect x={330} y={102} width={50} height={60} rx={5} fill="var(--surface)" stroke="var(--cyan)" strokeWidth={1.3} />
          <text x={355} y={136} textAnchor="middle" fill="var(--cyan)" fontSize={9} fontFamily={MONO}>Node 1</text>
          <rect x={566} y={102} width={50} height={60} rx={5} fill="var(--surface)" stroke="var(--cyan)" strokeWidth={1.3} />
          <text x={591} y={136} textAnchor="middle" fill="var(--cyan)" fontSize={9} fontFamily={MONO}>Node N</text>
          {/* A and B lines */}
          <line x1={380} y1={116} x2={566} y2={116} stroke="var(--amber)" strokeWidth={2} />
          <line x1={380} y1={148} x2={566} y2={148} stroke="var(--green)" strokeWidth={2} />
          <text x={450} y={110} fill="var(--amber)" fontSize={9} fontWeight="700" fontFamily={MONO}>A / CAN_H</text>
          <text x={450} y={162} fill="var(--green)" fontSize={9} fontWeight="700" fontFamily={MONO}>B / CAN_L</text>

          {/* 120R terminators at BOTH ends */}
          <Dot x={398} y={116} />
          <Dot x={398} y={148} />
          <ResV x={398} y={132} label="120Ω" side="right" color="var(--red)" />
          <Dot x={548} y={116} />
          <Dot x={548} y={148} />
          <ResV x={548} y={132} label="120Ω" side="left" color="var(--red)" />

          {/* Fail-safe Bias on A (pull-up) and B (pull-down) */}
          <Dot x={442} y={116} />
          <ResV x={442} y={84} label="R_FS 560Ω" color="var(--amber)" />
          <text x={442} y={56} textAnchor="middle" fill="var(--amber)" fontSize={9} fontFamily={MONO}>+5V/3.3V</text>
          <Dot x={442} y={148} />
          <ResV x={442} y={180} label="R_FS 560Ω" color="var(--green)" />
          <Gnd x={442} y={202} />

          <text x={474} y={248} textAnchor="middle" fill="var(--muted)" fontSize={8.8} fontFamily={MONO}>
            总线空闲时 R_FS 维持 V_AB &gt; +200mV，防止悬空误触发
          </text>
        </g>
      );
    }

    case 's4-esd-tvs': {
      // Left/Top: Protected I/O PCB flow; Right: IEC 8kV clamping curve
      const ex = 408;
      const ey = 216;
      const ew = 204;
      return (
        <g>
          <Panel x={10} y={10} w={368} h={260} title="ESD/TVS 保护布局拓扑 (严禁支线过长)" accent="var(--red)" />
          {/* External Connector */}
          <rect x={24} y={90} width={64} height={54} rx={5} fill="var(--surface)" stroke="var(--amber)" strokeWidth={1.6} />
          <text x={56} y={114} textAnchor="middle" fill="var(--amber)" fontSize={9.5} fontWeight="700" fontFamily={SANS}>外部接口</text>
          <text x={56} y={130} textAnchor="middle" fill="var(--muted)" fontSize={8} fontFamily={MONO}>USB/RS485</text>

          {/* Trace passing directly through TVS pad */}
          <line x1={88} y1={116} x2={266} y2={116} stroke="var(--ink)" strokeWidth={2} />
          <Dot x={136} y={116} color="var(--red)" />
          <DiodeSym x={136} y={144} dir="down" variant="tvs" color="var(--red)" />
          <line x1={136} y1={116} x2={136} y2={130} stroke="var(--red)" strokeWidth={2} />
          <Gnd x={136} y={158} label="PGND" />
          <text x={150} y={146} fill="var(--red)" fontSize={9} fontWeight="700" fontFamily={MONO}>TVS</text>
          <text x={136} y={104} textAnchor="middle" fill="var(--green)" fontSize={8.5} fontFamily={MONO}>L_stub ≈ 0nH</text>

          {/* Series Rlimit */}
          <ResH x={200} y={116} label="R_lim" sub="22~100Ω" color="var(--cyan)" />

          {/* MCU GPIO */}
          <rect x={266} y={84} width={96} height={68} rx={5} fill="var(--surface)" stroke="var(--cyan)" strokeWidth={1.5} />
          <text x={314} y={104} textAnchor="middle" fill="var(--cyan)" fontSize={9.5} fontWeight="700" fontFamily={MONO}>MCU GPIO</text>
          <text x={314} y={122} textAnchor="middle" fill="var(--muted)" fontSize={8} fontFamily={SANS}>内部钳位二极管</text>
          <text x={314} y={138} textAnchor="middle" fill="var(--green)" fontSize={8} fontFamily={MONO}>V_pin &lt; 3.6V</text>

          <rect x={24} y={196} width={338} height={60} rx={5} fill="var(--surface)" stroke="var(--line)" strokeWidth={0.9} />
          <text x={34} y={214} fill="var(--amber)" fontSize={9} fontWeight="600" fontFamily={SANS}>
            严格流向顺序：接口 → TVS (直通焊盘入地) → 限流电阻 → MCU
          </text>
          <text x={34} y={232} fill="var(--red)" fontSize={8.5} fontFamily={SANS}>
            • 若将 R_lim 放在 TVS 前方，高压脉冲电弧可能击穿 R_lim 焊盘
          </text>
          <text x={34} y={248} fill="var(--muted)" fontSize={8.5} fontFamily={SANS}>
            • 10mm 走线 ≈ 10nH，30A/ns 脉冲下 L·di/dt 产生 300V 过冲!
          </text>

          <Panel x={386} y={10} w={244} h={260} title="IEC 61000-4-2 ±8kV 钳位过程" accent="var(--amber)" />
          <line x1={ex} y1={ey} x2={ex + ew} y2={ey} stroke="var(--muted)" strokeWidth={1.1} />
          <line x1={ex} y1={ey} x2={ex} y2={54} stroke="var(--muted)" strokeWidth={1.1} />
          {/* 8kV pulse */}
          <path d={`M${ex + 10},${ey} L${ex + 18},62 Q${ex + 42},116 ${ex + 96},162 T${ex + ew},${ey}`} fill="none" stroke="var(--red)" strokeWidth={1.8} strokeDasharray="4 2" />
          {/* Clamped by TVS (~12V) */}
          <path d={`M${ex + 10},${ey} L${ex + 16},152 L${ex + 32},164 Q${ex + 80},186 ${ex + ew},${ey}`} fill="none" stroke="var(--amber)" strokeWidth={2.2} />
          {/* At MCU pin (<3.6V) */}
          <path d={`M${ex + 10},${ey} L${ex + 18},196 L${ex + 88},206 L${ex + ew},${ey}`} fill="none" stroke="var(--green)" strokeWidth={2.2} />
          <text x={ex + 30} y={76} fill="var(--red)" fontSize={9} fontFamily={MONO}>8kV 原始脉冲 (t_r=0.8ns)</text>
          <text x={ex + 52} y={154} fill="var(--amber)" fontSize={9} fontFamily={MONO}>V_C ≈ 12V (TVS 钳位)</text>
          <text x={ex + 58} y={194} fill="var(--green)" fontSize={9} fontFamily={MONO}>MCU 引脚 &lt; 3.6V</text>
          <text x={508} y={248} textAnchor="middle" fill="var(--muted)" fontSize={8.5} fontFamily={MONO}>I_peak = 30A → R_lim 分压限流</text>
        </g>
      );
    }

    /* =========================== STAGE 5 =========================== */
    case 's5-return-ground': {
      // Left: Microstrip cross-section return current density J(x); Right: Solid vs Split plane detour
      const cx = 160;
      const gy = 148;
      const bell = sampleCurve((u) => {
        const dx = (u - 0.5) * 2; // -1 .. +1
        const j = 1 / (1 + Math.pow(dx * 3.5, 2));
        return [42 + u * 236, 224 - j * 58];
      }, 70);

      return (
        <g>
          <Panel x={10} y={10} w={302} h={260} title="微带线高频回流密度分布 J(x)" accent="var(--green)" />
          {/* Signal trace */}
          <rect x={cx - 18} y={66} width={36} height={10} rx={1} fill="var(--amber)" />
          <text x={cx} y={58} textAnchor="middle" fill="var(--amber)" fontSize={9} fontWeight="700" fontFamily={MONO}>+I_sig (高速信号)</text>
          {/* Dielectric */}
          <rect x={34} y={76} width={252} height={46} fill="var(--panel)" fillOpacity={0.55} />
          <text x={52} y={102} fill="var(--muted)" fontSize={8.5} fontFamily={MONO}>H (介质厚)</text>
          {/* E-field lines */}
          <path d={`M${cx},76 L${cx},122`} stroke="var(--cyan)" strokeWidth={1.1} strokeDasharray="2 2" />
          <path d={`M${cx - 10},76 Q${cx - 18},100 ${cx - 26},122`} fill="none" stroke="var(--cyan)" strokeWidth={1} strokeDasharray="2 2" />
          <path d={`M${cx + 10},76 Q${cx + 18},100 ${cx + 26},122`} fill="none" stroke="var(--cyan)" strokeWidth={1} strokeDasharray="2 2" />
          {/* Solid GND plane */}
          <rect x={34} y={122} width={252} height={10} fill="var(--green)" fillOpacity={0.7} />
          <text x={282} y={144} textAnchor="end" fill="var(--green)" fontSize={8.5} fontFamily={MONO}>完整参考地平面</text>

          {/* Return current density bell curve */}
          <line x1={40} y1={224} x2={280} y2={224} stroke="var(--muted)" strokeWidth={1} />
          <path d={`${bell} L278,224 L42,224 Z`} fill="var(--green)" fillOpacity={0.18} />
          <path d={bell} fill="none" stroke="var(--green)" strokeWidth={2.2} />
          <line x1={cx} y1={gy + 12} x2={cx} y2={224} stroke="var(--amber)" strokeWidth={1} strokeDasharray="3 2" />
          <text x={cx} y={240} textAnchor="middle" fill="var(--green)" fontSize={9} fontFamily={MONO}>95% 回流集中在正下方 ±3H 内</text>
          <text x={cx} y={256} textAnchor="middle" fill="var(--muted)" fontSize={8.5} fontFamily={MONO}>J(x) ∝ 1 / (1 + (x/H)²)</text>

          <Panel x={322} y={10} w={308} h={260} title="跨分割地平面导致的环形天线效应" accent="var(--red)" />
          {/* Left half of GND */}
          <rect x={344} y={56} width={118} height={140} rx={4} fill="var(--green)" fillOpacity={0.12} stroke="var(--green)" strokeWidth={1} />
          {/* Right half of GND (split!) */}
          <rect x={484} y={56} width={126} height={140} rx={4} fill="var(--amber)" fillOpacity={0.1} stroke="var(--amber)" strokeWidth={1} />
          {/* Split slot */}
          <text x={473} y={50} textAnchor="middle" fill="var(--red)" fontSize={8.5} fontWeight="700" fontFamily={SANS}>地分割缝隙</text>
          <line x1={473} y1={56} x2={473} y2={172} stroke="var(--red)" strokeWidth={2.2} strokeDasharray="4 2" />
          {/* Signal trace crossing slot */}
          <line x1={356} y1={96} x2={598} y2={96} stroke="var(--amber)" strokeWidth={2.6} />
          <text x={550} y={88} textAnchor="middle" fill="var(--amber)" fontSize={9} fontFamily={MONO}>信号线跨缝</text>
          {/* Return current forced to detour */}
          <path d="M584,104 L492,104 L492,184 L454,184 L454,104 L364,104" fill="none" stroke="var(--red)" strokeWidth={2} strokeDasharray="5 3" markerEnd={mRed} />
          <rect x={456} y={110} width={34} height={68} fill="var(--red)" fillOpacity={0.14} />
          <text x={542} y={148} fill="var(--red)" fontSize={9} fontWeight="700" fontFamily={SANS}>极大环路面积 A</text>
          <text x={476} y={224} textAnchor="middle" fill="var(--red)" fontSize={9} fontFamily={MONO}>辐射强度 E_rad ∝ A_loop · f² · I</text>
          <text x={476} y={244} textAnchor="middle" fill="var(--muted)" fontSize={8.5} fontFamily={SANS}>对策：禁止高速线跨分割，必要时就近加缝补电容/桥接</text>
        </g>
      );
    }

    case 's5-power-layout': {
      // Buck converter PCB top-view hot-loop (red dashed) + Kelvin FB sense
      return (
        <g>
          <Panel x={10} y={10} w={394} h={260} title="Buck PCB 布局：红色热回路 (Hot Loop) 与 Kelvin 采样" accent="var(--red)" />
          {/* Vin Copper */}
          <rect x={28} y={56} width={96} height={58} rx={4} fill="var(--amber)" fillOpacity={0.18} stroke="var(--amber)" strokeWidth={1.3} />
          <text x={76} y={76} textAnchor="middle" fill="var(--amber)" fontSize={9.5} fontWeight="700" fontFamily={MONO}>VIN 铜皮</text>
          {/* Cin */}
          <rect x={46} y={122} width={36} height={58} rx={3} fill="var(--surface)" stroke="var(--cyan)" strokeWidth={1.6} />
          <text x={64} y={155} textAnchor="middle" fill="var(--cyan)" fontSize={9.5} fontWeight="700" fontFamily={MONO}>C_in</text>
          {/* GND Copper */}
          <rect x={28} y={188} width={172} height={46} rx={4} fill="var(--green)" fillOpacity={0.15} stroke="var(--green)" strokeWidth={1.3} />
          <text x={74} y={214} textAnchor="middle" fill="var(--green)" fontSize={9.5} fontWeight="700" fontFamily={MONO}>PGND 铜皮</text>

          {/* HS & LS FETs */}
          <rect x={136} y={62} width={52} height={44} rx={4} fill="var(--surface)" stroke="var(--amber)" strokeWidth={1.5} />
          <text x={162} y={88} textAnchor="middle" fill="var(--amber)" fontSize={9} fontWeight="700" fontFamily={MONO}>Q_HS</text>
          <rect x={136} y={136} width={52} height={44} rx={4} fill="var(--surface)" stroke="var(--cyan)" strokeWidth={1.5} />
          <text x={162} y={162} textAnchor="middle" fill="var(--cyan)" fontSize={9} fontWeight="700" fontFamily={MONO}>Q_LS</text>

          {/* SW small copper island */}
          <rect x={198} y={96} width={38} height={56} rx={4} fill="var(--amber)" fillOpacity={0.22} stroke="var(--amber)" strokeWidth={1.4} />
          <text x={217} y={128} textAnchor="middle" fill="var(--amber)" fontSize={9} fontWeight="700" fontFamily={MONO}>SW</text>

          {/* Inductor L */}
          <rect x={246} y={88} width={66} height={68} rx={6} fill="var(--surface)" stroke="var(--green)" strokeWidth={1.8} />
          <text x={279} y={126} textAnchor="middle" fill="var(--green)" fontSize={11} fontWeight="700" fontFamily={MONO}>L</text>

          {/* Cout */}
          <rect x={324} y={94} width={58} height={60} rx={4} fill="var(--surface)" stroke="var(--cyan)" strokeWidth={1.6} />
          <text x={353} y={128} textAnchor="middle" fill="var(--cyan)" fontSize={9.5} fontWeight="700" fontFamily={MONO}>C_out</text>
          <text x={353} y={84} textAnchor="middle" fill="var(--green)" fontSize={9} fontWeight="700" fontFamily={MONO}>V_OUT</text>

          {/* HOT LOOP dashed red */}
          <rect x={58} y={84} width={116} height={116} rx={12} fill="none" stroke="var(--red)" strokeWidth={2.5} strokeDasharray="6 4" />
          <text x={116} y={125} textAnchor="middle" fill="var(--red)" fontSize={9} fontWeight="700" fontFamily={SANS}>Hot Loop</text>
          <text x={116} y={137} textAnchor="middle" fill="var(--red)" fontSize={8} fontFamily={SANS}>(面积最小!)</text>

          {/* Kelvin FB sense line routed far from SW/L */}
          <path d="M353,154 L353,246 L236,246 L236,214" fill="none" stroke="var(--cyan)" strokeWidth={1.8} strokeDasharray="4 2" markerEnd={mCyan} />
          <rect x={212} y={192} width={52} height={22} rx={3} fill="var(--surface)" stroke="var(--cyan)" strokeWidth={1.2} />
          <text x={238} y={206} textAnchor="middle" fill="var(--cyan)" fontSize={8.5} fontFamily={MONO}>FB/AGND</text>
          <text x={300} y={240} textAnchor="middle" fill="var(--cyan)" fontSize={8.5} fontFamily={SANS}>Kelvin 采样避开 SW/L 底部</text>

          {/* Right Rules Panel */}
          <Panel x={412} y={10} w={218} h={260} title="电源 PCB 三大铁律" accent="var(--amber)" />
          <rect x={422} y={42} width={198} height={64} rx={5} fill="var(--surface)" stroke="var(--red)" strokeWidth={1} />
          <text x={430} y={60} fill="var(--red)" fontSize={9.2} fontWeight="700" fontFamily={SANS}>1. 高 di/dt 热回路最小化</text>
          <text x={430} y={76} fill="var(--muted)" fontSize={8.2} fontFamily={SANS}>C_in 必须紧贴 Q_HS 漏极与</text>
          <text x={430} y={92} fill="var(--muted)" fontSize={8.2} fontFamily={SANS}>Q_LS 源极，同层不打过孔最好</text>

          <rect x={422} y={116} width={198} height={64} rx={5} fill="var(--surface)" stroke="var(--amber)" strokeWidth={1} />
          <text x={430} y={134} fill="var(--amber)" fontSize={9.2} fontWeight="700" fontFamily={SANS}>2. 高 dv/dt SW 铜皮最小化</text>
          <text x={430} y={150} fill="var(--muted)" fontSize={8.2} fontFamily={SANS}>SW 仅满足载流即可，严禁大面</text>
          <text x={430} y={166} fill="var(--muted)" fontSize={8.2} fontFamily={SANS}>积铺铜以防容性耦合 EMI 辐射</text>

          <rect x={422} y={190} width={198} height={68} rx={5} fill="var(--surface)" stroke="var(--cyan)" strokeWidth={1} />
          <text x={430} y={208} fill="var(--cyan)" fontSize={9.2} fontWeight="700" fontFamily={SANS}>3. Kelvin 反馈与单点地</text>
          <text x={430} y={224} fill="var(--muted)" fontSize={8.2} fontFamily={SANS}>FB 采样点取在 C_out 正端，分压</text>
          <text x={430} y={240} fill="var(--muted)" fontSize={8.2} fontFamily={SANS}>下电阻回 AGND 后单点汇入 PGND</text>
        </g>
      );
    }

    case 's5-diff-impedance': {
      // Left: Diff microstrip cross-section; Right: Intra-pair skew & meander placement
      return (
        <g>
          <Panel x={10} y={10} w={302} h={260} title="差分微带线耦合与奇模阻抗" accent="var(--cyan)" />
          {/* D+ and D- traces */}
          <rect x={92} y={84} width={44} height={14} rx={1} fill="var(--amber)" />
          <rect x={176} y={84} width={44} height={14} rx={1} fill="var(--cyan)" />
          <text x={114} y={76} textAnchor="middle" fill="var(--amber)" fontSize={9.5} fontWeight="700" fontFamily={MONO}>D+</text>
          <text x={198} y={76} textAnchor="middle" fill="var(--cyan)" fontSize={9.5} fontWeight="700" fontFamily={MONO}>D-</text>
          {/* S dimension */}
          <line x1={136} y1={70} x2={176} y2={70} stroke="var(--red)" strokeWidth={1.2} />
          <text x={156} y={64} textAnchor="middle" fill="var(--red)" fontSize={9} fontFamily={MONO}>S</text>
          {/* W dimension */}
          <line x1={92} y1={108} x2={136} y2={108} stroke="var(--ink)" strokeWidth={1} />
          <text x={114} y={120} textAnchor="middle" fill="var(--ink)" fontSize={8.5} fontFamily={MONO}>W</text>
          {/* E-field coupling Cm */}
          <path d="M136,91 Q156,82 176,91" fill="none" stroke="var(--red)" strokeWidth={1.1} strokeDasharray="2 2" />
          <text x={156} y={106} textAnchor="middle" fill="var(--red)" fontSize={8} fontFamily={MONO}>C_m</text>
          {/* Dielectric */}
          <rect x={36} y={98} width={248} height={64} fill="var(--panel)" fillOpacity={0.35} />
          <text x={262} y={134} textAnchor="end" fill="var(--muted)" fontSize={8.5} fontFamily={MONO}>ε_r, H</text>
          {/* Reference plane */}
          <rect x={36} y={162} width={248} height={12} fill="var(--green)" fillOpacity={0.65} />
          <text x={160} y={188} textAnchor="middle" fill="var(--green)" fontSize={8.5} fontFamily={MONO}>参考地平面 (GND)</text>
          <text x={160} y={220} textAnchor="middle" fill="var(--ink)" fontSize={9} fontFamily={MONO}>Z_diff ≈ 2·Z_0·(1 - 0.48·e^(-0.96·S/H))</text>
          <text x={160} y={244} textAnchor="middle" fill="var(--muted)" fontSize={8.5} fontFamily={MONO}>USB: 90Ω | PCIe/Eth/HDMI: 100Ω</text>

          <Panel x={322} y={10} w={308} h={260} title="对内等长 (Intra-Pair Skew) 绕线原则" accent="var(--amber)" />
          {/* Bad / Good comparison */}
          <text x={338} y={54} fill="var(--green)" fontSize={9.5} fontWeight="700" fontFamily={SANS}>✓ 正确：在失配源头就近绕等长 (≥ 3W 间距)</text>
          {/* Top D+ with meander near left */}
          <path d="M342,84 L380,84 L388,72 L404,72 L412,84 L608,84" fill="none" stroke="var(--amber)" strokeWidth={2.2} />
          {/* Bottom D- straight */}
          <path d="M342,102 L360,102 L374,94 L608,94" fill="none" stroke="var(--cyan)" strokeWidth={2.2} />
          <text x={396} y={66} textAnchor="middle" fill="var(--green)" fontSize={8} fontFamily={SANS}>就近补偿</text>

          <text x={338} y={142} fill="var(--red)" fontSize={9.5} fontWeight="700" fontFamily={SANS}>✗ 错误：末端集中大蛇形绕线 (沿途相位失配)</text>
          <path d="M342,168 L544,168 L552,154 L568,154 L576,168 L608,168" fill="none" stroke="var(--amber)" strokeWidth={2} />
          <path d="M342,186 L360,186 L374,178 L608,178" fill="none" stroke="var(--cyan)" strokeWidth={2} />
          <text x={450} y={160} textAnchor="middle" fill="var(--red)" fontSize={8} fontFamily={SANS}>中段产生共模转换 (EMI)</text>

          <rect x={336} y={206} width={280} height={50} rx={5} fill="var(--surface)" stroke="var(--line)" strokeWidth={0.9} />
          <text x={346} y={225} fill="var(--ink)" fontSize={8.8} fontFamily={SANS}>• 对内等长容限通常 ≤ 5mil (0.127mm ≈ 0.8ps)</text>
          <text x={346} y={243} fill="var(--muted)" fontSize={8.5} fontFamily={SANS}>• 绕线高度 ≤ 3W，宽度 ≥ 3W 避免自耦合畸变</text>
        </g>
      );
    }

    case 's5-emc-debug': {
      // Conducted EMI CM vs DM paths with LISN, X-cap, CM Choke, Y-caps
      return (
        <g>
          <Panel x={10} y={10} w={620} h={260} title="传导发射 (Conducted EMI) 差模 DM vs 共模 CM 滤波拓扑" accent="var(--cyan)" />
          {/* LISN */}
          <rect x={24} y={66} width={86} height={126} rx={5} fill="var(--surface)" stroke="var(--muted)" strokeWidth={1.4} />
          <text x={67} y={84} textAnchor="middle" fill="var(--ink)" fontSize={9.5} fontWeight="700" fontFamily={MONO}>LISN (50Ω)</text>
          <text x={67} y={100} textAnchor="middle" fill="var(--muted)" fontSize={8} fontFamily={SANS}>频谱仪接收端</text>
          <text x={96} y={106} fill="var(--amber)" fontSize={9} fontFamily={MONO}>L</text>
          <text x={96} y={176} fill="var(--cyan)" fontSize={9} fontFamily={MONO}>N</text>

          {/* L & N bus */}
          <line x1={110} y1={102} x2={474} y2={102} stroke="var(--amber)" strokeWidth={1.8} />
          <line x1={110} y1={172} x2={474} y2={172} stroke="var(--cyan)" strokeWidth={1.8} />

          {/* X-cap across L and N */}
          <Dot x={164} y={102} />
          <Dot x={164} y={172} />
          <line x1={164} y1={102} x2={164} y2={122} stroke="var(--ink)" strokeWidth={1.3} />
          <CapV x={164} y={137} label="C_X" side="left" color="var(--cyan)" />
          <line x1={164} y1={152} x2={164} y2={172} stroke="var(--ink)" strokeWidth={1.3} />
          <text x={164} y={190} textAnchor="middle" fill="var(--cyan)" fontSize={8} fontFamily={SANS}>抑制 DM</text>

          {/* CM Choke */}
          <rect x={218} y={84} width={76} height={104} rx={5} fill="var(--surface)" stroke="var(--green)" strokeWidth={1.5} strokeDasharray="3 2" />
          <IndH x={256} y={102} color="var(--green)" />
          <IndH x={256} y={172} color="var(--green)" />
          <line x1={232} y1={134} x2={280} y2={134} stroke="var(--green)" strokeWidth={1.4} />
          <line x1={232} y1={140} x2={280} y2={140} stroke="var(--green)" strokeWidth={1.4} />
          <text x={256} y={76} textAnchor="middle" fill="var(--green)" fontSize={9} fontWeight="700" fontFamily={SANS}>共模电感 (CM Choke)</text>

          {/* Y-caps in series from L to N with center tap to PE/Chassis */}
          <Dot x={346} y={102} />
          <Dot x={346} y={172} />
          <line x1={346} y1={102} x2={346} y2={105} stroke="var(--ink)" strokeWidth={1.3} />
          <CapV x={346} y={120} label="C_Y1" side="left" color="var(--red)" />
          <Dot x={346} y={137} color="var(--red)" />
          <CapV x={346} y={154} label="C_Y2" side="left" color="var(--red)" />
          <line x1={346} y1={169} x2={346} y2={172} stroke="var(--ink)" strokeWidth={1.3} />
          <line x1={346} y1={137} x2={414} y2={137} stroke="var(--red)" strokeWidth={1.4} strokeDasharray="4 2" />
          <line x1={414} y1={137} x2={414} y2={198} stroke="var(--red)" strokeWidth={1.4} strokeDasharray="4 2" />
          <Gnd x={414} y={198} label="PE 机壳地" />

          {/* DUT Switching Power Stage */}
          <rect x={474} y={82} width={136} height={106} rx={6} fill="var(--surface)" stroke="var(--amber)" strokeWidth={1.6} />
          <text x={542} y={110} textAnchor="middle" fill="var(--amber)" fontSize={10} fontWeight="700" fontFamily={SANS}>DUT 开关电源</text>
          <text x={542} y={130} textAnchor="middle" fill="var(--muted)" fontSize={8.5} fontFamily={MONO}>高频 dv/dt 节点</text>
          {/* Parasitic C_p to Chassis */}
          <line x1={542} y1={188} x2={542} y2={198} stroke="var(--red)" strokeWidth={1.4} strokeDasharray="3 2" />
          <text x={552} y={196} fill="var(--red)" fontSize={8.5} fontFamily={MONO}>C_p (散热片寄生)</text>
          <line x1={414} y1={198} x2={542} y2={198} stroke="var(--red)" strokeWidth={1.5} strokeDasharray="5 3" />

          {/* Legend & current paths */}
          <line x1={122} y1={95} x2={204} y2={95} stroke="var(--cyan)" strokeWidth={1.4} strokeDasharray="4 2" markerEnd={mCyan} />
          <line x1={204} y1={179} x2={122} y2={179} stroke="var(--cyan)" strokeWidth={1.4} strokeDasharray="4 2" markerEnd={mCyan} />
          <line x1={426} y1={95} x2={316} y2={95} stroke="var(--red)" strokeWidth={1.4} strokeDasharray="4 2" markerEnd={mRed} />
          <line x1={426} y1={165} x2={316} y2={165} stroke="var(--red)" strokeWidth={1.4} strokeDasharray="4 2" markerEnd={mRed} />

          <rect x={24} y={222} width={592} height={36} rx={4} fill="var(--surface)" stroke="var(--line)" strokeWidth={0.9} />
          <text x={36} y={244} fill="var(--cyan)" fontSize={9} fontFamily={SANS}>● DM 差模 (L↔N 反相)：靠 C_X 与漏感抑制</text>
          <text x={334} y={244} fill="var(--red)" fontSize={9} fontFamily={SANS}>● CM 共模 (L/N 同相→C_p→PE)：靠 CM 电感 + C_Y 旁路</text>
        </g>
      );
    }

    case 's5-lab-instruments': {
      // Long alligator ground lead (~150nH ringing) vs Short ground spring (<10nH clean)
      const ringTrace = sampleCurve((u) => {
        const x = 44 + u * 238;
        const t = (u * 2) % 1;
        const burst = t < 0.45 ? 24 * Math.exp(-t * 9) * Math.sin(t * 72) : 0;
        return [x, 216 - burst];
      }, 150);
      const cleanTrace = sampleCurve((u) => {
        const x = 358 + u * 238;
        const t = (u * 2) % 1;
        const tri = t < 0.3 ? (t / 0.3 - 0.5) * 8 : (0.5 - (t - 0.3) / 0.7) * 8;
        return [x, 216 - tri];
      }, 90);

      return (
        <g>
          <Panel x={10} y={10} w={302} h={260} title="错误: 长鳄鱼夹接地线 (~150nH 谐振)" accent="var(--red)" />
          {/* Board target */}
          <rect x={44} y={136} width={96} height={24} rx={3} fill="var(--surface)" stroke="var(--line)" strokeWidth={1.2} />
          <text x={66} y={152} textAnchor="middle" fill="var(--amber)" fontSize={8.5} fontFamily={MONO}>V_out</text>
          <text x={118} y={152} textAnchor="middle" fill="var(--muted)" fontSize={8.5} fontFamily={MONO}>GND</text>
          {/* Probe body */}
          <rect x={58} y={48} width={16} height={64} rx={3} fill="var(--panel)" stroke="var(--ink)" strokeWidth={1.3} />
          <line x1={66} y1={112} x2={66} y2={136} stroke="var(--amber)" strokeWidth={2} />
          {/* Huge alligator loop */}
          <path d="M74,76 Q216,44 216,112 Q216,156 122,148" fill="none" stroke="var(--red)" strokeWidth={2.2} strokeDasharray="5 3" />
          <text x={200} y={96} textAnchor="middle" fill="var(--red)" fontSize={9} fontWeight="700" fontFamily={MONO}>L_gnd≈150nH</text>
          <text x={200} y={110} textAnchor="middle" fill="var(--red)" fontSize={8.5} fontFamily={SANS}>天线大环路!</text>
          {/* Scope inset */}
          <rect x={36} y={176} width={254} height={80} rx={4} fill="var(--surface)" stroke="var(--red)" strokeWidth={1} />
          <path d={ringTrace} fill="none" stroke="var(--red)" strokeWidth={1.8} />
          <text x={44} y={192} fill="var(--red)" fontSize={8.8} fontFamily={MONO}>假振铃: ±400mV @ ~130MHz</text>

          <Panel x={324} y={10} w={306} h={260} title="正确: 接地弹簧针 (Tip & Barrel &lt;10nH)" accent="var(--green)" />
          <rect x={364} y={136} width={120} height={24} rx={3} fill="var(--surface)" stroke="var(--green)" strokeWidth={1.2} />
          <text x={402} y={152} textAnchor="middle" fill="var(--amber)" fontSize={8.5} fontFamily={MONO}>C_out(+)</text>
          <text x={456} y={152} textAnchor="middle" fill="var(--green)" fontSize={8.5} fontFamily={MONO}>C_out(-)</text>
          {/* Probe + Spring */}
          <rect x={394} y={48} width={16} height={64} rx={3} fill="var(--panel)" stroke="var(--ink)" strokeWidth={1.3} />
          <line x1={402} y1={112} x2={402} y2={136} stroke="var(--amber)" strokeWidth={2} />
          <path d="M410,104 L424,114 L414,122 L428,130 L452,136" fill="none" stroke="var(--green)" strokeWidth={2.2} />
          <text x={524} y={96} textAnchor="middle" fill="var(--green)" fontSize={9.5} fontWeight="700" fontFamily={MONO}>L_gnd &lt; 10nH</text>
          <text x={524} y={114} textAnchor="middle" fill="var(--muted)" fontSize={8.5} fontFamily={SANS}>环路面积近乎为零</text>
          {/* Clean scope inset */}
          <rect x={348} y={176} width={258} height={80} rx={4} fill="var(--surface)" stroke="var(--green)" strokeWidth={1} />
          <path d={cleanTrace} fill="none" stroke="var(--green)" strokeWidth={2} />
          <text x={356} y={192} fill="var(--green)" fontSize={8.8} fontFamily={MONO}>真实开关纹波: 24mVpp (无假振铃)</text>
        </g>
      );
    }
  }
}

export function CircuitDiagram({
  type,
  title,
  caption,
}: {
  type: DiagramId;
  title?: string;
  caption?: string;
}) {
  const uid = useId().replace(/:/g, '');

  return (
    <figure className="rounded-xl border border-line bg-surface overflow-hidden shadow-sm">
      {title && (
        <figcaption className="px-4 py-2.5 border-b border-line bg-panel flex items-center justify-between gap-2">
          <span className="text-xs sm:text-sm font-semibold text-ink tracking-tight">
            {title}
          </span>
          <span className="text-[11px] font-mono text-cyan px-2 py-0.5 rounded bg-surface border border-line shrink-0">
            {type}
          </span>
        </figcaption>
      )}
      <div className="p-2 sm:p-3 bg-surface">
        <svg
          viewBox="0 0 640 280"
          className="w-full h-auto block select-none"
          role="img"
          aria-label={title ?? type}
        >
          <defs>
            {[
              { id: `arr-amber-${uid}`, color: 'var(--amber)' },
              { id: `arr-cyan-${uid}`, color: 'var(--cyan)' },
              { id: `arr-red-${uid}`, color: 'var(--red)' },
              { id: `arr-green-${uid}`, color: 'var(--green)' },
              { id: `arr-ink-${uid}`, color: 'var(--muted)' },
            ].map((m) => (
              <marker
                key={m.id}
                id={m.id}
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="5"
                markerHeight="5"
                orient="auto-start-reverse"
              >
                <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill={m.color} />
              </marker>
            ))}
          </defs>
          <rect x={0} y={0} width={640} height={280} fill="var(--surface)" />
          <DiagramContent type={type} uid={uid} />
        </svg>
      </div>
      {caption && (
        <div className="px-4 py-2 border-t border-line bg-panel/60 text-xs text-muted leading-relaxed">
          {caption}
        </div>
      )}
    </figure>
  );
}
