import { KnowledgeNode, StageMeta } from '../../types';

export const STAGE_1_META: StageMeta = {
  id: 'stage-1',
  code: 'L1',
  title: '元器件物理本质与非理想特性',
  subtitle: '撕掉理想符号面具，直面寄生参数与边界退化',
  description:
    '从电阻、电容、电感、二极管到晶体管，剖析温度漂移、直流偏置降额、磁芯饱和、反向恢复与米勒平台等真实物理限制，建立器件选型与热设计的底层工程直觉。',
  color: '#F59E0B',
  nodeIds: [
    's1-resistor',
    's1-capacitor',
    's1-inductor',
    's1-diode',
    's1-transistor',
  ],
};

export const STAGE_1_NODES: KnowledgeNode[] = [
  {
    id: 's1-resistor',
    stageId: 'stage-1',
    order: 1,
    title: '电阻：精度的敌人、温度漂移与高频寄生',
    subtitle: 'Tolerance · TCR · 工艺噪声 · 70°C 降额曲线 · 寄生电感/电容',
    difficulty: 2,
    estimatedMinutes: 35,
    prerequisites: [],
    tags: ['TCR', '厚膜/薄膜', '功率降额', '寄生参数', '电流噪声'],
    intuition:
      '电阻并非纯粹的“障碍物”，而是一条铺在陶瓷基片上的微观金属或氧化物跑道：温度升高会剧烈改变晶格散射概率（TCR），超过 70°C 散热瓶颈后必须线性削减额定功率，厚膜颗粒间的跳跃导电还会制造低频 1/f 过剩噪声，螺旋修调槽与端电极在高频下更会化身微小的电感与电容。',
    principles: [
      {
        heading: '1. 标称精度、温漂（TCR）与长期漂移的叠加误差',
        body: '工程中只看 25°C 下的标称容差（如 ±1% 或 ±0.1%）极易误判总误差。电阻温度系数（TCR，单位 ppm/°C）描述电阻随温度偏离 25°C 基准的线性/非线性变化率；此外还有焊接热冲击（±0.05%~±0.5%）、潮湿负载寿命漂移与自热效应（ΔT = P · Rθ）。精密分压比设计时，应优先选用同封装、同批次阵列电阻或低温漂薄膜电阻以实现温度追踪（Tracking TCR）。',
        keyPoints: [
          '100 ppm/°C 的厚膜电阻在 ΔT = 60°C 时仅温漂就产生 0.6%（6000 ppm）误差，远超 0.1% 标称精度。',
          '分压网络中两颗独立电阻若温升不同（如上管功耗大），即使同标号也会产生比例失配。',
          '低阻值采样电阻（<100 mΩ）的铜焊盘与引脚 TCR（铜约 +3900 ppm/°C）会显著拉高整体温漂，必须采用四线制（Kelvin）开尔文采样。',
        ],
      },
      {
        heading: '2. 厚膜、薄膜、金属箔与绕线电阻的微观工艺对比',
        body: '电阻的导电膜层工艺直接决定了其温漂、1/f 电流噪声（Current Noise Index, μV/V）与抗脉冲浪涌能力。厚膜电阻由氧化钌（RuO2）与玻璃釉烧结而成，颗粒间存在势垒隧穿，因此耐瞬态高压脉冲较强，但电流噪声极高、TCR 较大且具有压阻/电压系数（VCR）；薄膜电阻（NiCr/TaN）通过真空溅射成膜，晶粒连续，噪声比厚膜低 20~30 dB；金属箔（Bulk Metal Foil）与精密绕线则提供最低温漂与最佳脉冲耐受性。',
        keyPoints: [
          '音频前置放大器与精密电桥中禁止使用厚膜电阻（尤其是高阻值），1/f 过剩噪声会淹没微弱信号。',
          '普通薄膜电阻膜层极薄（几十纳米），在 ESD 或浪涌脉冲下极易发生局部熔断，抗脉冲能力弱于厚膜与绕线/金属板电阻。',
          '高压应用中需核查最高工作电压（Max Working Voltage，如 0603 通常仅 50V~75V）与电压系数（VCR）。',
        ],
        table: {
          headers: ['工艺类型', '典型精度', '典型 TCR (ppm/°C)', '过剩噪声水平', '抗脉冲/浪涌能力', '典型应用场景'],
          rows: [
            ['厚膜 (Thick Film)', '±1% ~ ±5%', '±100 ~ ±400', '高 (-15 ~ +10 dB)', '中等（耐瞬间高压）', '通用上拉/下拉、数字偏置、低成本分压'],
            ['薄膜 (Thin Film)', '±0.01% ~ ±0.5%', '±5 ~ ±50', '极低 (-40 ~ -25 dB)', '较弱（膜层极薄易击穿）', '精密运放反馈、ADC 基准分压、低噪声模拟前端'],
            ['金属箔 (Metal Foil)', '±0.005% ~ ±0.05%', '±0.2 ~ ±5', '极低 (<-42 dB)', '中等偏强', '计量级仪表、高稳定性恒流源基准'],
            ['金属板/合金 (Shunt)', '±0.5% ~ ±1%', '±20 ~ ±75', '极低（纯金属体导电）', '极强（高热容体材料）', '大电流采样（mΩ 级）、电源限流保护'],
            ['绕线 (Wirewound)', '±0.01% ~ ±5%', '±10 ~ ±100', '极低', '极强（高能量吸收）', '预充电阻、浪涌吸收（注意高频感性极大）'],
          ],
        },
      },
      {
        heading: '3. 70°C 功率降额曲线与高频寄生模型',
        body: '贴片电阻的额定功率（如 0805 标称 0.125W）通常以环境温度 Ta = 70°C 且满足标准焊盘面积为前提。当环境温度高于 70°C 时，功率必须按线性降额曲线下降，直至最高允许温度（常见 155°C）时降额至 0W；实际设计中应留出 ≥50% 功率余量并关注焊盘铜箔散热。高频下，电阻等效为串联寄生电感 L_s 与端电极并联寄生电容 C_p 的 RLC 网络：螺旋激光修调槽会增大 L_s（0603 约 0.5~1 nH），低阻值电阻在数百 MHz 呈感性（|Z| 上升），而高阻值电阻（>10 kΩ）受 C_p（0.05~0.2 pF）旁路而在几十 MHz 即呈容性（|Z| 急剧跌落）。',
        keyPoints: [
          '0402 封装典型寄生电感约 0.3~0.5 nH，0805 约 1.0~1.5 nH，射频终端匹配优选小封装无感薄膜电阻。',
          '耐高压分压链中单颗 10 MΩ 电阻在 10 MHz 时受 0.1 pF 寄生电容旁路，等效阻抗已跌至 159 kΩ，高频分压比将彻底失真。',
          '工程降额准则：稳态功耗 ≤ 50% 当前温度降额上限，脉冲功耗需对照厂商 Pulse Load 曲线校核单脉冲能量（J）。',
        ],
      },
    ],
    formulas: [
      {
        name: '温度漂移与总阻值计算',
        latex: String.raw`R(T) = R_0 \left[ 1 + \mathrm{TCR} \times 10^{-6} \cdot (T - T_0) \right]`,
        variables: [
          { symbol: 'R(T)', meaning: '工作温度 T 下的实际阻值', unit: 'Ω' },
          { symbol: 'R_0', meaning: '基准温度 T0 (通常 25°C) 下的标称阻值', unit: 'Ω' },
          { symbol: 'TCR', meaning: '电阻温度系数', unit: 'ppm/°C' },
          { symbol: 'T, T_0', meaning: '电阻体实际温度与基准温度', unit: '°C' },
        ],
        note: '工程估算最大相对漂移 ΔR/R0 = TCR × ΔT × 10^-6。',
      },
      {
        name: '70°C 以上线性功率降额公式',
        latex: String.raw`P_{\max}(T_A) = P_{\mathrm{rated}} \cdot \frac{T_{\max} - T_A}{T_{\max} - T_{\mathrm{derate}}}, \quad (T_A > T_{\mathrm{derate}})`,
        variables: [
          { symbol: 'P_{\\max}(T_A)', meaning: '环境温度 TA 下允许的最大耗散功率', unit: 'W' },
          { symbol: 'P_{\\mathrm{rated}}', meaning: '70°C 下的额定功率', unit: 'W' },
          { symbol: 'T_{\\max}', meaning: '最高允许工作温度（常规片阻 155°C）', unit: '°C' },
          { symbol: 'T_{\\mathrm{derate}}', meaning: '降额拐点温度（常规 70°C）', unit: '°C' },
        ],
        note: '若某 0.25W 电阻在 112.5°C 环境下工作（Tmax=155°C），最大允许功耗已腰斩至 0.125W，叠加 50% 工程降额建议实际不超过 62.5 mW。',
      },
      {
        name: '电阻高频等效复阻抗',
        latex: String.raw`Z(\omega) = \frac{R + j\omega L_s}{1 - \omega^2 L_s C_p + j\omega R C_p}`,
        variables: [
          { symbol: 'Z(\\omega)', meaning: '角频率 ω 下的等效复阻抗', unit: 'Ω' },
          { symbol: 'R', meaning: '直流标称电阻', unit: 'Ω' },
          { symbol: 'L_s', meaning: '封装引脚与修调槽串联寄生电感', unit: 'H' },
          { symbol: 'C_p', meaning: '端电极间并联寄生电容', unit: 'F' },
        ],
        note: '当 R > √(Ls/Cp) 时高频呈容性下降；当 R < √(Ls/Cp) 时高频呈感性上升。',
      },
    ],
    diagram: {
      type: 's1-resistor',
      title: '片式电阻高频寄生模型与 70°C 功率降额曲线',
      caption:
        '左：实际电阻高频等效电路（串联 Ls 与并联 Cp）及不同阻值下的 |Z|-f 曲线；右：70°C 拐点至 155°C 的线性功率降额边界。',
    },
    pitfalls: [
      {
        title: '用 0603/0805 贴片电阻直接分压 400V 母线电压',
        mistake:
          '只计算了功耗 P = V²/R 满足 1/8W 额定值，忽略了单颗 0603 耐压通常仅 50V~75V、0805 仅 150V，导致爬电飞弧或玻璃釉层击穿阻值漂移。',
        solution:
          '高压分压必须多颗电阻串联分摊电压与爬电距离（如 4 颗 1206 串联，每颗耐压 ≥200V 且满足安规爬电间隙），并校验最大工作电压（MWV）。',
        severity: 'critical',
      },
      {
        title: '高增益精密运放反馈采用厚膜电阻',
        mistake:
          '在 μV 级微弱信号放大器中使用廉价厚膜电阻，忽略了厚膜材料的过剩 1/f 噪声及高阻值下非对称电压系数（VCR），导致低频底噪恶化和非线性失真。',
        solution:
          '模拟前端信号链增益电阻统一采用 0.1%、≤25 ppm/°C 的薄膜电阻，或集成匹配电阻网络。',
        severity: 'warning',
      },
      {
        title: '毫欧采样电阻未做开尔文（Kelvin）四线走线',
        mistake:
          '将大电流主路径的铜箔直接作为采样点，大电流流经焊盘和走线压降混入采样信号，且铜皮约 +3900 ppm/°C 的温漂彻底淹没电阻本身的 50 ppm/°C 精度。',
        solution:
          '从采样电阻焊盘内侧电极单独引出两条细线（Sense+ / Sense-）差分走线接入运放，避开大电流主铜箔压降。',
        severity: 'critical',
      },
      {
        title: '热插拔/浪涌限流误选薄膜电阻',
        mistake:
          '薄膜电阻标称稳态功率足够，但在电容充电瞬间承受数瓦毫秒级脉冲能量，极薄溅射金属膜瞬间气化开路。',
        solution:
          '脉冲/预充场景选用专门标注 Anti-Surge 的厚膜电阻、金属板合金电阻或绕线电阻，并按单脉冲能量曲线降额校核。',
        severity: 'tip',
      },
    ],
    linkedLab: {
      labId: 'calc',
      calcTab: 'divider',
      preset: { r1: 10000, r2: 10000, vin: 12 },
      label: '进入电阻分压与E24匹配计算器',
      description: '验证分压网络在不同标准阻值、容差及功率耗散下的实际输出范围。',
    },
    flashcards: [
      {
        id: 'fc-s1-res-1',
        nodeId: 's1-resistor',
        stageId: 'stage-1',
        category: 'concept',
        front: '为什么精密模拟放大电路通常优先选择“薄膜电阻”而不是“厚膜电阻”？',
        back: '薄膜电阻（NiCr/TaN 溅射成膜）晶粒连续，1/f 过剩电流噪声比厚膜（RuO2+玻璃釉颗粒）低 20~30 dB，且温漂更小（±5~±25 ppm/°C vs ±100~±400 ppm/°C）、电压系数（VCR）极低。',
        hint: '对比导电层微观结构：连续金属膜 vs 烧结颗粒势垒。',
      },
      {
        id: 'fc-s1-res-2',
        nodeId: 's1-resistor',
        stageId: 'stage-1',
        category: 'formula',
        front: '某 0805 电阻在 70°C 下额定功率为 0.125W，最高工作温度 155°C。若环境温度升至 112.5°C，其最大允许功耗是多少？',
        back: '线性降额至 50%，即 0.0625 W（62.5 mW）。实际工程中建议再留 50% 安全裕量，控制稳态功耗不超过 ~31 mW。',
        formulaLatex: String.raw`P_{\max}(112.5^\circ\mathrm{C}) = 0.125 \times \frac{155 - 112.5}{155 - 70} = 0.0625\,\mathrm{W}`,
        hint: '使用 70°C 到 155°C 线性插值。',
      },
      {
        id: 'fc-s1-res-3',
        nodeId: 's1-resistor',
        stageId: 'stage-1',
        category: 'selection',
        front: '低阻值电阻（如 10 Ω）与高阻值电阻（如 100 kΩ）在 100 MHz 高频下的阻抗走势有何区别？',
        back: '低阻值电阻（R < √(Ls/Cp)）受串联封装寄生电感 Ls 主导，高频阻抗呈感性上升；高阻值电阻（R > √(Ls/Cp)）受端电极并联寄生电容 Cp 主导，高频阻抗被 Cp 旁路而呈容性急剧下降。',
      },
    ],
  },
  {
    id: 's1-capacitor',
    stageId: 'stage-1',
    order: 2,
    title: '电容：ESR、ESL 自谐振与 MLCC 直流偏置陷阱',
    subtitle: 'ESR/ESL · 自谐振 SRF · Class I vs Class II 降额 · 压电微音 · 电容失效模式',
    difficulty: 3,
    estimatedMinutes: 45,
    prerequisites: ['s1-resistor'],
    tags: ['ESR/ESL', 'SRF', '直流偏置', 'X7R/C0G', '固态电容'],
    intuition:
      '电容就像一个连着细长吸管（ESL）和阀门阻力（ESR）的蓄水囊：低频时水囊轻松蓄水；频率升高到自谐振点（SRF）后，吸管的惯性彻底盖过了水囊的弹性，电容摇身一变成为电感！更隐蔽的是，高介电常数陶瓷（X5R/X7R）的内部铁电畴在加上直流偏压后会被“提前锁死”，标称 10 μF 瞬间缩水到不足 2 μF。',
    principles: [
      {
        heading: '1. 真实 RLC 等效模型、ESR 损耗与自谐振频率（SRF）',
        body: '任何实际电容器都等效为理想电容 C、等效串联电阻 ESR 和等效串联电感 ESL 的串联网络。阻抗幅值 |Z(f)| 在低频段以 -20 dB/dec 下降；当感抗等于容抗（ω·ESL = 1/(ω·C)）时达到自谐振频率 SRF，此时阻抗达到最小值等于 ESR；高于 SRF 后，阻抗以 +20 dB/dec 上升并呈现纯电感特性，完全丧失高频去耦能力。因此电源去耦往往采用“大容量铝电解 + 小封装 MLCC（0402/0603）”并联，但并联会在两个 SRF 之间产生反谐振阻抗尖峰（Anti-Resonance Peak），需通过合理阻尼（适量 ESR）加以抑制。',
        keyPoints: [
          'ESL 主要取决于封装长宽比与 PCB 过孔焊盘回路面积，与标称容值几乎无关（0402 约 0.4 nH，0805 约 1.0 nH）。',
          '同为 100 nF 电容，0402 封装比 1206 封装拥有更低的 ESL 和更高的 SRF，高频去耦效果显著更优。',
          'ESR 决定了纹波电流发热 P_loss = I_ripple_rms² × ESR，也是决定电解电容寿命的核心瓶颈。',
        ],
      },
      {
        heading: '2. MLCC Class I (C0G/NP0) vs Class II (X7R/X5R)：直流偏置、老化与压电效应',
        body: '多层陶瓷电容（MLCC）分为顺电体 Class I（如 C0G/NP0）与铁电体 Class II（如 X7R、X5R、Y5V）。Class I 采用顺电介质，容值几乎不随电压、温度（±30 ppm/°C）和时间变化，且无压电效应；Class II 依靠钛酸钡（BaTiO3）铁电畴实现极高容积比，但存在三大致命非理想特性：(1) 直流偏置降额（DC Bias）：外加直流电场使铁电畴极化饱和，如一颗 0603 10 μF/10V X5R 在 5V 偏压下有效容值可能跌至 2~3 μF；(2) 对数老化（Aging）：容值每十倍时间（1h→10h→100h）下降约 2%~5%，回流焊加热可复位老化；(3) 压电微音效应（Microphonics）：交流纹波会使陶瓷体形变产生可听“啸叫”，反向受 PCB 机械振动也会产生毫伏级噪声电压。',
        keyPoints: [
          '相同容值和耐压下，封装尺寸越小（介质层越薄、场强越高），X5R/X7R 的 DC Bias 衰减越惨烈。',
          '滤波时间常数、PLL 环路、谐振与精密模拟积分电路严禁使用 X7R/X5R，必须选用 C0G/NP0 或薄膜电容。',
          '减轻 MLCC 啸叫：改用反电极/软端子封装、串联或换用 C0G/高分子钽电容、两颗对称贴装在 PCB 正反面抵消弯矩。',
        ],
        table: {
          headers: ['介质/电容类型', '典型 ESR', 'DC Bias 衰减', '温度稳定性', '主要失效模式与工程短板'],
          rows: [
            ['MLCC Class I (C0G/NP0)', '极低 (mΩ 级)', '几乎为 0%', '±30 ppm/°C (-55~125°C)', '体积容积比小（难做 >100 nF），机械弯曲易裂纹短路'],
            ['MLCC Class II (X7R/X5R)', '极低 (mΩ 级)', '极大 (-40% ~ -85%)', '±15% (-55~85/125°C)', '直流偏置暴跌、对数老化、压电啸叫、板弯短路风险'],
            ['液态铝电解 (Al-Electrolytic)', '高 (几十~数百 mΩ)', '无', '低温 (-20°C) ESR 飙升 10 倍', '电解液干涸失效（寿命遵循 10°C 法则）、耐纹波电流受限'],
            ['导电高分子铝固容 (Polymer)', '极低 (5~30 mΩ)', '无', '全温区 ESR 极其稳定', '耐压通常较低（≤100V），无干涸问题但有高漏电风险'],
            ['二氧化锰钽电容 (MnO2 Ta)', '中等 (50~500 mΩ)', '无', '良好', '浪涌电流热失控极易爆燃起火，工程需 ≥50% 电压降额'],
          ],
        },
      },
      {
        heading: '3. 铝电解、固态高分子与钽电容的可靠性与降额法则',
        body: '大容量储能与低频稳压离不开电解与钽电容。传统液态铝电解电容寿命受电解液通过密封塞蒸发的速度控制，遵循阿伦尼乌斯“每降低 10°C 寿命翻倍”法则；导电高分子固态电容（Polymer Al/Ta）以固态导电聚合物替代液态电解液和 MnO2，不仅无干涸之虞且 ESR 降低一个数量级，但额定电压越接近越容易漏电。传统 MnO2 钽电容极怕开机瞬间浪涌电流（di/dt），局部微裂纹氧化膜击穿时 MnO2 会释放氧气助燃起火，因此用于电源轨时必须执行严格的 50% 电压降额（如 5V 轨选 ≥10V，12V 轨选 ≥25V~35V）。',
        keyPoints: [
          'MLCC 最危险的失效模式是“短路”（板弯机械应力开裂后内电极接触引发拉弧起火），电源输入端大尺寸 MLCC 需用软端子（Soft Termination）并避开板边/螺钉孔。',
          '铝电解电容高温寿命估算必须计入纹波电流引起的内部核心温升 ΔT_core = I_rms² · ESR · Rθ。',
          '使用极低 ESR 陶瓷/固态电容直接取代老式 LDO 输出端的铝电解电容，可能因丧失必要的 ESR 零点而诱发环路振荡。',
        ],
      },
    ],
    formulas: [
      {
        name: '电容自谐振频率（SRF）',
        latex: String.raw`f_{\mathrm{SRF}} = \frac{1}{2\pi \sqrt{\mathrm{ESL} \cdot C_{\mathrm{eff}}}}`,
        variables: [
          { symbol: 'f_{\\mathrm{SRF}}', meaning: '自谐振频率', unit: 'Hz' },
          { symbol: '\\mathrm{ESL}', meaning: '等效串联电感（包含焊盘与过孔回路）', unit: 'H' },
          { symbol: 'C_{\\mathrm{eff}}', meaning: '偏压与温度修正后的实际有效容值', unit: 'F' },
        ],
        note: '当工作频率 f > f_SRF 时，电容等效为感抗 ω·ESL。',
      },
      {
        name: '电容高频等效复阻抗与纹波发热',
        latex: String.raw`Z(\omega) = \mathrm{ESR} + j\left(\omega \cdot \mathrm{ESL} - \frac{1}{\omega C_{\mathrm{eff}}}\right), \quad P_{\mathrm{ESR}} = I_{\mathrm{rms}}^2 \cdot \mathrm{ESR}`,
        variables: [
          { symbol: 'Z(\\omega)', meaning: '角频率 ω 下的复阻抗', unit: 'Ω' },
          { symbol: '\\mathrm{ESR}', meaning: '等效串联电阻', unit: 'Ω' },
          { symbol: 'I_{\\mathrm{rms}}', meaning: '流过电容的纹波电流有效值', unit: 'A' },
          { symbol: 'P_{\\mathrm{ESR}}', meaning: '电容内部焦耳发热功率', unit: 'W' },
        ],
      },
      {
        name: '铝电解电容 10°C 寿命估算模型',
        latex: String.raw`L = L_0 \cdot 2^{\frac{T_{\max} - (T_A + \Delta T_{\mathrm{core}})}{10}}`,
        variables: [
          { symbol: 'L', meaning: '实际工况下的预期寿命', unit: 'h' },
          { symbol: 'L_0', meaning: '最高额定温度 Tmax 下的标称寿命（如 2000h @ 105°C）', unit: 'h' },
          { symbol: 'T_{\\max}', meaning: '器件最高额定温度', unit: '°C' },
          { symbol: 'T_A + \\Delta T_{\\mathrm{core}}', meaning: '环境温度与纹波自热温升之和', unit: '°C' },
        ],
      },
    ],
    diagram: {
      type: 's1-capacitor',
      title: '电容阻抗-频率曲线（SRF）与 MLCC 直流偏置降额特性',
      caption:
        '左：理想电容与真实 RLC 模型对比，展示 SRF 谷底 ESR 及并联反谐振峰；右：C0G 与不同封装 X7R/X5R 随直流偏压的容值衰减曲线。',
    },
    pitfalls: [
      {
        title: '按标称容值选型 X5R/X7R 作为 DCDC 输出滤波电容',
        mistake:
          'DCDC 要求 22 μF 输出电容，直接用一颗 0603 22 μF/6.3V X5R 用在 5V 输出轨上，结果 DC Bias 衰减 80% 后仅剩 ~4 μF，导致输出纹波翻倍甚至环路失稳。',
        solution:
          '查阅厂商 DC Bias 曲线（如 Murata SimSurfing / TDK SEAT），按实际直流偏压下的有效容值 C_eff 选型，通常需采用更大封装（0805/1206）、更高耐压或并联多颗。',
        severity: 'critical',
      },
      {
        title: '电源热插拔入口直接挂低阻抗 MnO2 钽电容且不降额',
        mistake:
          '24V 热插拔电源口挂 25V 耐压二氧化锰钽电容，拔插瞬间低内阻电池/电源提供数十安培浪涌电流，导致钽电容瞬间击穿起火。',
        solution:
          '二氧化锰钽电容必须严格执行 ≥50% 电压降额并串联限流电阻；高压高浪涌入口优先选用聚合物钽电容（Polymer Ta）或铝电解+MLCC。',
        severity: 'critical',
      },
      {
        title: '在精密 ADC 输入抗混叠滤波中使用 X7R 电容',
        mistake:
          '为图省空间用 0402 X7R 做低通滤波或采样保持电容，信号电压变化本身引起电容容值非线性调制，引入严重的二阶/三阶谐波失真（THD 恶化），且板卡振动引发压电噪声。',
        solution:
          '所有模拟信号路径滤波器、采样保持及谐振定时电容一律使用 C0G/NP0 陶瓷电容或聚丙烯/聚苯硫醚薄膜电容。',
        severity: 'warning',
      },
      {
        title: '板边或安装孔附近放置大尺寸 MLCC 且焊盘与板边平行',
        mistake:
          '1206/1210 大尺寸 MLCC 紧靠分板邮票孔或螺钉孔放置，分板或锁螺丝产生的 PCB 弯曲应力直接拉裂陶瓷体，导致电源对地隐性短路（通电数天后冒烟烧板）。',
        solution:
          '大封装 MLCC 远离板边至少 3~5 mm，长边垂直于主要弯曲应力方向，并在电源输入端优先选用柔性端头（Flex/Soft Term）或两颗串联。',
        severity: 'warning',
      },
    ],
    linkedLab: {
      labId: 'rc-rlc',
      preset: { mode: 'rc-lp', r: 100, c: 100e-9 },
      label: '进入 RC/RLC 频响与瞬态仿真器',
      description: '观察电容容值衰减与串联电阻变化如何直接改变滤波器的截止频率与相移。',
    },
    flashcards: [
      {
        id: 'fc-s1-cap-1',
        nodeId: 's1-capacitor',
        stageId: 'stage-1',
        category: 'concept',
        front: '为什么 0402 封装的 100 nF 电容在几百 MHz 高频去耦效果比 0805 封装的 100 nF 更好？',
        back: '高频去耦瓶颈在于封装和焊盘引入的 ESL。0402 焊盘间距更短、电流回路更小，ESL 仅约 0.4 nH（0805 约 1.0 nH），因此自谐振频率 f_SRF 更高，在高频段的感抗也更低。',
        formulaLatex: String.raw`f_{\mathrm{SRF}} = \frac{1}{2\pi\sqrt{\mathrm{ESL}\cdot C}}`,
      },
      {
        id: 'fc-s1-cap-2',
        nodeId: 's1-capacitor',
        stageId: 'stage-1',
        category: 'selection',
        front: 'MLCC 的“直流偏置效应（DC Bias）”只发生在哪些介质上？工程中如何应对？',
        back: '仅发生在基于铁电体（BaTiO3）的 Class II/III 高介电常数介质（X5R、X7R、Y5V）上；Class I（C0G/NP0）几乎无 DC Bias。应对方法：依据原厂 DC Bias 曲线按有效容值选型，增大封装尺寸或提高耐压等级，或在允许场合改用固态聚合物电容。',
      },
      {
        id: 'fc-s1-cap-3',
        nodeId: 's1-capacitor',
        stageId: 'stage-1',
        category: 'formula',
        front: '某液态铝电解电容标称 105°C 寿命 2000 小时，若实际环境温度 65°C 且纹波自热温升 10°C，理论寿命约为多少？',
        back: '核心温度 75°C 比 105°C 低 30°C，寿命按 2^(30/10) = 8 倍延长，即约 16,000 小时。',
        formulaLatex: String.raw`L = 2000 \times 2^{\frac{105 - (65 + 10)}{10}} = 16000\,\mathrm{h}`,
      },
    ],
  },
  {
    id: 's1-inductor',
    stageId: 'stage-1',
    order: 3,
    title: '电感：饱和电流 Isat、磁芯损耗与自谐振极限',
    subtitle: 'Isat vs Irms · B-H 磁滞与 Steinmetz 损耗 · 趋肤/邻近效应 · 寄生电容 SRF · 磁屏蔽 EMI',
    difficulty: 3,
    estimatedMinutes: 45,
    prerequisites: ['s1-capacitor'],
    tags: ['Isat/Irms', '磁芯损耗', '趋肤效应', '邻近效应', '磁屏蔽'],
    intuition:
      '电感如同一个有磁路容量上限的旋转飞轮：直流偏置电流把磁畴推向单向极化极限（Isat，电感量骤降，电流瞬间飙升）；快速交变电流迫使磁畴反复翻转摩擦生热（B-H 磁滞与涡流损耗），同时高频涡流把铜线电流挤到表皮（趋肤效应），让交流电阻 DCR_ac 暴增数倍。',
    principles: [
      {
        heading: '1. Isat（饱和电流）与 Irms（温升电流）的本质区别',
        body: '电感规格书必看两个额定电流，二者物理机制完全无关，选型必须同时满足且取更严格者：I_rms（温升电流）由铜线直流电阻 DCR 及低频损耗产生的焦耳热决定，通常定义为使电感本体温升达到 40°C（部分厂商 20°C）的直流电流有效值，决定于热稳态；I_sat（饱和电流）由磁芯材料的最大饱和磁通密度 B_sat 与气隙设计决定，通常定义为电感量 L 相对于初始零偏置值下降 20% 或 30% 时的峰值电流。金属合金粉芯（一体成型电感）具有分布式微气隙，呈现“软饱和”特性；铁氧体（Ferrite）气隙集中，超过拐点后电感量会悬崖式“硬饱和”暴跌。',
        keyPoints: [
          '设计 DCDC 时，I_sat 必须大于最大峰值电流 I_peak（包括过流限流点与开机瞬态冲击），绝非仅大于平均负载电流！',
          '铁氧体饱和磁通密度 B_sat 随温度升高而明显下降（100°C 时可能比 25°C 低 20%~30%），高温满载下极易隐性饱和。',
          '电感一旦饱和，L 急剧跌向空芯电感量，di/dt = V/L 呈数倍飙升，极易在开关管来不及关断前烧毁功率 MOSFET。',
        ],
        table: {
          headers: ['磁芯类型', '饱和特性', '典型磁芯损耗', '常见开关频率', 'EMI 漏磁与噪声特点'],
          rows: [
            ['开放式铁氧体 (工字/棒状)', '硬饱和（拐点陡峭）', '极低（MnZn/NiZn）', '100 kHz ~ 3 MHz', '漏磁极强，极易干扰邻近模拟走线与天线'],
            ['磁屏蔽铁氧体 (外涂磁胶/磁罩)', '硬饱和', '低', '100 kHz ~ 3 MHz', '漏磁显著减弱，需注意磁胶缝隙机械异响'],
            ['一体成型金属粉芯 (Molded)', '软饱和（缓降）', '中偏高（涡流占比大）', '200 kHz ~ 5 MHz', '全屏蔽自闭磁路，EMI 极低，无啸叫，耐脉冲强'],
            ['铁粉芯/铁硅铝 (Sendust)', '软饱和（高 Bsat）', '高（不适合 >500kHz）', '20 kHz ~ 300 kHz', '成本低、储能密度高，多用于 PFC/工频大功率滤波'],
          ],
        },
      },
      {
        heading: '2. B-H 磁滞回线、Steinmetz 磁芯损耗与铜损 AC 效应',
        body: '功率电感总损耗 P_total = P_core + P_copper_dc + P_copper_ac。磁芯损耗 P_core 包含磁滞损耗（与 B-H 回线面积及开关频率 f 成正比）和涡流损耗（与 f² 及峰值磁摆幅 ΔB² 成正比），工程中常用 Steinmetz 经验公式 P_v = k · f^α · ΔB^β 建模。铜损不仅包括直流电阻损耗 I_dc² · DCR，在数百 kHz~MHz 开关纹波下，交变磁场还会引发“趋肤效应（Skin Effect）”与相邻匝间的“邻近效应（Proximity Effect）”，使高频纹波电流的有效交流电阻 R_ac 比标称 DCR 高出 5~20 倍！',
        keyPoints: [
          '电流纹波率 r = ΔI / I_out 越大，交流磁摆幅 ΔB 越大，磁芯损耗与铜线 AC 损耗会急剧上升。',
          '1 MHz 下铜的趋肤深度仅为约 66 μm，单根粗圆漆包线此时利用率极低，大电流高频应用需用扁平铜线（Flat Wire）或多股绞合利兹线（Litz Wire）。',
          '一体成型合金粉芯的铜线绕在磁粉内部，高频涡流损耗显著高于同感量铁氧体电感，轻载高纹波效率往往低于铁氧体。',
        ],
      },
      {
        heading: '3. 层间分布电容、SRF 失效与磁屏蔽 EMI 控制',
        body: '绕组匝间与层间存在寄生分布电容 C_w（几 pF 到几十 pF），与电感 L 形成并联谐振回路。当频率到达自谐振频率 f_SRF = 1/(2π√(L·C_w)) 时，电感阻抗达到峰值；高于 SRF 后，电流直接通过寄生电容 C_w 旁路，电感反而变成一颗小电容！在开关电源与射频扼流（Bias-T）设计中，若未核查 SRF，几十 MHz 以上的开关振铃噪声将畅通无阻地穿透电感。此外，未屏蔽工字电感周围存在强烈空间交变磁通，切割邻近 PCB 铜环路会产生感应电压（EMI 耦合与音频串扰）。',
        keyPoints: [
          'EMI 滤波电感（如共模电感或 LC 滤波器）感量越大，匝数越多、C_w 越大，SRF 反而越低，高频滤波不能靠单颗大电感硬扛。',
          '电感正下方 PCB 顶层尽量挖空或避免走敏感模拟/反馈线；屏蔽一体成型电感允许下方走地平面但仍建议避开高阻抗反馈节点（FB）。',
          '磁珠（Ferrite Bead）利用 NiZn 铁氧体在 10~100 MHz 的高磁滞电阻损耗将高频噪声转为热能，切忌在直流偏置超过其额定值时使用，否则磁珠饱和阻抗崩溃。',
        ],
      },
    ],
    formulas: [
      {
        name: '电感基本伏安关系与磁通饱和边界',
        latex: String.raw`V_L = L \frac{di}{dt}, \qquad B_{\mathrm{peak}} = \frac{L \cdot I_{\mathrm{peak}}}{N \cdot A_e} < B_{\mathrm{sat}}(T)`,
        variables: [
          { symbol: 'V_L', meaning: '电感两端电压', unit: 'V' },
          { symbol: 'L', meaning: '电感量', unit: 'H' },
          { symbol: 'B_{\\mathrm{peak}}', meaning: '磁芯峰值磁通密度', unit: 'T' },
          { symbol: 'N, A_e', meaning: '绕组匝数与磁芯有效截面积', unit: '匝, m²' },
        ],
        note: '铁氧体 Bsat 常温约 0.35~0.45 T，高温 100°C 降至 ~0.3 T；金属粉芯可达 1.0~1.5 T。',
      },
      {
        name: 'Steinmetz 磁芯单位体积损耗方程',
        latex: String.raw`P_v = k \cdot f_s^{\alpha} \cdot \left(\frac{\Delta B}{2}\right)^{\beta}`,
        variables: [
          { symbol: 'P_v', meaning: '单位体积磁芯功率损耗', unit: 'W/m³' },
          { symbol: 'f_s', meaning: '开关或激励频率', unit: 'Hz' },
          { symbol: '\\Delta B', meaning: '峰-峰值磁通密度摆幅', unit: 'T' },
          { symbol: 'k, \\alpha, \\beta', meaning: '磁材经验系数（铁氧体通常 α≈1.2~1.8, β≈2.2~2.8）', unit: '无量纲' },
        ],
        note: '注意 ΔB 减半可使磁芯损耗下降 4~6 倍，降低纹波电流对降磁损极为有效。',
      },
      {
        name: '铜导体趋肤深度（Skin Depth）',
        latex: String.raw`\delta = \sqrt{\frac{\rho}{\pi f \mu_0 \mu_r}} \approx \frac{66.1}{\sqrt{f\,(\mathrm{MHz})}}\;(\mu\mathrm{m},\,\mathrm{Cu}@20^\circ\mathrm{C})`,
        variables: [
          { symbol: '\\delta', meaning: '电磁场透入导体表面的有效厚度', unit: 'μm' },
          { symbol: '\\rho', meaning: '导体电阻率（铜 @20°C ≈ 1.68×10^-8）', unit: 'Ω·m' },
          { symbol: 'f', meaning: '交流电流频率', unit: 'Hz' },
        ],
        note: '1 MHz 时 δ ≈ 66 μm，100°C 高温铜电阻率升高使 δ 略微增大。',
      },
    ],
    diagram: {
      type: 's1-inductor',
      title: '电感直流偏置饱和曲线、B-H 磁滞回线与高频 SRF 阻抗特性',
      caption:
        '左：铁氧体硬饱和 vs 一体成型粉芯软饱和曲线；右：绕组分布电容 Cw 引起的并联谐振 SRF 阻抗峰与高频容性退化。',
    },
    pitfalls: [
      {
        title: '只按平均负载电流选 Isat，导致 DCDC 满载或短路保护瞬间炸机',
        mistake:
          '3A 降压电源选了 Isat = 3.2A 的铁氧体电感，忽略了纹波峰值（3A + 0.6A = 3.6A）和过流阈值（4.5A），高温下电感深度饱和，开关管过流损坏。',
        solution:
          '确保电感在最高工作温度下的 Isat ≥ 1.25 × I_limit_max（芯片最大逐周期限流值），而不仅是平均负载电流。',
        severity: 'critical',
      },
      {
        title: '在 RF 或高速信号滤波中使用普通工字电感或盲目串联高感量磁珠',
        mistake:
          '用 100 μH 工字电感阻挡 50 MHz 噪声，结果其 SRF 仅 5 MHz，50 MHz 噪声直接从绕组寄生电容穿过去；或磁珠在 2A 直流偏置下彻底饱和失效。',
        solution:
          '高频扼流必须核查厂商阻抗-频率曲线（Z-f）与直流偏置下的阻抗衰减曲线（DC Bias Impedance），确保目标噪声频段位于 SRF 之前或磁珠纯阻区。',
        severity: 'warning',
      },
      {
        title: '未屏蔽电感紧邻模拟前端反馈走线或晶振摆放',
        mistake:
          '开关电流产生的交变漏磁直接垂直穿过运放输入环路或 DCDC FB 分压电阻环路，引发难以定位的开关频率耦合纹波与系统间歇性振荡。',
        solution:
          '功率回路一律优先采用全屏蔽一体成型电感，并在 Layout 时使敏感信号远离电感边沿至少 3 mm，禁止在电感下方的外层布设高阻反馈线。',
        severity: 'warning',
      },
      {
        title: '大纹波高频电源强行追求极小尺寸导致铜损 AC 过热',
        mistake:
          '仅计算 I_rms² × DCR 觉得发热不到 0.1W，实测 1 MHz 下电感表面温度超过 110°C，原因是高频趋肤+邻近效应与粉芯涡流损耗远超 DC 铜损。',
        solution:
          '使用厂商在线损耗仿真工具（如 Coilcraft/Würth REDEXPERT）录入真实 fsw 与 ΔI，综合校核 DC+AC+Core 总损耗。',
        severity: 'tip',
      },
    ],
    linkedLab: {
      labId: 'rc-rlc',
      preset: { mode: 'rlc-lp', r: 10, l: 10e-6, c: 10e-6 },
      label: '进入 RLC 谐振与阻尼仿真实验室',
      description: '调节电感 L 与寄生阻尼 R，直观观察 LC 谐振尖峰与欠阻尼振铃现象。',
    },
    flashcards: [
      {
        id: 'fc-s1-ind-1',
        nodeId: 's1-inductor',
        stageId: 'stage-1',
        category: 'concept',
        front: '电感规格书中的 Isat 和 Irms 分别受什么物理机制限制？选型时如何权衡？',
        back: 'Isat（饱和电流）受磁芯饱和磁通密度 Bsat 限制，通常指感量下降 20%~30% 的峰值电流；Irms（温升电流）受 DCR 铜损及热阻限制，指本体温升达 40°C（或 20°C）的稳态有效值电流。选型必须同时满足：Irms > 最大持续负载电流，Isat > 芯片最大过流限流峰值。',
      },
      {
        id: 'fc-s1-ind-2',
        nodeId: 's1-inductor',
        stageId: 'stage-1',
        category: 'selection',
        front: '一体成型金属粉芯电感与屏蔽铁氧体电感在饱和曲线和损耗上有何核心差异？',
        back: '一体成型粉芯具有分布式气隙，呈“软饱和”且 Bsat 高、无啸叫、EMI 屏蔽极佳，但高频涡流/磁芯损耗相对偏高；铁氧体在饱和拐点后呈“硬饱和”感量陡降，但在数百 kHz~MHz 高纹波下磁芯损耗显著低于粉芯。',
      },
      {
        id: 'fc-s1-ind-3',
        nodeId: 's1-inductor',
        stageId: 'stage-1',
        category: 'formula',
        front: '1 MHz 交变电流下，铜导线中的趋肤深度 δ 大约是多少？对功率电感绕线有何工程启示？',
        back: '约 66 μm。这意味着直径超过 0.13 mm 的单股圆线在 1 MHz 下中心几乎不走电流，高频大纹波电感应优先采用扁平铜带（Flat Wire）或多股利兹线以降低 R_ac。',
        formulaLatex: String.raw`\delta \approx \frac{66.1}{\sqrt{f\,(\mathrm{MHz})}}\,\mu\mathrm{m}`,
      },
    ],
  },
  {
    id: 's1-diode',
    stageId: 'stage-1',
    order: 4,
    title: '二极管：肖特基温度漏电、反向恢复与 TVS 钳位边界',
    subtitle: 'PN vs Schottky · 反向恢复 trr/Qrr · 齐纳膝部阻抗 · TVS 关键参数选型',
    difficulty: 2,
    estimatedMinutes: 40,
    prerequisites: ['s1-resistor'],
    tags: ['肖特基', '反向恢复Qrr', '热失控', '齐纳二极管', 'TVS选型'],
    intuition:
      'PN 结二极管像一扇靠少数载流子“积攒与排空”来开关的厚重水闸，正向压降较高，关断时还得先把蓄满的载流子倒流排干（反向恢复 Qrr）才会彻底闭合；肖特基利用金属-半导体多数载流子，几乎无延迟且门槛低，但高温下它的反面门缝会漏出成倍增长的暗流（IR），随时可能自我加热失控。',
    principles: [
      {
        heading: '1. PN 结 vs 肖特基二极管：Vf 压降与高温反向漏电指数恶化',
        body: '标准 PN 结硅二极管依赖电子和空穴双极注入，正向压降 Vf 约 0.7~1.1 V（随电流对数增加，负温度系数约 -2 mV/°C）；肖特基（Schottky）二极管基于金属-N 型半导体势垒，属于多数载流子器件，Vf 仅 0.25~0.55 V，导通损耗低得多，但存在致命短板：其反向饱和漏电流 IR 远大于 PN 结，且随结温呈指数级剧增（温度每升高 10°C，IR 大约翻倍！）。若高压或高温环境（如汽车电子 125°C）下肖特基散热不良，反偏功耗 P_rev = V_R × I_R(Tj) 会持续抬高结温，触发正反馈“热失控（Thermal Runaway）”烧毁。',
        keyPoints: [
          '防反接或高温环境下选用肖特基时，务必按最高预期结温 Tj_max 核算反偏漏电功耗 P_rev 与热阻 RθJA。',
          '普通硅二极管反压可轻松做到 1000 V 以上，而传统硅基肖特基多限于 ≤100V~200V；高压高频低恢复场景需用碳化硅（SiC）肖特基（无 Qrr）。',
          '低电压肖特基用作精密采样钳位时，常温微安级漏电可能在 85°C 飙升至毫安级，直接拉偏高阻抗输入信号。',
        ],
      },
      {
        heading: '2. 反向恢复时间 trr、恢复电荷 Qrr 与高频开关振铃',
        body: 'PN 结正向导通时，PN 结两侧漂移区积累了大量少数载流子存储电荷 Qrr。当外加电压突然从正向翻转为反向时，这些存储电荷必须先被反向电流抽走或复合，器件才能恢复阻断能力，这段时间称为反向恢复时间 trr（普通整流管 1N4007 的 trr 高达数微秒，快恢复 FRD 约 50~150 ns，超快恢复 UFD 约 15~35 ns）。在硬开关拓扑中，反向恢复结束瞬间电流变化率 di/dt 极大，流经 PCB 寄生电感 L_loop 会激发出剧烈高压尖峰与高频振铃（V = L_loop · di/dt），成为 EMI 辐射主因并可能击穿开关管。',
        keyPoints: [
          '肖特基为多数载流子器件，几乎无少子存储（trr ≈ 0），仅存在结电容 Cj 充放电效应，因此高频开关损耗极小。',
          '“软恢复（Soft Recovery）”二极管的反向电流拖尾较缓（tb/ta 软度因子 S ≥ 0.8），能显著抑制硬开关振铃与 EMI。',
          '切勿将工频整流管（如 1N4007）用于数十 kHz 以上的续流电路，巨大 Qrr 会导致开关管直通发热甚至炸管。',
        ],
        table: {
          headers: ['器件类型', '典型 Vf (@额定IF)', '反向恢复时间 trr', '反向漏电 IR (@高温)', '典型工程定位'],
          rows: [
            ['工频 PN 整流 (1N4007)', '0.9 ~ 1.1 V', '1.5 ~ 3 μs (极慢)', '极低 (μA 级)', '50/60 Hz 工频整流、低频极性保护'],
            ['超快恢复二极管 (UF4007/ES1J)', '0.95 ~ 1.3 V', '15 ~ 50 ns', '低 (几十 μA)', '高压 (>200V) PFC/反激初级钳位与高压续流'],
            ['硅基肖特基 (SS34/BAT54)', '0.3 ~ 0.55 V', '< 10 ns (仅 Cj 效应)', '极高 (125°C 可达 mA 级)', '低压大电流续流、高频整流、逻辑钳位'],
            ['碳化硅肖特基 (SiC Schottky)', '1.3 ~ 1.7 V', '0 (纯容性 Q_c)', '极低 (微安级)', '600V~1200V 高压高频硬开关 PFC/逆变器'],
          ],
        },
      },
      {
        heading: '3. 齐纳二极管膝部阻抗 vs TVS 瞬态抑制四维边界选型',
        body: '齐纳（Zener）与瞬态抑制二极管（TVS）均工作于反向击穿区，但结构与工艺截然不同。齐纳管强调稳态直流稳压精度，关键参数是击穿稳定电流 I_zt、膝部动态阻抗 Z_zk/Z_zt 与连续耗散功率（常 0.2~1W）；若工作电流远低于 I_zt，会落入高内阻膝部区导致稳压软塌。TVS 则拥有超大 PN 结截面积以在微秒级吸收数千瓦瞬态浪涌，选型必须严格核对四大电压/电流边界：(1) 截止电压 V_RWM ≥ 系统最大稳态工作电压；(2) 击穿电压 V_BR（在 1 mA 下测定）；(3) 最大钳位电压 V_C（在峰值脉冲电流 I_PP 下两端最高电压），必须满足 V_C < 被保护芯片绝对最大耐压 V_abs_max；(4) 峰值脉冲功率 P_PP = V_C × I_PP。',
        keyPoints: [
          '低电压（<5.6V）齐纳管以量子隧穿效应为主，呈负温度系数；>6.2V 以雪崩击穿为主，呈正温度系数；5.6V 左右两者抵消温漂最小。',
          'TVS 不能当作稳压管用于持续降压稳压，持续超过 V_BR 导通会因超额平均功率迅速热击穿短路。',
          '高速信号口（USB/HDMI/CAN）选 TVS 不仅要看 V_RWM 与 V_C，还必须匹配结电容 C_j（如 USB3.0 需 <0.3 pF）以免信号边沿塌陷。',
        ],
      },
    ],
    formulas: [
      {
        name: '肖克利（Shockley）二极管伏安方程',
        latex: String.raw`I_D = I_S(T) \left( e^{\frac{V_D}{n V_T}} - 1 \right), \qquad V_T = \frac{k T}{q} \approx 25.85\,\mathrm{mV}\;(@300\,\mathrm{K})`,
        variables: [
          { symbol: 'I_D, V_D', meaning: '二极管正向电流与端电压', unit: 'A, V' },
          { symbol: 'I_S(T)', meaning: '反向饱和电流（随温度指数上升）', unit: 'A' },
          { symbol: 'n', meaning: '理想因子（硅 PN 结约 1.2~2.0，肖特基约 1.0~1.1）', unit: '无量纲' },
          { symbol: 'V_T', meaning: '热电压（k 为玻尔兹曼常数，q 为电子电荷）', unit: 'V' },
        ],
      },
      {
        name: '二极管反向恢复功耗估算（硬开关）',
        latex: String.raw`P_{rr} \approx V_R \cdot Q_{rr} \cdot f_{sw} = V_R \cdot \left(\frac{1}{2} I_{RM} \cdot t_{rr}\right) \cdot f_{sw}`,
        variables: [
          { symbol: 'P_{rr}', meaning: '反向恢复引起的开关损耗（含转移至开关管的损耗）', unit: 'W' },
          { symbol: 'V_R', meaning: '反向阻断母线电压', unit: 'V' },
          { symbol: 'Q_{rr}', meaning: '反向恢复总电荷量', unit: 'C' },
          { symbol: 'f_{sw}', meaning: '开关频率', unit: 'Hz' },
        ],
      },
      {
        name: 'TVS 安全保护电压窗口不等式',
        latex: String.raw`V_{\mathrm{op,max}} \le V_{\mathrm{RWM}} < V_{\mathrm{BR(min)}} < V_{\mathrm{C}}(@I_{\mathrm{PP}}) < V_{\mathrm{IC,abs\_max}}`,
        variables: [
          { symbol: 'V_{\\mathrm{op,max}}', meaning: '被保护轨最大正常工作电压（含纹波与容差）', unit: 'V' },
          { symbol: 'V_{\\mathrm{RWM}}', meaning: 'TVS 最大反向截止电压（此电压下漏电极小）', unit: 'V' },
          { symbol: 'V_{\\mathrm{C}}', meaning: '规定浪涌脉冲电流 IPP 下的最大钳位电压', unit: 'V' },
          { symbol: 'V_{\\mathrm{IC,abs\\_max}}', meaning: '下游芯片引脚绝对最大耐压', unit: 'V' },
        ],
        note: '普通 TVS 的 Vc 往往比 Vrwm 高 40%~60%，若安全窗口太窄需选用“深回弹（Deep Snapback）”低钳位 TVS。',
      },
    ],
    diagram: {
      type: 's1-diode',
      title: '二极管反向恢复波形（trr/Qrr）与 TVS 保护电压窗口',
      caption:
        '左：PN 结关断瞬间的反向电流抽运峰 IRM、软度因子与 di/dt 振铃；右：TVS 在 Vrwm、Vbr、Vc 与芯片耐压之间的安全选型窗。',
    },
    pitfalls: [
      {
        title: '用 TVS 的 Vbr（击穿电压）替代 Vc（钳位电压）做安全边界判断',
        mistake:
          '5V 接口芯片绝对耐压 7V，工程师看到 SMAJ5.0A 的 Vrwm=5.0V、Vbr=6.4V 就以为能把浪涌限制在 6.4V，结果 10A 浪涌下实际钳位电压 Vc 高达 9.2V，芯片仍被击穿。',
        solution:
          '务必查表核对预期浪涌电流 IPP 下的真实钳位电压 Vc，若普通 TVS 钳位比过高，改用大功率低动态内阻 TVS（如 SMCJ/5KP）或集成低钳位 ESD 器件，并在 TVS 与芯片间串入小电阻分压。',
        severity: 'critical',
      },
      {
        title: '高温环境下给高压轨选配耐压裕量不足的肖特基二极管',
        mistake:
          '48V 通信电源中选用 60V 肖特基，常温漏电 50 μA 看似无害；机箱内环温升至 85°C 后肖特基漏电暴增至 20 mA，产生近 1W 额外反向功耗，诱发热失控击穿短路。',
        solution:
          '肖特基反压裕量需 ≥50%，并在最高工作环境温度下依据规格书 IR-Tj 曲线校核反偏发热 P_rev × RθJA 是否引起热跑飞（Thermal Runaway）。',
        severity: 'critical',
      },
      {
        title: '齐纳二极管串联电阻过大导致工作在“膝部软区”',
        mistake:
          '用 5.1V 齐纳管稳压，限流电阻取 100 kΩ 仅提供 50 μA 偏置电流，实测输出电压掉到 3.8V 且随负载剧烈波动（Zzk 高达数千欧姆）。',
        solution:
          '确保齐纳稳压电流达到规格书规定的测试电流 I_zt（通常 1~5 mA）；低功耗基准请改用微功耗并联基准芯片（如 TL431 / LM385）。',
        severity: 'warning',
      },
      {
        title: '在高速差分线（USB2.0/3.0、以太网）上误用普通功率 TVS',
        mistake:
          '直接将 SMAJ5.0A（结电容 Cj 高达 400~800 pF）挂到 480 Mbps USB D+/D- 线上，高速方波边沿被彻底滤成三角波，眼图闭合通信失败。',
        solution:
          '高速信号防护必须选用低结电容阵列（如 USBLC6-2SC6 或 <0.5 pF 专用高速 ESD 器件），并采用直通式（Flow-through）无分支走线。',
        severity: 'warning',
      },
    ],
    linkedLab: {
      labId: 'calc',
      calcTab: 'led',
      preset: { vs: 5, vf: 2.1, ifMa: 15 },
      label: '进入二极管/LED 限流与功耗计算器',
      description: '计算不同正向压降 Vf 下的串联限流电阻及稳态耗散功率。',
    },
    flashcards: [
      {
        id: 'fc-s1-dio-1',
        nodeId: 's1-diode',
        stageId: 'stage-1',
        category: 'concept',
        front: '为什么肖特基二极管在高温高压下容易发生“热失控（Thermal Runaway）”？',
        back: '肖特基反向漏电流 IR 随温度呈指数上升（约每 10°C 翻倍）。高温下反偏功耗 P = VR · IR 显著增加，进一步推高结温 Tj，形成“升温→漏电翻倍→功耗激增→再升温”的正反馈直到热击穿。',
      },
      {
        id: 'fc-s1-dio-2',
        nodeId: 's1-diode',
        stageId: 'stage-1',
        category: 'selection',
        front: '为 3.3V 正常工作的 MCU IO（绝对最大耐压 4.0V）选择 TVS 管，需要核对哪三个关键电压？',
        back: '1) V_RWM ≥ 3.3V（确保正常时漏电极低不干扰信号）；2) V_BR(min) > 3.3V（不误触发）；3) 规定浪涌 IPP 下的最大钳位电压 V_C 必须小于 4.0V（否则仍会击穿 IO）。',
        formulaLatex: String.raw`V_{\mathrm{op,max}} \le V_{\mathrm{RWM}} < V_{\mathrm{BR}} < V_{\mathrm{C}} < V_{\mathrm{abs\_max}}`,
      },
      {
        id: 'fc-s1-dio-3',
        nodeId: 's1-diode',
        stageId: 'stage-1',
        category: 'waveform',
        front: '硬开关电路中二极管反向恢复阶段，为什么软恢复（Soft Recovery）比硬恢复更有利于通过 EMC 测试？',
        back: '硬恢复二极管在反向电流达到峰值 IRM 后瞬间归零，极高的 di/dt 作用于回路寄生电感 L_loop 会产生巨大的高压尖峰 V = L·di/dt 和几十~上百 MHz 电磁辐射振铃；软恢复电流拖尾平缓，di/dt 大幅减小。',
      },
    ],
  },
  {
    id: 's1-transistor',
    stageId: 'stage-1',
    order: 5,
    title: '晶体管：BJT 饱和压降、MOSFET 米勒平台与热阻极限',
    subtitle: 'BJT 电流驱动 vs MOSFET 压控 · Ciss/Coss/Crss · Qgd 米勒平台 · Vgs(th) 温漂 · SOA 与 Tj 核算',
    difficulty: 4,
    estimatedMinutes: 55,
    prerequisites: ['s1-diode', 's1-inductor'],
    tags: ['MOSFET', 'BJT饱和', '米勒平台', 'SOA安全工作区', '结温Tj'],
    intuition:
      'BJT 是一扇需要持续向基极注水才能维持开启的流体阀（Ic = βIb），且导通压降随温度负漂移易抢流烧毁；MOSFET 则是静电栅极控制的“纯阻性通道”，但栅极与漏极间隐藏着一只跨接电容 Cgd——开关瞬间漏极电压的剧烈跳变会通过 Cgd 抽取全部驱动电流，把栅极电压死死钉在“米勒平台”上直到高压彻底摆平。',
    principles: [
      {
        heading: '1. BJT 强迫饱和与 MOSFET Rds(on) 正温度系数优势',
        body: '双极型晶体管（BJT）是电流控制器件，作为开关使用时必须进入“深饱和区”，此时集射极电压 Vce(sat) 约 0.1~0.3 V，但设计基极电流 Ib 时不能直接按线性放大倍数 β（hFE）计算，而应按“强迫饱和系数（Forced β = 10~20）”注入足够驱动电流以确保各种温度与批次下完全饱和；此外 BJT 的 Vbe 与饱和电流呈负温度系数，多管直接并联易热抢流。功率 MOSFET 则是电压控制多数载流子器件，导通后沟道等效为纯电阻 Rds(on)，其具有显著的“正温度系数”（125°C 时 Rds(on) 常为 25°C 的 1.5~2.0 倍）——虽然高温导通损耗增加，但也天然支持多颗 MOSFET 直接并联均流！',
        keyPoints: [
          'BJT 开关饱和时务必按 Ic / Ib = 10 计算基极电阻，且考虑低温（-40°C）时 hFE 可能跌落一半。',
          '设计 MOSFET 导通损耗 I²·Rds(on) 绝不能套用手册首页的 25°C 典型值，必须乘以 125°C 温升系数（通常 1.6~1.9 倍）。',
          'BJT 关断时也存在基区存储电荷清零延迟（Storage Time ts），高频开关损耗远高于同等级 MOSFET。',
        ],
        table: {
          headers: ['核心特性', 'BJT (NPN/PNP)', '功率 MOSFET (N-Ch / P-Ch)'],
          rows: [
            ['驱动机制', '电流驱动（需要持续基极电流 Ib）', '电压驱动（仅充放电栅极电容消耗驱动功耗）'],
            ['导通压降模型', 'Vce(sat) 近似恒压（0.1~0.4 V），小电流下甚至优于低端 MOS', 'I_D · Rds(on) 纯阻压降（低至 <1 mΩ，大电流压降可控）'],
            ['温度系数与并联', '负温度系数（高温抢流，并联需加发射极均流电阻）', 'Rds(on) 正温度系数（高温自限流，天然可并联均流）'],
            ['开关瓶颈', '基区少数载流子存储时间 ts 限制最高频率（通常 <100 kHz）', '米勒电荷 Qgd 与驱动电阻 Rg 决定开关时间（可达数 MHz）'],
            ['体二极管特性', '无内建体二极管', '天然存在寄生体二极管（反向恢复 Qrr 较大，需防直通与雪崩）'],
          ],
        },
      },
      {
        heading: '2. 寄生电容 Ciss/Coss/Crss、米勒平台 Qgd 与 Vgs(th) 温漂',
        body: 'MOSFET 数据手册给出三个核心寄生电容：输入电容 Ciss = Cgs + Cgd、输出电容 Coss = Cds + Cgd、反向传输电容（米勒电容）Crss = Cgd。值得注意的是，Coss 和 Crss 随漏源电压 Vds 呈强烈非线性变化（高压下耗尽层变宽导致电容大幅下降）。开通过程中：(1) 栅极电压先冲至阈值 Vgs(th) 开始流过漏极电流；(2) 随后进入“米勒平台（Miller Plateau）”V_gp，此时 Vgs 保持平坦不变，全部驱动电流 I_g = (V_drive - V_gp)/R_g 都用来对米勒电容 Cgd 充电（电荷量为 Qgd），漏源电压 Vds 从母线电压迅速跌落至 0V，期间管子同时承受高压与大电流，产生最主要的交越开关损耗！同时，Vgs(th) 具有负温度系数（约 -4 ~ -6 mV/°C），且受外部高 dv/dt 经过 Cgd 耦合容易产生米勒误导通（dv/dt Shoot-through）。',
        keyPoints: [
          '评价高速开关管不能只看导通电阻 Rds(on)，必须核查 FoM 品质因数（Rds(on) × Qg 或 Rds(on) × Qgd）。',
          '当关断状态下的半桥下管遭遇上管开通带来的剧烈正 dv/dt 时，位移电流 I = Cgd · dv/dt 会抬高下管栅极电压；若超过高温下降低后的 Vgs(th)，将引发上下管直通炸机！',
          '抑制米勒误导通的经典手段：降低关断驱动电阻 R_g_off（如反并联肖特基加速放电）、使用开尔文源极引脚（4-Pin）或有源米勒钳位（Active Miller Clamp）。',
        ],
      },
      {
        heading: '3. 安全工作区（SOA）与热阻网络（RθJA / RθJC）结温核算',
        body: 'MOSFET 并非只要电流不超过标称 I_D、电压不超过 BVDSS 就安全。热插拔缓启动、线性区恒流负载或短路瞬间，管子同时承受高 Vds 与高 Id，此时必须核查数据手册中的安全工作区（SOA）曲线。SOA 由五条边界围成：Rds(on) 限流线、最大脉冲电流线、最大稳态/瞬态热耗散斜线、BVDSS 耐压线，以及极易被忽视的“热不稳定性（Spirito Effect）”二次击穿斜线——现代高密度沟槽型（Trench）MOSFET 在低栅压线性区由于 Vgs(th) 负温漂，局部热点电流正反馈集中，使得直流线性区 SOA 远窄于老式平面工艺！热设计时通过结-环境热阻 RθJA（自然对流 PCB 散热）或结-壳热阻 RθJC（配合散热器与导热垫 RθCS）反推结温 Tj，必须保证 Tj ≤ 125°C（工程降额，即便芯片标称 150/175°C）。',
        keyPoints: [
          '热插拔/电子保险丝（eFuse）选型第一要素是查 10ms / DC 宽脉冲 SOA 曲线，绝不能只选低 Rds(on) 窄沟槽管。',
          '手册标称的 ID_max 往往是在 Tc = 25°C 理想无限大散热器条件下反算的理论值，无实际参考价值；真实可用电流取决于 PCB 铜箔散热下的 RθJA。',
          'PCB 散热过孔（Thermal Vias）紧贴漏极/源极暴露焊盘（Exposed Pad）布置并连接内层完整铜箔，可将 5×6 DFN 封装的 RθJA 从 100°C/W 压低至 35°C/W 左右。',
        ],
      },
    ],
    formulas: [
      {
        name: 'MOSFET 米勒平台电流与开关时间估算',
        latex: String.raw`I_{g,\mathrm{miller}} = \frac{V_{\mathrm{drive}} - V_{\mathrm{gp}}}{R_{g,\mathrm{total}}}, \qquad t_{\mathrm{sw}} \approx \frac{Q_{gd} + Q_{gs2}}{I_{g,\mathrm{miller}}}`,
        variables: [
          { symbol: 'I_{g,\\mathrm{miller}}', meaning: '米勒平台期间的栅极充/放电电流', unit: 'A' },
          { symbol: 'V_{\\mathrm{drive}}', meaning: '驱动芯片输出电压（开通时为 VCC，关断时为 0 或负压）', unit: 'V' },
          { symbol: 'V_{\\mathrm{gp}}', meaning: '米勒平台电压（随负载电流 ID 升高而略微上移）', unit: 'V' },
          { symbol: 'R_{g,\\mathrm{total}}', meaning: '驱动器内阻 + 外部栅极电阻 + MOS 内部 Rg', unit: 'Ω' },
          { symbol: 'Q_{gd}', meaning: '米勒电荷（越过 Vds 跳变区的栅极电荷）', unit: 'C' },
        ],
      },
      {
        name: '交越开关损耗与栅极驱动损耗',
        latex: String.raw`P_{\mathrm{sw}} \approx \frac{1}{2} V_{\mathrm{bus}} I_D \left( t_{\mathrm{rise}} + t_{\mathrm{fall}} \right) f_{\mathrm{sw}}, \qquad P_{\mathrm{gate}} = Q_g \cdot V_{\mathrm{drive}} \cdot f_{\mathrm{sw}}`,
        variables: [
          { symbol: 'P_{\\mathrm{sw}}', meaning: 'Vds 与 Id 交越重叠引起的开关损耗', unit: 'W' },
          { symbol: 'V_{\\mathrm{bus}}, I_D', meaning: '母线电压与开关负载电流', unit: 'V, A' },
          { symbol: 'f_{\\mathrm{sw}}', meaning: '开关频率', unit: 'Hz' },
          { symbol: 'Q_g', meaning: '对应 Vdrive 下的总栅极电荷', unit: 'C' },
        ],
        note: '注意 P_gate 绝大部分消耗在外部栅极电阻 Rg 与驱动芯片内阻上，而不在 MOSFET 芯片本身。',
      },
      {
        name: '稳态结温（Junction Temperature）热阻方程',
        latex: String.raw`T_J = T_A + P_{\mathrm{total}} \cdot R_{\theta JA} = T_C + P_{\mathrm{total}} \cdot R_{\theta JC}`,
        variables: [
          { symbol: 'T_J', meaning: '半导体芯片内部真实结温（工程控制 ≤ 125°C）', unit: '°C' },
          { symbol: 'T_A, T_C', meaning: '环境温度与封装外壳/引脚参考点温度', unit: '°C' },
          { symbol: 'P_{\\mathrm{total}}', meaning: 'MOSFET 导通损耗 + 开关损耗 + 体二极管损耗之和', unit: 'W' },
          { symbol: 'R_{\\theta JA}, R_{\\theta JC}', meaning: '结到环境热阻 / 结到外壳热阻', unit: '°C/W' },
        ],
      },
    ],
    diagram: {
      type: 's1-transistor',
      title: 'MOSFET 栅极电荷米勒平台曲线与安全工作区（SOA）边界',
      caption:
        '左：栅极充电过程中 Vgs 平台区与 Vds/Id 开关交越损耗区的精确时间对应关系；右：SOA 五边界及沟槽 MOS 线性区 Spirito 热失控折减。',
    },
    pitfalls: [
      {
        title: '用 3.3V MCU IO 直接驱动标准 10V 阈值 MOSFET',
        mistake:
          '看到某 MOSFET 的 Vgs(th) = 2.0V~4.0V，直接用 3.3V GPIO 驱动去带 5A 负载，结果管子处于半导通线性区，Rds(on) 高达数欧姆，几秒内冒烟烧毁。',
        solution:
          'Vgs(th) 是电流仅 250 μA 刚微弱开启的临界点，并非充分导通电压！必须查阅手册给出的 Rds(on) 测试条件（如 Vgs = 4.5V 或 10V），3.3V 直驱必须选用明确标注 Rds(on) @ 2.5V/3.3V 的 Logic-Level MOSFET，大电流高速场景则应加专用栅极驱动器（10~12V）。',
        severity: 'critical',
      },
      {
        title: '热插拔/电子负载电路选型忽视沟槽 MOSFET 的 DC SOA 折减',
        mistake:
          '选了一颗 Rds(on) 仅 2 mΩ、标称 ID = 100A 的沟槽 MOS 做 48V 缓启动开关，上线给大电容充电 5 ms 时发生热点集中直接击穿成永久短路。',
        solution:
          '线性区/缓启动应用必须逐点校核 SOA 曲线在目标脉宽（如 10 ms）与最高环温降额下的电流承受能力，优先选用专门的 SOA 优化型（线性区增强）MOSFET。',
        severity: 'critical',
      },
      {
        title: '半桥下管栅极走线过长且驱动电阻过大，引发米勒误导通直通',
        mistake:
          '上管高速开通时，开关节点 SW 产生 30 V/ns 的极高 dv/dt，通过下管 Cgd 耦合电流经过 20 Ω 关断电阻在栅极产生 3V 尖峰，在 100°C 下（Vgs(th) 降至 ~1.4V）将下管瞬间误开启导致母线炸管。',
        solution:
          '在栅极串联电阻上反并联肖特基二极管+小电阻实现“慢开快关”，选择低 Crss/Ciss 比值（<0.1）的管子，大功率半桥采用自带米勒钳位或负压关断的驱动 IC。',
        severity: 'warning',
      },
      {
        title: '直接按手册 25°C 的 Rds(on) 和 Tc=25°C 最大 ID 估算满载能力',
        mistake:
          'DPAK 封装无额外散热片仅靠 1 cm² 铜皮散热（实际 RθJA ≈ 60°C/W），却按手册标称的 ID=40A 来用，结果仅 8A 时 Tj 就已经突破 160°C。',
        solution:
          '永远从 PCB 真实热阻 RθJA 和最高环温 Ta_max 反推最大允许功耗 P_max = (125°C - Ta_max)/RθJA，并代入 125°C 下的高温 Rds(on) 计算真实温升。',
        severity: 'warning',
      },
    ],
    linkedLab: {
      labId: 'mosfet',
      preset: { vdrive: 10, rg: 10, qg: 30, qgdRatio: 0.3, vbus: 24, id: 10, fsw: 100 },
      label: '进入 MOSFET 栅极驱动与米勒损耗实验室',
      description: '动态调节驱动电压、栅极电阻 Rg、米勒电荷 Qgd 与开关频率，实时观测米勒平台波形与损耗分布。',
    },
    flashcards: [
      {
        id: 'fc-s1-tra-1',
        nodeId: 's1-transistor',
        stageId: 'stage-1',
        category: 'concept',
        front: '为什么多颗功率 MOSFET 可以直接并联来分担大电流，而 BJT 直接并联却极易烧毁？',
        back: 'MOSFET 的导通电阻 Rds(on) 具有正温度系数——哪颗管子电流大、温度升高，它的 Rds(on) 就自动变大，从而把电流“推”给较凉的并联管，形成负反馈自动均流。BJT 的 Vbe 和增益随温度升高而增大（负温度系数导通压降），会引起热抢流正反馈烧毁单管。',
      },
      {
        id: 'fc-s1-tra-2',
        nodeId: 's1-transistor',
        stageId: 'stage-1',
        category: 'waveform',
        front: 'MOSFET 开通波形中“米勒平台（Miller Plateau）”阶段，栅极驱动电流都去哪了？此时管子处于什么工作状态？',
        back: '米勒平台期间 Vgs 几乎维持在 Vgp 不变，因此几乎没有电流充入 Cgs；全部驱动电流 Ig 都用于对反向传输电容 Cgd（Crss）充放电，使漏源电压 Vds 从母线高压迅速下降到 0V。此时管子同时承受高 Vds 和全负载电流 Id，是交越开关损耗最大的阶段。',
        formulaLatex: String.raw`t_{\mathrm{miller}} \approx \frac{Q_{gd} \cdot R_{g,\mathrm{total}}}{V_{\mathrm{drive}} - V_{\mathrm{gp}}}`,
      },
      {
        id: 'fc-s1-tra-3',
        nodeId: 's1-transistor',
        stageId: 'stage-1',
        category: 'formula',
        front: '某 MOSFET 稳态总损耗为 1.8 W，PCB 上实测 RθJA = 45 °C/W，环境最高温度 55 °C，结温 Tj 会达到多少？是否满足常规 125°C 降额要求？',
        back: 'Tj = 55 + 1.8 × 45 = 136 °C。虽然未超过常见 150°C/175°C 极限，但已超出 125°C 工程降额红线，建议扩大敷铜/打散热过孔或换用更低 Rds(on) 器件。',
        formulaLatex: String.raw`T_J = T_A + P_{\mathrm{total}} \cdot R_{\theta JA} = 55 + 1.8 \times 45 = 136^\circ\mathrm{C}`,
      },
      {
        id: 'fc-s1-tra-4',
        nodeId: 's1-transistor',
        stageId: 'stage-1',
        category: 'selection',
        front: '为什么手册里标明 Vgs(th) = 2.0V 的功率 MOSFET，在 3.3V IO 驱动 5A 负载时依然会严重发烫？',
        back: 'Vgs(th) 只是沟道刚好产生 250 μA 微弱导通的阈值电压，此时沟道电阻极高。充分导通（达标称 Rds(on)）所需的栅压通常要达到 4.5V 或 10V（查 Rds(on) 测试栏 Vgs 条件）。',
      },
    ],
  },
];
