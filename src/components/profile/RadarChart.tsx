import React, { useMemo } from 'react';
import { Compass, Sparkles, Target } from 'lucide-react';
import { STAGE_NODE_MAP } from '../../data/curriculum';
import { ALL_QUIZ_QUESTIONS } from '../../data/quizzes';
import { useAppStore } from '../../store/useAppStore';
import { computeRadarDimensions, type RadarDimension } from '../../utils/radar';

const RECOMMENDATIONS: Record<string, { tip: string; targetTab: 'roadmap' | 'quiz' | 'lab' }> = {
  components: {
    tip: '建议回到 L1 巩固电阻温漂、电容 SRF 与电感饱和曲线，结合 RC/RLC 仿真验证相位变化。',
    targetTab: 'roadmap'
  },
  analog: {
    tip: '建议精读 L2 运放非理想参数与 ADC 抗混叠采样章节，并完成阶段二专项测验。',
    targetTab: 'roadmap'
  },
  power: {
    tip: '建议打开实验室 Buck/Boost 仿真器观察 CCM/DCM 电感电流波形，并刷一遍 L3 电源题库。',
    targetTab: 'lab'
  },
  digital: {
    tip: '重点复盘 I2C 上拉计算与 SPI 信号完整性的示波器鲨鱼鳍/振铃波形判断。',
    targetTab: 'quiz'
  },
  'pcb-emc': {
    tip: '建议重点学习 L5 回流地平面分割禁忌、功率环路面积最小化与差分阻抗控制。',
    targetTab: 'roadmap'
  },
  debug: {
    tip: '建议在「实测排错与波形诊断」测验中多做故障排查与示波器接地夹纹波测试题。',
    targetTab: 'quiz'
  }
};

function polarPoint(cx: number, cy: number, radius: number, index: number): { x: number; y: number } {
  const angle = -Math.PI / 2 + (index * Math.PI) / 3;
  return {
    x: cx + radius * Math.cos(angle),
    y: cy + radius * Math.sin(angle)
  };
}

function buildPolygonPoints(cx: number, cy: number, radii: number[]): string {
  return radii
    .map((r, i) => {
      const pt = polarPoint(cx, cy, r, i);
      return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
    })
    .join(' ');
}

export const RadarChart: React.FC = () => {
  const nodeProgress = useAppStore((s) => s.nodeProgress);
  const quizAttempts = useAppStore((s) => s.quizAttempts);
  const setActiveTab = useAppStore((s) => s.setActiveTab);

  const dimensions = useMemo(
    () =>
      computeRadarDimensions(
        nodeProgress,
        quizAttempts,
        ALL_QUIZ_QUESTIONS,
        STAGE_NODE_MAP
      ),
    [nodeProgress, quizAttempts]
  );

  const weakest = useMemo<RadarDimension>(() => {
    return dimensions.reduce((min, cur) => (cur.score < min.score ? cur : min), dimensions[0]);
  }, [dimensions]);

  const avgScore = useMemo(() => {
    const total = dimensions.reduce((sum, d) => sum + d.score, 0);
    return Math.round(total / dimensions.length);
  }, [dimensions]);

  const cx = 170;
  const cy = 150;
  const maxRadius = 86;
  const rings = [0.25, 0.5, 0.75, 1];

  const dataRadii = dimensions.map((d) => Math.max(4, (d.score / 100) * maxRadius));
  const dataPointsStr = buildPolygonPoints(cx, cy, dataRadii);
  const weakRec = RECOMMENDATIONS[weakest.key] ?? RECOMMENDATIONS.components;

  return (
    <section className="rounded-xl bg-surface border border-line p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-ink flex items-center gap-2">
            <Compass className="w-4 h-4 text-amber" />
            <span>硬件工程师六维能力雷达</span>
          </h3>
          <p className="text-xs text-muted mt-0.5">
            综合课程节点掌握度 (45%) 与题库实测正确率 (55%) 动态计算
          </p>
        </div>

        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-panel border border-line text-xs">
          <span className="text-muted">综合战力</span>
          <span className="font-mono font-bold text-green">{avgScore}</span>
          <span className="text-muted font-mono">/ 100</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        {/* SVG Hexagonal Radar */}
        <div className="lg:col-span-5 flex items-center justify-center rounded-xl bg-panel/50 border border-line/70 p-2">
          <svg
            viewBox="0 0 340 300"
            className="w-full max-w-[340px] h-auto select-none"
            role="img"
            aria-label="六维硬件能力雷达图"
          >
            {/* Concentric Grid Polygons */}
            {rings.map((ratio) => {
              const r = maxRadius * ratio;
              const pts = buildPolygonPoints(cx, cy, Array(6).fill(r));
              return (
                <polygon
                  key={`ring-${ratio}`}
                  points={pts}
                  fill="none"
                  stroke="var(--line)"
                  strokeWidth={ratio === 1 ? 1.4 : 1}
                  strokeDasharray={ratio === 1 ? undefined : '3 3'}
                />
              );
            })}

            {/* Radial Axis Spokes */}
            {dimensions.map((dim, idx) => {
              const outer = polarPoint(cx, cy, maxRadius, idx);
              return (
                <line
                  key={`axis-${dim.key}`}
                  x1={cx}
                  y1={cy}
                  x2={outer.x}
                  y2={outer.y}
                  stroke="var(--line)"
                  strokeWidth={1}
                />
              );
            })}

            {/* Percentage Scale Labels along top spoke */}
            {rings.map((ratio) => (
              <text
                key={`scale-${ratio}`}
                x={cx + 4}
                y={cy - maxRadius * ratio + 3}
                fill="var(--muted)"
                fontSize="9"
                fontFamily="monospace"
              >
                {Math.round(ratio * 100)}
              </text>
            ))}

            {/* Data Area Polygon */}
            <polygon
              points={dataPointsStr}
              fill="var(--green)"
              fillOpacity={0.22}
              stroke="var(--green)"
              strokeWidth={2}
              strokeLinejoin="round"
            />

            {/* Vertex Score Dots */}
            {dimensions.map((dim, idx) => {
              const pt = polarPoint(cx, cy, dataRadii[idx], idx);
              const isWeakest = dim.key === weakest.key;
              return (
                <g key={`dot-${dim.key}`}>
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isWeakest ? 5 : 4}
                    fill={isWeakest ? 'var(--amber)' : 'var(--green)'}
                    stroke="var(--surface)"
                    strokeWidth={1.8}
                  />
                </g>
              );
            })}

            {/* Axis Labels + Scores */}
            {dimensions.map((dim, idx) => {
              const labelRadius = maxRadius + 22;
              const pt = polarPoint(cx, cy, labelRadius, idx);
              let textAnchor: 'start' | 'middle' | 'end' = 'middle';
              if (idx === 1 || idx === 2) textAnchor = 'start';
              if (idx === 4 || idx === 5) textAnchor = 'end';

              const yOffset = idx === 0 ? -4 : idx === 3 ? 10 : 0;

              return (
                <g key={`label-${dim.key}`}>
                  <text
                    x={pt.x}
                    y={pt.y + yOffset}
                    textAnchor={textAnchor}
                    fill="var(--ink)"
                    fontSize="11"
                    fontWeight="600"
                  >
                    {dim.label}
                  </text>
                  <text
                    x={pt.x}
                    y={pt.y + yOffset + 13}
                    textAnchor={textAnchor}
                    fill={dim.key === weakest.key ? 'var(--amber)' : 'var(--green)'}
                    fontSize="10"
                    fontFamily="monospace"
                    fontWeight="700"
                  >
                    {dim.score}%
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Breakdown Grid & Weakest Dimension Callout */}
        <div className="lg:col-span-7 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {dimensions.map((dim) => {
              const isWeakest = dim.key === weakest.key;
              return (
                <div
                  key={dim.key}
                  className={`rounded-lg p-3 border transition-colors ${
                    isWeakest
                      ? 'bg-amber/10 border-amber/50'
                      : 'bg-panel/60 border-line'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-ink flex items-center gap-1.5">
                      {dim.label}
                      {isWeakest && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-amber/20 text-amber">
                          短板
                        </span>
                      )}
                    </span>
                    <span
                      className={`font-mono text-sm font-bold ${
                        isWeakest ? 'text-amber' : 'text-green'
                      }`}
                    >
                      {dim.score}%
                    </span>
                  </div>

                  <div className="mt-2 h-1.5 w-full rounded-full bg-surface overflow-hidden border border-line/60">
                    <div
                      className={`h-full rounded-full ${
                        isWeakest ? 'bg-amber' : 'bg-green'
                      }`}
                      style={{ width: `${dim.score}%` }}
                    />
                  </div>

                  <div className="mt-1.5 flex items-center justify-between text-[11px] font-mono text-muted">
                    <span>课程 {dim.progressPct}%</span>
                    <span>
                      测验 {dim.quizPct !== null ? `${dim.quizPct}%` : '暂无记录'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="rounded-lg border border-amber/40 bg-amber/10 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-amber">
                <Target className="w-3.5 h-3.5" />
                <span>当前优先补强维度：{weakest.label} ({weakest.score}%)</span>
              </div>
              <p className="text-xs text-ink/90 leading-relaxed">{weakRec.tip}</p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab(weakRec.targetTab)}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-amber text-canvas text-xs font-semibold shrink-0 hover:opacity-90 transition-opacity"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>立即补强</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
