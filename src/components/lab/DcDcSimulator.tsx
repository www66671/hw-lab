import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Info, Zap } from 'lucide-react';
import { drawScopeGrid, useScopeCanvas } from './scopeCanvas';

export type DcDcTopology = 'buck' | 'boost';

interface DcDcSimulatorProps {
  preset?: Record<string, number | string>;
  compact?: boolean;
}

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

export const DcDcSimulator: React.FC<DcDcSimulatorProps> = ({
  preset,
  compact = false
}) => {
  const [topology, setTopology] = useState<DcDcTopology>('buck');
  const [vin, setVin] = useState<number>(12);
  const [duty, setDuty] = useState<number>(0.42);
  const [lUh, setLUh] = useState<number>(10);
  const [fswKhz, setFswKhz] = useState<number>(500);
  const [iout, setIout] = useState<number>(1.5);
  const [coutUf, setCoutUf] = useState<number>(22);
  const [esrMohm, setEsrMohm] = useState<number>(15);

  useEffect(() => {
    if (!preset) return;
    const topo = preset.topology ?? preset.mode;
    if (topo === 'buck' || topo === 'boost') {
      setTopology(topo);
    }
    const rawVin = preset.vin ?? preset.Vin;
    if (typeof rawVin === 'number' && Number.isFinite(rawVin)) {
      setVin(clamp(rawVin, 3, 48));
    }
    const rawD = preset.d ?? preset.D ?? preset.duty;
    if (typeof rawD === 'number' && Number.isFinite(rawD)) {
      setDuty(clamp(rawD, 0.05, 0.9));
    }
    const rawL = preset.l ?? preset.L ?? preset.lUh;
    if (typeof rawL === 'number' && Number.isFinite(rawL)) {
      // Accept either Henries (e.g. 10e-6) or µH (e.g. 10)
      const valUh = rawL < 0.01 ? rawL * 1e6 : rawL;
      setLUh(clamp(valUh, 1, 100));
    }
    const rawFsw = preset.fsw ?? preset.fswKhz;
    if (typeof rawFsw === 'number' && Number.isFinite(rawFsw)) {
      // Accept either Hz (e.g. 500e3) or kHz (e.g. 500)
      const valKhz = rawFsw > 5000 ? rawFsw / 1000 : rawFsw;
      setFswKhz(clamp(valKhz, 50, 2000));
    }
    const rawIout = preset.iout ?? preset.Iout;
    if (typeof rawIout === 'number' && Number.isFinite(rawIout)) {
      setIout(clamp(rawIout, 0.05, 10));
    }
    const rawCout = preset.cout ?? preset.Cout ?? preset.coutUf;
    if (typeof rawCout === 'number' && Number.isFinite(rawCout)) {
      const valUf = rawCout < 0.01 ? rawCout * 1e6 : rawCout;
      setCoutUf(clamp(valUf, 4.7, 220));
    }
    const rawEsr = preset.esr ?? preset.ESR ?? preset.esrMohm;
    if (typeof rawEsr === 'number' && Number.isFinite(rawEsr)) {
      const valMohm = rawEsr < 1 ? rawEsr * 1000 : rawEsr;
      setEsrMohm(clamp(valMohm, 5, 200));
    }
  }, [preset]);

  const sim = useMemo(() => {
    const L = lUh * 1e-6;
    const fsw = fswKhz * 1e3;
    const Cout = coutUf * 1e-6;
    const ESR = esrMohm * 1e-3;
    const D = duty;

    let vout = 0;
    let iCrit = 0;
    let mode: 'CCM' | 'BCM' | 'DCM' = 'CCM';
    let iAvg = 0;
    let deltaIL = 0;
    let iPeak = 0;
    let iValley = 0;
    let d2 = 1 - D;
    let d3 = 0;
    let deltaVEsr = 0;
    let deltaVCap = 0;

    if (topology === 'buck') {
      iCrit = (vin * D * (1 - D)) / (2 * L * fsw);
      const relDiff = Math.abs(iout - iCrit) / Math.max(iCrit, 1e-6);
      if (relDiff < 0.03) mode = 'BCM';
      else if (iout >= iCrit) mode = 'CCM';
      else mode = 'DCM';

      if (mode === 'CCM' || mode === 'BCM') {
        vout = D * vin;
        deltaIL = ((vin - vout) * D) / (L * fsw);
        iAvg = iout;
        iPeak = iAvg + deltaIL / 2;
        iValley = Math.max(0, iAvg - deltaIL / 2);
        d2 = 1 - D;
        d3 = 0;
      } else {
        // Exact Buck DCM under constant load Iout, consistent with Rload = Vout/Iout & K = 2*L*fsw/Rload
        vout = (D * D * vin * vin) / (D * D * vin + 2 * L * fsw * iout);
        const rLoad = vout / iout;
        const k = (2 * L * fsw) / rLoad;
        vout = (vin * 2) / (1 + Math.sqrt(1 + (4 * k) / (D * D)));
        iPeak = ((vin - vout) * D) / (L * fsw);
        iValley = 0;
        deltaIL = iPeak;
        d2 = (D * (vin - vout)) / Math.max(vout, 1e-4);
        d3 = Math.max(0, 1 - D - d2);
        iAvg = 0.5 * iPeak * (D + d2);
      }

      deltaVEsr = deltaIL * ESR;
      deltaVCap = deltaIL / (8 * fsw * Cout);
    } else {
      // Boost topology
      iCrit = (vin * D * (1 - D)) / (2 * L * fsw);
      const relDiff = Math.abs(iout - iCrit) / Math.max(iCrit, 1e-6);
      if (relDiff < 0.03) mode = 'BCM';
      else if (iout >= iCrit) mode = 'CCM';
      else mode = 'DCM';

      if (mode === 'CCM' || mode === 'BCM') {
        vout = vin / (1 - D);
        iAvg = iout / (1 - D);
        deltaIL = (vin * D) / (L * fsw);
        iPeak = iAvg + deltaIL / 2;
        iValley = Math.max(0, iAvg - deltaIL / 2);
        d2 = 1 - D;
        d3 = 0;
      } else {
        // Exact Boost DCM under load Iout (continuous at boundary Iout = Icrit)
        vout = vin + (D * D * vin * vin) / (2 * L * fsw * iout);
        iPeak = (vin * D) / (L * fsw);
        iValley = 0;
        deltaIL = iPeak;
        d2 = (D * vin) / Math.max(vout - vin, 1e-4);
        d3 = Math.max(0, 1 - D - d2);
        iAvg = 0.5 * iPeak * (D + d2);
      }

      deltaVEsr = (mode === 'DCM' ? iPeak : deltaIL) * ESR;
      deltaVCap = (iout * D) / (fsw * Cout);
    }

    const rippleRatio = deltaIL / Math.max(iAvg, 1e-6);
    const totalRippleMv = (deltaVEsr + deltaVCap) * 1000;
    const pout = vout * iout;

    return {
      vout,
      pout,
      iCrit,
      mode,
      iAvg,
      deltaIL,
      iPeak,
      iValley,
      d2,
      d3,
      deltaVEsr,
      deltaVCap,
      totalRippleMv,
      rippleRatio,
      L,
      fsw,
      Cout,
      ESR
    };
  }, [topology, vin, duty, lUh, fswKhz, iout, coutUf, esrMohm]);

  const scopeCanvas = useScopeCanvas(
    (ctx, width, height, colors) => {
      const padL = 44;
      const padR = 14;
      const padT = 16;
      const padB = 22;
      const plotW = Math.max(40, width - padL - padR);

      // 3 stacked oscilloscope channels inside canvas
      const gap = 12;
      const totalH = Math.max(120, height - padT - padB - gap * 2);
      const ch1H = totalH * 0.34;
      const ch2H = totalH * 0.38;
      const ch3H = totalH * 0.28;

      const ch1Top = padT;
      const ch2Top = ch1Top + ch1H + gap;
      const ch3Top = ch2Top + ch2H + gap;

      drawScopeGrid(ctx, padL, ch1Top, plotW, ch1H, 8, 2, colors);
      drawScopeGrid(ctx, padL, ch2Top, plotW, ch2H, 8, 3, colors);
      drawScopeGrid(ctx, padL, ch3Top, plotW, ch3H, 8, 2, colors);

      const cycles = 2;
      const samples = Math.max(400, Math.floor(plotW * 1.5));
      const vswArr = new Float64Array(samples + 1);
      const ilArr = new Float64Array(samples + 1);
      const vripRaw = new Float64Array(samples + 1);

      const vswMax = Math.max(vin, sim.vout) * 1.15;
      const ilMax = Math.max(sim.iPeak * 1.18, 0.5);
      const Ts = 1 / sim.fsw;

      // Compute 1-cycle capacitor current profile to get realistic AC ripple
      const capSamples = Math.floor(samples / cycles);
      const oneCycleVcap = new Float64Array(capSamples + 1);
      let qAcc = 0;
      let vSum = 0;
      for (let i = 0; i <= capSamples; i++) {
        const u = i / capSamples;
        let ilVal = 0;
        let iCap = 0;
        if (u < duty) {
          const frac = u / duty;
          ilVal = sim.iValley + (sim.iPeak - sim.iValley) * frac;
          iCap = topology === 'buck' ? ilVal - iout : -iout;
        } else if (u < duty + sim.d2) {
          const frac = (u - duty) / Math.max(sim.d2, 1e-6);
          ilVal = sim.iPeak - (sim.iPeak - sim.iValley) * frac;
          iCap = ilVal - iout;
        } else {
          ilVal = 0;
          iCap = -iout;
        }

        if (i > 0) {
          qAcc += iCap * (Ts / capSamples);
        }
        const vInst = qAcc / sim.Cout + iCap * sim.ESR;
        oneCycleVcap[i] = vInst;
        vSum += vInst;
      }
      const vMean = vSum / (capSamples + 1);
      for (let i = 0; i <= capSamples; i++) {
        oneCycleVcap[i] -= vMean;
      }

      let maxAbsRip = 1e-4;
      for (let i = 0; i <= samples; i++) {
        const phase = (i / samples) * cycles;
        const u = phase - Math.floor(phase);
        const capIdx = Math.min(capSamples, Math.round(u * capSamples));
        vripRaw[i] = oneCycleVcap[capIdx];
        maxAbsRip = Math.max(maxAbsRip, Math.abs(vripRaw[i]));

        if (u < duty) {
          const frac = u / duty;
          ilArr[i] = sim.iValley + (sim.iPeak - sim.iValley) * frac;
          vswArr[i] = topology === 'buck' ? vin : 0;
        } else if (u < duty + sim.d2) {
          const frac = (u - duty) / Math.max(sim.d2, 1e-6);
          ilArr[i] = sim.iPeak - (sim.iPeak - sim.iValley) * frac;
          vswArr[i] = topology === 'buck' ? 0 : sim.vout;
        } else {
          // DCM dead-time D3: I_L = 0, Vsw rings to equilibrium voltage
          ilArr[i] = 0;
          const ringTau = (u - (duty + sim.d2)) / Math.max(sim.d3, 0.04);
          const damping = Math.exp(-3.6 * ringTau);
          const osc = Math.cos(2 * Math.PI * 3.8 * ringTau);
          if (topology === 'buck') {
            vswArr[i] = sim.vout - sim.vout * damping * osc;
          } else {
            vswArr[i] = vin + (sim.vout - vin) * damping * osc;
          }
        }
      }

      const xOf = (i: number) => padL + (i / samples) * plotW;

      // CH1: Vsw (amber)
      ctx.strokeStyle = colors.amber;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      for (let i = 0; i <= samples; i++) {
        const x = xOf(i);
        const y = ch1Top + ch1H - (clamp(vswArr[i], 0, vswMax) / vswMax) * (ch1H - 6) - 3;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // CH2: IL (green)
      ctx.strokeStyle = colors.green;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i <= samples; i++) {
        const x = xOf(i);
        const y = ch2Top + ch2H - (clamp(ilArr[i], 0, ilMax) / ilMax) * (ch2H - 6) - 3;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // CH2 average current marker
      const yAvg = ch2Top + ch2H - (clamp(sim.iAvg, 0, ilMax) / ilMax) * (ch2H - 6) - 3;
      ctx.save();
      ctx.setLineDash([4, 3]);
      ctx.strokeStyle = colors.muted;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padL, yAvg);
      ctx.lineTo(padL + plotW, yAvg);
      ctx.stroke();
      ctx.restore();

      // CH3: Vout AC ripple (cyan)
      const ripScale = maxAbsRip * 1.25;
      ctx.strokeStyle = colors.cyan;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (let i = 0; i <= samples; i++) {
        const x = xOf(i);
        const y = ch3Top + ch3H / 2 - (vripRaw[i] / ripScale) * (ch3H * 0.42);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Channel labels & Y scales
      ctx.font = '10px JetBrains Mono, monospace';
      ctx.textAlign = 'right';
      ctx.fillStyle = colors.amber;
      ctx.fillText('Vsw', padL - 5, ch1Top + 11);
      ctx.fillStyle = colors.muted;
      ctx.fillText(`${vswMax.toFixed(0)}V`, padL - 5, ch1Top + ch1H - 3);

      ctx.fillStyle = colors.green;
      ctx.fillText('IL', padL - 5, ch2Top + 11);
      ctx.fillStyle = colors.muted;
      ctx.fillText(`${ilMax.toFixed(1)}A`, padL - 5, ch2Top + 23);

      ctx.fillStyle = colors.cyan;
      ctx.fillText('Vrip', padL - 5, ch3Top + 11);
      ctx.fillStyle = colors.muted;
      ctx.fillText(`±${(ripScale * 1000).toFixed(0)}mV`, padL - 5, ch3Top + ch3H - 3);

      ctx.textAlign = 'center';
      const tsUs = Ts * 1e6;
      for (let k = 0; k <= 4; k++) {
        const x = padL + (plotW * k) / 4;
        ctx.fillText(`${((cycles * tsUs * k) / 4).toFixed(2)} µs`, x, ch3Top + ch3H + 15);
      }
    },
    [topology, vin, duty, sim, iout]
  );

  const rippleHealth = useMemo(() => {
    const r = sim.rippleRatio;
    if (sim.mode === 'DCM') {
      return {
        tone: 'cyan',
        text: `DCM 模式 (r = ${r.toFixed(2)}) · 轻载脉冲跳频/振铃，注意开关节点 EMI`
      };
    }
    if (r >= 0.2 && r <= 0.4) {
      return {
        tone: 'green',
        text: `纹波率 r = ${(r * 100).toFixed(1)}% · 处于 20%~40% 黄金设计区间`
      };
    }
    if (r < 0.2) {
      return {
        tone: 'amber',
        text: `纹波率 r = ${(r * 100).toFixed(1)}% · 电感偏大，体积与 DCR 损耗偏高`
      };
    }
    return {
      tone: 'amber',
      text: `纹波率 r = ${(r * 100).toFixed(1)}% · 纹波偏大，注意磁芯交流损耗与输出电容 RMS 电流`
    };
  }, [sim.mode, sim.rippleRatio]);

  return (
    <div className="space-y-4">
      {/* Topology & Mode Status */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setTopology('buck')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              topology === 'buck'
                ? 'bg-amber/15 border-amber text-amber'
                : 'bg-panel border-line text-muted hover:text-ink'
            }`}
          >
            Buck 降压转换器
          </button>
          <button
            type="button"
            onClick={() => setTopology('boost')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              topology === 'boost'
                ? 'bg-amber/15 border-amber text-amber'
                : 'bg-panel border-line text-muted hover:text-ink'
            }`}
          >
            Boost 升压转换器
          </button>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-mono font-semibold border ${
              sim.mode === 'CCM'
                ? 'bg-green/15 border-green/40 text-green'
                : sim.mode === 'BCM'
                  ? 'bg-amber/15 border-amber/40 text-amber'
                  : 'bg-cyan/15 border-cyan/40 text-cyan'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            {sim.mode} 模式
          </span>
        </div>
      </div>

      {/* Parameter Sliders */}
      <div
        className={`grid gap-x-4 gap-y-2.5 p-3 rounded-xl bg-panel border border-line ${
          compact ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
        }`}
      >
        <div>
          <div className="flex justify-between text-xs mb-0.5">
            <span className="text-muted">输入电压 Vin</span>
            <span className="font-mono text-ink font-semibold">{vin.toFixed(1)} V</span>
          </div>
          <input
            type="range"
            min={3}
            max={48}
            step={0.5}
            value={vin}
            onChange={(e) => setVin(Number(e.target.value))}
            className="hw-slider"
            aria-label="输入电压 Vin"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs mb-0.5">
            <span className="text-muted">占空比 D</span>
            <span className="font-mono text-amber font-semibold">
              {(duty * 100).toFixed(0)}% ({duty.toFixed(2)})
            </span>
          </div>
          <input
            type="range"
            min={0.05}
            max={0.9}
            step={0.01}
            value={duty}
            onChange={(e) => setDuty(Number(e.target.value))}
            className="hw-slider"
            aria-label="占空比 D"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs mb-0.5">
            <span className="text-muted">电感 L</span>
            <span className="font-mono text-green font-semibold">{lUh.toFixed(1)} µH</span>
          </div>
          <input
            type="range"
            min={1}
            max={100}
            step={0.5}
            value={lUh}
            onChange={(e) => setLUh(Number(e.target.value))}
            className="hw-slider"
            aria-label="电感 L"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs mb-0.5">
            <span className="text-muted">开关频率 fsw</span>
            <span className="font-mono text-ink font-semibold">{fswKhz} kHz</span>
          </div>
          <input
            type="range"
            min={50}
            max={2000}
            step={10}
            value={fswKhz}
            onChange={(e) => setFswKhz(Number(e.target.value))}
            className="hw-slider"
            aria-label="开关频率 fsw"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs mb-0.5">
            <span className="text-muted">负载电流 Iout</span>
            <span className="font-mono text-cyan font-semibold">{iout.toFixed(2)} A</span>
          </div>
          <input
            type="range"
            min={0.05}
            max={10}
            step={0.05}
            value={iout}
            onChange={(e) => setIout(Number(e.target.value))}
            className="hw-slider"
            aria-label="负载电流 Iout"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs mb-0.5">
            <span className="text-muted">输出电容 Cout</span>
            <span className="font-mono text-ink font-semibold">{coutUf.toFixed(1)} µF</span>
          </div>
          <input
            type="range"
            min={4.7}
            max={220}
            step={0.5}
            value={coutUf}
            onChange={(e) => setCoutUf(Number(e.target.value))}
            className="hw-slider"
            aria-label="输出电容 Cout"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs mb-0.5">
            <span className="text-muted">电容 ESR</span>
            <span className="font-mono text-ink font-semibold">{esrMohm} mΩ</span>
          </div>
          <input
            type="range"
            min={5}
            max={200}
            step={1}
            value={esrMohm}
            onChange={(e) => setEsrMohm(Number(e.target.value))}
            className="hw-slider"
            aria-label="电容 ESR"
          />
        </div>

        <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-surface border border-line">
          <span className="text-xs text-muted">临界电流 Icrit</span>
          <span className="font-mono text-xs font-semibold text-amber">
            {sim.iCrit.toFixed(2)} A
          </span>
        </div>
      </div>

      {/* Metrics Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
        <div className="p-2.5 rounded-lg bg-surface border border-line">
          <div className="text-[11px] text-muted">输出电压 Vout</div>
          <div className="font-mono text-sm font-semibold text-amber">
            {sim.vout.toFixed(2)} V
          </div>
        </div>
        <div className="p-2.5 rounded-lg bg-surface border border-line">
          <div className="text-[11px] text-muted">输出功率 Pout</div>
          <div className="font-mono text-sm font-semibold text-ink">
            {sim.pout.toFixed(1)} W
          </div>
        </div>
        <div className="p-2.5 rounded-lg bg-surface border border-line">
          <div className="text-[11px] text-muted">电感峰值 / 谷值</div>
          <div className="font-mono text-xs font-semibold text-green mt-0.5">
            {sim.iPeak.toFixed(2)}A / {sim.iValley.toFixed(2)}A
          </div>
        </div>
        <div className="p-2.5 rounded-lg bg-surface border border-line">
          <div className="text-[11px] text-muted">电感脉动 ΔIL</div>
          <div className="font-mono text-sm font-semibold text-green">
            {sim.deltaIL.toFixed(2)} A
          </div>
        </div>
        <div className="p-2.5 rounded-lg bg-surface border border-line">
          <div className="text-[11px] text-muted">总输出纹波 ΔVpp</div>
          <div className="font-mono text-sm font-semibold text-cyan">
            {sim.totalRippleMv.toFixed(1)} mV
          </div>
        </div>
        <div className="p-2.5 rounded-lg bg-surface border border-line">
          <div className="text-[11px] text-muted">ESR / 容性分量</div>
          <div className="font-mono text-xs font-semibold text-muted mt-0.5">
            {(sim.deltaVEsr * 1000).toFixed(1)} / {(sim.deltaVCap * 1000).toFixed(1)} mV
          </div>
        </div>
      </div>

      {/* Health Tip Banner */}
      <div
        className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs ${
          rippleHealth.tone === 'green'
            ? 'bg-green/10 border-green/30 text-green'
            : rippleHealth.tone === 'cyan'
              ? 'bg-cyan/10 border-cyan/30 text-cyan'
              : 'bg-amber/10 border-amber/30 text-amber'
        }`}
      >
        {rippleHealth.tone === 'green' ? (
          <CheckCircle2 className="w-4 h-4 shrink-0" />
        ) : rippleHealth.tone === 'cyan' ? (
          <Info className="w-4 h-4 shrink-0" />
        ) : (
          <AlertTriangle className="w-4 h-4 shrink-0" />
        )}
        <span>{rippleHealth.text}</span>
        {sim.mode === 'DCM' && (
          <span className="ml-auto font-mono text-[11px] hidden sm:inline">
            D1={duty.toFixed(2)} · D2={sim.d2.toFixed(2)} · D3={sim.d3.toFixed(2)}
          </span>
        )}
      </div>

      {/* Oscilloscope Canvas */}
      <div className="rounded-xl bg-surface border border-line p-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2 px-1">
          <span className="text-xs font-semibold text-ink">
            三通道数字示波器 (2 Switching Cycles)
          </span>
          <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono">
            <span className="text-amber">CH1 Vsw</span>
            <span className="text-green">CH2 IL</span>
            <span className="text-cyan">CH3 Vout(AC)</span>
          </div>
        </div>
        <div className="relative h-72 sm:h-80 w-full" ref={scopeCanvas.containerRef}>
          <canvas ref={scopeCanvas.canvasRef} className="block w-full h-full rounded" />
        </div>
      </div>
    </div>
  );
};
