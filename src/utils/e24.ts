const E24_MANTISSAS = [
  1.0, 1.1, 1.2, 1.3, 1.5, 1.6, 1.8, 2.0, 2.2, 2.4, 2.7, 3.0,
  3.3, 3.6, 3.9, 4.3, 4.7, 5.1, 5.6, 6.2, 6.8, 7.5, 8.2, 9.1
];

export const E24_RESISTORS_OHMS: number[] = (() => {
  const values: number[] = [];
  for (let exp = 1; exp <= 6; exp++) {
    const scale = Math.pow(10, exp);
    for (const m of E24_MANTISSAS) {
      const val = Math.round(m * scale * 10) / 10;
      if (val <= 1_000_000) {
        values.push(val);
      }
    }
  }
  values.push(1_000_000);
  return Array.from(new Set(values)).sort((a, b) => a - b);
})();

export interface E24NearestResult {
  ohms: number;
  errorPct: number;
}

export function findNearestE24(targetOhms: number): E24NearestResult {
  if (!Number.isFinite(targetOhms) || targetOhms <= 0) {
    return { ohms: 10, errorPct: 0 };
  }
  let best = E24_RESISTORS_OHMS[0];
  let bestDiff = Math.abs(targetOhms - best);
  for (const val of E24_RESISTORS_OHMS) {
    const diff = Math.abs(targetOhms - val);
    if (diff < bestDiff) {
      bestDiff = diff;
      best = val;
    }
  }
  return {
    ohms: best,
    errorPct: ((best - targetOhms) / targetOhms) * 100
  };
}

export interface DividerCandidate {
  r1: number;
  r2: number;
  actualVout: number;
  errorPct: number;
  currentMa: number;
  pR1Mw: number;
  pR2Mw: number;
  rThevenin: number;
}

export function findBestE24Divider(
  vin: number,
  vout: number,
  targetR2Ohms?: number
): DividerCandidate[] {
  if (vin <= 0 || vout <= 0 || vout >= vin) {
    return [];
  }
  const desiredRatio = vout / vin; // R2 / (R1 + R2)
  const candidates: DividerCandidate[] = [];

  const r2Pool =
    targetR2Ohms && targetR2Ohms > 0
      ? E24_RESISTORS_OHMS.filter(
          (v) => v >= targetR2Ohms * 0.25 && v <= targetR2Ohms * 4
        )
      : E24_RESISTORS_OHMS.filter((v) => v >= 1000 && v <= 100_000);

  const activeR2Pool = r2Pool.length > 0 ? r2Pool : E24_RESISTORS_OHMS;

  for (const r2 of activeR2Pool) {
    const idealR1 = r2 * (1 / desiredRatio - 1);
    const nearestR1 = findNearestE24(idealR1).ohms;
    const actualVout = vin * (r2 / (nearestR1 + r2));
    const errorPct = ((actualVout - vout) / vout) * 100;
    const currentA = vin / (nearestR1 + r2);
    candidates.push({
      r1: nearestR1,
      r2,
      actualVout,
      errorPct,
      currentMa: currentA * 1000,
      pR1Mw: currentA * currentA * nearestR1 * 1000,
      pR2Mw: currentA * currentA * r2 * 1000,
      rThevenin: (nearestR1 * r2) / (nearestR1 + r2)
    });
  }

  // Deduplicate identical (r1, r2) pairs and sort by smallest absolute error, then proximity to targetR2Ohms
  const seen = new Set<string>();
  const unique = candidates.filter((c) => {
    const key = `${c.r1}-${c.r2}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  unique.sort((a, b) => {
    const errDiff = Math.abs(a.errorPct) - Math.abs(b.errorPct);
    if (Math.abs(errDiff) > 0.05) return errDiff;
    if (targetR2Ohms && targetR2Ohms > 0) {
      return Math.abs(a.r2 - targetR2Ohms) - Math.abs(b.r2 - targetR2Ohms);
    }
    return a.currentMa - b.currentMa;
  });

  return unique.slice(0, 3);
}

export function formatResistance(ohms: number): string {
  if (!Number.isFinite(ohms)) return '-';
  if (ohms >= 1_000_000) return `${(ohms / 1_000_000).toFixed(2).replace(/\.?0+$/, '')} MΩ`;
  if (ohms >= 1_000) return `${(ohms / 1_000).toFixed(2).replace(/\.?0+$/, '')} kΩ`;
  return `${ohms.toFixed(1).replace(/\.0$/, '')} Ω`;
}

export function formatCapacitance(farads: number): string {
  if (!Number.isFinite(farads) || farads <= 0) return '-';
  if (farads >= 1e-3) return `${(farads * 1e3).toFixed(2).replace(/\.?0+$/, '')} mF`;
  if (farads >= 1e-6) return `${(farads * 1e6).toFixed(2).replace(/\.?0+$/, '')} µF`;
  if (farads >= 1e-9) return `${(farads * 1e9).toFixed(2).replace(/\.?0+$/, '')} nF`;
  return `${(farads * 1e12).toFixed(1).replace(/\.0$/, '')} pF`;
}

export function formatInductance(henries: number): string {
  if (!Number.isFinite(henries) || henries <= 0) return '-';
  if (henries >= 1) return `${henries.toFixed(2).replace(/\.?0+$/, '')} H`;
  if (henries >= 1e-3) return `${(henries * 1e3).toFixed(2).replace(/\.?0+$/, '')} mH`;
  if (henries >= 1e-6) return `${(henries * 1e6).toFixed(2).replace(/\.?0+$/, '')} µH`;
  return `${(henries * 1e9).toFixed(1).replace(/\.0$/, '')} nH`;
}

export function formatFrequency(hz: number): string {
  if (!Number.isFinite(hz) || hz <= 0) return '-';
  if (hz >= 1e6) return `${(hz / 1e6).toFixed(2).replace(/\.?0+$/, '')} MHz`;
  if (hz >= 1e3) return `${(hz / 1e3).toFixed(2).replace(/\.?0+$/, '')} kHz`;
  return `${hz.toFixed(1).replace(/\.0$/, '')} Hz`;
}
