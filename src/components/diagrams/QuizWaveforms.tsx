import { useId } from 'react';
import type { QuizWaveformId } from '../../types';

interface ScopeConfig {
  timebase: string;
  trigger: string;
  ch1: string;
  ch2?: string;
  meas: string[];
  isLogPlot?: boolean;
}

const GX = 40;
const GY = 36;
const GW = 560; // 10 divs * 56px
const GH = 200; // 8 divs * 25px
const CX = GX + GW / 2; // 320
const CY = GY + GH / 2; // 136

const SCOPE_CONFIGS: Record<QuizWaveformId, ScopeConfig> = {
  'wf-rc-undershoot': {
    timebase: 'M: 5.00µs/div',
    trigger: 'T: CH1 ↑ 1.65V',
    ch1: 'CH1: 1.00V/div',
    ch2: 'CH2: 1.00V/div',
    meas: ['Vmax: +3.30V', 'Vmin: -2.14V', 'τ(37%): 5.0µs'],
  },
  'wf-cap-srf': {
    timebase: 'SWEEP: 100kHz–1GHz',
    trigger: 'OSC: 0.5Vrms',
    ch1: 'CH1: |Z|_A (log Ω)',
    ch2: 'CH2: |Z|_B (log Ω)',
    meas: ['f_min(A): 22.5MHz', '|Z|_min(A): 24mΩ', 'f_min(B): 2.8MHz'],
    isLogPlot: true,
  },
  'wf-opamp-slew': {
    timebase: 'M: 1.00µs/div',
    trigger: 'T: CH1 ↑ 0.00V',
    ch1: 'CH1: 1.00V/div',
    ch2: 'CH2: 1.00V/div',
    meas: ['f_in: 100kHz', 'ΔV_out: 4.00V', 'Δt_edge: 4.00µs'],
  },
  'wf-adc-aliasing': {
    timebase: 'M: 1.00µs/div',
    trigger: 'f_s: 1.00MSPS',
    ch1: 'CH1: V_in (900kHz)',
    ch2: 'CH2: D_out (Recon)',
    meas: ['f_s: 1.00MHz', 'T_s: 1.00µs', 'f_recon: 100kHz'],
  },
  'wf-buck-dcm': {
    timebase: 'M: 1.00µs/div',
    trigger: 'T: CH1 ↑ 6.00V',
    ch1: 'CH1: 5.00V/div',
    ch2: 'CH2: 500mA/div',
    meas: ['V_plateau: 3.30V', 'f_ring: 8.5MHz', 'I_min: 0.00A'],
  },
  'wf-mosfet-miller': {
    timebase: 'M: 50.0ns/div',
    trigger: 'T: CH1 ↑ 2.50V',
    ch1: 'CH1: 2.00V/div',
    ch2: 'CH2: 5.00V/div',
    meas: ['V_plat: 4.20V', 'Δt_plat: 65.0ns', 'V_DS(0): 24.0V'],
  },
  'wf-i2c-sharkfin': {
    timebase: 'M: 500ns/div',
    trigger: 'T: CH2 ↓ 1.65V',
    ch1: 'CH1: 0.50V/div',
    ch2: 'CH2: 0.50V/div',
    meas: ['t_f: 14ns', 't_r(10-90%): 680ns', 'V_pk: 2.68V'],
  },
  'wf-spi-ringing': {
    timebase: 'M: 10.0ns/div',
    trigger: 'T: CH1 ↑ 1.65V',
    ch1: 'CH1: 1.00V/div',
    meas: ['V_max: 4.65V (+41%)', 'V_min: -1.10V', 'f_ring: 125MHz'],
  },
  'wf-ripple-probe': {
    timebase: 'M: 1.00µs/div (AC)',
    trigger: 'T: CH2 ↑ 10mV',
    ch1: 'CH1: 200mV/div',
    ch2: 'CH2: 50.0mV/div',
    meas: ['CH1 Vpp: 760mV', 'CH2 Vpp: 28mV', 'f_sw: 500kHz'],
  },
  'wf-ldo-dropout': {
    timebase: 'M: 10.0ms/div',
    trigger: 'T: CH1 ↓ 3.80V',
    ch1: 'CH1: 0.50V/div',
    ch2: 'CH2: 0.50V/div',
    meas: ['V_in(min): 3.35V', 'V_out(min): 3.00V', 'ΔV_drop: 350mV'],
  },
};

const MONO = "'JetBrains Mono', 'Fira Code', ui-monospace, monospace";

function samplePath(
  fn: (t: number) => number,
  steps = 220,
  x0 = GX,
  x1 = GX + GW
): string {
  const parts: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const x = x0 + u * (x1 - x0);
    const y = fn(u);
    parts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return parts.join(' ');
}

function ScopeGraticule({ isLog }: { isLog?: boolean }) {
  const vLines = Array.from({ length: 11 }, (_, i) => GX + i * 56);
  const hLines = Array.from({ length: 9 }, (_, i) => GY + i * 25);
  const xSubTicks = Array.from({ length: 51 }, (_, i) => GX + i * 11.2);
  const ySubTicks = Array.from({ length: 41 }, (_, i) => GY + i * 5);

  return (
    <g>
      <rect
        x={GX}
        y={GY}
        width={GW}
        height={GH}
        fill="var(--canvas)"
        stroke="var(--line)"
        strokeWidth={1.2}
      />
      {vLines.map((x, idx) => (
        <line
          key={`v-${idx}`}
          x1={x}
          y1={GY}
          x2={x}
          y2={GY + GH}
          stroke="var(--line)"
          strokeWidth={idx === 5 && !isLog ? 1.1 : 0.7}
          strokeOpacity={idx === 5 && !isLog ? 0.85 : 0.5}
          strokeDasharray={idx === 0 || idx === 10 ? undefined : '2 3'}
        />
      ))}
      {hLines.map((y, idx) => (
        <line
          key={`h-${idx}`}
          x1={GX}
          y1={y}
          x2={GX + GW}
          y2={y}
          stroke="var(--line)"
          strokeWidth={idx === 4 && !isLog ? 1.1 : 0.7}
          strokeOpacity={idx === 4 && !isLog ? 0.85 : 0.5}
          strokeDasharray={idx === 0 || idx === 8 ? undefined : '2 3'}
        />
      ))}
      {!isLog &&
        xSubTicks.map((x, idx) => (
          <line
            key={`xt-${idx}`}
            x1={x}
            y1={CY - 2.5}
            x2={x}
            y2={CY + 2.5}
            stroke="var(--line)"
            strokeWidth={0.8}
            strokeOpacity={0.75}
          />
        ))}
      {!isLog &&
        ySubTicks.map((y, idx) => (
          <line
            key={`yt-${idx}`}
            x1={CX - 2.5}
            y1={y}
            x2={CX + 2.5}
            y2={y}
            stroke="var(--line)"
            strokeWidth={0.8}
            strokeOpacity={0.75}
          />
        ))}
    </g>
  );
}

function WaveformTraces({ waveformId }: { waveformId: QuizWaveformId }) {
  switch (waveformId) {
    case 'wf-rc-undershoot': {
      // CH1: 0 -> 3.3V square pulse (y=186 is 0V, 25px=1V => 3.3V is y=103.5)
      // CH2: High-pass RC differentiated output with tau = 1 div (5us) & negative undershoot
      const y0 = GY + 5 * 25; // 161 (0V line, leaves 3 divs below for -2.14V and 5 divs above for +3.3V)
      const vScale = 25; // 1V/div
      const ch1Double = `M${GX},${y0} L${GX + 112},${y0} L${GX + 112},${y0 - 3.3 * vScale} L${GX + 170.8},${y0 - 3.3 * vScale} L${GX + 170.8},${y0} L${GX + 392},${y0} L${GX + 392},${y0 - 3.3 * vScale} L${GX + 450.8},${y0 - 3.3 * vScale} L${GX + 450.8},${y0} L${GX + 560},${y0}`;
      const ch2Double = samplePath((u) => {
        const div = u * 10;
        let v = 0;
        if (div >= 2.0 && div < 3.05) {
          v = 3.3 * Math.exp(-(div - 2.0) / 1.0);
        } else if (div >= 3.05 && div < 7.0) {
          v = -2.14 * Math.exp(-(div - 3.05) / 1.0);
        } else if (div >= 7.0 && div < 8.05) {
          v = 3.3 * Math.exp(-(div - 7.0) / 1.0);
        } else if (div >= 8.05) {
          v = -2.14 * Math.exp(-(div - 8.05) / 1.0);
        }
        return y0 - v * vScale;
      }, 320);

      return (
        <g>
          {/* Trigger arrow & Ground markers */}
          <line x1={GX} y1={y0} x2={GX + GW} y2={y0} stroke="var(--line)" strokeWidth={1} strokeDasharray="4 4" />
          <path d={ch1Double} fill="none" stroke="var(--amber)" strokeWidth={1.6} strokeOpacity={0.65} strokeDasharray="4 3" />
          <path d={ch2Double} fill="none" stroke="var(--cyan)" strokeWidth={2.2} />
          {/* Undershoot cursor line */}
          <line x1={GX + 140} y1={y0 + 2.14 * vScale} x2={GX + 260} y2={y0 + 2.14 * vScale} stroke="var(--red)" strokeWidth={1.2} strokeDasharray="3 2" />
          <text x={GX + 265} y={y0 + 2.14 * vScale + 3} fill="var(--red)" fontSize={9.5} fontFamily={MONO}>
            -2.14V
          </text>
          <text x={GX + 116} y={y0 - 3.3 * vScale - 5} fill="var(--amber)" fontSize={9.5} fontFamily={MONO}>
            CH1 +3.3V
          </text>
          <text x={GX + 14} y={y0 - 4} fill="var(--muted)" fontSize={9} fontFamily={MONO}>
            0V
          </text>
        </g>
      );
    }

    case 'wf-cap-srf': {
      // Log-log Bode plot: X = 100kHz .. 1GHz (4 decades: 100k, 1M, 10M, 100M, 1G)
      // Y = 10mΩ .. 100Ω (4 decades: 10m, 100m, 1, 10, 100)
      // Curve A (amber): SRF = 22.5MHz (log10(22.5M/100k)=2.352/4 = 0.588), ESR = 24mΩ
      // Curve B (cyan): SRF = 2.8MHz (log10(2.8M/100k)=1.447/4 = 0.362), ESR = 18mΩ
      const decX = ['100k', '1M', '10M', '100M', '1G'];
      const decY = ['100Ω', '10Ω', '1Ω', '0.1Ω', '10mΩ'];

      const zCurve = (f0Hz: number, esr: number, cVal: number) => {
        const lVal = 1 / (Math.pow(2 * Math.PI * f0Hz, 2) * cVal);
        return samplePath((u) => {
          const logF = 5 + u * 4; // 10^5 to 10^9 Hz
          const f = Math.pow(10, logF);
          const w = 2 * Math.PI * f;
          const xNet = w * lVal - 1 / (w * cVal);
          const z = Math.sqrt(esr * esr + xNet * xNet);
          const logZ = Math.max(-2, Math.min(2, Math.log10(z))); // -2 (10m) .. +2 (100)
          return GY + ((2 - logZ) / 4) * GH;
        }, 220);
      };

      const pathA = zCurve(22.5e6, 0.024, 100e-9);
      const pathB = zCurve(2.8e6, 0.018, 10e-6);

      const xSrfA = GX + ((Math.log10(22.5e6) - 5) / 4) * GW;
      const ySrfA = GY + ((2 - Math.log10(0.024)) / 4) * GH;
      const xSrfB = GX + ((Math.log10(2.8e6) - 5) / 4) * GW;
      const ySrfB = GY + ((2 - Math.log10(0.018)) / 4) * GH;

      return (
        <g>
          {decX.map((lbl, i) => {
            const x = GX + (i / 4) * GW;
            return (
              <g key={lbl}>
                <line x1={x} y1={GY} x2={x} y2={GY + GH} stroke="var(--line)" strokeWidth={0.7} strokeDasharray="2 3" />
                <text x={x} y={GY + GH - 4} textAnchor={i === 0 ? 'start' : i === 4 ? 'end' : 'middle'} fill="var(--muted)" fontSize={8.5} fontFamily={MONO}>
                  {lbl}
                </text>
              </g>
            );
          })}
          {decY.map((lbl, i) => {
            const y = GY + (i / 4) * GH;
            return (
              <text key={lbl} x={GX + 4} y={y + 10} fill="var(--muted)" fontSize={8.5} fontFamily={MONO}>
                {lbl}
              </text>
            );
          })}
          <path d={pathB} fill="none" stroke="var(--cyan)" strokeWidth={2} />
          <path d={pathA} fill="none" stroke="var(--amber)" strokeWidth={2.3} />
          <circle cx={xSrfA} cy={ySrfA} r={4} fill="var(--amber)" stroke="var(--canvas)" strokeWidth={1.2} />
          <line x1={xSrfA} y1={ySrfA} x2={xSrfA} y2={GY + GH} stroke="var(--amber)" strokeWidth={1} strokeDasharray="3 2" />
          <text x={xSrfA + 6} y={ySrfA - 8} fill="var(--amber)" fontSize={9.5} fontFamily={MONO}>
            22.5MHz / 24mΩ
          </text>
          <circle cx={xSrfB} cy={ySrfB} r={3.5} fill="var(--cyan)" stroke="var(--canvas)" strokeWidth={1.2} />
          <text x={xSrfB - 6} y={ySrfB - 8} textAnchor="end" fill="var(--cyan)" fontSize={9.5} fontFamily={MONO}>
            2.8MHz
          </text>
        </g>
      );
    }

    case 'wf-opamp-slew': {
      // 100kHz square wave (+/-2V) at 1us/div (10us total = 1 full period)
      // CH1 (cyan): ideal +/-2V square wave (transition at div=1.5 and div=6.5)
      // CH2 (amber): slewing linear ramp taking 4 divs (4us) to go -2V -> +2V (SR = 1V/us)
      const vScale = 25; // 1.00V/div exact match to 25px/div graticule
      const ch1 = `M${GX},${CY + 2 * vScale} L${GX + 84},${CY + 2 * vScale} L${GX + 84},${CY - 2 * vScale} L${GX + 364},${CY - 2 * vScale} L${GX + 364},${CY + 2 * vScale} L${GX + 560},${CY + 2 * vScale}`;
      const ch2 = `M${GX},${CY + 2 * vScale} L${GX + 84},${CY + 2 * vScale} L${GX + 308},${CY - 2 * vScale} L${GX + 364},${CY - 2 * vScale} L${GX + 560},${CY + 1.5 * vScale}`;

      return (
        <g>
          <path d={ch1} fill="none" stroke="var(--cyan)" strokeWidth={1.7} strokeDasharray="5 3" />
          <path d={ch2} fill="none" stroke="var(--amber)" strokeWidth={2.5} />
          {/* Slope cursor box */}
          <line x1={GX + 84} y1={CY + 2 * vScale} x2={GX + 308} y2={CY + 2 * vScale} stroke="var(--red)" strokeWidth={1.2} strokeDasharray="3 2" />
          <line x1={GX + 308} y1={CY - 2 * vScale} x2={GX + 308} y2={CY + 2 * vScale} stroke="var(--red)" strokeWidth={1.2} strokeDasharray="3 2" />
          <text x={GX + 196} y={CY + 2 * vScale + 14} textAnchor="middle" fill="var(--red)" fontSize={9.5} fontFamily={MONO}>
            Δt = 4.00µs
          </text>
          <text x={GX + 314} y={CY + 4} fill="var(--red)" fontSize={9.5} fontFamily={MONO}>
            ΔV = 4.00V
          </text>
          <text x={GX + 100} y={CY - 2 * vScale - 6} fill="var(--cyan)" fontSize={9.5} fontFamily={MONO}>
            CH1 V_in (±2.0V)
          </text>
          <text x={GX + 372} y={CY - 2 * vScale - 6} fill="var(--amber)" fontSize={9.5} fontFamily={MONO}>
            CH2 V_out
          </text>
        </g>
      );
    }

    case 'wf-adc-aliasing': {
      // 10us window (1us/div). fs = 1MSPS => 11 sample dots at u = 0, 0.1, ..., 1.0
      // CH1 (cyan): 900kHz sine = 9 cycles across 10us!
      // CH2 (amber): 100kHz sine = 1 cycle across 10us!
      // Notice sin(2π*9*u) = -sin(2π*1*u) at u=0,0.1,...,1.0! So let's use cos(2π*9*u) = cos(2π*1*u) at every sample instant u=k/10!
      const amp = 68;
      const ch1 = samplePath((u) => CY - amp * Math.cos(2 * Math.PI * 9 * u), 420);
      const ch2 = samplePath((u) => CY - amp * Math.cos(2 * Math.PI * 1 * u), 160);
      const samplePts = Array.from({ length: 11 }, (_, k) => {
        const u = k / 10;
        return {
          x: GX + u * GW,
          y: CY - amp * Math.cos(2 * Math.PI * 1 * u),
        };
      });

      return (
        <g>
          <path d={ch1} fill="none" stroke="var(--cyan)" strokeWidth={1.3} strokeOpacity={0.75} />
          <path d={ch2} fill="none" stroke="var(--amber)" strokeWidth={2.5} />
          {samplePts.map((pt, idx) => (
            <g key={idx}>
              <line x1={pt.x} y1={CY} x2={pt.x} y2={pt.y} stroke="var(--red)" strokeWidth={0.9} strokeOpacity={0.45} strokeDasharray="2 2" />
              <circle cx={pt.x} cy={pt.y} r={4} fill="var(--red)" stroke="var(--canvas)" strokeWidth={1.2} />
            </g>
          ))}
          <text x={GX + 12} y={GY + 16} fill="var(--cyan)" fontSize={9.5} fontFamily={MONO}>
            CH1: 900kHz Analog In
          </text>
          <text x={GX + 12} y={GY + 30} fill="var(--amber)" fontSize={9.5} fontFamily={MONO}>
            CH2: 100kHz Sampled Out
          </text>
          <text x={GX + GW - 10} y={GY + 16} textAnchor="end" fill="var(--red)" fontSize={9.5} fontFamily={MONO}>
            ● Sampled @ T_s = 1.00µs
          </text>
        </g>
      );
    }

    case 'wf-buck-dcm': {
      // 2 switching cycles across 10 divs (5 divs per cycle = 5us)
      // D1 = 1.0 div (Vsw=12V), D2 = 2.0 divs (Vsw=0V), D3 = 2.0 divs (Vsw rings around 3.3V!)
      // Top half: Vsw (0V at y=132, 12V at y=56 -> ~6.33px/V)
      // Bottom half: I_L (0A at y=224, peak 0.8A at y=164)
      const yV0 = GY + 96; // 132
      const vPx = 6.2; // 12V -> 74.4px up -> y=57.6
      const yI0 = GY + 188; // 224
      const iPk = 58; // 0.8A peak

      const vswPath = samplePath((u) => {
        const cyc = (u * 2) % 1; // 0..1 within period
        if (cyc < 0.2) {
          return yV0 - 12 * vPx;
        }
        if (cyc < 0.56) {
          return yV0;
        }
        const dt = cyc - 0.56; // 0..0.44
        const vRing = 3.3 - 3.3 * Math.exp(-dt * 7.5) * Math.cos(dt * 44);
        return yV0 - vRing * vPx;
      }, 360);

      const ilPath = samplePath((u) => {
        const cyc = (u * 2) % 1;
        let frac = 0;
        if (cyc < 0.2) {
          frac = cyc / 0.2;
        } else if (cyc < 0.56) {
          frac = Math.max(0, 1 - (cyc - 0.2) / 0.36);
        } else {
          frac = 0;
        }
        return yI0 - frac * iPk;
      }, 360);

      return (
        <g>
          <line x1={GX} y1={yV0} x2={GX + GW} y2={yV0} stroke="var(--line)" strokeWidth={0.9} strokeDasharray="3 3" />
          <line x1={GX} y1={yI0} x2={GX + GW} y2={yI0} stroke="var(--line)" strokeWidth={0.9} strokeDasharray="3 3" />
          <path d={vswPath} fill="none" stroke="var(--amber)" strokeWidth={2.1} />
          <path d={ilPath} fill="none" stroke="var(--cyan)" strokeWidth={2.1} />
          <text x={GX + 8} y={yV0 - 12 * vPx - 5} fill="var(--amber)" fontSize={9.5} fontFamily={MONO}>
            CH1 V_SW (12V)
          </text>
          <text x={GX + 195} y={yV0 - 3.3 * vPx - 18} fill="var(--amber)" fontSize={9} fontFamily={MONO}>
            ~8.5MHz Ring @ 3.3V
          </text>
          <text x={GX + 8} y={yI0 - iPk - 6} fill="var(--cyan)" fontSize={9.5} fontFamily={MONO}>
            CH2 I_L (0.8A pk)
          </text>
          <text x={GX + 215} y={yI0 - 7} fill="var(--red)" fontSize={9} fontFamily={MONO}>
            I_L = 0.00A
          </text>
        </g>
      );
    }

    case 'wf-mosfet-miller': {
      // M: 50ns/div -> 500ns total
      // CH1 Vgs (amber): 5V/div, 0V at y=211 (GY+175), 10V at y=161, 4.2V at y=190
      // CH2 Vds (cyan): 10V/div, 0V at y=211, 24V at y=151 -> Wait let's use separate clean scales!
      // Better: 0V baseline at y=215 (GY+179). Vds: 24V -> y=60 (6.45px/V? No, 10V/div = 25px/10V -> 24V is 60px, that's only 2.4 divs!). Let's give Vds 5V/div (24V = 4.8 divs = 120px -> y=95) or CH2 10V/div with 2 divs = 50px? No, 6.25px/V? Wait: 10V/div means 1 div (25px) = 10V, so 24V = 2.4 divs = 60px. To make waveform prominent, let's place 0V at y=210, Vgs (2V/div -> 10V = 5 divs = 125px, 4.2V = 2.1 divs = 52.5px) and Vds (5V/div -> 24V = 4.8 divs = 120px) OR draw clear grid scale! Note SCOPE_CONFIGS says CH1: 5V/div, CH2: 10V/div -> let's update CH1/CH2 visual scale proportionally or keep 2V/div / 5V/div? Actually let's plot 0V at y=211 (7th grid line = GY+175):
      // Wait: if 1 div = 25px:
      // CH1 (2V/div) -> 10V = 125px (5 divs, y=86), 4.2V = 52.5px (y=158.5).
      // CH2 (5V/div) -> 24V = 120px (4.8 divs, y=91).
      // Let's keep both traces big & super legible! (Let's note in SCOPE_CONFIGS? No, in JSX we can keep consistent or use 0V at y=211 and 2V/div & 5V/div, wait SCOPE_CONFIGS is in the same file, we can keep 5V/div & 10V/div or use 2V/div & 5V/div — 2V/div & 5V/div makes the 4.2V plateau and 24V drop fill 5 vertical divisions cleanly!)
      const y0 = GY + 175; // 211 (div 7)
      // Plateau from t = 3.2 divs to t = 4.5 divs (1.3 divs = 65ns at 50ns/div)
      const t1 = GX + 2.0 * 56;
      const t2 = GX + 3.2 * 56;
      const t3 = GX + 4.5 * 56;
      const t4 = GX + 6.2 * 56;

      // Vgs: 0V -> 4.2V (t1..t2), flat 4.2V (t2..t3), 4.2V -> 10V (t3..t4)
      // Scale: 12.5px/V (2V/div) -> 4.2V = 52.5px, 10V = 125px
      const yPlat = y0 - 52.5;
      const yVgsMax = y0 - 125;
      const vgsPath = `M${GX},${y0} L${t1},${y0} Q${t1 + 20},${y0 - 4} ${t2},${yPlat} L${t3},${yPlat} Q${t3 + 25},${yPlat - 40} ${t4},${yVgsMax} L${GX + GW},${yVgsMax}`;

      // Vds: 24V (y0 - 144 = 67 at 6px/V -> 4.17V/div, or 5V/div -> 120px -> y=91)
      const yVdsHigh = y0 - 120;
      const vdsPath = `M${GX},${yVdsHigh} L${t2 - 8},${yVdsHigh} L${t3 + 4},${y0 - 3} L${GX + GW},${y0 - 3}`;

      return (
        <g>
          <rect x={t2} y={GY + 8} width={t3 - t2} height={GH - 16} fill="var(--amber)" fillOpacity={0.09} />
          <line x1={t2} y1={GY + 8} x2={t2} y2={y0 + 8} stroke="var(--red)" strokeWidth={1} strokeDasharray="3 2" />
          <line x1={t3} y1={GY + 8} x2={t3} y2={y0 + 8} stroke="var(--red)" strokeWidth={1} strokeDasharray="3 2" />
          <path d={vdsPath} fill="none" stroke="var(--cyan)" strokeWidth={2.2} />
          <path d={vgsPath} fill="none" stroke="var(--amber)" strokeWidth={2.5} />
          <text x={(t2 + t3) / 2} y={GY + 22} textAnchor="middle" fill="var(--red)" fontSize={9.5} fontFamily={MONO}>
            Δt = 65.0ns
          </text>
          <text x={t3 + 8} y={yPlat + 14} fill="var(--amber)" fontSize={9.5} fontFamily={MONO}>
            V_plat = 4.20V
          </text>
          <text x={GX + 12} y={yVdsHigh - 6} fill="var(--cyan)" fontSize={9.5} fontFamily={MONO}>
            CH2 V_DS (24V)
          </text>
          <text x={t4 + 8} y={yVgsMax - 6} fill="var(--amber)" fontSize={9.5} fontFamily={MONO}>
            CH1 V_GS (10V)
          </text>
        </g>
      );
    }

    case 'wf-i2c-sharkfin': {
      // 3.3V bus, 0.50V/div (50px/V), 0V at y=218 (GY+182), 3.3V at y=53 (GY+17)
      // 0.3*3.3 = 0.99V, 0.7*3.3 = 2.31V
      const y0 = GY + 182;
      const vPx = 50;
      const yVdd = y0 - 3.3 * vPx;
      const y30 = y0 - 0.99 * vPx;
      const y70 = y0 - 2.31 * vPx;

      // SCL pulses every 2.5 divs (1.25us -> 400kHz!), low for 1.0 div, rising RC for 1.5 divs (tau = 0.65 div -> reaches 3.3*(1-e^-1.5/0.65)=2.97? Wait to match V_pk = 2.68V at 1.5 divs: 1-e^-1.5/tau = 2.68/3.3 = 0.812 => tau = 0.90 divs = 450ns, tr(10-90%) ≈ 2.2*tau? No, tr(10-90) bounded by clock = 680ns).
      const sclPath = samplePath((u) => {
        const p = (u * 4) % 1; // 4 clock cycles across 10 divs (2.5 divs each)
        if (p < 0.04) {
          return y0 - 2.68 * vPx * (1 - p / 0.04); // fast 14ns fall
        }
        if (p < 0.42) {
          return y0; // pulled LOW
        }
        const tRise = (p - 0.42) / 0.58; // 0..1 over 1.45 divs
        const v = 3.3 * (1 - Math.exp(-tRise * 1.67)); // reaches 2.68V!
        return y0 - v * vPx;
      }, 360);

      const sdaPath = samplePath((u) => {
        const div = u * 10;
        let v = 2.95;
        if (div >= 1.2 && div < 3.6) v = 0;
        else if (div >= 3.6 && div < 6.2) v = 3.3 * (1 - Math.exp(-(div - 3.6) / 0.95));
        else if (div >= 6.2 && div < 8.4) v = 0;
        else if (div >= 8.4) v = 3.3 * (1 - Math.exp(-(div - 8.4) / 0.95));
        return y0 - v * vPx;
      }, 320);

      return (
        <g>
          <line x1={GX} y1={yVdd} x2={GX + GW} y2={yVdd} stroke="var(--muted)" strokeWidth={0.9} strokeDasharray="4 4" />
          <line x1={GX} y1={y70} x2={GX + GW} y2={y70} stroke="var(--red)" strokeWidth={1} strokeDasharray="3 3" />
          <line x1={GX} y1={y30} x2={GX + GW} y2={y30} stroke="var(--green)" strokeWidth={1} strokeDasharray="3 3" />
          <path d={sclPath} fill="none" stroke="var(--cyan)" strokeWidth={2.0} />
          <path d={sdaPath} fill="none" stroke="var(--amber)" strokeWidth={2.4} />
          <text x={GX + GW - 8} y={yVdd - 4} textAnchor="end" fill="var(--muted)" fontSize={8.5} fontFamily={MONO}>
            VDD = 3.30V
          </text>
          <text x={GX + 8} y={y70 - 4} fill="var(--red)" fontSize={8.5} fontFamily={MONO}>
            0.7·VDD (2.31V)
          </text>
          <text x={GX + 8} y={y30 - 4} fill="var(--green)" fontSize={8.5} fontFamily={MONO}>
            0.3·VDD (0.99V)
          </text>
        </g>
      );
    }

    case 'wf-spi-ringing': {
      // M: 10ns/div -> 100ns window
      // 0V at y=168 (GY+132), 1V = 25px -> 3.3V = y=85.5, 4.65V = y=51.8, -1.10V = y=195.5
      const y0 = GY + 132;
      const vPx = 25;
      const trace = samplePath((u) => {
        const ns = u * 100; // 0..100ns
        let v = 0;
        if (ns >= 15 && ns < 60) {
          const t = ns - 15;
          // Rise 0 -> 3.3V with 41% overshoot at 125MHz (T=8ns => omega=2pi*0.125 = 0.785 rad/ns)
          v = 3.3 * (1 - Math.exp(-t / 11.5) * (Math.cos(0.785 * t) + 0.1 * Math.sin(0.785 * t)));
          // Adjust first peak to ~4.65V cleanly:
          v = 3.3 * (1 - Math.exp(-t / 11.5) * Math.cos(0.785 * t));
          if (t < 4) {
            // Smooth fast 1.8ns edge ramp
            v = 3.3 * (1 - Math.exp(-t / 11.5) * Math.cos(0.785 * t));
          }
        } else if (ns >= 60) {
          const t = ns - 60;
          v = 3.3 * Math.exp(-t / 11.5) * Math.cos(0.785 * t);
        }
        return y0 - v * vPx;
      }, 420);

      return (
        <g>
          <line x1={GX} y1={y0 - 3.3 * vPx} x2={GX + GW} y2={y0 - 3.3 * vPx} stroke="var(--green)" strokeWidth={1} strokeDasharray="4 3" />
          <line x1={GX} y1={y0} x2={GX + GW} y2={y0} stroke="var(--muted)" strokeWidth={0.9} strokeDasharray="4 4" />
          <path d={trace} fill="none" stroke="var(--amber)" strokeWidth={2.3} />
          <line x1={GX + 75} y1={y0 - 4.65 * vPx} x2={GX + 185} y2={y0 - 4.65 * vPx} stroke="var(--red)" strokeWidth={1.1} strokeDasharray="3 2" />
          <text x={GX + 190} y={y0 - 4.65 * vPx + 3} fill="var(--red)" fontSize={9.5} fontFamily={MONO}>
            V_max = 4.65V
          </text>
          <line x1={GX + 320} y1={y0 + 1.1 * vPx} x2={GX + 430} y2={y0 + 1.1 * vPx} stroke="var(--red)" strokeWidth={1.1} strokeDasharray="3 2" />
          <text x={GX + 435} y={y0 + 1.1 * vPx + 3} fill="var(--red)" fontSize={9.5} fontFamily={MONO}>
            V_min = -1.10V
          </text>
          <text x={GX + 12} y={y0 - 3.3 * vPx - 5} fill="var(--green)" fontSize={8.5} fontFamily={MONO}>
            3.30V Nominal
          </text>
        </g>
      );
    }

    case 'wf-ripple-probe': {
      // M: 1us/div -> 10us (5 cycles of 500kHz switching ripple, T = 2us = 2 divs)
      // CH1 (top, centered at y=92): 760mVpp high-freq damped ringing bursts at every switching edge!
      // CH2 (bottom, centered at y=184): clean 28mVpp triangle ripple + tiny 15mV glitch!
      const y1 = GY + 56;
      const y2 = GY + 150;

      const ch1 = samplePath((u) => {
        const cyc = (u * 5) % 1; // 5 cycles across 10us
        const tri = cyc < 0.35 ? (cyc / 0.35 - 0.5) * 6 : (0.5 - (cyc - 0.35) / 0.65) * 6;
        let ring = 0;
        if (cyc < 0.35) {
          ring = 44 * Math.exp(-cyc * 18) * Math.sin(cyc * 160);
        } else {
          const dt = cyc - 0.35;
          ring = -34 * Math.exp(-dt * 18) * Math.sin(dt * 160);
        }
        return y1 - (tri + ring);
      }, 480);

      const ch2 = samplePath((u) => {
        const cyc = (u * 5) % 1;
        const tri = cyc < 0.35 ? (cyc / 0.35 - 0.5) * 20 : (0.5 - (cyc - 0.35) / 0.65) * 20;
        const glitch =
          cyc < 0.03 ? 6 * Math.sin((cyc / 0.03) * Math.PI) : cyc >= 0.35 && cyc < 0.38 ? -5 * Math.sin(((cyc - 0.35) / 0.03) * Math.PI) : 0;
        return y2 - (tri + glitch);
      }, 360);

      return (
        <g>
          <line x1={GX} y1={y1} x2={GX + GW} y2={y1} stroke="var(--line)" strokeWidth={0.8} strokeDasharray="2 3" />
          <line x1={GX} y1={y2} x2={GX + GW} y2={y2} stroke="var(--line)" strokeWidth={0.8} strokeDasharray="2 3" />
          <path d={ch1} fill="none" stroke="var(--amber)" strokeWidth={1.8} />
          <path d={ch2} fill="none" stroke="var(--cyan)" strokeWidth={2.2} />
          <text x={GX + 10} y={GY + 15} fill="var(--amber)" fontSize={9.5} fontFamily={MONO}>
            CH1 (AC): 760mVpp (200mV/div)
          </text>
          <text x={GX + 10} y={y2 - 22} fill="var(--cyan)" fontSize={9.5} fontFamily={MONO}>
            CH2 (AC): 28mVpp (50mV/div)
          </text>
        </g>
      );
    }

    case 'wf-ldo-dropout': {
      // 0.50V/div => 50px/V, 2.2V at GY+180 (y=216) -> 4.2V = 116, 3.35V = 158.5, 3.00V = 176
      const yOf = (v: number) => GY + 180 - (v - 2.2) * 50;
      const vDrop = 0.35;
      const vReg = 3.3;

      const vinFn = (u: number) => {
        // Two dips centered at u=0.30 and u=0.75 (100Hz ripple / input sag)
        const d1 = Math.exp(-Math.pow((u - 0.32) / 0.12, 2));
        const d2 = Math.exp(-Math.pow((u - 0.76) / 0.10, 2));
        return 4.2 - 0.85 * d1 - 0.70 * d2; // min = 3.35V at u=0.32
      };

      const ch1 = samplePath((u) => yOf(vinFn(u)), 260);
      const ch2 = samplePath((u) => {
        const vin = vinFn(u);
        const vout = Math.min(vReg, vin - vDrop);
        return yOf(vout);
      }, 260);

      const xMin = GX + 0.32 * GW;
      return (
        <g>
          <line x1={GX} y1={yOf(3.65)} x2={GX + GW} y2={yOf(3.65)} stroke="var(--red)" strokeWidth={0.9} strokeDasharray="4 3" />
          <line x1={GX} y1={yOf(3.30)} x2={GX + GW} y2={yOf(3.30)} stroke="var(--cyan)" strokeWidth={0.8} strokeDasharray="3 3" />
          <path d={ch1} fill="none" stroke="var(--amber)" strokeWidth={2.2} />
          <path d={ch2} fill="none" stroke="var(--cyan)" strokeWidth={2.4} />
          {/* Vertical delta arrow at u=0.32 */}
          <line x1={xMin} y1={yOf(3.35)} x2={xMin} y2={yOf(3.0)} stroke="var(--red)" strokeWidth={1.4} />
          <circle cx={xMin} cy={yOf(3.35)} r={3} fill="var(--amber)" />
          <circle cx={xMin} cy={yOf(3.0)} r={3} fill="var(--cyan)" />
          <text x={xMin + 8} y={(yOf(3.35) + yOf(3.0)) / 2 + 3} fill="var(--red)" fontSize={9.5} fontFamily={MONO}>
            ΔV = 350mV
          </text>
          <text x={GX + 10} y={yOf(4.2) - 8} fill="var(--amber)" fontSize={9.5} fontFamily={MONO}>
            CH1 V_in (4.20V → 3.35V)
          </text>
          <text x={GX + 10} y={yOf(3.3) + 14} fill="var(--cyan)" fontSize={9.5} fontFamily={MONO}>
            CH2 V_out (3.30V → 3.00V)
          </text>
          <text x={GX + GW - 8} y={yOf(3.65) - 4} textAnchor="end" fill="var(--red)" fontSize={8.5} fontFamily={MONO}>
            3.65V Threshold
          </text>
        </g>
      );
    }
  }
}

export function QuizWaveformSvg({ waveformId }: { waveformId: QuizWaveformId }) {
  const uid = useId().replace(/:/g, '');
  const clipId = `wf-clip-${uid}`;
  const cfg = SCOPE_CONFIGS[waveformId];

  return (
    <svg
      viewBox="0 0 640 280"
      className="w-full h-auto block select-none"
      role="img"
      aria-label={`Oscilloscope waveform ${waveformId}`}
    >
      <defs>
        <clipPath id={clipId}>
          <rect x={GX} y={GY} width={GW} height={GH} />
        </clipPath>
      </defs>

      {/* Outer scope chassis */}
      <rect
        x={4}
        y={4}
        width={632}
        height={272}
        rx={10}
        fill="var(--surface)"
        stroke="var(--line)"
        strokeWidth={1.2}
      />

      {/* Top status bar */}
      <rect x={14} y={11} width={44} height={18} rx={4} fill="var(--green)" fillOpacity={0.18} stroke="var(--green)" strokeWidth={0.9} />
      <text x={36} y={23} textAnchor="middle" fill="var(--green)" fontSize={9.5} fontWeight="700" fontFamily={MONO}>
        TRIG&apos;D
      </text>

      <rect x={66} y={11} width={150} height={18} rx={4} fill="var(--panel)" stroke="var(--line)" strokeWidth={0.8} />
      <text x={74} y={23} fill="var(--ink)" fontSize={9.5} fontFamily={MONO}>
        {cfg.timebase}
      </text>

      <rect x={224} y={11} width={150} height={18} rx={4} fill="var(--panel)" stroke="var(--line)" strokeWidth={0.8} />
      <text x={232} y={23} fill="var(--amber)" fontSize={9.5} fontFamily={MONO}>
        {cfg.trigger}
      </text>

      <text x={622} y={23} textAnchor="end" fill="var(--muted)" fontSize={9} fontFamily={MONO}>
        DSO 1GSa/s · 200MHz
      </text>

      {/* Graticule & clipped waveform traces */}
      <ScopeGraticule isLog={cfg.isLogPlot} />
      <g clipPath={`url(#${clipId})`}>
        <WaveformTraces waveformId={waveformId} />
      </g>

      {/* Trigger marker triangles */}
      <polygon points={`${GX - 6},${GY + 30} ${GX},${GY + 34} ${GX - 6},${GY + 38}`} fill="var(--amber)" />
      <polygon points={`${CX - 4},${GY - 6} ${CX + 4},${GY - 6} ${CX},${GY}`} fill="var(--amber)" />

      {/* Bottom channel & measurement bar */}
      <rect x={14} y={244} width={128} height={22} rx={4} fill="var(--amber)" fillOpacity={0.14} stroke="var(--amber)" strokeWidth={0.9} />
      <text x={21} y={258.5} fill="var(--amber)" fontSize={9.5} fontWeight="600" fontFamily={MONO}>
        {cfg.ch1}
      </text>

      {cfg.ch2 && (
        <>
          <rect x={148} y={244} width={132} height={22} rx={4} fill="var(--cyan)" fillOpacity={0.14} stroke="var(--cyan)" strokeWidth={0.9} />
          <text x={155} y={258.5} fill="var(--cyan)" fontSize={9.5} fontWeight="600" fontFamily={MONO}>
            {cfg.ch2}
          </text>
        </>
      )}

      <rect
        x={cfg.ch2 ? 286 : 148}
        y={244}
        width={cfg.ch2 ? 340 : 478}
        height={22}
        rx={4}
        fill="var(--panel)"
        stroke="var(--line)"
        strokeWidth={0.8}
      />
      <text
        x={cfg.ch2 ? 296 : 158}
        y={258.5}
        fill="var(--ink)"
        fontSize={9.5}
        fontFamily={MONO}
      >
        {cfg.meas.join('   |   ')}
      </text>
    </svg>
  );
}
