import { KnowledgeNode, StageMeta } from '../../types';

export const STAGE_5_META: StageMeta = {
  id: 'stage-5',
  code: 'L5',
  title: 'PCB Layout、EMC 与实测调试方法论',
  subtitle: '回流路径、热回路、阻抗控制与仪器实测排错',
  description:
    '从高频回流路径与参考地连续性出发，穿透开关电源高 di/dt 热回路、高速差分阻抗匹配、传导/辐射 EMC 剥离抑制与示波器/电子负载实测避坑，打通从原理图到一次过检量产的工程闭环。',
  color: '#EC4899',
  nodeIds: [
    's5-return-ground',
    's5-power-layout',
    's5-diff-impedance',
    's5-emc-debug',
    's5-lab-instruments',
  ],
};

export const STAGE_5_NODES: KnowledgeNode[] = [
  {
    id: 's5-return-ground',
    stageId: 'stage-5',
    order: 1,
    title: '高频回流路径、地平面分割与缝合过孔',
    subtitle: '最小电阻 vs 最小电感 · ±3H 回流走廊 · 槽缝天线 · AGND/DGND 桥接 · 换层回流孔',
    difficulty: 4,
    estimatedMinutes: 45,
    prerequisites: ['s4-spi-diff', 's2-vref-noise'],
    tags: ['回流路径', '地平面分割', '槽缝天线', 'AGND/DGND', '缝合过孔'],
    intuition:
      '直流电回流像漫过整片平原的水流，顺着电阻最小的路径走；而高频信号则截然不同，它的电磁场会把返回电流“磁吸”到走线正下方极窄的走廊里，只走电感最小的路径。如果你在参考地平面上硬生生切开一道分割缝，回流被迫绕一大圈，瞬间就把安静的信号线变成了高效辐射的环形天线。',
    principles: [
      {
        heading: '1. 直流“最小电阻路径”与高频“最小电感路径”的物理本质',
        body: '任何信号传输都必须构成闭合电流环路。在低频直流阶段（kHz 以下），感抗 ωL 远小于铜箔电阻 R，返回电流按电阻最小原则均匀分散在整个地平面上（两点之间走直线）。但当信号频率或数字边沿等效频率 f_knee = 0.35 / t_r 升至 MHz 以上时，感抗 ωL 占绝对主导，信号走线与其正下方参考平面之间互感 M 最大、总环路自感 L_loop = L_sig + L_ret - 2M 最小，返回电流被强烈约束在走线正下方极窄带内：微带线约 95% 的高频回流集中在走线中心左右 ±3H（H 为介质厚度）范围内。',
        keyPoints: [
          '高速信号（如 25 MHz SPI、100 MHz 时钟）的回流与频率无关而与边沿上升时间 t_r 强相关，1 ns 边沿对应的有效带宽已达 350 MHz。',
          '介质厚度 H 越薄（如 4 层板紧耦合叠层 H ≈ 0.1 mm），回流走廊越窄、环路电感越小、相邻信号串扰越低。',
          '“地”不是零电位的理想蓄水池，地弹（Ground Bounce）本质是瞬态回流 ΔI 经过回流路径寄生电感 L_gnd 产生的感应压降 V = L_gnd · di/dt。',
        ],
      },
      {
        heading: '2. 跨分割地平面的槽缝天线效应与 AGND/DGND 分区准则',
        body: '工程中常见将参考地人为切分为 AGND 与 DGND 甚至孤立 PGND 岛。一旦高速信号线跨过分割缝隙，正下方回流路径被物理截断，返回电流被迫绕行至远处单点连接处才能闭环，形成巨大环路面积 A_loop；同时分割缝自身在高频激励下化身为槽缝天线（Slot Antenna），导致辐射发射急剧超标且信号产生严重反射畸变。现代混合信号 PCB 设计应优先采用“完整统一地平面 + 物理分区布局”，仅在极高动态范围微弱模拟前端或大功率隔离地场景使用单点星型桥接，且严禁任何跨区信号线越过分割缝。',
        keyPoints: [
          '统一地平面法则：把 ADC、运放置于板子一侧（模拟区），MCU/时钟置于另一侧（数字区），各自回流在局部完成而互不穿插，从根源消除跨分割风险。',
          '若芯片手册强制要求 AGND/DGND 分开（如部分高精度 ADC/Codec），两地仅在芯片正下方或单一桥接点（Net-tie / 0Ω 宽铜桥）汇聚，且数字接口线必须贴着该桥接处上方通过。',
          '高频辐射强度与环路面积成正比、与频率平方成正比（E ∝ A_loop · f² · I），跨缝绕行使环路面积放大数十倍，是 30~300 MHz 辐射超标的首要元凶。',
        ],
        table: {
          headers: ['地平面策略', '高频回流连续性', '跨区走线风险', '抗地弹与抗串扰能力', '工程推荐场景'],
          rows: [
            ['完整统一地平面 + 物理分区布局', '极佳（全板零障碍最短回流）', '无跨分割隐患', '靠器件分区隔离电流走廊，抗扰度极佳', '90% 以上数模混合板、高速数字板、多路电源系统（首选）'],
            ['严格分区 + 芯片下方单点桥接', '局部受限（仅限桥接通道）', '极高（跨越缝隙即成槽缝天线）', '低频微伏级孤岛隔离有效，但易被误布线破坏', '高精度 Σ-Δ ADC、高灵敏度音频 Codec（严格遵照参考设计）'],
            ['全板乱割地岛 + 0Ω 电阻远端飞线连接', '极差（回流绕行百毫米）', '灾难级（必引发辐射超标与振铃）', '极差（地平面间形成共模电位差）', '严禁使用（典型初级 Layout 误区）'],
          ],
        },
      },
      {
        heading: '3. 信号换层（Layer Transition）与缝合过孔（Stitching Vias）',
        body: '多层板中信号通过过孔从顶层换到底层时，其参考平面可能发生切换。若顶层与底层均以同一个内层 GND 为参考，回流可在参考平面上下表面通过过孔壁平滑过渡（趋肤深度下绕过孔壁）；但若信号从参考 Layer2(GND) 切换到参考 Layer3(GND) 或切换至参考 PWR 平面，回流路径在 Z 轴方向就会被阻断，必须紧贴信号过孔旁 1~2 mm 内放置回流缝合过孔（Stitching Via，连接两层 GND）或低 ESL 去耦电容（连接 GND 与 PWR），以提供垂直低电感回流通道。',
        keyPoints: [
          '高速差分对或单端时钟换层时，成对对称布置两个紧邻的 GND 回流过孔，保持奇模回流对称性。',
          '对于电源/地平板间的空腔谐振，沿板边及核心区以间距 d ≤ λ_min / 20 均匀布置 GND 缝合过孔阵（通常 200~500 mil 栅格，RF 板需 ≤ 50~100 mil），抑制边缘辐射。',
          '切勿让高速线以“非同网络高压电源平面”作为参考而缺少跨平面退耦电容，否则回流被迫绕经全板退耦网络。',
        ],
      },
    ],
    formulas: [
      {
        name: '微带线参考平面高频回流电流密度分布',
        latex: String.raw`J(x) = \frac{I_{\mathrm{sig}}}{\pi H} \cdot \frac{1}{1 + (x / H)^2}`,
        variables: [
          { symbol: 'J(x)', meaning: '偏离走线中心横向距离 x 处的表面回流线密度', unit: 'A/m' },
          { symbol: String.raw`I_{\mathrm{sig}}`, meaning: '信号线上的高频瞬态电流', unit: 'A' },
          { symbol: 'H', meaning: '信号层至最近参考地平面的介质厚度', unit: 'm' },
          { symbol: 'x', meaning: '垂直于走线方向偏离走线中心线的横向距离', unit: 'm' },
        ],
        note: '积分可得：x ∈ [-H, +H] 集中了 50% 回流，x ∈ [-3H, +3H] 集中了 79.5%（高频互感更紧束下近 95%）回流。',
      },
      {
        name: '电流环路远场辐射电场强度估算（自由空间）',
        latex: String.raw`E_{\max} \approx 1.316 \times 10^{-14} \, \frac{A_{\mathrm{loop}} \cdot f^2 \cdot I}{r}`,
        variables: [
          { symbol: String.raw`E_{\max}`, meaning: '距离 r 处的最大差模辐射电场强度', unit: 'V/m' },
          { symbol: String.raw`A_{\mathrm{loop}}`, meaning: '信号与回流构成的有效电流环路面积', unit: 'm²' },
          { symbol: 'f', meaning: '信号谐波频率', unit: 'Hz' },
          { symbol: 'I', meaning: '该频率下的谐波电流幅值', unit: 'A' },
          { symbol: 'r', meaning: '测量距离（如 3 m 或 10 m 法电波暗室）', unit: 'm' },
        ],
        note: '跨分割导致 A_loop 增大 20 倍相当于辐射提升 26 dB，轻松击穿 FCC/CISPR Class B 限值。',
      },
      {
        name: '缝合过孔（Stitching Via）最大栅格间距准则',
        latex: String.raw`d_{\max} \le \frac{\lambda_{\min}}{20} = \frac{c}{20 \, f_{\max} \sqrt{\varepsilon_r}}`,
        variables: [
          { symbol: String.raw`d_{\max}`, meaning: '相邻回流缝合过孔之间的最大允许中心距', unit: 'm' },
          { symbol: String.raw`f_{\max}`, meaning: '电路最高有效谐波频率（如 0.5 / t_r）', unit: 'Hz' },
          { symbol: String.raw`\varepsilon_r`, meaning: 'PCB 基材相对介电常数（FR-4 约 4.2~4.5）', unit: '无量纲' },
          { symbol: 'c', meaning: '真空光速（3 × 10^8）', unit: 'm/s' },
        ],
        note: '当 f_max = 1 GHz、FR-4 (εr ≈ 4.3) 时，λ_min ≈ 145 mm，d_max ≤ 7.2 mm（约 280 mil）。',
      },
    ],
    diagram: {
      type: 's5-return-ground',
      title: '微带线高频回流密度分布与跨分割地平面环形天线效应',
      caption:
        '左：完整地平面下高频回流被电磁耦合约束在走线正下方极窄通道内；右：信号线跨越地平面分割缝隙后，回流被迫绕行形成极大环路面积 A_loop，辐射效率急剧攀升。',
    },
    pitfalls: [
      {
        title: '为追求“模数隔离”将地平面切成两半，却让 SPI/I2S 总线直接跨缝穿行',
        mistake:
          '原理图严格区分了 AGND 与 DGND 并用单颗 0Ω 电阻跨接，但 Layout 时把 MCU 与 ADC 之间的 SPI 时钟、MISO 线直接横跨分割缝，导致回流绕行十几厘米。',
        solution:
          '优先合并为完整统一地平面，靠器件物理分区自然隔离回流走廊；若必须分割，则所有跨区信号线必须且只能从唯一桥接铜桥上方通过。',
        severity: 'critical',
      },
      {
        title: '高速信号换层过孔旁未紧贴配置回流过孔',
        mistake:
          '四层板将 50 MHz SPI 时钟从 Top 层（参考 L2 GND）通过过孔切换到 Bottom 层（参考 L3 PWR_3V3），附近既无 GND-GND 过孔也无 3V3-GND 退耦电容，造成严重波形振铃与时序错误。',
        solution:
          '换层尽量保持在同网络参考层间切换；若参考层变化且同网络，紧贴信号孔旁 1~2 mm 内打 ≥1 颗 GND 缝合过孔；若跨 GND 与 PWR 参考，旁边必须并一颗 100 nF 0402 缝合电容。',
        severity: 'critical',
      },
      {
        title: '密脚 BGA/连接器排孔形成“阻断带（Anti-pad Slot）”切断地平面',
        mistake:
          '一排间距过小的穿孔过孔的反焊盘（Anti-pad）相互重叠，在内层 GND 平面上切出一条长达数厘米的隐形长槽，恰巧切断了旁边高速线的回流路径。',
        solution:
          '合理增大过孔栅格间距使反焊盘之间保留足够铜桥连通（至少 8~10 mil 铜筋），或在 DRC 中检查内层平面割裂连通性。',
        severity: 'warning',
      },
      {
        title: '晶振与高频时钟线布在 PCB 最边缘或表层大面积裸露铜区外',
        mistake:
          '把 25 MHz 有源晶振放在距板边仅 1 mm 处，下面虽有地层但边缘电场向外空间 fringing 耦合，板边直接变为辐射发射边。',
        solution:
          '执行“20H 原则”思维与包地保护：高频时钟线与晶振远离板边至少 3~5 mm，并在晶振下方保留完整局部铺地隔离，表层板边一圈打 GND 屏蔽过孔阵。',
        severity: 'tip',
      },
    ],
    linkedLab: {
      labId: 'calc',
      calcTab: 'pcb',
      label: '计算 PCB 走线宽度与温升压降',
      description: '使用 IPC-2221 模型评估大电流地线/电源线宽与铜箔压降',
    },
    flashcards: [
      {
        id: 'fc-s5-gnd-1',
        nodeId: 's5-return-ground',
        stageId: 'stage-5',
        category: 'concept',
        front: '为什么高频信号（如 25 MHz SPI）在地平面上的回流不走“两点直线”，而是紧贴信号走线正下方返回？',
        back: '高频下路径感抗 ωL 远大于电阻 R，回流自动寻找总环路电感 L_loop = L_sig + L_ret - 2M 最小的路径。由于紧贴信号正下方时与信号线互感 M 最大，约 95% 回流集中在走线中心左右 ±3H 范围内。',
        hint: '对比低频（最小电阻）与高频（最小电感/最大互感）主导机制。',
      },
      {
        id: 'fc-s5-gnd-2',
        nodeId: 's5-return-ground',
        stageId: 'stage-5',
        category: 'concept',
        front: '混合信号 PCB 中处理 AGND 与 DGND 的现代工程首选方案是什么？',
        back: '首选“完整统一地平面 + 器件物理分区布局”：绝不随意割裂地平面导致跨缝槽缝天线，而是将模拟器件与数字器件在空间上分居左右两侧，各自高频回流局部闭环互不穿插。',
      },
      {
        id: 'fc-s5-gnd-3',
        nodeId: 's5-return-ground',
        stageId: 'stage-5',
        category: 'formula',
        front: '若数字信号有效最高谐波频率达 1 GHz（FR-4 板材 εr ≈ 4.3），板边及层间 GND 缝合过孔的最大允许间距约为多少？',
        back: '按 λ_min / 20 准则计算，d_max ≤ (3×10^8) / (20 × 10^9 × √4.3) ≈ 7.2 mm（约 280 mil）。工程上高频区常加密至 3~5 mm。',
        formulaLatex: String.raw`d_{\max} \le \frac{c}{20 \, f_{\max} \sqrt{\varepsilon_r}}`,
      },
      {
        id: 'fc-s5-gnd-4',
        nodeId: 's5-return-ground',
        stageId: 'stage-5',
        category: 'selection',
        front: '高速信号从顶层（参考 L2 GND）换层到底层（参考 L3 VCC_3V3）时，过孔旁必须采取什么措施？',
        back: '必须在紧贴信号过孔旁 1~2 mm 内放置一颗连接 GND 与 VCC_3V3 的低 ESL 退耦电容（缝合电容），为高频回流提供从 L3 平滑跨越到 L2 的垂直低阻抗通道。',
      },
    ],
  },
  {
    id: 's5-power-layout',
    stageId: 'stage-5',
    order: 2,
    title: '电源 PCB Layout：热回路、Kelvin 采样与载流设计',
    subtitle: 'Buck/Boost 热回路 · SW 节点面积权衡 · FB 远避电感 · 四线 Kelvin · IPC-2221 铜宽',
    difficulty: 4,
    estimatedMinutes: 50,
    prerequisites: ['s5-return-ground', 's3-gate-loss'],
    tags: ['Hot Loop', 'Kelvin采样', 'SW节点', '散热过孔', 'IPC-2221'],
    intuition:
      '同步 Buck 电路里最危险的不是电感上连续流淌的直流，而是输入电容与上下管之间每秒数十万次瞬间通断的“脉冲心跳”。这段高频高 di/dt 热回路哪怕多绕出几毫米铜皮，寄生电感就会在每次关断时砸出剧烈的水锤过冲，把致命振铃与 EMI 噪声同时注入开关节点和脆弱的反馈引脚。',
    principles: [
      {
        heading: '1. Buck 与 Boost 高 di/dt 热回路（Hot Loop）识别与压缩',
        body: '开关电源 PCB 布局的第一铁律是分清“连续电流路径”与“阶跃脉冲热回路（Hot Loop）”。在同步 Buck 中，流经电感 L 与输出电容 C_out 的电流是连续三角波，di/dt 温和；真正具有极高 di/dt（数安培在几纳秒内跳变）的回路是 C_in(+) → 高端管 Q_HS → 低端管 Q_LS → C_in(-) 所围成的环路！而在 Boost 中，高 di/dt 热回路则位于开关管 Q_LS → 续流管/二极管 → C_out → C_out(-) → Q_LS 之间。必须将高频陶瓷旁路电容（如 0402/0603 100 nF + 10 μF）紧贴芯片 VIN 与 PGND 引脚同层放置，不经过任何过孔，并在紧邻第二层铺设完整 GND 平面利用涡流屏蔽把热回路寄生电感压至 1 nH 以下。',
        keyPoints: [
          '输入电容布局优先顺序：紧贴引脚的 0402/0603 小封装高频去耦电容 > 大容量 MLCC > 铝电解/钽电容（仅作低频储能）。',
          '热回路上严禁打长过孔绕到底层再回来！哪怕两个 1.6 mm 过孔也会额外引入 ~2 nH 电感，使 2 A/ns 关断尖峰瞬间暴涨 4 V。',
          '利用对称“双输入电容”架构（芯片左右对称放置两颗 C_in）可使两个相反方向的瞬态磁通相互抵消，进一步削减热回路电感 40% 以上。',
        ],
      },
      {
        heading: '2. SW 开关节点折中、Bootstrap 与 Kelvin 4 线反馈/采样走线',
        body: 'SW（LX）节点电压在 0V 与 VIN 之间以数十 V/ns 剧烈跳变（高 dv/dt 节点），既是容性耦合干扰源，也是大电流及芯片散热通道：因此 SW 铜箔只应短而紧凑地连接芯片引脚与电感焊盘，满足载流即可，绝不能像普通电源那样大面积铺铜充当高频发射天线，更严禁在 SW 正下方内层走任何敏感信号线！同时，反馈走线（FB）必须严格遵循“开尔文采样（Kelvin Sense）”原则：从输出电容 C_out 最安静的末端正极单独引出一根细线接入分压上电阻，分压电阻紧贴 IC 的 FB 脚放置，下电阻接地直接回至 IC 的安静模拟地（AGND），再在芯片下方单点汇入 PGND。',
        keyPoints: [
          'FB 分压电阻若远离芯片放置而让高阻抗 FB 走线拉长，极其容易拾取电感漏磁与 SW 电场噪声导致输出抖动甚至环路振荡。',
          '自举电容 C_boot 紧贴 BOOT 与 SW 引脚，串联预留 0Ω~4.7Ω 栅极阻尼电阻以备后期微调开关边沿速度。',
          '毫欧级电流采样电阻（R_sense）必须执行严格的四线开尔文引线：两条细采样线从焊盘内侧正对引出并做紧耦合差分走线，绝不能搭在承载数十安培的主铜箔末端。',
        ],
        table: {
          headers: ['关键节点/区域', '物理特征', '铜箔与走线策略', '绝对禁忌'],
          rows: [
            ['VIN–C_in–PGND（Buck 热回路）', '高 di/dt 方波脉冲电流', '同层最短、面积压缩到极致、L2 完整 GND 屏蔽', '通过细长走线或过孔连接输入电容'],
            ['SW / LX 节点', '高 dv/dt 跳变电压 + 大电流', '短粗紧凑岛屿、仅满足载流与电感连接', '大面积铺铜散热、下方内层穿行模拟/时钟线'],
            ['FB / V_sense 反馈线', '高输入阻抗、mV 级敏感节点', '从 C_out 末端单点引出，短线进 IC、分压电阻贴 IC', '从电感焊盘取样、贴近电感底部或 SW 走线'],
            ['R_sense 电流采样对', 'mV 级小信号、大电流共模底噪', '焊盘内侧开尔文引出、差分并行贴合进 IC', '直接与大电流主焊盘共用铜皮作为采样端'],
          ],
        },
      },
      {
        heading: '3. IPC-2221 铜箔载流核算与热焊盘散热过孔阵列',
        body: '大电流电源路径的铜箔截面积（宽度 × 铜厚）决定了稳态温升与直流压降。依据 IPC-2221 经验公式，外层（表层）铜箔直接接触空气对流散热，相同截面积与温升下其载流能力约为内层走线的 2 倍。通常 1 oz（35 μm）铜厚外层走线按 ΔT = 10~20°C 核算时，每 1 mm 线宽可安全承载约 1.5~2.2 A 稳态电流；若受限于板宽，可通过 2 oz 铜厚、多层并联走线或表层开窗加锡提升载流。对于 QFN/DFN 底部散热焊盘（Exposed Pad），需均匀布置 0.3 mm 孔径、0.8~1.0 mm 间距的散热过孔阵列连接至内层和底层大面积铜皮，并采用阻焊塞孔或树脂塞孔工艺防止回流焊锡膏顺过孔流失导致虚焊。',
        keyPoints: [
          '计算大电流回路压降时务必带入高温铜电阻率修正（100°C 时铜电阻率比 25°C 高约 30%），避免负载端欠压。',
          '散热过孔需直接直连大铜皮（Solid Connect），不要使用细十字花焊盘（Thermal Relief）连接功率与散热主路，以免热阻和寄生电阻倍增。',
          '常规信号小焊盘若在回流焊时导热太快易立碑，可在焊盘引出端保留标准花焊盘，但大功率 FET 与电感焊盘应采用实心全连接。',
        ],
      },
    ],
    formulas: [
      {
        name: '热回路寄生电感引起的开关过冲尖峰',
        latex: String.raw`\Delta V_{\mathrm{spike}} = L_{\mathrm{loop}} \cdot \frac{di}{dt}`,
        variables: [
          { symbol: String.raw`\Delta V_{\mathrm{spike}}`, meaning: '叠加在开关节点或总线上的瞬态过冲尖峰电压', unit: 'V' },
          { symbol: String.raw`L_{\mathrm{loop}}`, meaning: '热回路总寄生电感（包含电容 ESL 与 PCB 环路电感）', unit: 'H' },
          { symbol: String.raw`\frac{di}{dt}`, meaning: '功率管开关瞬间的电流变化速率', unit: 'A/s' },
        ],
        note: '若 L_loop = 5 nH，电流变化率 di/dt = 2 A/ns (2×10^9 A/s)，仅热回路感生过冲就高达 10 V。',
      },
      {
        name: 'IPC-2221 铜箔载流经验公式',
        latex: String.raw`I = k \cdot \Delta T^{0.44} \cdot A^{0.725}`,
        variables: [
          { symbol: 'I', meaning: '允许最大稳态直流电流', unit: 'A' },
          { symbol: 'k', meaning: '层位系数（外层 k = 0.048，内层 k = 0.024）', unit: '无量纲' },
          { symbol: String.raw`\Delta T`, meaning: '铜箔相对环境温度的允许温升', unit: '°C' },
          { symbol: 'A', meaning: '走线横截面积（注意 IPC 原式单位为 mil²，1 oz 铜厚 ≈ 1.378 mil）', unit: 'mil²' },
        ],
        note: '新版 IPC-2152 考虑了邻近参考平面与板厚的散热贡献，实际载流通常比偏保守的 IPC-2221 略宽裕。',
      },
      {
        name: 'PCB 铜箔直流电阻与温升修正',
        latex: String.raw`R_{\mathrm{trace}}(T) = \rho_{25} \cdot \frac{L}{W \cdot t} \left[ 1 + 0.00393 \cdot (T - 25) \right]`,
        variables: [
          { symbol: String.raw`R_{\mathrm{trace}}(T)`, meaning: '温度 T 下的铜箔直流电阻', unit: 'Ω' },
          { symbol: String.raw`\rho_{25}`, meaning: '25°C 下电镀铜电阻率（约 1.72 × 10^-8）', unit: 'Ω·m' },
          { symbol: 'L, W, t', meaning: '走线长度、宽度及铜箔厚度（1 oz = 35 μm）', unit: 'm' },
          { symbol: 'T', meaning: '铜箔实际工作温度', unit: '°C' },
        ],
        note: '1 oz 铜皮的方块电阻（Square Resistance）在 25°C 约为 0.49 mΩ/□，100°C 时升至 ~0.64 mΩ/□。',
      },
    ],
    diagram: {
      type: 's5-power-layout',
      title: '同步 Buck PCB 布局热回路识别与 Kelvin 反馈采样原则',
      caption:
        '左：红色虚线框内 C_in–Q_HS–Q_LS 为高 di/dt 核心热回路（面积须压到最小），SW 节点紧缩布放，青色 FB 线避开 SW 与电感底部从 C_out 末端取样；右：电源 PCB 三大核心法则。',
    },
    pitfalls: [
      {
        title: '把输入高频电容 C_in 放到电路板背面，仅靠两颗过孔连回正面 Buck 芯片',
        mistake:
          '正面器件密布时顺手把 10 μF 输入陶瓷电容挪到背面，认为连线总长度也就几毫米，结果过孔电感让热回路电感翻倍，SW 节点出现 +12 V 振铃尖峰击穿芯片耐压。',
        solution:
          '无论正面空间多紧张，至少在 Buck 芯片 VIN/PGND 引脚旁同层贴放一颗 0402/0603 高频旁路 MLCC（100 nF~4.7 μF），大容值储能电容才可退居背面或稍远处。',
        severity: 'critical',
      },
      {
        title: 'FB 反馈走线从电感底下穿行，引发输出电压异常抖动或振荡',
        mistake:
          '为了绕线捷径，把细细的 FB 反馈线直接从大电流功率电感底部的顶层或次层穿过，电感交变泄漏磁场直接耦合进入高阻 FB 节点。',
        solution:
          '电感底部表层严禁走任何模拟/敏感控制线（尤其是无屏蔽工字电感）；FB 分压电阻紧靠 IC 摆放，采样线沿板边或完整地层屏蔽侧绕开电感与 SW 区域。',
        severity: 'critical',
      },
      {
        title: 'SW 节点与 PGND 之间铺设过大铜皮以帮助 MOS 管“散热”',
        mistake:
          '认为铜皮越大散热越好，把高 dv/dt 跳变的 SW 节点铺成巴掌大的铜皮块，结果 SW 通过寄生电容向机壳与内层参考面疯狂耦合共模开关噪声，EMC 辐射全面超标。',
        solution:
          '散热主要依靠 VIN 和 PGND 的静止直流大铜皮及散热过孔阵列完成；SW 节点铜皮应控制在满足电流密度与引脚连接的最小紧凑区域。',
        severity: 'warning',
      },
      {
        title: 'QFN 散热焊盘大孔未做阻焊塞孔，导致回流焊芯片浮高或锡珠短路',
        mistake:
          '在芯片底部散热焊盘上打了 0.5 mm 大通孔且背面露铜，回流焊时熔融锡膏顺着大过孔流到背面，芯片底下焊锡流失空洞率高达 60% 导致热阻飙升甚至虚焊。',
        solution:
          '散热过孔直径控制在 0.25~0.3 mm，要求 PCB 厂做背面阻焊塞孔（Tenting/Plugged）或盘中孔电镀填平（Via-in-Pad POFV），钢网开窗采用“田字格”防锡珠。',
        severity: 'tip',
      },
    ],
    linkedLab: {
      labId: 'calc',
      calcTab: 'pcb',
      label: '核算功率走线载流与铜厚裕量',
      description: '根据层位、铜厚与温升要求反推 Buck 功率走线宽度',
    },
    flashcards: [
      {
        id: 'fc-s5-pwr-1',
        nodeId: 's5-power-layout',
        stageId: 'stage-5',
        category: 'concept',
        front: '同步 Buck 变换器中，哪几颗器件构成了高 di/dt 核心热回路（Hot Loop）？为什么不包含电感和输出电容？',
        back: '由输入陶瓷电容 C_in、高端开关管 Q_HS 与低端同步管 Q_LS 构成闭合热回路。因为流经电感 L 和输出电容 C_out 的电流是连续三角波（di/dt 缓和），而 C_in 与上下管之间流动的是陡峭的阶跃方波脉冲电流。',
        hint: '追踪开关瞬间电流发生阶跃突变的支路。',
      },
      {
        id: 'fc-s5-pwr-2',
        nodeId: 's5-power-layout',
        stageId: 'stage-5',
        category: 'selection',
        front: '为什么 Buck 电路的 SW 开关节点禁止大面积铺铜，而 PGND 与 VIN 可以大面积铺铜散热？',
        back: 'PGND 与 VIN 电位基本恒定（低 dv/dt），大面积铺铜只利于降压降与散热；而 SW 节点以数十 V/ns 剧烈跳变（高 dv/dt），大铜皮会显著增大对地及对机壳寄生电容 C_p，变成强力电场辐射与共模 EMI 注入源。',
      },
      {
        id: 'fc-s5-pwr-3',
        nodeId: 's5-power-layout',
        stageId: 'stage-5',
        category: 'formula',
        front: '若 Buck 热回路寄生电感 L_loop = 4 nH，开关管关断速率 di/dt = 2.5 A/ns，仅寄生电感将产生多大尖峰过冲？',
        back: '由 ΔV = L_loop · (di/dt) = 4×10^-9 × 2.5×10^9 = 10 V。该尖峰会直接叠加在母线电压上冲击 MOS 管漏源极耐压。',
        formulaLatex: String.raw`\Delta V_{\mathrm{spike}} = L_{\mathrm{loop}} \cdot \frac{di}{dt}`,
      },
      {
        id: 'fc-s5-pwr-4',
        nodeId: 's5-power-layout',
        stageId: 'stage-5',
        category: 'concept',
        front: '电源反馈走线（FB）实施“Kelvin 采样”的核心动作有哪些？',
        back: '1) 采样点取在输出电容 C_out 最安静的末端正极而非电感焊盘；2) 走线绕开 SW 节点与电感底部；3) 分压电阻紧贴 IC 摆放以缩短高阻抗 FB 节点；4) 下电阻地先汇入 AGND 再单点接入 PGND。',
      },
    ],
  },
  {
    id: 's5-diff-impedance',
    stageId: 'stage-5',
    order: 3,
    title: '高速差分线、特征阻抗控制与等长规则',
    subtitle: '微带线 vs 带状线 · 奇/偶模 Z_diff · 3W/5H 串扰 · 对内 Skew · AC 耦合挖空与 Stub',
    difficulty: 4,
    estimatedMinutes: 50,
    prerequisites: ['s5-return-ground', 's4-spi-diff'],
    tags: ['特征阻抗', '差分对', '串扰3W', '等长Skew', 'Via Stub'],
    intuition:
      '高速差分对就像两列在并排双轨上高速飞驰的列车，不仅各自紧贴脚下的参考地平面（特征阻抗 Z0），彼此之间还靠紧密的电磁场相互牵引。只要路基厚度、线宽或耦合间距发生突变，能量就会像撞上断崖一样发生反射；而两根线哪怕只差零点几毫米的长度，都会让原本互相抵消的噪声瞬间泄漏成共模辐射。',
    principles: [
      {
        heading: '1. 微带线 vs 带状线特征阻抗 Z0 与奇/偶模差分阻抗 Z_diff',
        body: '当走线长度超过信号上升沿空间长度的 1/6（即 L > t_r / (6 · t_pd)，例如 1 ns 边沿对应约 25 mm）时，导线必须视为分布参数传输线而非理想导线。信号沿线传播时看到的瞬时阻抗为特征阻抗 Z0 = √(L\'/C\')。表层微带线（Microstrip）上方为空气/阻焊而下方为基材，传输更快（约 5.5~6.0 ps/mm）但易对外辐射；内层带状线（Stripline）被上下两个参考平面夹在均匀介质中（传输约 6.8~7.2 ps/mm），屏蔽性极佳且几乎消除远端串扰。对于紧密耦合的差分对（D+/D-），反相信号激励下的每根线奇模阻抗 Z_odd 因线间互容 C_m 而低于单端 Z0，总差分阻抗 Z_diff = 2 Z_odd，实际设计需向板厂提供叠层结构由电磁场求解器反算精确 W/S。',
        keyPoints: [
          '减小参考层介质厚度 H 或增大线宽 W 会增大对地电容 C\'，从而降低 Z0；缩小差分线距 S 会增大互容 C_m，从而拉低 Z_diff。',
          '高速差分对遵循“紧耦合优先”或“参考平面主导”均需保持全程 W/S 一致，进出芯片 BGA 扇出区允许短暂收窄但长度应远小于上升沿长度。',
          '常见接口标准：USB 2.0/3.x 为 90 Ω ±10%，千兆以太网/HDMI/LVDS/MIPI 为 100 Ω ±10%，PCIe Gen3+/DDR 差分时钟为 85 Ω ±10%。',
        ],
        table: {
          headers: ['高速总线标准', '目标差分阻抗', '典型单端/偶模要求', '对内等长容限 (Intra-Pair)', '工程关键注意项'],
          rows: [
            ['USB 2.0 HS / USB 3.x', '90 Ω ±10%', '单端 ~45–50 Ω', '≤ 5~10 mil (USB3 ≤ 2 mil)', 'D+/D- 尽量不打孔换层，TVS 选 <0.3 pF 超低容值直通封装'],
            ['千兆以太网 (1000BASE-T)', '100 Ω ±10%', '单端 50 Ω', '≤ 10~20 mil (组间 ≤ 50 mil)', 'PHY 至网络变压器之间可不完全隔离，变压器次级侧需挖空隔离'],
            ['LVDS / HDMI / MIPI D-PHY', '100 Ω ±10%', '单端 50 Ω', '≤ 5 mil (≈ 0.8 ps)', 'Lane 间等长同样关键（如 HDMI 时钟对数据），AC 耦合紧靠发送/接收端'],
            ['PCIe Gen3 / Gen4 (8/16 Gbps)', '85 Ω ±10%', '单端 ~42.5 Ω', '≤ 2~5 mil', '必须做 AC 耦合焊盘下层参考挖空，并强制背钻去除过孔残桩'],
          ],
        },
      },
      {
        heading: '2. 3W / 5H 串扰抑制规则与对内/对间等长（Skew）补偿',
        body: '邻近高速走线间的电场互容 C_m 与磁场互感 L_m 会引起近端串扰（NEXT，向发射端方向叠加）与远端串扰（FEXT，随信号同向传播并随并行长度线性积累）。微带线因上下介质介电常数不均（空气 vs 阻焊 vs 基材），容性耦合与感性耦合无法抵消，FEXT 尤为严重；带状线位于均质介质中，理论上容性/感性前向耦合相互抵消（FEXT ≈ 0）。工程中应保证无关信号间距遵循 3W（中心距 ≥ 3 倍线宽）或更严格的 5H（边缘距 ≥ 5 倍介质厚度）准则。等长匹配则严格区分对内等长（Intra-Pair Skew，控制 D+ 与 D- 到达时间差，防止差分转共模）与对间等长（Inter-Pair Skew）。',
        keyPoints: [
          '对内等长必须在失配发生的源头（如芯片出线拐角或 BGA 扇出弯道）就近用小幅度弯折补偿，严禁在传输几十厘米后的接收端集中大蛇形绕线！',
          '蛇形绕线（Meander）自身的平行折返段间距必须 ≥ 3W、单段高度 ≤ 3W，避免自耦合使等效传播速度加快、阻抗下跌。',
          '并行总线（如 DDR3/4 DQ 组）与时钟的等长需计入封装内走线长度（Package Flight Time），不能只看 PCB 走线长度。',
        ],
      },
      {
        heading: '3. 参考平面连续性、AC 耦合焊盘挖空与过孔残桩（Stub）谐振',
        body: '高速串行链路（如 PCIe、SATA、USB 3.x）常在通道上串联 100 nF 0402/0201 AC 耦合电容，而标准 0402 焊盘宽达 0.5 mm（远大于 0.1 mm 的 50 Ω 细线），焊盘与下方近距离参考面之间会形成一块局部低阻抗容性突变，造成显著 S11 回波反射损耗。标准解法是在焊盘正下方的 L2 参考层局部挖空（Anti-pad Void），使电容焊盘改以更深层的 L3/L4 为参考，将焊盘阻抗拉回目标 50 Ω。此外，通孔过孔连接顶层与 L3 时，L3 到底层的金属孔壁悬空构成开路传输线残桩（Via Stub）：当残桩长度接近 λ/4 时，在谐振频率 f_res 处向主信号呈现极低阻抗的“陷波短路”，彻底吞噬高速信号眼图！',
        keyPoints: [
          '5 Gbps 以上高速链路过孔若产生 >20 mil (0.5 mm) Stub，需在制板工艺中指定背钻（Backdrilling）或采用盲埋孔，或干脆走 Bottom 层用完整通孔。',
          '高速差分对优选采用 0201 封装 AC 耦合电容，因焊盘与 50 Ω 线宽接近，阻抗突变可压制在 ±5 Ω 以内。',
          '尽量用“弧形拐角”或 135° 双钝角替代 90° 直角拐弯，虽单颗直角电容很小，但在 10 GHz 以上高频累积不可忽视。',
        ],
      },
    ],
    formulas: [
      {
        name: '无损传输线特征阻抗与单位长度传播延迟',
        latex: String.raw`Z_0 = \sqrt{\frac{L'}{C'}}, \qquad t_{\mathrm{pd}} = \sqrt{L' C'} = \frac{\sqrt{\varepsilon_{\mathrm{eff}}}}{c}`,
        variables: [
          { symbol: 'Z_0', meaning: '单端传输线特征阻抗', unit: 'Ω' },
          { symbol: String.raw`L', C'`, meaning: '单位长度分布电感与分布电容', unit: 'H/m, F/m' },
          { symbol: String.raw`t_{\mathrm{pd}}`, meaning: '信号沿传输线的单位长度传输延时（FR-4 内层约 6.8 ps/mm）', unit: 's/m' },
          { symbol: String.raw`\varepsilon_{\mathrm{eff}}`, meaning: '有效相对介电常数（微带线低于基材 εr，带状线等于 εr）', unit: '无量纲' },
        ],
        note: '5 mil (0.127 mm) 的等长误差在 FR-4 带状线中约等于 0.86 ps 的时间偏移（Skew）。',
      },
      {
        name: '耦合差分微带线差分阻抗经验估算',
        latex: String.raw`Z_{\mathrm{diff}} \approx 2 Z_0 \left( 1 - 0.48 \, e^{-0.96 \, S / H} \right)`,
        variables: [
          { symbol: String.raw`Z_{\mathrm{diff}}`, meaning: '紧耦合差分微带线总差分阻抗', unit: 'Ω' },
          { symbol: 'Z_0', meaning: '单根走线孤立时的单端特征阻抗', unit: 'Ω' },
          { symbol: 'S', meaning: '差分对内两条走线边缘间距', unit: 'm' },
          { symbol: 'H', meaning: '走线至参考地平面的介质厚度', unit: 'm' },
        ],
        note: '当 S ≥ 3H 时，耦合项趋近于 0，差分阻抗退化为两倍单端阻抗（Z_diff ≈ 2 Z0，松耦合）。',
      },
      {
        name: '过孔残桩（Via Stub）四分之一波长陷波谐振频率',
        latex: String.raw`f_{\mathrm{res}} = \frac{c}{4 \, L_{\mathrm{stub}} \sqrt{\varepsilon_r}}`,
        variables: [
          { symbol: String.raw`f_{\mathrm{res}}`, meaning: '过孔残桩产生全反射陷波的基频', unit: 'Hz' },
          { symbol: String.raw`L_{\mathrm{stub}}`, meaning: '过孔未参与信号传输的悬空金属孔壁长度', unit: 'm' },
          { symbol: String.raw`\varepsilon_r`, meaning: '板材 Z 轴相对介电常数', unit: '无量纲' },
          { symbol: 'c', meaning: '真空光速（3 × 10^8）', unit: 'm/s' },
        ],
        note: '在 1.6 mm 板厚中仅在 L1→L3 换层，留下 L_stub ≈ 1.3 mm，在 εr = 4.2 下 f_res ≈ 28 GHz；若 Stub 达 2.5 mm，14.6 GHz 就会严重衰减 10 Gbps 信号三次谐波。',
      },
    ],
    diagram: {
      type: 's5-diff-impedance',
      title: '差分微带线奇模耦合截面与对内等长（Intra-Pair Skew）绕线原则',
      caption:
        '左：线宽 W、间距 S、介质厚 H 与耦合电容 C_m 决定奇模差分阻抗 Z_diff；右：对内等长必须在弯道失配源头就近补偿，切忌在信号末端集中大蛇形绕线。',
    },
    pitfalls: [
      {
        title: '只要求“90Ω/100Ω 差分”，却未向板厂索取叠层并控制线宽线距',
        mistake:
          '随手用 6 mil 线宽 6 mil 间距画 USB 差分线直接发厂制板，结果 1.6 mm 两层板上的 6/6 mil 差分阻抗实际高达 ~145 Ω，导致 USB HS 眼图测试严重反射不识别。',
        solution:
          '高速差分设计优先采用四层及以上板厚紧耦合叠层，发板前用 Polar SI9000 或板厂阻抗计算器确定精确叠层参数与 W/S，并在制板说明中标注“阻抗管控 ±10%”。',
        severity: 'critical',
      },
      {
        title: '在信号到达连接器前的最后 2 cm 集中做大段蛇形绕线弥补对内等长',
        mistake:
          'D+ 和 D- 在板子中段因为拐弯产生了 30 mm 长度差，全靠末端连接器前的一串大蛇形绕线才勉强拉平总长度。',
        solution:
          '中段失配期间差分信号已处于长期相位错位并大量辐射共模噪声！必须在弯折产生的源头处就近用小幅度蛇形补偿，让两根线全程“并肩同步”。',
        severity: 'warning',
      },
      {
        title: '多对高速线密集捆绑平行走线违背 3W/5H 准则',
        mistake:
          '为了布线整齐把 4 对 LVDS 或几路并行时钟按 1W 间距紧挨着平行拉了 10 cm，导致远端串扰叠加引发误码和眼图闭合。',
        solution:
          '不同差分对之间及高速线与普通信号之间至少保留 3W（或 5H）边缘间距，空间允许时在组间加接地隔离走线（且隔离线上多打 GND 过孔）。',
        severity: 'warning',
      },
      {
        title: '仅关注走线本身等长，却在 AC 耦合电容或 TVS 焊盘处引发剧烈阻抗跌落',
        mistake:
          '走线按 85 Ω 精准控制，却串联了两颗焊盘比线宽大五倍的 0603 隔直电容且未挖空下方参考层，TDR 曲线上出现 -20 Ω 的巨大容性下陷坑。',
        solution:
          '高速串行电容优选 0201 封装，若用 0402 则在紧邻参考层对电容焊盘正下方做精确 Anti-pad 挖空补偿；ESD 防护器件必须选用专为高速线设计的直通型穿心封装。',
        severity: 'tip',
      },
    ],
    linkedLab: {
      labId: 'rc-rlc',
      preset: { mode: 'rlc-lp', r: 50, l: 10e-9, c: 4e-12 },
      label: '仿真 50Ω 传输线寄生 LC 端接阻尼',
      description: '感受特征阻抗 Z0=√(L/C) 与匹配端接对高频阶跃响应的决定性影响',
    },
    flashcards: [
      {
        id: 'fc-s5-diff-1',
        nodeId: 's5-diff-impedance',
        stageId: 'stage-5',
        category: 'concept',
        front: '微带线（Microstrip）和带状线（Stripline）在信号传输速度、EMI 屏蔽和远端串扰（FEXT）上有何本质差异？',
        back: '带状线夹在上下两个均质参考平面之间，屏蔽极佳且容性/感性前向耦合基本抵消（FEXT ≈ 0），但介电常数完全等于基材 εr，传输比微带线慢约 15%~20%；微带线传输快，但暴露在表层易对外辐射且远端串扰明显。',
      },
      {
        id: 'fc-s5-diff-2',
        nodeId: 's5-diff-impedance',
        stageId: 'stage-5',
        category: 'formula',
        front: '一对传输线的分布电感 L\' = 250 nH/m，分布电容 C\' = 100 pF/m，其单端特征阻抗 Z0 与单位长度延时分别是多少？',
        back: 'Z0 = √(250×10^-9 / 100×10^-12) = √2500 = 50 Ω；传播延时 t_pd = √(250×10^-9 × 100×10^-12) = 5 ns/m（即 5 ps/mm）。',
        formulaLatex: String.raw`Z_0 = \sqrt{\frac{L'}{C'}}, \qquad t_{\mathrm{pd}} = \sqrt{L' C'}`,
      },
      {
        id: 'fc-s5-diff-3',
        nodeId: 's5-diff-impedance',
        stageId: 'stage-5',
        category: 'selection',
        front: '常见高速接口 USB 2.0/3.x、以太网/LVDS/HDMI、PCIe 的目标差分阻抗分别是多少？',
        back: 'USB 2.0/3.x 为 90 Ω ±10%；以太网/LVDS/HDMI/MIPI 为 100 Ω ±10%；PCIe Gen3+/DDR 差分时钟通常为 85 Ω ±10%。',
      },
      {
        id: 'fc-s5-diff-4',
        nodeId: 's5-diff-impedance',
        stageId: 'stage-5',
        category: 'concept',
        front: '为什么 5 Gbps 以上的高速差分线在换层过孔后，可能需要进行“背钻（Backdrilling）”工艺？',
        back: '通孔换层后未参与传输的悬空孔壁（Via Stub）等效为一段末端开路的短传输线，在长度接近 λ/4 处发生谐振陷波并产生强烈回波反射，背钻可物理钻除多余铜柱以大幅推高谐振频率。',
      },
    ],
  },
  {
    id: 's5-emc-debug',
    stageId: 'stage-5',
    order: 4,
    title: 'EMC 传导/辐射机理、差共模滤波与暗室排错',
    subtitle: '传导 150kHz–30MHz · 辐射 30MHz–1GHz+ · DM vs CM · X/Y 电容与共模电感 · 近场定位',
    difficulty: 5,
    estimatedMinutes: 55,
    prerequisites: ['s5-power-layout', 's5-diff-impedance'],
    tags: ['传导EMI', '辐射EMI', '差模共模', '近场探头', 'Snubber'],
    intuition:
      'EMC 排错就像在嘈杂的音乐厅里抓出刺耳啸叫的源头：30 MHz 以下的传导骚扰沿着电源线偷跑进电网，而 30 MHz 以上的辐射骚扰则把外部线缆当成发射塔向空中广播。只有先用近场探头听音辨位，再把“两线反相”的差模噪声与“对地同相泄漏”的共模噪声剥离开，才能精准压制而非盲目堆料。',
    principles: [
      {
        heading: '1. 传导发射（150 kHz–30 MHz）与辐射发射（30 MHz–1 GHz+）物理机制',
        body: 'CISPR 32 / FCC Part 15 等法规将电磁骚扰划分为两大频段：150 kHz–30 MHz 的传导发射（CE）通过串联在供电线上的 50 Ω 线性阻抗稳定网络（LISN）测量，它直接反映开关电源基波与低次谐波沿电源线向电网回馈的噪声电平（单位 dBμV）；30 MHz–1 GHz+ 的辐射发射（RE）在 3 m 或 10 m 电波暗室内用双锥/对数周期天线测量电场强度（单位 dBμV/m）。在 30~200 MHz 频段，PCB 自身尺寸尚远小于波长，真正把高频噪声辐射到空中的“高效天线”往往是未滤波的电源线、USB 线或传感器外接线束上的共模电流——哪怕仅几微安的共模电流流过 1 m 长电缆，在 100 MHz 就足以导致辐射超标！',
        keyPoints: [
          'LISN 在测试频段内对电网端呈现高阻隔离、对被测设备（DUT）呈现标准 50 Ω 阻抗，确保全球实验室测得的一致性。',
          '准峰值（QP）与平均值（AV）检波器的区别：QP 对脉冲重复率高的周期性尖峰更敏感，常比峰值（PK）低几个 dB；预扫描抓 PK 包络即可快速定位问题。',
          '100 MHz 波长 λ = 3 m，四分之一波长偶极/单极天线长度恰好 0.75 m，与常见电源/数据线束高度吻合，因此 50~250 MHz 是辐射重灾区。',
        ],
      },
      {
        heading: '2. 差模（DM）与共模（CM）噪声剥离及 π 型滤波器设计',
        body: '电源线上的传导与辐射噪声由差模（DM）和共模（CM）两股成分叠加而成。差模电流（L 进 N 出，大小相等方向相反）源自开关电源输入级脉动吸流，在低频基波区（150 kHz–2 MHz）常占主导，通过跨接在 L-N 间的安规 X 电容与串联差模电感/共模电感漏感构成 LC 低通予以衰减。共模电流（L 与 N 同向流动，经开关节点散热片/变压器原副边寄生电容 C_p 泄放到机壳 PE 地再由 LISN 50 Ω 闭合）在中高频（2–30 MHz 传导及 30–300 MHz 辐射）占绝对主导！抑制 CM 必须靠双绕组同相绕制的共模扼流圈（CM Choke，对差模磁通抵消、对共模呈现 kΩ 级高感抗）与将共模噪声就地旁路回电源地的安规 Y 电容（L/N 对 PE 地，容量受人体漏电流安规上限严格限制，通常 470 pF~4.7 nF）。',
        keyPoints: [
          '共模电感两绕组同名端必须对称绕制，对工作大电流（差模）磁通完全抵消不致磁芯饱和，从而可在小体积内做出数 mH 至数十 mH 超高共模电感。',
          '无 PE 三芯接地的双线隔离设备（Class II 适配器）中，Y 电容跨接于原边热地与副边冷地之间，提供原副边变压器寄生电容 C_ww 共模电流的本地回流捷径。',
          '注意滤波器自身布局：输入电源插座入口必须最靠近 EMI 滤波器，严禁把未滤波脏线与滤波后净线平行靠近布放，以免高频空间串扰直接绕过滤波器！',
        ],
        table: {
          headers: ['噪声模态', '电流流向特征', '主要产生根源', '主要超标频段', '针对性抑制器件与动作'],
          rows: [
            ['差模噪声 (DM)', 'L 进 N 出（两线反相闭合）', 'Buck/PFC 输入脉动电流、输入电容 ESR/ESL 压降', '150 kHz ~ 3 MHz 传导为主', '加大/优化 C_in、跨接 X 电容、串联差模电感（或利用 CMC 漏感）'],
            ['共模噪声 (CM)', 'L/N 同相流出 → 经 C_p 入 PE 地返回', 'SW 节点高 dv/dt 通过散热片/变压器寄生电容耦合', '2~30 MHz 传导 + 30~300 MHz 辐射', '高磁导率共模电感 (CMC) + 跨接 Y 电容、减小 SW 面积、增加变压器屏蔽层'],
          ],
        },
      },
      {
        heading: '3. 近场探头精准定位与源头级硬核整改三板斧',
        body: '暗室整改切忌“盲人摸象式乱贴铜箔/磁环”，工程标准排错流为“外线拔除法 → 近场定位法 → 源头验证法”：先逐一拔掉非必要外接电缆确认辐射耦合载体；再将近场磁场 H 环探头（感应高 di/dt 环路与电感漏磁）及电场 E 针探头（感应高 dv/dt 节点）接在频谱分析仪上，在 PCB 表面逐区域扫描，对比频谱仪在超标频点（如 168 MHz 窄带尖峰）的幅度峰值即可精确锁定元凶器件。定位后优先从噪声源头压制：1) 适当增大门极串联电阻 R_g 放缓开关边沿 dV/dt（牺牲微弱效率换取高次谐波骤降）；2) 在 SW 与 PGND 间精准匹配 RC 缓冲电路（Snubber），阻尼掉 100~300 MHz 寄生 LC 振铃；3) 对主时钟或 DCDC 开启展频调制（SSCG），将尖锐单频窄带峰能量均匀涂抹展宽，可快速压低 QP/PK 读数 6~12 dB。',
        keyPoints: [
          '近场 H 环探头有方向性：环面平行于被测导线方向时耦合磁通最大，旋转 90° 读数骤降，可用于辨别多条邻近线缆中究竟哪一条在泄流。',
          '开关电源常见 80~250 MHz 宽带驼峰通常是开关管寄生输出电容 C_oss 与热回路寄生电感 L_par 谐振所致，紧贴上下管加 RC Snubber 往往立竿见影。',
          '排错记录原则：每次仅修改单一变量并保存基线截图，在电缆出口加扣式铁氧体磁环可瞬间验证该电缆是否为主要共模辐射天线。',
        ],
      },
    ],
    formulas: [
      {
        name: '高 dv/dt 开关节点寄生电容注入的共模位移电流',
        latex: String.raw`I_{\mathrm{CM}} = C_p \cdot \frac{dV_{\mathrm{sw}}}{dt}`,
        variables: [
          { symbol: String.raw`I_{\mathrm{CM}}`, meaning: '注入机壳或参考大地的共模噪声电流峰值', unit: 'A' },
          { symbol: 'C_p', meaning: 'SW 节点/散热片对机壳地或变压器原副边的寄生耦合电容', unit: 'F' },
          { symbol: String.raw`\frac{dV_{\mathrm{sw}}}{dt}`, meaning: '开关节点电压跳变速率', unit: 'V/s' },
        ],
        note: '若 C_p = 20 pF、dV/dt = 20 V/ns (2×10^10 V/s)，瞬态共模注入电流可达 400 mA，必须减小散热片耦合面积并降低边沿速率。',
      },
      {
        name: '线缆共模电流引起的远场辐射电场强度',
        latex: String.raw`E_{\mathrm{CM}} \approx 1.257 \times 10^{-6} \, \frac{f \cdot L_{\mathrm{cable}} \cdot I_{\mathrm{CM}}}{r}`,
        variables: [
          { symbol: String.raw`E_{\mathrm{CM}}`, meaning: '距离 r 处的共模单极天线辐射电场强度', unit: 'V/m' },
          { symbol: 'f', meaning: '谐波频率（远低于电缆谐振半波频率时成立）', unit: 'Hz' },
          { symbol: String.raw`L_{\mathrm{cable}}`, meaning: '等效辐射外接电缆长度', unit: 'm' },
          { symbol: String.raw`I_{\mathrm{CM}}`, meaning: '电缆上的共模电流幅值', unit: 'A' },
          { symbol: 'r', meaning: '暗室测量距离（3 m 或 10 m）', unit: 'm' },
        ],
        note: '在 3 m 暗室中，100 MHz 下 1 m 长线缆仅需 10 μA（20 dBμA）共模电流就会产生 419 μV/m ≈ 52.4 dBμV/m 辐射，直接突破 CISPR Class B 40 dBμV/m 限值！',
      },
      {
        name: 'SW 节点 RC Snubber 阻尼参数与损耗计算',
        latex: String.raw`R_{\mathrm{snub}} \approx \sqrt{\frac{L_{\mathrm{par}}}{C_{\mathrm{oss}}}}, \qquad P_{\mathrm{snub}} = C_{\mathrm{snub}} V_{\mathrm{in}}^2 f_{\mathrm{sw}}`,
        variables: [
          { symbol: String.raw`R_{\mathrm{snub}}`, meaning: '吸收振铃的阻尼电阻（典型 1~10 Ω，无感厚膜）', unit: 'Ω' },
          { symbol: String.raw`L_{\mathrm{par}}, C_{\mathrm{oss}}`, meaning: '热回路总寄生电感与开关管输出结电容', unit: 'H, F' },
          { symbol: String.raw`C_{\mathrm{snub}}`, meaning: '缓冲电容（一般取 (2~4) × C_oss，约 330 pF~2.2 nF）', unit: 'F' },
          { symbol: String.raw`P_{\mathrm{snub}}`, meaning: '阻尼电阻每个开关周期承受的充放电总热功耗', unit: 'W' },
        ],
        note: '切勿忘记校核 R_snub 的额定功耗与脉冲耐受能力！24V、500kHz 下用 1 nF Snubber 功耗即达 0.288 W，0603 电阻会直接烧毁。',
      },
    ],
    diagram: {
      type: 's5-emc-debug',
      title: '传导发射 (Conducted EMI) 差模 DM 与共模 CM 滤波拓扑路径',
      caption:
        '左端 LISN 提供 50 Ω 射频采样基准；青色路径为 L↔N 往返的差模噪声，依赖 C_X 电容就近短接；红色路径为开关节点通过寄生电容 C_p 泄漏到 PE 机壳地的共模噪声，须依靠共模扼流圈高阻拦截并经 C_Y 旁路回流。',
    },
    pitfalls: [
      {
        title: '在共模电感内部两根绕组之间或滤波器输入输出端下面大面积铺铜',
        mistake:
          'PCB 布局时把电源入口的输入滤波前（脏区）与滤波后（净区）布得紧挨着，甚至把未滤波的输入线跨在共模电感顶部或底面参考铜皮上。',
        solution:
          'EMI 滤波器输入与输出之间严格执行单向直线“隔离带”布局，禁止任何铺铜或信号线横跨在共模电感投影区底下，避免空间容性耦合让几十 dB 滤波效果归零。',
        severity: 'critical',
      },
      {
        title: '看到 EMI 辐射超标就盲目狂加 Y 电容容量',
        mistake:
          '测试发现 10 MHz~100 MHz 超标，将市电入口 Y 电容一路从 2.2 nF 换到 47 nF，辐射暂时压下去了，结果在安规耐压及漏电流测试中直接电人（超过 0.25~3.5 mA 限值）无法出货。',
        solution:
          '市电 AC 接口的 Y 电容总容量受漏电流上限刚性约束（一般单颗 ≤ 2.2 nF~4.7 nF），超标应重点优化共模电感绕制与高频阻抗曲线，以及压低 PCB 开关源头 dV/dt 与热回路面积。',
        severity: 'critical',
      },
      {
        title: '忽略 Snubber 电阻功耗导致高温老化开路或炸机',
        mistake:
          '为了尽快压掉 SW 振铃，随手并了一颗 4.7 nF 电容配一颗 0603 的 2.2 Ω 电阻在 48 V / 400 kHz Buck 芯片 SW 脚上，暗室测试通过，量产烤机 10 分钟电阻冒烟烧毁。',
        solution:
          '严格按 P = C_snub · Vin² · fsw 核算耗散功率（48² × 4.7 nF × 400 kHz = 4.3 W！），C_snub 应先测出无缓冲振铃频率再用经典倍频法精确求 L_par 与最小必要电容，并按降额选用 1206/2512 功率电阻。',
        severity: 'warning',
      },
      {
        title: '把接口屏蔽外壳（金属壳/USB 外壳）悬浮不接，或只用一根细长跳线接主地',
        mistake:
          '为了“防止地环路干扰”，将金属连接器外壳完全悬空，或用一条长 3 cm、宽 10 mil 走线连回远端 GND，高频下该细线电感达 30 nH，外壳反而变成强效辐射电极。',
        solution:
          'I/O 接口屏蔽壳应就近通过低电感多过孔、RC 并联（1 MΩ // 1 nF 耐高压）或直接硬接地接至参考屏蔽/机壳地，把电缆上的共模噪声就地在接口处泄放回流。',
        severity: 'tip',
      },
    ],
    linkedLab: {
      labId: 'calc',
      calcTab: 'db',
      label: '换算 EMC dBµV 与倍频衰减余量',
      description: '使用分贝与电压/功率换算器快速估算滤波器衰减需求',
    },
    flashcards: [
      {
        id: 'fc-s5-emc-1',
        nodeId: 's5-emc-debug',
        stageId: 'stage-5',
        category: 'concept',
        front: '为什么 30~200 MHz 辐射发射（RE）超标的首要元凶通常是“共模电流”，而不是较大的“差模工作电流”？',
        back: '因为差模电流在 PCB 相邻正负线间紧密抵消（微小电小环），辐射效率极低；而共模电流（哪怕仅几微安）会顺着外接电源线或数据线同相流动，把整根线缆变成接近四分之一波长的单极高效发射天线。',
      },
      {
        id: 'fc-s5-emc-2',
        nodeId: 's5-emc-debug',
        stageId: 'stage-5',
        category: 'selection',
        front: '电源输入 EMI 滤波器中，X 电容、Y 电容和共模电感（CMC）各自抑制什么模态的噪声？',
        back: 'X 电容跨接于 L-N 之间，低阻抗旁路抑制差模（DM）噪声；共模电感双绕组同相绕制，对工作差模电流磁通抵消，专对共模（CM）噪声呈高阻抗阻断；Y 电容跨接于 L/N 与 PE 机壳地之间，为共模噪声提供本地高频旁路返回路径。',
      },
      {
        id: 'fc-s5-emc-3',
        nodeId: 's5-emc-debug',
        stageId: 'stage-5',
        category: 'formula',
        front: '某 24 V 输入、开关频率 fsw = 500 kHz 的电源，在 SW 节点添加 RC Snubber，选取 C_snub = 1 nF，电阻至少需承受多大稳态功耗？',
        back: '每个开关周期电容在 0V 与 24V 间充放电一次，总能量全消耗在电阻上：P_snub = C_snub · Vin² · fsw = 1×10^-9 × 24² × 5×10^5 = 0.288 W，工程降额应至少选用 0.5 W（如 1210/2010）以上阻尼电阻。',
        formulaLatex: String.raw`P_{\mathrm{snub}} = C_{\mathrm{snub}} V_{\mathrm{in}}^2 f_{\mathrm{sw}}`,
      },
      {
        id: 'fc-s5-emc-4',
        nodeId: 's5-emc-debug',
        stageId: 'stage-5',
        category: 'concept',
        front: '在电波暗室排查超标窄带尖峰时，如何快速区分“近场 H 环探头”与“近场 E 针探头”的应用场景？',
        back: '磁场 H 环探头对大电流脉冲环路（如 Buck 热回路、功率电感漏磁、高频时钟走线电流）敏感且具有方向性；电场 E 针探头对高 dv/dt 电压节点（如 SW 节点、未屏蔽的晶振引脚、变压器绕组端）高度敏感。',
      },
    ],
  },
  {
    id: 's5-lab-instruments',
    stageId: 'stage-5',
    order: 5,
    title: '实验室仪器实测方法论与防假象避坑指南',
    subtitle: '1X vs 10X 探头 · 接地弹簧针 · 20 MHz 纹波测试 · 四线电阻与负担电压 · 上电限流清单',
    difficulty: 4,
    estimatedMinutes: 45,
    prerequisites: ['s5-power-layout', 's5-emc-debug'],
    tags: ['示波器探头', '接地弹簧', '电源纹波', '负担电压', 'Bring-up'],
    intuition:
      '示波器与万用表是硬件工程师观察微观电路的眼睛，但错误接法会瞬间制造出以假乱真的幻觉。用十厘米长鳄鱼夹地线去测开关电源纹波，等于在探头前端接入一只 150 nH 的天线拾音器；屏幕上几百毫伏的恐怖高频振铃往往并非电路故障，而是测试环路亲手编造的测量伪影。',
    principles: [
      {
        heading: '1. 示波器 1X vs 10X 探头、补偿校准与接地环路陷阱',
        body: '无源探头切换到 1X 档时，信号不经衰减电阻直接接入示波器同轴电缆，其等效输入电容高达 80~120 pF，且内部同轴线分布效应使实际可用带宽骤降至区区 ~10 MHz；用 1X 探头去测 20 MHz 时钟或直接触碰运放输出脚，巨大的容性负载会直接把方波压成三角波甚至把运放诱发自激！正确习惯是日常默认锁定 10X 档（输入电容降至 10~15 pF，全带宽可用），并在开机后接示波器自带 1 kHz 方波校准端旋转微调电容，消除过补偿（尖峰）或欠补偿（圆角）。测高速边沿或几十毫伏级电源纹波时，长达 10~15 cm 的鳄鱼夹接地线具有 ~150 nH 寄生电感，不仅与探头电容谐振在 ~100 MHz 产生虚假振铃，还像环形天线一样拾取开关磁场辐射。必须拔掉探头钩帽，套上接地弹簧针（Tip-and-Barrel，<10 nH）直接跨接在输出电容两端焊盘上，并开启示波器 20 MHz 带宽限制以滤除空间高频共模毛刺。',
        keyPoints: [
          '测量 <20 mVpp 超低纹波时，若 10X 探头本底噪声（示波器前端噪声被放大 10 倍）过大，可使用“1X 探头（仅看 20 MHz 以内低频纹波）”或“50 Ω 同轴电缆隔直电容直接焊板法（Pig-tail Coax）”获取最高信噪比。',
          '测量强电磁辐射或高 dv/dt 开关节点（如非隔离市电母线 MOS 管高端 V_GS）时，严禁将普通示波器接地夹直接夹在高压浮地节点上！示波器地线与机壳大地相连，接错即发生对地炸机短路，必须采用高压差分探头。',
          '测量数字上升沿（如 1 ns 边沿）时，示波器与探头系统总带宽应 ≥ 3~5 倍信号最高有效频率（即 ≥ 1.0~1.5 GHz），否则测得的上升时间全被仪器自身拖慢。',
        ],
        table: {
          headers: ['测试接法', '典型带宽', '探头输入电容/负载', '接地环路电感', '典型适用场景'],
          rows: [
            ['10X 探头 + 长鳄鱼夹地线', '受环路谐振限制', '10 MΩ // 12~15 pF', '~120~150 nH（大天线环）', '低频控制逻辑、缓变直流观察（严禁用于高频边沿与电源纹波）'],
            ['10X 探头 + 接地弹簧针', '全标称带宽 (100~500 MHz)', '10 MΩ // 12~15 pF', '< 10 nH（极小环路）', '高速数字边沿、MOSFET 栅极振铃、常规 DC-DC 纹波测试（标配）'],
            ['1X 探头 + 接地弹簧 + 20MHz 限宽', '~6~10 MHz', '1 MΩ // 80~120 pF', '< 10 nH', '超低噪声 LDO 毫伏级纹波（注意不可接触高速或高阻容敏节点）'],
            ['50Ω 同轴线直焊 + 隔直电容', '> 1 GHz', '50 Ω 交流负载（无 10X 底噪放大）', '< 3 nH', '高精度高速电源完整性（PDN 纹波/噪声）与严苛暗室板级调试'],
          ],
        },
      },
      {
        heading: '2. 万用表四线开尔文测阻与电流档“负担电压（Burden Voltage）”陷阱',
        body: '普通二线万用表测量 <1 Ω 的铜箔电阻、电感 DCR 或采样电阻时，红黑表笔引线及接触电阻（合计可达 0.2~0.5 Ω）会彻底淹没真实阻值；台式六位半万用表开启“4-Wire Ω（四线制）”模式时，一对 Force 线注入恒定测试电流，另一对高阻 Sense 线独立跨接在被测件焊盘内侧测压降，彻底消除表笔线阻干扰。另一个极易踩中的坑是测量物联网 MCU 低功耗休眠电流（uA 级）：普通万用表在 uA 档位内部串联的采样分流电阻高达 100 Ω~1 kΩ！当 MCU 每隔 1 秒突然唤醒发射无线脉冲（峰值电流 20 mA）时，万用表内部瞬间产生高达 2~20 V 的“负担电压（Burden Voltage = I · R_shunt）”，直接把芯片电源拉掉电重启，使系统永远陷入复位死循环！',
        keyPoints: [
          '测休眠-唤醒动态功耗时，应在万用表两端并联一颗常闭旁路开关，先闭合开关让系统启动并进入休眠后再断开读取 uA 电流；或换用低内阻动态电流分析仪（如 Nordic PPK2 / Joulescope）。',
          '万用表测量高速 PWM 电压或非线性开关节点时，内部积分 ADC 读数并非真实有效值，且非真有效值（True RMS）表测方波会产生严重读数偏差。',
          '毫欧采样或电源微弱温漂排查应结合高分辨率热像仪或四线微欧计，避免单凭手感盲测。',
        ],
      },
      {
        heading: '3. 电子负载动态测试与新板“限流上电（Smoke Test）”标准规范',
        body: '检验电源设计是否健壮，不能只测静态空载电压，必须上可编程电子负载完成全工况验证：CC（恒流模式）扫描满载效率与热平衡温升；CR（恒阻模式）验证阻性负载及 Foldback 限流特性；Dynamic（动态阶跃模式，如设置 0.5 A ↔ 3 A 周期跳变、斜率 1 A/μs）配合示波器 AC 耦合抓取输出过冲/下冲幅度及恢复波形，这是在实验室直接透视环路相位裕度的“照妖镜”——若阶跃后出现持续多周期减幅振荡，说明相位裕度不足（<35°），必须回改补偿网络！此外，任何新回来的样板首次通电（Bring-up），必须严格执行标准上电核查清单（Checklist），把炸机风险扼杀在毫秒级限流之内。',
        keyPoints: [
          '新板 Bring-up 黄金五步：1) 断电用万用表通断/阻值档测量所有电源轨对地阻抗排除硬短路；2) 拔掉可插拔核心板或断开负载磁珠先测前端电源；3) 台式电源设好电压并把限流设在略高于空载预期（如 100~200 mA）；4) 上电瞬间紧盯电流表与热像仪/手感有无异常发热；5) 逐级确认基准电压、各供电轨纹波正常后再放开限流加载。',
          '用电子负载测大电流电源时，电子负载内部功率引线电感很大，必须在电源输出端紧靠负载接线柱并一颗大电容稳定环路，并用独立 Sense 线连接电源输出端避免长导线压降误导效率测试。',
          '电源动态阶跃测试时，观察下冲 ΔV_undershoot 与恢复时间 t_settle，确认最低跌落电压仍高于后级 MCU/FPGA 的 BOR（欠压复位）阈值。',
        ],
      },
    ],
    formulas: [
      {
        name: '示波器测试系统级联上升时间与带宽',
        latex: String.raw`t_{r,\mathrm{meas}} = \sqrt{t_{r,\mathrm{dut}}^2 + t_{r,\mathrm{scope}}^2 + t_{r,\mathrm{probe}}^2}, \qquad \mathrm{BW} \approx \frac{0.35}{t_r}`,
        variables: [
          { symbol: String.raw`t_{r,\mathrm{meas}}`, meaning: '示波器屏幕上实际观测到的边沿上升时间', unit: 's' },
          { symbol: String.raw`t_{r,\mathrm{dut}}`, meaning: '被测电路信号真实的物理上升时间', unit: 's' },
          { symbol: String.raw`t_{r,\mathrm{scope}}, t_{r,\mathrm{probe}}`, meaning: '示波器机身与探头各自固有的上升时间', unit: 's' },
          { symbol: String.raw`\mathrm{BW}`, meaning: '单极高斯响应系统的 -3 dB 等效带宽', unit: 'Hz' },
        ],
        note: '一台 100 MHz 示波器（t_r ≈ 3.5 ns）配 1X 探头（~10 MHz, t_r ≈ 35 ns）测 2 ns 方波，屏幕上升沿将被完全失真为 35.2 ns！',
      },
      {
        name: '探头接地引线电感导致的虚假振铃谐振频率',
        latex: String.raw`f_{\mathrm{ring}} = \frac{1}{2\pi \sqrt{L_{\mathrm{gnd}} \, C_{\mathrm{probe}}}}`,
        variables: [
          { symbol: String.raw`f_{\mathrm{ring}}`, meaning: '接地环路与探头电容自激形成的假振铃中心频率', unit: 'Hz' },
          { symbol: String.raw`L_{\mathrm{gnd}}`, meaning: '探头接地夹引线与被测回路构成的寄生电感（鳄鱼夹约 120~150 nH）', unit: 'H' },
          { symbol: String.raw`C_{\mathrm{probe}}`, meaning: '10X 探头输入寄生电容（约 10~15 pF）', unit: 'F' },
        ],
        note: '取 L_gnd = 150 nH、C_probe = 12 pF 时，f_ring ≈ 119 MHz——这恰好落在电源屏幕最常见“伪振铃”频段，换接地弹簧（<10 nH）后瞬间消失。',
      },
      {
        name: '万用表电流档负担电压（Burden Voltage）压降',
        latex: String.raw`V_{\mathrm{burden}} = I_{\mathrm{peak}} \cdot R_{\mathrm{shunt,DMM}}`,
        variables: [
          { symbol: String.raw`V_{\mathrm{burden}}`, meaning: '流经万用表内部采样子电阻时损失在表内的压降', unit: 'V' },
          { symbol: String.raw`I_{\mathrm{peak}}`, meaning: '被测电路工作或唤醒瞬间的峰值电流', unit: 'A' },
          { symbol: String.raw`R_{\mathrm{shunt,DMM}}`, meaning: '万用表当前量程对应的内部分流电阻（uA 档常达 100 Ω~1 kΩ）', unit: 'Ω' },
        ],
        note: '3.3 V 系统若串在 100 Ω 的 uA 档位下唤醒抽流 15 mA，表内瞬间吃掉 1.5 V，MCU 供电跌至 1.8 V 立即复位。',
      },
    ],
    diagram: {
      type: 's5-lab-instruments',
      title: '长鳄鱼夹接地环路伪振铃 vs 接地弹簧针（Tip & Barrel）真实纹波对比',
      caption:
        '左：使用长鳄鱼夹地线引入 ~150 nH 电感天线环路，示波器捕获出 ±400 mV @ ~130 MHz 高频假振铃；右：拔掉探头帽套上接地弹簧针紧贴 Cout 两端焊盘测量，环路电感降至 <10 nH，还原 24 mVpp 真实开关纹波。',
    },
    pitfalls: [
      {
        title: '用普通无源探头夹持市电隔离前级开关管高端或桥臂中点，引发炸机跳闸',
        mistake:
          '调试 220 VAC 反激或半桥电源时，随手把普通示波器无源探头的黑色鳄鱼夹直接夹在高压热地之外的悬浮节点（如高端 MOS 源极）上，想看驱动波形 V_GS。',
        solution:
          '普通示波器所有通道的地夹都直接连着市电插头的保护大地 PE！夹到浮地高压点瞬间形成相线对大地直接短路炸机，务必使用隔离高压差分探头（切忌拔掉示波器电源三脚地线“浮地测量”，极易电击伤人）。',
        severity: 'critical',
      },
      {
        title: '用 10 cm 长鳄鱼夹测电源纹波，误判芯片不稳定而耗费数天改板',
        mistake:
          '测得 3.3 V Buck 输出纹波竟高达 350 mVpp，上面挂满剧烈高频毛刺，反复更换昂贵固态电容和磁珠依然纹丝不动，最后才发现是鳄鱼夹拾取了电感空间辐射。',
        solution:
          '测纹波严禁使用长鳄鱼夹！统一拆下探头钩帽换上最短接地弹簧针直接点在输出电容焊盘上，同时开启示波器 20 MHz 带宽限制（测 100 MHz+ 振铃才用全带宽）。',
        severity: 'critical',
      },
      {
        title: '用 1X 档示波器探头直接测量高速 SPI 时钟或高增益运放输出脚',
        mistake:
          '以为 1X 档不衰减信号能看得更清，结果探头高达 100 pF 的输入电容直接把精密运放拖进自激振荡，或者把 40 MHz SPI 边沿衰减得面目全非。',
        solution:
          '常规测试一律锁定 10X 档并检查补偿方波；遇到对 10 pF 依然敏感的高阻节点（如晶振引脚、高阻抗 RC），需串联 100 Ω~1 kΩ 隔直探针或改用 <1 pF 有源探头。',
        severity: 'warning',
      },
      {
        title: '新焊样板不经阻值排查与限流保护，直接用电池或大电流电源硬上电',
        mistake:
          '拿到刚贴片回来的首版硬件板，迫不及待接上 12V 30A 航模电池或未设限流的适配器，结果一颗贴反的钽电容或连锡电源引脚瞬间冒烟烧黑整块内层铜皮。',
        solution:
          '严格执行“断电测对地阻值 → 台式可调电源预设低限流（100 mA 起）上电 → 逐级测量各路供电稳态后再放开限流”的 Bring-up 安全流程。',
        severity: 'critical',
      },
    ],
    linkedLab: {
      labId: 'mosfet',
      preset: {
        vdrive: 10,
        rg: 22,
        qg: 30,
        qgdRatio: 0.35,
        vbus: 24,
        id: 8,
        fsw: 200,
      },
      label: '对比高 dV/dt 引起的测量振铃与栅极调节',
      description: '调节 Rg 观察边沿速度与振铃/开关损耗的折中关系',
    },
    flashcards: [
      {
        id: 'fc-s5-lab-1',
        nodeId: 's5-lab-instruments',
        stageId: 'stage-5',
        category: 'waveform',
        front: '用长 10 cm 鳄鱼夹地线测量 Buck 电源输出纹波时，屏幕上经常出现上百毫伏、上百 MHz 的高频振铃，它从何而来？如何消除？',
        back: '这是测量伪影！长鳄鱼夹接地线电感（~150 nH）既像环形天线拾取开关漏磁，又与探头输入电容（~12 pF）发生自激谐振。消除方法：拔掉探头帽套上接地弹簧针（<10 nH）直接跨接在输出电容两端，并开启 20 MHz 带宽限制。',
        formulaLatex: String.raw`f_{\mathrm{ring}} = \frac{1}{2\pi\sqrt{L_{\mathrm{gnd}} C_{\mathrm{probe}}}}`,
      },
      {
        id: 'fc-s5-lab-2',
        nodeId: 's5-lab-instruments',
        stageId: 'stage-5',
        category: 'selection',
        front: '为什么日常调试几乎总是把无源探头拨到 10X 档，而不推荐使用 1X 档？',
        back: '1X 档内部等效输入电容高达 80~120 pF 且可用带宽骤降至 ~10 MHz，极易负载拖垮高速信号或诱发运放自激振荡；10X 档可将容性负载降至 10~15 pF 并释放探头全带宽（使用前需用 1 kHz 方波校准补偿）。',
      },
      {
        id: 'fc-s5-lab-3',
        nodeId: 's5-lab-instruments',
        stageId: 'stage-5',
        category: 'concept',
        front: '用万用表 uA 档串联测量低功耗 MCU 睡眠与唤醒电流时，为什么常常导致 MCU 反复重启？',
        back: '因为万用表在 uA 档位内部分流电阻很大（100 Ω~1 kΩ），一旦 MCU 唤醒抽取几毫安至几十毫安瞬态电流，表内就会产生数伏的负担电压（Burden Voltage = I · R_shunt），瞬间把 MCU 供电拉低到欠压复位阈值以下。',
        formulaLatex: String.raw`V_{\mathrm{burden}} = I_{\mathrm{peak}} \cdot R_{\mathrm{shunt,DMM}}`,
      },
      {
        id: 'fc-s5-lab-4',
        nodeId: 's5-lab-instruments',
        stageId: 'stage-5',
        category: 'concept',
        front: '新焊接 PCB 样板首次上电（Bring-up）的标准安全排错顺序是什么？',
        back: '1) 断电用万用表测各电源轨对地阻值排除短路；2) 台式可调电源先设目标电压并限制在低安全电流（如 100~200 mA）；3) 上电瞬间盯电流读数并摸/热像查异常温升；4) 逐级确认基准与各路电源正常后，再放开限流带载与跑电子负载动态阶跃测试。',
      },
    ],
  },
];
