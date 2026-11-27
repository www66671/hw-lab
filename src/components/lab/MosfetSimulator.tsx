import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Cpu } from 'lucide-react';
import { drawScopeGrid, formatTimeUnit, useScopeCanvas } from './scopeCanvas';

interface MosfetSimulatorProps {
  preset?: Record<string, number | string>;
  compact?: boolean;
}

const V_TH = 2.5;
const V_PLATEAU = 4.5;

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

export const MosfetSimulator: React.FC<MosfetSimulatorProps> = ({
  preset,
  compact = false
}) => {
  const [vdrive, setVdrive] = useState<number>(10);
  const [rg, setRg] = useState<number>(10);
  const [qgNc, setQgNc] = useState<number>(35);
  const [qgdRatio, setQgdRatio] = useState<number>(0.3);
  const [vbus, setVbus] = useState<number>(48);
  const [id, setId] = useState<number>(12);
  const [fswKhz, setFswKhz] = useState<number>(100);

  useEffect(() => {
    if (!preset) return;
    const rVdrive = preset.vdrive ?? preset.Vdrive;
    if (typeof rVdrive === 'number' && Number.isFinite(rVdrive)) {
      setVdrive(clamp(rVdrive, 5, 15));
    }
    const rRg = preset.rg ?? preset.Rg;
    if (typeof rRg === 'number' && Number.isFinite(rRg)) {
      setRg(clamp(rRg, 1, 100));
    }
    const rQg = preset.qg ?? preset.Qg ?? preset.qgNc;
    if (typeof rQg === 'number' && Number.isFinite(rQg)) {
      const valNc = rQg < 1e-4 ? rQg * 1e9 : rQg;
      setQgNc(clamp(valNc, 5, 120));
    }
    const rRatio = preset.qgdRatio ?? preset.QgdRatio;
    if (typeof rRatio === 'number' && Number.isFinite(rRatio)) {
      setQgdRatio(clamp(rRatio, 0.15, 0.5));
    }
    const rVbus = preset.vbus ?? preset.Vbus ?? preset.vin ?? preset.Vin;
    if (typeof rVbus === 'number' && Number.isFinite(rVbus)) {
      setVbus(clamp(rVbus, 12, 100));
    }
    const rId = preset.id ?? preset.Id ?? preset.iout ?? preset.Iout;
    if (typeof rId === 'number' && Number.isFinite(rId)) {
      setId(clamp(rId, 1, 40));
    }
    const rFsw = preset.fsw ?? preset.fswKhz;
    if (typeof rFsw === 'number' && Number.isFinite(rFsw)) {
      const valKhz = rFsw > 5000 ? rFsw / 1000 : rFsw;
      setFswKhz(clamp(valKhz, 20, 1000));
    }
  }, [preset]);

  const model = useMemo(() => {
    const qg = qgNc * 1e-9;
    const qgd = qg * qgdRatio;
    const qRem = qg - qgd;
    const qgs = qRem * 0.45;
    const qgs1 = qgs * (V_TH / V_PLATEAU);
    const qgs2 = qgs - qgs1;
    const qod = qRem * 0.55;

    // Turn-On stage durations
    const ig1On = Math.max(0.01, (vdrive - V_TH * 0.5) / rg);
    const t1On = qgs1 / ig1On;

    const ig2On = Math.max(0.01, (vdrive - (V_TH + V_PLATEAU) * 0.5) / rg);
    const t2On = qgs2 / ig2On; // current rise t_ri

    const igOn = Math.max(0.01, (vdrive - V_PLATEAU) / rg);
    const tMillerOn = qgd / igOn;

    const ig4On = Math.max(0.01, (vdrive - V_PLATEAU) / (2 * rg));
    const t4On = qod / ig4On;

    const tTotalOn = t1On + t2On + tMillerOn + t4On;

    // Turn-Off stage durations
    const ig1Off = Math.max(0.01, ((vdrive + V_PLATEAU) * 0.5) / rg);
    const t1Off = qod / ig1Off;

    const igOff = V_PLATEAU / rg;
    const tMillerOff = qgd / igOff;

    const ig3Off = ((V_PLATEAU + V_TH) * 0.5) / rg;
    const t3Off = qgs2 / ig3Off; // current fall t_fi

    const ig4Off = (V_TH * 0.5) / rg;
    const t4Off = qgs1 / ig4Off;

    const tTotalOff = t1Off + tMillerOff + t3Off + t4Off;

    // Switching energies & losses
    const eOnJ = 0.5 * vbus * id * (t2On + tMillerOn);
    const eOffJ = 0.5 * vbus * id * (tMillerOff + t3Off);
    const fsw = fswKhz * 1e3;
    const pSw = (eOnJ + eOffJ) * fsw;
    const pGate = qg * vdrive * fsw;

    // dV/dt in V/ns
    const dvdtOn = vbus / (tMillerOn * 1e9);
    const dvdtOff = vbus / (tMillerOff * 1e9);
    const maxDvDt = Math.max(dvdtOn, dvdtOff);

    return {
      t1On,
      t2On,
      tMillerOn,
      t4On,
      tTotalOn,
      t1Off,
      tMillerOff,
      t3Off,
      t4Off,
      tTotalOff,
      eOnUj: eOnJ * 1e6,
      eOffUj: eOffJ * 1e6,
      pSw,
      pGate,
      dvdtOn,
      dvdtOff,
      maxDvDt,
      igOn,
      igOff
    };
  }, [vdrive, rg, qgNc, qgdRatio, vbus, id, fswKhz]);

  const scopeCanvas = useScopeCanvas(
    (ctx, width, height, colors) => {
      const padL = 42;
      const padR = 40;
      const padT = 22;
      const padB = 26;
      const totalPlotW = Math.max(80, width - padL - padR);
      const plotH = Math.max(80, height - padT - padB);
      const gapW = 14;
      const halfW = (totalPlotW - gapW) / 2;

      const leftX = padL;
      const rightX = padL + halfW + gapW;

      drawScopeGrid(ctx, leftX, padT, halfW, plotH, 4, 5, colors);
      drawScopeGrid(ctx, rightX, padT, halfW, plotH, 4, 5, colors);

      const yVgs = (v: number) =>
        padT + plotH - (clamp(v, 0, 16) / 16) * (plotH - 8) - 4;
      const yVds = (v: number) =>
        padT + plotH - (clamp(v, 0, vbus * 1.1) / (vbus * 1.1)) * (plotH - 8) - 4;
      const yId = (cur: number) =>
        padT + plotH - (clamp(cur, 0, id * 1.15) / (id * 1.15)) * (plotH - 8) - 4;

      const drawEdgePanel = (isTurnOn: boolean, originX: number) => {
        const pts: { t: number; vgs: number; vds: number; cur: number }[] = [];
        const tTot = isTurnOn ? model.tTotalOn : model.tTotalOff;

        if (isTurnOn) {
          const a = model.t1On;
          const b = a + model.t2On;
          const c = b + model.tMillerOn;
          const d = c + model.t4On;
          pts.push({ t: 0, vgs: 0, vds: vbus, cur: 0 });
          pts.push({ t: a, vgs: V_TH, vds: vbus, cur: 0 });
          pts.push({ t: b, vgs: V_PLATEAU, vds: vbus, cur: id });
          pts.push({ t: c, vgs: V_PLATEAU, vds: 0, cur: id });
          pts.push({ t: d, vgs: vdrive, vds: 0, cur: id });
        } else {
          const a = model.t1Off;
          const b = a + model.tMillerOff;
          const c = b + model.t3Off;
          const d = c + model.t4Off;
          pts.push({ t: 0, vgs: vdrive, vds: 0, cur: id });
          pts.push({ t: a, vgs: V_PLATEAU, vds: 0, cur: id });
          pts.push({ t: b, vgs: V_PLATEAU, vds: vbus, cur: id });
          pts.push({ t: c, vgs: V_TH, vds: vbus, cur: 0 });
          pts.push({ t: d, vgs: 0, vds: vbus, cur: 0 });
        }

        const xOf = (t: number) => originX + (t / Math.max(tTot, 1e-12)) * halfW;

        // Shaded switching power loss overlap P(t) = Vds(t) * Id(t)
        const pMax = Math.max(vbus * id, 1);
        const lossSteps = 80;
        ctx.save();
        ctx.fillStyle = colors.isDark
          ? 'rgba(239, 68, 68, 0.28)'
          : 'rgba(220, 38, 38, 0.20)';
        ctx.beginPath();
        ctx.moveTo(originX, padT + plotH);
        for (let i = 0; i <= lossSteps; i++) {
          const t = (tTot * i) / lossSteps;
          // Linear interpolation between breakpoints
          let seg = 0;
          while (seg < pts.length - 2 && t > pts[seg + 1].t) seg++;
          const p0 = pts[seg];
          const p1 = pts[seg + 1];
          const frac =
            p1.t > p0.t ? clamp((t - p0.t) / (p1.t - p0.t), 0, 1) : 0;
          const vds = p0.vds + (p1.vds - p0.vds) * frac;
          const cur = p0.cur + (p1.cur - p0.cur) * frac;
          const pNorm = (vds * cur) / pMax;
          const x = xOf(t);
          const y = padT + plotH - pNorm * (plotH * 0.72);
          ctx.lineTo(x, y);
        }
        ctx.lineTo(originX + halfW, padT + plotH);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // Highlight Miller plateau band
        const mStart = isTurnOn ? pts[2].t : pts[1].t;
        const mEnd = isTurnOn ? pts[3].t : pts[2].t;
        ctx.save();
        ctx.fillStyle = colors.isDark
          ? 'rgba(245, 158, 11, 0.08)'
          : 'rgba(217, 119, 6, 0.08)';
        ctx.fillRect(xOf(mStart), padT, xOf(mEnd) - xOf(mStart), plotH);
        ctx.restore();

        // Vds (amber)
        ctx.strokeStyle = colors.amber;
        ctx.lineWidth = 2;
        ctx.beginPath();
        pts.forEach((p, idx) => {
          if (idx === 0) ctx.moveTo(xOf(p.t), yVds(p.vds));
          else ctx.lineTo(xOf(p.t), yVds(p.vds));
        });
        ctx.stroke();

        // Id (cyan)
        ctx.strokeStyle = colors.cyan;
        ctx.lineWidth = 2;
        ctx.beginPath();
        pts.forEach((p, idx) => {
          if (idx === 0) ctx.moveTo(xOf(p.t), yId(p.cur));
          else ctx.lineTo(xOf(p.t), yId(p.cur));
        });
        ctx.stroke();

        // Vgs (green)
        ctx.strokeStyle = colors.green;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        pts.forEach((p, idx) => {
          if (idx === 0) ctx.moveTo(xOf(p.t), yVgs(p.vgs));
          else ctx.lineTo(xOf(p.t), yVgs(p.vgs));
        });
        ctx.stroke();

        // Panel headers & time span
        ctx.fillStyle = colors.ink;
        ctx.font = '11px JetBrains Mono, monospace';
        ctx.textAlign = 'center';
        ctx.fillText(
          isTurnOn ? 'Turn-On 开通瞬态' : 'Turn-Off 关断瞬态',
          originX + halfW / 2,
          padT - 6
        );

        ctx.fillStyle = colors.muted;
        ctx.font = '10px JetBrains Mono, monospace';
        ctx.fillText(
          `总时长 ${formatTimeUnit(tTot)}`,
          originX + halfW / 2,
          padT + plotH + 15
        );
      };

      drawEdgePanel(true, leftX);
      drawEdgePanel(false, rightX);

      // Left / Right Axis labels
      ctx.font = '10px JetBrains Mono, monospace';
      ctx.textAlign = 'right';
      ctx.fillStyle = colors.green;
      ctx.fillText('15V', padL - 5, yVgs(15) + 3);
      ctx.fillStyle = colors.amber;
      ctx.fillText(`${vbus}V`, padL - 5, yVds(vbus) + 12);
      ctx.fillStyle = colors.muted;
      ctx.fillText('0', padL - 5, padT + plotH);

      ctx.textAlign = 'left';
      ctx.fillStyle = colors.cyan;
      ctx.fillText(`${id}A`, rightX + halfW + 4, yId(id) + 3);
      ctx.fillStyle = colors.red;
      ctx.fillText('Psw', rightX + halfW + 4, padT + plotH - 4);
    },
    [vdrive, vbus, id, model]
  );

  const highDvDt = model.maxDvDt > 10;

  return (
    <div className="space-y-4">
      {/* EMI Warning if dV/dt > 10 V/ns */}
      {highDvDt && (
        <div className="flex items-start gap-2.5 px-3 py-2.5 rounded-xl bg-red/10 border border-red/40 text-red text-xs">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold">
              高 dV/dt EMI 警告 ({model.maxDvDt.toFixed(1)} V/ns &gt; 10 V/ns)：
            </span>
            <span>
              过快的开关边沿易引发开关节点振铃、米勒误导通 (dv/dt 寄生导通) 与共模辐射超标，建议适当增大 Rg 或增加缓冲电路。
            </span>
          </div>
        </div>
      )}

      {/* Sliders */}
      <div
        className={`grid gap-x-4 gap-y-2.5 p-3 rounded-xl bg-panel border border-line ${
          compact ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
        }`}
      >
        <div>
          <div className="flex justify-between text-xs mb-0.5">
            <span className="text-muted">驱动电压 Vdrive</span>
            <span className="font-mono text-green font-semibold">{vdrive.toFixed(1)} V</span>
          </div>
          <input
            type="range"
            min={5}
            max={15}
            step={0.5}
            value={vdrive}
            onChange={(e) => setVdrive(Number(e.target.value))}
            className="hw-slider"
            aria-label="驱动电压 Vdrive"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs mb-0.5">
            <span className="text-muted">栅极电阻 Rg</span>
            <span className="font-mono text-amber font-semibold">{rg} Ω</span>
          </div>
          <input
            type="range"
            min={1}
            max={100}
            step={1}
            value={rg}
            onChange={(e) => setRg(Number(e.target.value))}
            className="hw-slider"
            aria-label="栅极电阻 Rg"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs mb-0.5">
            <span className="text-muted">总栅极电荷 Qg</span>
            <span className="font-mono text-ink font-semibold">{qgNc} nC</span>
          </div>
          <input
            type="range"
            min={5}
            max={120}
            step={1}
            value={qgNc}
            onChange={(e) => setQgNc(Number(e.target.value))}
            className="hw-slider"
            aria-label="总栅极电荷 Qg"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs mb-0.5">
            <span className="text-muted">米勒占比 Qgd/Qg</span>
            <span className="font-mono text-amber font-semibold">
              {(qgdRatio * 100).toFixed(0)}% ({(qgNc * qgdRatio).toFixed(1)} nC)
            </span>
          </div>
          <input
            type="range"
            min={0.15}
            max={0.5}
            step={0.01}
            value={qgdRatio}
            onChange={(e) => setQgdRatio(Number(e.target.value))}
            className="hw-slider"
            aria-label="米勒占比 Qgd/Qg"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs mb-0.5">
            <span className="text-muted">母线电压 Vbus</span>
            <span className="font-mono text-amber font-semibold">{vbus} V</span>
          </div>
          <input
            type="range"
            min={12}
            max={100}
            step={1}
            value={vbus}
            onChange={(e) => setVbus(Number(e.target.value))}
            className="hw-slider"
            aria-label="母线电压 Vbus"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs mb-0.5">
            <span className="text-muted">漏极电流 Id</span>
            <span className="font-mono text-cyan font-semibold">{id.toFixed(1)} A</span>
          </div>
          <input
            type="range"
            min={1}
            max={40}
            step={0.5}
            value={id}
            onChange={(e) => setId(Number(e.target.value))}
            className="hw-slider"
            aria-label="漏极电流 Id"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs mb-0.5">
            <span className="text-muted">开关频率 fsw</span>
            <span className="font-mono text-ink font-semibold">{fswKhz} kHz</span>
          </div>
          <input
            type="range"
            min={20}
            max={1000}
            step={10}
            value={fswKhz}
            onChange={(e) => setFswKhz(Number(e.target.value))}
            className="hw-slider"
            aria-label="开关频率 fsw"
          />
        </div>

        <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-surface border border-line text-xs">
          <span className="text-muted">Vth / Vplateau</span>
          <span className="font-mono text-ink">
            {V_TH}V / {V_PLATEAU}V
          </span>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
        <div className="p-2.5 rounded-lg bg-surface border border-line">
          <div className="text-[11px] text-muted">米勒平台时间 (开/关)</div>
          <div className="font-mono text-xs font-semibold text-amber mt-0.5">
            {formatTimeUnit(model.tMillerOn)} / {formatTimeUnit(model.tMillerOff)}
          </div>
        </div>

        <div className="p-2.5 rounded-lg bg-surface border border-line">
          <div className="text-[11px] text-muted">开通能量 E_on</div>
          <div className="font-mono text-sm font-semibold text-ink">
            {model.eOnUj.toFixed(2)} µJ
          </div>
        </div>

        <div className="p-2.5 rounded-lg bg-surface border border-line">
          <div className="text-[11px] text-muted">关断能量 E_off</div>
          <div className="font-mono text-sm font-semibold text-ink">
            {model.eOffUj.toFixed(2)} µJ
          </div>
        </div>

        <div className="p-2.5 rounded-lg bg-surface border border-line">
          <div className="text-[11px] text-muted">开关损耗 P_sw</div>
          <div className="font-mono text-sm font-semibold text-red">
            {model.pSw.toFixed(2)} W
          </div>
        </div>

        <div className="p-2.5 rounded-lg bg-surface border border-line">
          <div className="text-[11px] text-muted">驱动功耗 P_gate</div>
          <div className="font-mono text-sm font-semibold text-green">
            {(model.pGate * 1000).toFixed(1)} mW
          </div>
        </div>

        <div className="p-2.5 rounded-lg bg-surface border border-line">
          <div className="text-[11px] text-muted">峰值 dV/dt</div>
          <div
            className={`font-mono text-sm font-semibold ${
              highDvDt ? 'text-red' : 'text-cyan'
            }`}
          >
            {model.maxDvDt.toFixed(2)} V/ns
          </div>
        </div>
      </div>

      {/* Waveform Canvas */}
      <div className="rounded-xl bg-surface border border-line p-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2 px-1">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-ink">
            <Cpu className="w-3.5 h-3.5 text-amber" />
            <span>MOSFET 开关瞬态 &amp; 交叠损耗区</span>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono">
            <span className="text-green">━ Vgs</span>
            <span className="text-amber">━ Vds</span>
            <span className="text-cyan">━ Id</span>
            <span className="text-red">■ P(t)=Vds·Id</span>
          </div>
        </div>
        <div className="relative h-60 sm:h-72 w-full" ref={scopeCanvas.containerRef}>
          <canvas ref={scopeCanvas.canvasRef} className="block w-full h-full rounded" />
        </div>
      </div>
    </div>
  );
};
