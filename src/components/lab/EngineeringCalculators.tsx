import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Cable,
  CheckCircle2,
  Flame,
  Lightbulb,
  Percent,
  Radio
} from 'lucide-react';
import type { CalcTabId } from '../../types';
import {
  findBestE24Divider,
  findNearestE24,
  formatResistance
} from '../../utils/e24';
import { MathBlock } from '../common/MathBlock';

interface EngineeringCalculatorsProps {
  activeSubTab?: CalcTabId;
  onChangeSubTab?: (tab: CalcTabId) => void;
  compact?: boolean;
}

const TABS: { id: CalcTabId; label: string; icon: React.ReactNode }[] = [
  { id: 'divider', label: '分压电阻', icon: <Percent className="w-3.5 h-3.5" /> },
  { id: 'pcb', label: 'PCB 线宽', icon: <Cable className="w-3.5 h-3.5" /> },
  { id: 'led', label: 'LED 限流', icon: <Lightbulb className="w-3.5 h-3.5" /> },
  { id: 'thermal', label: '热阻结温', icon: <Flame className="w-3.5 h-3.5" /> },
  { id: 'db', label: 'dB / dBm', icon: <Radio className="w-3.5 h-3.5" /> }
];

export const EngineeringCalculators: React.FC<EngineeringCalculatorsProps> = ({
  activeSubTab,
  onChangeSubTab,
  compact = false
}) => {
  const [internalTab, setInternalTab] = useState<CalcTabId>('divider');
  const currentTab = activeSubTab ?? internalTab;

  const selectTab = (tab: CalcTabId) => {
    setInternalTab(tab);
    onChangeSubTab?.(tab);
  };

  // 1. Divider State
  const [divVin, setDivVin] = useState<number>(12);
  const [divVout, setDivVout] = useState<number>(3.3);
  const [divTargetR2, setDivTargetR2] = useState<number>(10000);

  const dividerCandidates = useMemo(
    () => findBestE24Divider(divVin, divVout, divTargetR2),
    [divVin, divVout, divTargetR2]
  );

  // 2. PCB Trace Width State (IPC-2221)
  const [pcbCurrent, setPcbCurrent] = useState<number>(3.0);
  const [pcbOz, setPcbOz] = useState<0.5 | 1 | 2 | 3>(1);
  const [pcbDeltaT, setPcbDeltaT] = useState<number>(15);
  const [pcbLayer, setPcbLayer] = useState<'external' | 'internal'>('external');
  const [pcbLengthMm, setPcbLengthMm] = useState<number>(50);

  const pcbResult = useMemo(() => {
    const i = Math.max(0.01, pcbCurrent);
    const dt = Math.max(1, pcbDeltaT);
    const k = pcbLayer === 'external' ? 0.048 : 0.024;
    // IPC-2221: I = k * dT^0.44 * A^0.725 => A(mil^2) = (I / (k * dT^0.44))^(1/0.725)
    const areaMil2 = Math.pow(i / (k * Math.pow(dt, 0.44)), 1 / 0.725);
    const thicknessMil = pcbOz * 1.378; // 1 oz = 35 um ≈ 1.378 mil
    const widthMil = areaMil2 / thicknessMil;
    const widthMm = widthMil * 0.0254;

    // Copper resistivity at (25 + dt) °C
    const tempC = 25 + dt;
    const rho = 1.724e-8 * (1 + 0.00393 * (tempC - 20));
    const areaM2 = areaMil2 * 2.54e-5 * 2.54e-5;
    const lengthM = Math.max(0.1, pcbLengthMm) * 1e-3;
    const resOhms = (rho * lengthM) / areaM2;
    const vDropMv = i * resOhms * 1000;
    const pLossMw = i * i * resOhms * 1000;

    return {
      areaMil2,
      widthMil,
      widthMm,
      resMohm: resOhms * 1000,
      vDropMv,
      pLossMw
    };
  }, [pcbCurrent, pcbOz, pcbDeltaT, pcbLayer, pcbLengthMm]);

  // 3. LED Resistor State
  const [ledVin, setLedVin] = useState<number>(5);
  const [ledVf, setLedVf] = useState<number>(2.1);
  const [ledTargetIfMa, setLedTargetIfMa] = useState<number>(10);
  const [ledCount, setLedCount] = useState<number>(1);

  const ledResult = useMemo(() => {
    const headroom = ledVin - ledCount * ledVf;
    if (headroom <= 0 || ledTargetIfMa <= 0) {
      return { valid: false as const, headroom };
    }
    const idealOhms = headroom / (ledTargetIfMa / 1000);
    const nearest = findNearestE24(idealOhms);
    const actualIfMa = (headroom / nearest.ohms) * 1000;
    const pMw = Math.pow(actualIfMa / 1000, 2) * nearest.ohms * 1000;
    // 2x power derating recommendation
    const reqRatedMw = pMw * 2;
    let smdPackage = '0402 (62.5 mW)';
    if (reqRatedMw > 250) smdPackage = '2512 或插件电阻 (> 0.5 W)';
    else if (reqRatedMw > 125) smdPackage = '1206 (250 mW)';
    else if (reqRatedMw > 100) smdPackage = '0805 (125 mW)';
    else if (reqRatedMw > 62.5) smdPackage = '0603 (100 mW)';

    return {
      valid: true as const,
      headroom,
      idealOhms,
      e24Ohms: nearest.ohms,
      errorPct: nearest.errorPct,
      actualIfMa,
      pMw,
      smdPackage
    };
  }, [ledVin, ledVf, ledTargetIfMa, ledCount]);

  // 4. Thermal State
  const [thermPd, setThermPd] = useState<number>(2.5);
  const [thermTa, setThermTa] = useState<number>(40);
  const [thermTjMax, setThermTjMax] = useState<number>(125);
  const [thermMode, setThermMode] = useState<'simple' | 'heatsink'>('simple');
  const [rThetaJa, setRThetaJa] = useState<number>(28);
  const [rThetaJc, setRThetaJc] = useState<number>(2.5);
  const [rThetaCs, setRThetaCs] = useState<number>(0.8);
  const [rThetaSa, setRThetaSa] = useState<number>(12);

  const thermalResult = useMemo(() => {
    const rTotal =
      thermMode === 'simple'
        ? Math.max(0.1, rThetaJa)
        : Math.max(0.1, rThetaJc + rThetaCs + rThetaSa);
    const tj = thermTa + thermPd * rTotal;
    const margin = thermTjMax - tj;
    const pdMax = Math.max(0, (thermTjMax - thermTa) / rTotal);
    const usagePct = clampVal((tj - thermTa) / Math.max(1, thermTjMax - thermTa), 0, 1.5) * 100;
    return { rTotal, tj, margin, pdMax, usagePct };
  }, [thermPd, thermTa, thermTjMax, thermMode, rThetaJa, rThetaJc, rThetaCs, rThetaSa]);

  // 5. dB / dBm Bidirectional State
  const [dbVal, setDbVal] = useState<string>('6.02');
  const [vRatio, setVRatio] = useState<string>('2.000');
  const [pRatio, setPRatio] = useState<string>('4.000');
  const [dbmVal, setDbmVal] = useState<string>('10.00');
  const [mwVal, setMwVal] = useState<string>('10.00');

  const updateFromDb = (raw: string) => {
    setDbVal(raw);
    const d = parseFloat(raw);
    if (Number.isFinite(d)) {
      setVRatio(Math.pow(10, d / 20).toFixed(4));
      setPRatio(Math.pow(10, d / 10).toFixed(4));
    }
  };
  const updateFromVRatio = (raw: string) => {
    setVRatio(raw);
    const v = parseFloat(raw);
    if (Number.isFinite(v) && v > 0) {
      const d = 20 * Math.log10(v);
      setDbVal(d.toFixed(3));
      setPRatio((v * v).toFixed(4));
    }
  };
  const updateFromPRatio = (raw: string) => {
    setPRatio(raw);
    const p = parseFloat(raw);
    if (Number.isFinite(p) && p > 0) {
      const d = 10 * Math.log10(p);
      setDbVal(d.toFixed(3));
      setVRatio(Math.sqrt(p).toFixed(4));
    }
  };
  const updateFromDbm = (raw: string) => {
    setDbmVal(raw);
    const d = parseFloat(raw);
    if (Number.isFinite(d)) {
      setMwVal(Math.pow(10, d / 10).toPrecision(4));
    }
  };
  const updateFromMw = (raw: string) => {
    setMwVal(raw);
    const mw = parseFloat(raw);
    if (Number.isFinite(mw) && mw > 0) {
      setDbmVal((10 * Math.log10(mw)).toFixed(3));
    }
  };

  const rfDerived = useMemo(() => {
    const mw = parseFloat(mwVal);
    if (!Number.isFinite(mw) || mw <= 0) return { vrms: '-', vpp: '-' };
    const pWatts = mw * 1e-3;
    const vrms = Math.sqrt(pWatts * 50);
    const vpp = vrms * 2 * Math.SQRT2;
    return {
      vrms: vrms >= 1 ? `${vrms.toFixed(3)} V` : `${(vrms * 1000).toFixed(1)} mV`,
      vpp: vpp >= 1 ? `${vpp.toFixed(3)} V` : `${(vpp * 1000).toFixed(1)} mV`
    };
  }, [mwVal]);

  return (
    <div className="space-y-4">
      {/* Sub-Tabs */}
      <div className="flex flex-wrap gap-1.5">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => selectTab(t.id)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              currentTab === t.id
                ? 'bg-amber/15 border-amber text-amber'
                : 'bg-panel border-line text-muted hover:text-ink'
            }`}
          >
            {t.icon}
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {/* TAB 1: E24 Voltage Divider */}
      {currentTab === 'divider' && (
        <div className="space-y-4">
          <div className="p-3 rounded-xl bg-panel border border-line grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block text-xs">
              <span className="text-muted block mb-1">输入电压 Vin (V)</span>
              <input
                type="number"
                step="0.1"
                min="0.5"
                value={divVin}
                onChange={(e) => setDivVin(Number(e.target.value))}
                className="w-full px-2.5 py-1.5 rounded-lg bg-surface border border-line font-mono text-sm text-ink focus:outline-none focus:border-amber"
              />
            </label>
            <label className="block text-xs">
              <span className="text-muted block mb-1">目标输出 Vout (V)</span>
              <input
                type="number"
                step="0.05"
                min="0.1"
                value={divVout}
                onChange={(e) => setDivVout(Number(e.target.value))}
                className="w-full px-2.5 py-1.5 rounded-lg bg-surface border border-line font-mono text-sm text-amber focus:outline-none focus:border-amber"
              />
            </label>
            <label className="block text-xs">
              <span className="text-muted block mb-1">下臂目标 R2 (Ω)</span>
              <input
                type="number"
                step="100"
                min="10"
                value={divTargetR2}
                onChange={(e) => setDivTargetR2(Number(e.target.value))}
                className="w-full px-2.5 py-1.5 rounded-lg bg-surface border border-line font-mono text-sm text-cyan focus:outline-none focus:border-amber"
              />
            </label>
          </div>

          <MathBlock
            tex={String.raw`V_{\text{out}} = V_{\text{in}} \cdot \frac{R_2}{R_1 + R_2}, \quad R_{\text{th}} = R_1 \parallel R_2`}
            className="text-xs bg-surface border border-line rounded-lg px-3 py-1"
          />

          {dividerCandidates.length === 0 ? (
            <div className="p-3 rounded-lg bg-red/10 border border-red/30 text-red text-xs">
              请确保 0 &lt; Vout &lt; Vin，以便电阻分压网络有解。
            </div>
          ) : (
            <div className="space-y-2">
              {dividerCandidates.map((cand, idx) => (
                <div
                  key={`${cand.r1}-${cand.r2}`}
                  className={`p-3 rounded-xl border bg-surface flex flex-wrap items-center justify-between gap-3 ${
                    idx === 0 ? 'border-green/50' : 'border-line'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`px-2 py-0.5 rounded text-[11px] font-mono font-semibold ${
                        idx === 0
                          ? 'bg-green/15 text-green'
                          : 'bg-panel text-muted'
                      }`}
                    >
                      #{idx + 1} E24
                    </span>
                    <div className="font-mono text-sm text-ink">
                      R1 = <span className="text-amber font-semibold">{formatResistance(cand.r1)}</span>
                      <span className="mx-2 text-muted">/</span>
                      R2 = <span className="text-cyan font-semibold">{formatResistance(cand.r2)}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono w-full sm:w-auto">
                    <div>
                      <span className="text-muted block text-[10px]">实际 Vout</span>
                      <span className="text-ink font-semibold">
                        {cand.actualVout.toFixed(3)} V
                      </span>
                    </div>
                    <div>
                      <span className="text-muted block text-[10px]">误差</span>
                      <span
                        className={
                          Math.abs(cand.errorPct) <= 1 ? 'text-green' : 'text-amber'
                        }
                      >
                        {cand.errorPct >= 0 ? '+' : ''}
                        {cand.errorPct.toFixed(2)}%
                      </span>
                    </div>
                    <div>
                      <span className="text-muted block text-[10px]">静态电流 / 功耗</span>
                      <span className="text-ink">
                        {cand.currentMa.toFixed(3)}mA / {(cand.pR1Mw + cand.pR2Mw).toFixed(2)}mW
                      </span>
                    </div>
                    <div>
                      <span className="text-muted block text-[10px]">戴维南阻抗</span>
                      <span className="text-cyan">{formatResistance(cand.rThevenin)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: IPC-2221 PCB Trace Width */}
      {currentTab === 'pcb' && (
        <div className="space-y-4">
          <div
            className={`p-3 rounded-xl bg-panel border border-line grid gap-3 ${
              compact ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 sm:grid-cols-3 lg:grid-cols-5'
            }`}
          >
            <label className="block text-xs">
              <span className="text-muted block mb-1">负载电流 I (A)</span>
              <input
                type="number"
                step="0.1"
                min="0.05"
                value={pcbCurrent}
                onChange={(e) => setPcbCurrent(Number(e.target.value))}
                className="w-full px-2.5 py-1.5 rounded-lg bg-surface border border-line font-mono text-sm text-amber"
              />
            </label>

            <label className="block text-xs">
              <span className="text-muted block mb-1">铜箔厚度 (oz)</span>
              <select
                value={pcbOz}
                onChange={(e) => setPcbOz(Number(e.target.value) as 0.5 | 1 | 2 | 3)}
                className="w-full px-2.5 py-1.5 rounded-lg bg-surface border border-line font-mono text-sm text-ink"
              >
                <option value={0.5}>0.5 oz (17.5 µm)</option>
                <option value={1}>1 oz (35 µm)</option>
                <option value={2}>2 oz (70 µm)</option>
                <option value={3}>3 oz (105 µm)</option>
              </select>
            </label>

            <label className="block text-xs">
              <span className="text-muted block mb-1">允许温升 ΔT (°C)</span>
              <input
                type="number"
                step="1"
                min="1"
                max="100"
                value={pcbDeltaT}
                onChange={(e) => setPcbDeltaT(Number(e.target.value))}
                className="w-full px-2.5 py-1.5 rounded-lg bg-surface border border-line font-mono text-sm text-ink"
              />
            </label>

            <div className="text-xs">
              <span className="text-muted block mb-1">走线位置</span>
              <div className="grid grid-cols-2 gap-1">
                <button
                  type="button"
                  onClick={() => setPcbLayer('external')}
                  className={`py-1.5 rounded-lg border font-medium ${
                    pcbLayer === 'external'
                      ? 'bg-amber/15 border-amber text-amber'
                      : 'bg-surface border-line text-muted'
                  }`}
                >
                  外层
                </button>
                <button
                  type="button"
                  onClick={() => setPcbLayer('internal')}
                  className={`py-1.5 rounded-lg border font-medium ${
                    pcbLayer === 'internal'
                      ? 'bg-amber/15 border-amber text-amber'
                      : 'bg-surface border-line text-muted'
                  }`}
                >
                  内层
                </button>
              </div>
            </div>

            <label className="block text-xs">
              <span className="text-muted block mb-1">走线长度 (mm)</span>
              <input
                type="number"
                step="5"
                min="1"
                value={pcbLengthMm}
                onChange={(e) => setPcbLengthMm(Number(e.target.value))}
                className="w-full px-2.5 py-1.5 rounded-lg bg-surface border border-line font-mono text-sm text-cyan"
              />
            </label>
          </div>

          <MathBlock
            tex={String.raw`I = k \cdot \Delta T^{0.44} \cdot A^{0.725}, \quad k_{\text{ext}}=0.048,\; k_{\text{int}}=0.024`}
            className="text-xs bg-surface border border-line rounded-lg px-3 py-1"
          />

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="p-3 rounded-xl bg-surface border border-amber/40">
              <div className="text-[11px] text-muted">最小走线宽度</div>
              <div className="font-mono text-base font-bold text-amber mt-0.5">
                {pcbResult.widthMil.toFixed(1)} mil
              </div>
              <div className="font-mono text-xs text-ink">
                ({pcbResult.widthMm.toFixed(2)} mm)
              </div>
            </div>

            <div className="p-3 rounded-xl bg-surface border border-line">
              <div className="text-[11px] text-muted">走线直流电阻</div>
              <div className="font-mono text-base font-bold text-ink mt-0.5">
                {pcbResult.resMohm.toFixed(2)} mΩ
              </div>
              <div className="font-mono text-[11px] text-muted">
                截面 {pcbResult.areaMil2.toFixed(0)} mil²
              </div>
            </div>

            <div className="p-3 rounded-xl bg-surface border border-line">
              <div className="text-[11px] text-muted">压降 ΔV</div>
              <div className="font-mono text-base font-bold text-cyan mt-0.5">
                {pcbResult.vDropMv.toFixed(1)} mV
              </div>
            </div>

            <div className="p-3 rounded-xl bg-surface border border-line">
              <div className="text-[11px] text-muted">铜箔焦耳热损耗</div>
              <div className="font-mono text-base font-bold text-green mt-0.5">
                {pcbResult.pLossMw.toFixed(1)} mW
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: LED Current-Limiting Resistor */}
      {currentTab === 'led' && (
        <div className="space-y-4">
          <div className="p-3 rounded-xl bg-panel border border-line grid grid-cols-2 sm:grid-cols-4 gap-3">
            <label className="block text-xs">
              <span className="text-muted block mb-1">电源电压 Vin (V)</span>
              <input
                type="number"
                step="0.1"
                min="0.5"
                value={ledVin}
                onChange={(e) => setLedVin(Number(e.target.value))}
                className="w-full px-2.5 py-1.5 rounded-lg bg-surface border border-line font-mono text-sm text-ink"
              />
            </label>
            <label className="block text-xs">
              <span className="text-muted block mb-1">单颗正向压降 Vf (V)</span>
              <input
                type="number"
                step="0.1"
                min="0.5"
                value={ledVf}
                onChange={(e) => setLedVf(Number(e.target.value))}
                className="w-full px-2.5 py-1.5 rounded-lg bg-surface border border-line font-mono text-sm text-amber"
              />
            </label>
            <label className="block text-xs">
              <span className="text-muted block mb-1">目标电流 If (mA)</span>
              <input
                type="number"
                step="1"
                min="0.5"
                value={ledTargetIfMa}
                onChange={(e) => setLedTargetIfMa(Number(e.target.value))}
                className="w-full px-2.5 py-1.5 rounded-lg bg-surface border border-line font-mono text-sm text-cyan"
              />
            </label>
            <label className="block text-xs">
              <span className="text-muted block mb-1">串联颗数 N</span>
              <input
                type="number"
                step="1"
                min="1"
                max="20"
                value={ledCount}
                onChange={(e) => setLedCount(Math.max(1, Math.round(Number(e.target.value))))}
                className="w-full px-2.5 py-1.5 rounded-lg bg-surface border border-line font-mono text-sm text-ink"
              />
            </label>
          </div>

          {!ledResult.valid ? (
            <div className="p-3 rounded-lg bg-red/10 border border-red/30 text-red text-xs">
              电源电压不足！Vin ({ledVin}V) 必须大于 N × Vf ({(ledCount * ledVf).toFixed(1)}V)。
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              <div className="p-3 rounded-xl bg-surface border border-line">
                <div className="text-[11px] text-muted">理论阻值 R</div>
                <div className="font-mono text-sm font-semibold text-ink mt-0.5">
                  {formatResistance(ledResult.idealOhms)}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-surface border border-amber/40">
                <div className="text-[11px] text-muted">推荐 E24 标称值</div>
                <div className="font-mono text-sm font-bold text-amber mt-0.5">
                  {formatResistance(ledResult.e24Ohms)}
                </div>
                <div className="text-[10px] font-mono text-muted">
                  偏差 {ledResult.errorPct >= 0 ? '+' : ''}
                  {ledResult.errorPct.toFixed(1)}%
                </div>
              </div>
              <div className="p-3 rounded-xl bg-surface border border-line">
                <div className="text-[11px] text-muted">实际电流 If</div>
                <div className="font-mono text-sm font-semibold text-cyan mt-0.5">
                  {ledResult.actualIfMa.toFixed(2)} mA
                </div>
              </div>
              <div className="p-3 rounded-xl bg-surface border border-line">
                <div className="text-[11px] text-muted">电阻功耗 Pr</div>
                <div className="font-mono text-sm font-semibold text-green mt-0.5">
                  {ledResult.pMw.toFixed(1)} mW
                </div>
              </div>
              <div className="p-3 rounded-xl bg-surface border border-line col-span-2 sm:col-span-1">
                <div className="text-[11px] text-muted">推荐封装 (2×降额)</div>
                <div className="font-mono text-xs font-semibold text-ink mt-1">
                  {ledResult.smdPackage}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: Thermal Resistance & Tj */}
      {currentTab === 'thermal' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setThermMode('simple')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
                thermMode === 'simple'
                  ? 'bg-amber/15 border-amber text-amber'
                  : 'bg-panel border-line text-muted'
              }`}
            >
              无散热片 (RθJA 简化模型)
            </button>
            <button
              type="button"
              onClick={() => setThermMode('heatsink')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
                thermMode === 'heatsink'
                  ? 'bg-amber/15 border-amber text-amber'
                  : 'bg-panel border-line text-muted'
              }`}
            >
              带散热片 (RθJC + RθCS + RθSA)
            </button>
          </div>

          <div className="p-3 rounded-xl bg-panel border border-line grid grid-cols-2 sm:grid-cols-3 gap-3">
            <label className="block text-xs">
              <span className="text-muted block mb-1">器件耗散功率 Pd (W)</span>
              <input
                type="number"
                step="0.1"
                min="0"
                value={thermPd}
                onChange={(e) => setThermPd(Number(e.target.value))}
                className="w-full px-2.5 py-1.5 rounded-lg bg-surface border border-line font-mono text-sm text-amber"
              />
            </label>
            <label className="block text-xs">
              <span className="text-muted block mb-1">环境温度 Ta (°C)</span>
              <input
                type="number"
                step="1"
                value={thermTa}
                onChange={(e) => setThermTa(Number(e.target.value))}
                className="w-full px-2.5 py-1.5 rounded-lg bg-surface border border-line font-mono text-sm text-ink"
              />
            </label>
            <label className="block text-xs col-span-2 sm:col-span-1">
              <span className="text-muted block mb-1">最大允许结温 Tj,max (°C)</span>
              <input
                type="number"
                step="5"
                value={thermTjMax}
                onChange={(e) => setThermTjMax(Number(e.target.value))}
                className="w-full px-2.5 py-1.5 rounded-lg bg-surface border border-line font-mono text-sm text-red"
              />
            </label>

            {thermMode === 'simple' ? (
              <label className="block text-xs col-span-2 sm:col-span-3">
                <span className="text-muted block mb-1">结到环境热阻 RθJA (°C/W)</span>
                <input
                  type="number"
                  step="0.5"
                  min="0.1"
                  value={rThetaJa}
                  onChange={(e) => setRThetaJa(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-surface border border-line font-mono text-sm text-cyan"
                />
              </label>
            ) : (
              <>
                <label className="block text-xs">
                  <span className="text-muted block mb-1">RθJC 结-壳 (°C/W)</span>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    value={rThetaJc}
                    onChange={(e) => setRThetaJc(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-surface border border-line font-mono text-sm text-cyan"
                  />
                </label>
                <label className="block text-xs">
                  <span className="text-muted block mb-1">RθCS 导热垫 (°C/W)</span>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    value={rThetaCs}
                    onChange={(e) => setRThetaCs(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-surface border border-line font-mono text-sm text-cyan"
                  />
                </label>
                <label className="block text-xs col-span-2 sm:col-span-1">
                  <span className="text-muted block mb-1">RθSA 散热器 (°C/W)</span>
                  <input
                    type="number"
                    step="0.5"
                    min="0.1"
                    value={rThetaSa}
                    onChange={(e) => setRThetaSa(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-surface border border-line font-mono text-sm text-cyan"
                  />
                </label>
              </>
            )}
          </div>

          <MathBlock
            tex={String.raw`T_j = T_a + P_d \cdot R_{\theta,\text{total}}`}
            className="text-xs bg-surface border border-line rounded-lg px-3 py-1"
          />

          <div className="p-3.5 rounded-xl bg-surface border border-line space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <div className="text-[11px] text-muted">总热阻 Rθ,total</div>
                <div className="font-mono text-sm font-semibold text-ink">
                  {thermalResult.rTotal.toFixed(1)} °C/W
                </div>
              </div>
              <div>
                <div className="text-[11px] text-muted">计算结温 Tj</div>
                <div
                  className={`font-mono text-base font-bold ${
                    thermalResult.margin < 0
                      ? 'text-red'
                      : thermalResult.margin < 20
                        ? 'text-amber'
                        : 'text-green'
                  }`}
                >
                  {thermalResult.tj.toFixed(1)} °C
                </div>
              </div>
              <div>
                <div className="text-[11px] text-muted">安全裕量</div>
                <div className="font-mono text-sm font-semibold text-ink">
                  {thermalResult.margin >= 0 ? '+' : ''}
                  {thermalResult.margin.toFixed(1)} °C
                </div>
              </div>
              <div>
                <div className="text-[11px] text-muted">极限允许功耗</div>
                <div className="font-mono text-sm font-semibold text-cyan">
                  {thermalResult.pdMax.toFixed(2)} W
                </div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-[11px] mb-1">
                <span className="text-muted">热余量占用率</span>
                <span className="font-mono text-ink">
                  {thermalResult.usagePct.toFixed(0)}%
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-panel overflow-hidden border border-line">
                <div
                  className={`h-full transition-all ${
                    thermalResult.usagePct >= 100
                      ? 'bg-red'
                      : thermalResult.usagePct >= 75
                        ? 'bg-amber'
                        : 'bg-green'
                  }`}
                  style={{ width: `${Math.min(100, thermalResult.usagePct)}%` }}
                />
              </div>
              <div className="flex items-center gap-1.5 text-xs mt-2">
                {thermalResult.margin < 0 ? (
                  <span className="inline-flex items-center gap-1 text-red">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    过温风险！超过最大允许结温，请降低功耗或加装更大散热片。
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-green">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    热设计安全（工程上建议留出 ≥ 20°C 结温降额裕量）。
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: dB / dBm Bidirectional Converter */}
      {currentTab === 'db' && (
        <div className="space-y-4">
          <div className="p-3.5 rounded-xl bg-surface border border-line space-y-3">
            <div className="text-xs font-semibold text-ink">
              相对增益双向换算 (dB ↔ 电压比 V2/V1 ↔ 功率比 P2/P1)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="block text-xs">
                <span className="text-muted block mb-1">增益 (dB)</span>
                <input
                  type="number"
                  step="0.5"
                  value={dbVal}
                  onChange={(e) => updateFromDb(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-panel border border-line font-mono text-sm text-amber"
                />
              </label>
              <label className="block text-xs">
                <span className="text-muted block mb-1">电压增益 Av (V2 / V1)</span>
                <input
                  type="number"
                  step="0.1"
                  min="0.0001"
                  value={vRatio}
                  onChange={(e) => updateFromVRatio(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-panel border border-line font-mono text-sm text-green"
                />
              </label>
              <label className="block text-xs">
                <span className="text-muted block mb-1">功率增益 Ap (P2 / P1)</span>
                <input
                  type="number"
                  step="0.1"
                  min="0.0001"
                  value={pRatio}
                  onChange={(e) => updateFromPRatio(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-panel border border-line font-mono text-sm text-cyan"
                />
              </label>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[-20, -6, -3, 0, 3, 6, 20, 40].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => updateFromDb(String(v))}
                  className="px-2 py-0.5 rounded border border-line bg-panel text-[11px] font-mono text-muted hover:text-amber"
                >
                  {v > 0 ? `+${v}` : v} dB
                </button>
              ))}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-surface border border-line space-y-3">
            <div className="text-xs font-semibold text-ink">
              绝对功率双向换算 (dBm ↔ mW · 50 Ω 系统)
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <label className="block text-xs">
                <span className="text-muted block mb-1">功率电平 (dBm)</span>
                <input
                  type="number"
                  step="1"
                  value={dbmVal}
                  onChange={(e) => updateFromDbm(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-panel border border-line font-mono text-sm text-amber"
                />
              </label>
              <label className="block text-xs">
                <span className="text-muted block mb-1">功率 P (mW)</span>
                <input
                  type="number"
                  step="1"
                  min="0.000001"
                  value={mwVal}
                  onChange={(e) => updateFromMw(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-panel border border-line font-mono text-sm text-green"
                />
              </label>
              <div className="p-2 rounded-lg bg-panel border border-line">
                <span className="text-[10px] text-muted block">50Ω Vrms</span>
                <span className="font-mono text-sm font-semibold text-cyan">
                  {rfDerived.vrms}
                </span>
              </div>
              <div className="p-2 rounded-lg bg-panel border border-line">
                <span className="text-[10px] text-muted block">50Ω Vpp (正弦)</span>
                <span className="font-mono text-sm font-semibold text-ink">
                  {rfDerived.vpp}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

function clampVal(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}
