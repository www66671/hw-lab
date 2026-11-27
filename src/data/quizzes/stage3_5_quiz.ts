import type { QuizQuestion } from '../../types';

export const STAGE_3_5_QUESTIONS: QuizQuestion[] = [
  // ==================== Stage 3: s3-ldo ====================
  {
    id: 'q-s3-ldo-1',
    nodeId: 's3-ldo',
    stageId: 'stage-3',
    type: 'waveform',
    difficulty: 2,
    waveformId: 'wf-ldo-dropout',
    prompt:
      '如图所示为某 3.3 V LDO（标称压差 V_DO = 250 mV）在输入电压 V_IN 跌落过程中的实测波形：起初 V_IN = 4.5 V（含 100 mVpp 开关纹波）时，V_OUT 稳定且极其平滑；当 V_IN 跌落至 3.45 V 以下后，V_OUT 不仅随之塌陷，而且输出端突然出现了与输入几乎同幅度的纹波。这是因为：',
    options: [
      { id: 'a', text: 'LDO 进入了 Dropout（低压差线性区），调整管（PMOS）完全导通失去放大调节余量，输出近似等于 V_IN - I_load·R_DS(on)，PSRR 急剧崩塌导致输入纹波直通输出' },
      { id: 'b', text: 'LDO 触发了过流保护（OCP）打嗝模式，使输出叠加了开关纹波' },
      { id: 'c', text: '输出电容 ESR 过高引起了内部反馈环路自激振荡' },
      { id: 'd', text: '输入电压过低导致基准带隙电路反转输出负压' },
    ],
    correctOptionIds: ['a'],
    explanation:
      'LDO 拥有高 PSRR 的前提是调整管工作在饱和（恒流）区且具有足够的 V_DS 裕量（即 V_IN ≥ V_OUT + V_DO，本题需 ≥ 3.55 V）。一旦 V_IN 跌入压差区，PMOS 调整管栅极被误差放大器全力拉低进入深线性区（等效纯电阻 R_DS(on)），环路增益降为零，PSRR 跌落至接近 0 dB，输入噪声与纹波直接穿透到输出端。',
    tags: ['LDO', 'Dropout', 'PSRR'],
  },
  {
    id: 'q-s3-ldo-2',
    nodeId: 's3-ldo',
    stageId: 'stage-3',
    type: 'calculation',
    difficulty: 1,
    prompt:
      '某微功耗 CMOS LDO（静态电流 I_q ≈ 50 µA 可忽略）将 V_IN = 5.0 V 降压至 V_OUT = 3.3 V，持续为负载提供 I_load = 0.5 A 电流。已知实际 PCB 封装结到环境热阻 θ_JA = 60 °C/W，环境温度 T_A = 55 °C，求该 LDO 的稳态结温 T_J（单位：°C）。',
    formulaHintLatex: String.raw`T_J = T_A + (V_{\text{IN}} - V_{\text{OUT}}) \cdot I_{\text{load}} \cdot \theta_{JA}`,
    numericAnswer: {
      value: 106,
      tolerancePercent: 1,
      unit: '°C',
      displayAnswer: '106 °C',
    },
    explanation:
      'LDO 调整管耗散功率 P_D = (5.0 - 3.3) V × 0.5 A = 0.85 W；温升 ΔT = P_D × θ_JA = 0.85 W × 60 °C/W = 51 °C；稳态结温 T_J = 55 °C + 51 °C = 106 °C。工程上一般要求 T_J ≤ 125 °C 留出热降额裕量。',
    explanationFormulaLatex: String.raw`P_D = (5.0 - 3.3) \times 0.5 = 0.85\text{ W}, \quad T_J = 55 + 0.85 \times 60 = 106\,^\circ\text{C}`,
    tags: ['LDO功耗', '热阻', '结温计算'],
  },

  // ==================== Stage 3: s3-dcdc-topo ====================
  {
    id: 'q-s3-dcdc-topo-1',
    nodeId: 's3-dcdc-topo',
    stageId: 'stage-3',
    type: 'single',
    difficulty: 2,
    prompt:
      '对比 Buck、Boost 与非隔离反相 Buck-Boost 三种基本 DC-DC 拓扑的端口电流连续性及环路特性，下列说法正确的是：',
    options: [
      { id: 'a', text: 'Buck 的输入电流连续平滑而输出电流脉冲断续，因此输出滤波电容比输入电容更关键' },
      { id: 'b', text: 'Boost 在连续导通模式（CCM）下存在右半平面零点（RHPZ），它提供 +20 dB/dec 增益却带来 -90° 相位滞后，极大限制了环路带宽' },
      { id: 'c', text: 'Buck-Boost 的输入与输出端因为均有电感直连，所以输入输出电流全部连续' },
      { id: 'd', text: '同步 Buck 在任何情况下效率都比异步肖特基 Buck 低' },
    ],
    correctOptionIds: ['b'],
    explanation:
      'Buck 是“输入脉冲、输出电感续流连续”，输入电容承受高 RMS 纹波电流而非常关键；Boost 是“输入电感连续、输出二极管/同步管脉冲”，输出电容纹波应力极大，且 CCM Boost 与 Buck-Boost 能量需先在导通期储存于电感、关断期才送往输出，占空比突然增大时瞬时输出电流先降后升，数学上表现为不可消除的右半平面零点（RHPZ），迫使环路穿越频率必须远低于 f_RHPZ。',
    tags: ['DC-DC拓扑', 'RHPZ', '端口纹波'],
  },
  {
    id: 'q-s3-dcdc-topo-2',
    nodeId: 's3-dcdc-topo',
    stageId: 'stage-3',
    type: 'calculation',
    difficulty: 2,
    prompt:
      '某同步 Buck 降压转换器参数如下：V_IN = 12 V，V_OUT = 3.3 V，开关频率 f_sw = 500 kHz，满载输出电流 I_OUT = 2.0 A。若按电感电流纹波率 r = ΔI_L / I_OUT = 30%（即 ΔI_L = 0.6 A）设计，忽略开关管压降，理论所需电感量 L 约为多少 µH？（保留一位小数）',
    formulaHintLatex: String.raw`L = \frac{(V_{\text{IN}} - V_{\text{OUT}}) \cdot D}{f_{\text{sw}} \cdot \Delta I_L}, \quad D = \frac{V_{\text{OUT}}}{V_{\text{IN}}}`,
    numericAnswer: {
      value: 7.98,
      tolerancePercent: 2,
      unit: 'µH',
      displayAnswer: '8.0 µH',
    },
    explanation:
      '稳态占空比 D = 3.3 / 12 = 0.275。电感导通期间承受电压 V_IN - V_OUT = 8.7 V，时间 t_on = D / f_sw = 0.55 µs。代入电感公式 L = (8.7 × 0.275) / (500 kHz × 0.6 A) ≈ 7.975 µH，工程上常取标称值 8.2 µH（或 6.8 µH / 10 µH）。',
    explanationFormulaLatex: String.raw`L = \frac{(12 - 3.3) \times (3.3 / 12)}{500 \times 10^3 \times 0.6} = \frac{2.3925}{3 \times 10^5} \approx 7.98\ \mu\text{H}`,
    tags: ['Buck电感计算', '纹波率', '占空比'],
  },

  // ==================== Stage 3: s3-ccm-dcm ====================
  {
    id: 'q-s3-ccm-dcm-1',
    nodeId: 's3-ccm-dcm',
    stageId: 'stage-3',
    type: 'waveform',
    difficulty: 2,
    waveformId: 'wf-buck-dcm',
    prompt:
      '如图所示为某异步（或二极管仿真）Buck 转换器在轻载下测得的 SW 开关节点电压与电感电流波形，在每个周期后半段 SW 节点出现了衰减的正弦振铃并最终稳定在 V_OUT 电平。关于该波形的分析，正确的是：',
    options: [
      { id: 'a', text: '转换器已进入断续导通模式（DCM），电感电流归零后功率电感 L 与开关节点寄生电容 C_oss 形成 LC 自由谐振振铃，占空比随负载减轻而减小' },
      { id: 'b', text: '电感发生了磁饱和，必须立刻增大输入电压以消除振铃' },
      { id: 'c', text: '该振铃表明下管发生了直通短路，必须加大死区时间至 50%' },
      { id: 'd', text: '说明控制环路彻底失稳，实际输出电压必然失控飞升至 V_IN' },
    ],
    correctOptionIds: ['a'],
    explanation:
      '在异步 Buck 或启用二极管仿真（DEM/PFM）的同步 Buck 轻载工况下，当电感电流下降至零后，续流管关断阻断反向电流，SW 节点同时失去高/低边钳位而处于高阻悬空状态。此时电感 L 与 SW 节点总寄生电容 C_node（含 MOSFET C_oss 与二极管结电容）发生衰减自由振荡，最终稳定于 V_OUT，这是 DCM 模式的典型标志而非故障。',
    explanationFormulaLatex: String.raw`f_{\text{ring}} = \frac{1}{2\pi\sqrt{L \cdot C_{\text{node}}}}`,
    tags: ['DCM', 'SW振铃', '轻载模式'],
  },
  {
    id: 'q-s3-ccm-dcm-2',
    nodeId: 's3-ccm-dcm',
    stageId: 'stage-3',
    type: 'single',
    difficulty: 2,
    prompt:
      '对于同步降压转换器（Synchronous Buck），芯片规格书常提供 FPWM（强制 PWM）与 PFM/Eco-mode（跳脉冲省电模式）两种轻载工作模式引脚配置。关于二者的取舍，下列说法正确的是：',
    options: [
      { id: 'a', text: 'FPWM 模式下轻载电感允许出现负向倒灌电流，维持固定开关频率与极低输出纹波，适合对频谱敏感的射频/音频供电，但轻载效率较低' },
      { id: 'b', text: 'PFM 模式下开关频率恒定不变，输出纹波通常比 FPWM 更小' },
      { id: 'c', text: 'FPWM 模式在零负载下效率最高，可达 98% 以上' },
      { id: 'd', text: 'PFM 模式禁止电感进入 DCM，全程保持大电流连续导通' },
    ],
    correctOptionIds: ['a'],
    explanation:
      'FPWM 通过始终互补导通上下管，使电感电流即使在零负载时也在正负之间对称三角振荡（CCM 运行），固定频率消除了低频声频/射频杂散且瞬态响应快，但空载持续存在开关损耗与环流损耗；PFM 则通过关断负向电流并拉长休眠间隔大幅降低轻载功耗，代价是纹波变大、开关频率随负载漂移至听觉或敏感频段。',
    tags: ['FPWM', 'PFM', '轻载效率'],
  },

  // ==================== Stage 3: s3-gate-loss ====================
  {
    id: 'q-s3-gate-loss-1',
    nodeId: 's3-gate-loss',
    stageId: 'stage-3',
    type: 'waveform',
    difficulty: 3,
    waveformId: 'wf-mosfet-miller',
    prompt:
      '如图所示为功率 N-MOSFET 导通过程中实测的栅源电压 V_GS（青色）与漏源电压 V_DS（橙色）波形，V_GS 曲线中段出现一段明显的平坦平台（Miller Plateau）。关于该平台期的物理机理及器件参数影响，说法正确的是：',
    options: [
      { id: 'a', text: '在平台期，驱动电流几乎全部用于对栅漏电容 C_gd（米勒电容 Q_gd）放电/反向充电，使 V_DS 从母线电压快速下降至导通压降，交叠产生最主要的开通开关损耗' },
      { id: 'b', text: '平台期对应栅源电容 C_gs 充电阶段，此时漏极电流 I_D 仍为零、V_DS 尚未开始下降' },
      { id: 'c', text: '平台电压高低仅由串联驱动电阻 R_g 决定，与负载电流 I_D 和阈值电压 V_GS(th) 无关' },
      { id: 'd', text: '减小 R_g 会拉长米勒平台持续时间，从而降低开关过程中的 dV/dt 与电磁干扰' },
    ],
    correctOptionIds: ['a'],
    explanation:
      '开通分为四段：t1 给 C_iss 充电至 V_GS(th)；t2 电流 I_D 线性升至负载电流，V_GS 升至平台电压 V_plt = V_GS(th) + I_D/g_fs；t3（米勒平台）I_D 已全部流过沟道，驱动电流 I_g = (V_drv - V_plt)/R_g 几乎全部消耗在抽取 Q_gd 上，控制着 V_DS 的下降斜率 dV/dt；t4 沟道完全夹断退出后，V_GS 继续充至驱动电压。此期间高 V_DS 与大 I_D 共存，决定了开通交叠损耗。',
    explanationFormulaLatex: String.raw`t_{\text{miller}} \approx \frac{Q_{gd} \cdot R_{g,\text{total}}}{V_{\text{drv}} - V_{\text{plt}}}`,
    tags: ['米勒平台', 'Qgd', '开关损耗'],
  },
  {
    id: 'q-s3-gate-loss-2',
    nodeId: 's3-gate-loss',
    stageId: 'stage-3',
    type: 'calculation',
    difficulty: 1,
    prompt:
      '某同步 Buck 的上下管均选用总栅极电荷 Q_g = 25 nC 的 MOSFET，由集成驱动器以 V_GS = 10 V、开关频率 f_sw = 400 kHz 互补驱动。仅计算驱动这两颗 MOSFET 栅极所需的总栅极驱动功耗 P_gate 为多少 mW？',
    formulaHintLatex: String.raw`P_{\text{gate}} = N_{\text{FET}} \cdot Q_g \cdot V_{\text{GS}} \cdot f_{\text{sw}}`,
    numericAnswer: {
      value: 200,
      tolerancePercent: 1,
      unit: 'mW',
      displayAnswer: '200 mW',
    },
    explanation:
      '每颗 MOSFET 每个开关周期将栅极充至 V_GS 再对地放空消耗能量 E = Q_g·V_GS（与串联栅极电阻大小无关，电阻只决定热量在驱动器与外接 R_g 间的分配比例）。两颗管子总驱动功耗 P_gate = 2 × 25 nC × 10 V × 400 kHz = 0.20 W = 200 mW。',
    explanationFormulaLatex: String.raw`P_{\text{gate}} = 2 \times (25 \times 10^{-9}) \times 10 \times (400 \times 10^3) = 0.20\text{ W} = 200\text{ mW}`,
    tags: ['栅极驱动损耗', 'Qg', '开关频率'],
  },

  // ==================== Stage 3: s3-loop-protect ====================
  {
    id: 'q-s3-loop-protect-1',
    nodeId: 's3-loop-protect',
    stageId: 'stage-3',
    type: 'multiple',
    difficulty: 3,
    prompt:
      '在电流模式或电压模式开关电源环路补偿（Bode 图设计）中，以下哪些判据属于保证全温、全负载稳定运行的典型工程准则？（多选）',
    options: [
      { id: 'a', text: '环路穿越频率 f_c（增益 0 dB 处）通常设置在开关频率 f_sw 的 1/10 ~ 1/5 以内，以有效抑制开关纹波干扰采样' },
      { id: 'b', text: '在穿越频率 f_c 处，相位裕度（Phase Margin）一般要求 ≥ 45°（理想 50°~65°）' },
      { id: 'c', text: '增益裕度（Gain Margin，在相位达到 -180° 处的幅度衰减）通常要求 ≥ 10 dB' },
      { id: 'd', text: '为追求极快瞬态响应，穿越频率 f_c 可以直接设在 f_sw 的 2 倍以上，且增益斜率越陡越好（-40 dB/dec 过零点最佳）' },
    ],
    correctOptionIds: ['a', 'b', 'c'],
    explanation:
      '受采样效应限制，PWM 开关电源穿越频率不能超过 f_sw/2，工程上通常取 f_sw/10 ~ f_sw/5；穿越 0 dB 线时幅频斜率应保持在 -20 dB/dec 以确保足够相位裕度（≥ 45°）和低超调，-40 dB/dec 过零意味着相移接近 -180° 极易振荡。',
    tags: ['环路补偿', '波特图', '相位裕度'],
  },
  {
    id: 'q-s3-loop-protect-2',
    nodeId: 's3-loop-protect',
    stageId: 'stage-3',
    type: 'troubleshooting',
    difficulty: 3,
    prompt: '某长线供电的 24 V 转 5 V Buck 模块在上电带载启动瞬间不断重复启停（打嗝/振荡），请分析根因与对策：',
    scenario: {
      symptom: '电源输入端通过 5 m 长细线缆接 24 V 直流电源，Buck 使能后输出刚爬升到 4.2 V 便立刻跌落到 0 V，约 20 ms 后再次启动，周而复始“打嗝”。将线缆缩短至 0.2 m 后启动完全正常。',
      measurements: [
        'Buck 芯片 EN/UVLO 分压电阻设定的开启阈值 V_start = 18.0 V，关闭阈值 V_stop = 17.6 V（仅 0.4 V 迟滞）',
        '用示波器监测长线末端的 Buck 输入引脚 V_IN：空载时 24.0 V，Buck 一启动抽流 1.2 A 时，由于线阻与寄生电感，V_IN 瞬间跌落至 17.3 V',
        '一旦 UVLO 触发关断 Buck，输入电流归零，V_IN 立即弹回 24.0 V，芯片立刻重新使能进入死循环',
      ],
      conditions: '24 V 供电经 5 m 长线（约 1.2 Ω 往返电阻）接入 Buck 模块；输出负载 5 V / 2 A。',
    },
    options: [
      { id: 'a', text: '源端线阻过大与 Buck 恒功率负阻特性、加之 UVLO 迟滞过窄（0.4 V），引发输入欠压振荡；应加大输入本地储能电容并显著增大 UVLO 迟滞窗口（如 2~3 V）或降低输入线阻' },
      { id: 'b', text: '输出电感饱和导致过流保护动作；应将电感量减小为原来的 1/4' },
      { id: 'c', text: '长线产生了天线谐振使芯片进入过温保护；只需把反馈分压电阻全部改小 10 倍' },
      { id: 'd', text: '这是自举电容耐压不足导致的软击穿；应将自举电容换成 100 µF 钽电容' },
    ],
    correctOptionIds: ['a'],
    explanation:
      '稳压 DC-DC 转换器在输入端呈现“恒功率负增量电阻”特性（V_IN 越低、I_IN 越大）。当供电线阻不可忽略时，启动电流在线阻上产生的压降足以把末端 V_IN 拉到 UVLO 关闭阈值以下；关断后负载电流消失，电压弹回又立即触发开启。解决关键是加大输入本地电解/陶瓷储能电容以支撑启动瞬态，并利用芯片 UVLO 迟滞电阻（或独立迟滞比较器）拉宽开启与关断电压差（Hysteresis）。',
    tags: ['UVLO迟滞', '负阻振荡', '电源故障排查'],
  },

  // ==================== Stage 4: s4-mcu-min ====================
  {
    id: 'q-s4-mcu-min-1',
    nodeId: 's4-mcu-min',
    stageId: 'stage-4',
    type: 'multiple',
    difficulty: 2,
    prompt:
      '设计一颗主流 32 位 ARM Cortex-M MCU 最小系统时，以下哪些硬件细节对于确保芯片可靠复位、模拟 ADC 精度以及稳定启动至关重要？（多选）',
    options: [
      { id: 'a', text: '每一个 VDD/VSS 电源对引脚旁都应紧贴放置一颗 100 nF 0402/0603 去耦电容，另在电源入口配置 4.7~10 µF 储能电容' },
      { id: 'b', text: 'NRST 复位引脚推荐对地接 100 nF 滤波电容（部分需配外部上拉），防止系统受到强干扰毛刺意外复位，但容值不可过大以免影响 SWD 调试器强拉复位时序' },
      { id: 'c', text: 'VDDA/VREF+ 模拟供电可通过磁珠或小电阻从数字 VDD 隔离滤波，且上电时须确保 VDDA 与 VDD 满足手册规定的上电时序/压差约束' },
      { id: 'd', text: '未使用的 BOOT0 引脚可以直接悬空（Floating），因为所有 MCU 出厂默认都会自动忽略引脚电平' },
    ],
    correctOptionIds: ['a', 'b', 'c'],
    explanation:
      'BOOT 引脚绝对不能悬空！一旦高阻悬空极易受空间电场或手指触摸干扰，导致设备上电随机进入系统 Bootloader 而无法运行用户 Flash 程序，必须通过 10 kΩ 电阻明确下拉或上拉确定启动模式。其余三项均是 MCU 最小系统设计的标准规范。',
    tags: ['MCU最小系统', '去耦电容', 'BOOT0', 'VDDA'],
  },
  {
    id: 'q-s4-mcu-min-2',
    nodeId: 's4-mcu-min',
    stageId: 'stage-4',
    type: 'calculation',
    difficulty: 1,
    prompt:
      '某 MCU 外部 8 MHz 无源晶振规格书要求标称负载电容 C_L = 12 pF。已知 PCB 焊盘、走线与 MCU OSC_IN/OSC_OUT 引脚总杂散电容估计为 C_stray = 4 pF，若在晶振两脚对地分别接入对称匹配电容 C1 = C2 = C，则每颗匹配电容 C 应取多少 pF？',
    formulaHintLatex: String.raw`C_L = \frac{C_1 \cdot C_2}{C_1 + C_2} + C_{\text{stray}}`,
    numericAnswer: {
      value: 16,
      tolerancePercent: 1,
      unit: 'pF',
      displayAnswer: '16 pF',
    },
    explanation:
      '晶振串联在两个对地电容 C1、C2 之间，从晶振两端看进去 C1 与 C2 串联，再与芯片引脚/PCB 杂散电容 C_stray 并联。由 C/2 + 4 pF = 12 pF 解得 C/2 = 8 pF，因此匹配电容应选 C = 16 pF（实际工程常用标准值 15 pF 或 16 pF）。',
    explanationFormulaLatex: String.raw`12 = \frac{C}{2} + 4 \implies C = 16\text{ pF}`,
    tags: ['晶振匹配', '负载电容', 'MCU时钟'],
  },

  // ==================== Stage 4: s4-level-pull ====================
  {
    id: 'q-s4-level-pull-1',
    nodeId: 's4-level-pull',
    stageId: 'stage-4',
    type: 'single',
    difficulty: 2,
    prompt:
      '在 1.8 V 传感器与 3.3 V MCU 之间进行 I2C（开漏双向通信，带 2.2 kΩ 强上拉电阻）或高速单向 SPI 电平转换时，关于常见电平转换器件选型陷阱的说法正确的是：',
    options: [
      { id: 'a', text: '基于推挽输出+弱保持的自动双向芯片（如 TXB0104/0108）最适合直接用来转换带 2.2 kΩ 强上拉的 I2C 总线' },
      { id: 'b', text: 'TXB 系列依赖弱输出驱动器检测外部翻转，无法克服 < 50 kΩ 的强上拉或大容性负载，绝不能用于 I2C；I2C 应选 BSS138 分立 MOS 方案或专用开漏转换器（如 TXS0102 / PCA9306）' },
      { id: 'c', text: 'BSS138 双向电平转换电路只能用于 100 MHz 以上高速推挽 SPI 总线，不能用于 I2C' },
      { id: 'd', text: '74LVCxxT245 等带 DIR 方向控制引脚的转换芯片无法保证信号完整性，应全面被自动方向检测芯片替代' },
    ],
    correctOptionIds: ['b'],
    explanation:
      'TXB010x 系列采用约 4 kΩ 串联弱输出级与单稳态加速脉冲实现自动双向识别，只要外部存在较强上拉（< 50 kΩ）或容性负载（> 70 pF），其弱驱动级就无法拉低总线或会引发连续自激振荡。I2C 必须使用开漏导通型转换器（如 BSS138 单 MOS、TXS010x、PCA9306）；而高速 SPI/UART 等已知固定方向的接口，优先使用带 DIR 控制的 74AVC/LVCxxT245 推挽缓冲器，驱动力强、抗干扰最好。',
    tags: ['电平转换', 'TXB0104', 'BSS138'],
  },
  {
    id: 'q-s4-level-pull-2',
    nodeId: 's4-level-pull',
    stageId: 'stage-4',
    type: 'troubleshooting',
    difficulty: 2,
    prompt: '某低功耗主板在系统休眠断电测试时，1.8 V 电源轨依然出现神秘电压并伴随复位异常，请定位故障机理：',
    scenario: {
      symptom: '主板控制外部 3.3 V UART 调试转接模块。当主板关断 1.8 V 主电源（1.8 V LDO EN 拉低关闭）后，测量主控芯片（1.8 V IO）依然微亮运行或进入半死不活的闭锁状态，且 1.8 V 电源轨万用表测得高达 2.65 V。',
      measurements: [
        '1.8 V LDO 输出端已关闭，确认无反向倒灌自 LDO 输入端进入',
        '外部 3.3 V USB-UART 模块的 TXD 引脚在空闲时持续输出高电平 3.30 V，直接连至主控 1.8 V RX 引脚',
        '拔掉 UART 排线瞬间，主板 1.8 V 电压立即归零为 0.00 V',
      ],
      conditions: '1.8 V 主控 UART RX 直接连接始终上电的 3.3 V 外设 TXD，中间未加隔离或支持掉电隔离（I_off）的电平转换器。',
    },
    options: [
      { id: 'a', text: '发生“幽灵供电（Phantom Powering）”：3.3 V 高电平通过主控 IO 内部上钳位 ESD 保护二极管向 1.8 V VDD 电源轨持续灌电流；应加入支持 I_off 断电高阻隔离的电平转换器（如 SN74AXC2T45）或串联限流/模拟开关隔离' },
      { id: 'b', text: 'UART 接口必须配置 120 Ω 差分终端电阻才能泄放残压' },
      { id: 'c', text: '1.8 V 滤波电容储能过多导致放电缓慢，只需对地并联 100 Ω 假负载电阻即可解决' },
      { id: 'd', text: '主控芯片内部 Flash 漏电，需要重新烧录固件使能省电模式' },
    ],
    correctOptionIds: ['a'],
    explanation:
      '几乎所有 CMOS IC 的 IO 引脚内部都带有对 VDD 的上钳位 ESD 保护二极管。当主控断电（VDD = 0 V）而外部连接的传感器/调试器依然供电并保持 IO 高电平（3.3 V）时，电流会顺着 IO 引脚穿过上钳位二极管倒灌入 1.8 V 电源网络（3.3 V - 0.65 V ≈ 2.65 V），不仅使芯片“幽灵带电”无法彻底复位，还会引起永久性 ESD 二极管烧毁或 CMOS 闩锁（Latch-up）。',
    tags: ['幽灵供电', 'ESD钳位二极管', '掉电隔离'],
  },

  // ==================== Stage 4: s4-uart-i2c ====================
  {
    id: 'q-s4-uart-i2c-1',
    nodeId: 's4-uart-i2c',
    stageId: 'stage-4',
    type: 'waveform',
    difficulty: 2,
    waveformId: 'wf-i2c-sharkfin',
    prompt:
      '某工程师在 400 kHz 快速模式 I2C 总线上挂接了 8 个传感器并用排线拉出 30 cm，用示波器测得 SCL/SDA 波形呈现如图所示的明显缓慢指数爬升“鲨鱼鳍（Shark-fin）”形状，导致通信偶发丢帧和 NACK。最有效且规范的解决手段是：',
    options: [
      { id: 'a', text: '当前总线总电容 C_b 过大而上拉电阻 R_p（如 10 kΩ）偏大，导致上升时间 t_r ≈ 0.8473·R_p·C_b 远超 300 ns 规范上限；应减小上拉电阻阻值（如改用 1.5~2.2 kΩ，同时校验低电平灌电流能力）或缩短走线/加 I2C 缓冲器' },
      { id: 'b', text: '将上拉电阻增大至 100 kΩ 以减少总线功耗，鲨鱼鳍自然会变成直角方波' },
      { id: 'c', text: '把 MCU 的 SCL/SDA 引脚从开漏（Open-Drain）改成推挽（Push-Pull）强制输出高电平即可彻底解决而不产生总线冲突' },
      { id: 'd', text: '在 SDA 与地之间并联 10 nF 电容以过滤边沿毛刺' },
    ],
    correctOptionIds: ['a'],
    explanation:
      'I2C 协议依靠开漏下拉、电阻上拉实现“线与”仲裁与时钟延展（Clock Stretching），绝不能在多从机/支持时钟延展的场合随便改为推挽输出（否则极易发生高低电平直通短路）。上升沿完全由外部 R_p 与总线总电容 C_b（含走线、引脚及排线电容）的 RC 充电决定：I2C 快速模式要求 0.3·VDD 到 0.7·VDD 的上升时间 t_r ≤ 300 ns，当排线/器件增加使 C_b 达到 200 pF 时，10 kΩ 上拉的 t_r ≈ 1.7 µs 严重超标，必须合理减小 R_p。',
    explanationFormulaLatex: String.raw`t_r \approx 0.8473 \cdot R_p \cdot C_b \le 300\text{ ns} \quad (\text{Fast Mode } 400\text{ kHz})`,
    tags: ['I2C', '鲨鱼鳍波形', '上拉电阻'],
  },
  {
    id: 'q-s4-uart-i2c-2',
    nodeId: 's4-uart-i2c',
    stageId: 'stage-4',
    type: 'troubleshooting',
    difficulty: 2,
    prompt: '产品现场调试时 MCU 发生看门狗热复位后，I2C 传感器彻底失联且系统重启软件无法恢复，请分析故障根因与工程解锁方法：',
    scenario: {
      symptom: 'MCU 在通过 I2C 读取 EEPROM/传感器数据字节的过程中突然发生看门狗复位，MCU 重新初始化 I2C 外设后持续报错 BUSY（总线忙），任何读写操作均立刻超时失败，只有整机彻底断电重上电才能恢复。',
      measurements: [
        '示波器测量发现：SCL 停留在高电平 3.3 V，而 SDA 被死死拉低在 0.05 V 不动',
        '断开 MCU 焊盘后 SDA 依然为低，证实是 I2C 从机芯片主动将 SDA 拉低',
        '从机芯片没有独立的硬件复位引脚（NRST）',
      ],
      conditions: 'MCU 发生热复位而 I2C 从机芯片持续供电未复位。',
    },
    options: [
      { id: 'a', text: 'I2C 死锁（Bus Hang）：从机正处于发送数据的“0”bit 或 ACK 位时主机复位中断了时钟，从机一直等待后续 SCL 脉冲而死死拉低 SDA；应在 MCU 初始化 I2C 外设前先将 SCL/SDA 配置为 GPIO，手动向 SCL 输出至少 9 个时钟脉冲（外加 STOP 条件）使从机释放 SDA' },
      { id: 'b', text: 'I2C 上拉电阻烧断导致 SDA 无法被拉高；需要把上拉电阻换成 1 W 大功率电阻' },
      { id: 'c', text: '从机内部地址寄存器溢出；应在软件中把波特率降到 1 kHz 重新发送 START' },
      { id: 'd', text: 'MCU UART 与 I2C 共用 DMA 通道导致引脚复用锁死，必须更换更大封装的 MCU' },
    ],
    correctOptionIds: ['a'],
    explanation:
      'I2C 死锁是嵌入式硬件最经典的“现场杀手”之一：主机在读操作中复位时，从机状态机可能恰好停在输出数据位 ‘0’ 的阶段，因为没有收到足够完成当前字节传输（最多 8 bit 数据 + 1 bit NACK = 9 个时钟）的 SCL 下降/上升沿，从机会永远拉低 SDA。标准解决方案是在 MCU 上电初始化 I2C 控制器之前，先用 GPIO bit-bang 产生 9 个以上 SCL 脉冲直至检测到 SDA 恢复高电平，随后发送一个 STOP 条件复位从机状态机；更严谨的高可靠性硬件设计还会使用带复位功能的电子开关或 MOSFET 管控从机电源。',
    tags: ['I2C死锁', '9时钟恢复', '总线故障'],
  },

  // ==================== Stage 4: s4-spi-diff ====================
  {
    id: 'q-s4-spi-diff-1',
    nodeId: 's4-spi-diff',
    stageId: 'stage-4',
    type: 'waveform',
    difficulty: 2,
    waveformId: 'wf-spi-ringing',
    prompt:
      '如图所示为 40 MHz SPI SCLK 时钟在从机引脚处测得的波形，上升沿伴随高达 1.4 V 的过冲与剧烈振铃（向下回沟几乎触及逻辑判断门限），导致从机偶发多计一次时钟（Double Clocking）。最直接有效的硬件改进是：',
    options: [
      { id: 'a', text: '驱动端输出阻抗远低于 PCB 走线特征阻抗 Z_0（典型 50 Ω）造成多次反射；在靠近 SPI 主机发送端（SCLK/MOSI 源端）串联 22~33 Ω 源端端接电阻以匹配传输线阻抗，并消除长分叉短桩（Stub）' },
      { id: 'b', text: '在从机 SCLK 引脚紧贴芯片处串联 220 Ω 电阻，或并联 100 pF 大电容直接磨平所有边沿' },
      { id: 'c', text: '在 SPI SCLK 线上串联一颗 10 µH 功率电感，利用电感通低频阻高频特性提高信号完整性' },
      { id: 'd', text: '提高 MCU 核心供电电压至 5 V 以增强时钟摆幅，覆盖振铃影响' },
    ],
    correctOptionIds: ['a'],
    explanation:
      '现代高速 MCU GPIO 推挽输出阻抗通常仅 15~25 Ω，远小于 FR4 微带线典型特征阻抗 50 Ω，且接收端呈高阻容性负载（反射系数 ≈ +1）。快上升沿（< 2 ns）在长走线上发生严重正反射并在两端来回弹跳形成振铃，当回沟跌破从机 VIH/VIL 滞回区间时就会触发误计数（Double Clocking）。在发送端紧邻芯片处串联 22~33 Ω 电阻，使 R_out + R_s ≈ Z_0 = 50 Ω，反射波回到源端后即被完全吸收，波形立刻干净平整。',
    explanationFormulaLatex: String.raw`R_{\text{out}} + R_{\text{series}} \approx Z_0 \approx 50\,\Omega`,
    tags: ['SPI振铃', '源端端接', '信号完整性'],
  },
  {
    id: 'q-s4-spi-diff-2',
    nodeId: 's4-spi-diff',
    stageId: 'stage-4',
    type: 'single',
    difficulty: 2,
    prompt:
      '关于工业现场长距离 RS-485 差分总线（特征阻抗 120 Ω 双绞线）终端匹配与失效保护（Fail-safe）设计，下列做法完全符合规范的是：',
    options: [
      { id: 'a', text: '仅在总线物理最远的两端节点各并联一颗 120 Ω 终端匹配电阻（中间节点不接终端电阻）；同时在总线空闲全高阻期通过上下拉偏置电阻确保 V_A - V_B > +200 mV 防止接收器误触发' },
      { id: 'b', text: '为了提高抗反射能力，总线上挂载的 16 个从站每个节点都必须并联一颗 120 Ω 终端电阻' },
      { id: 'c', text: 'RS-485 只需连接 A、B 两根差分线，绝不能连接参考地（GND）或屏蔽层，哪怕共模电压差达到 50 V 也能正常工作' },
      { id: 'd', text: '终端电阻应串接在 A 线中间以限流，而不是跨接在 A 与 B 之间' },
    ],
    correctOptionIds: ['a'],
    explanation:
      '多点总线若在每个节点都并联 120 Ω 电阻，16 颗并联总负载仅剩 7.5 Ω，驱动器将被彻底过载拉死；终端电阻只能放在物理传输线最始端与最末端，且跨接在 A-B 之间。此外 RS-485 接收器虽为差分输入，但共模工作范围有限（典型 -7 V ~ +12 V），长距离地电位漂移过大仍需合理处理参考地或隔离；空闲时所有节点高阻态下靠失效保护偏置电阻维持确定的逻辑“1”状态。',
    tags: ['RS-485', '终端电阻', '失效保护偏置'],
  },

  // ==================== Stage 4: s4-esd-tvs ====================
  {
    id: 'q-s4-esd-tvs-1',
    nodeId: 's4-esd-tvs',
    stageId: 'stage-4',
    type: 'multiple',
    difficulty: 2,
    prompt:
      '为 USB 2.0 High-Speed（480 Mbps）或 1000 Mbps 以太网等高速外部接口挑选 TVS 静电保护器件时，以下哪些选型与布线原则是正确的？（多选）',
    options: [
      { id: 'a', text: '反向关断电压 V_RWM 必须略大于被保护信号线的最高正常直流/峰值工作电压，避免正常通信时误触发漏电' },
      { id: 'b', text: '在大脉冲电流（如 IEC 61000-4-2 8 kV 接触放电瞬间数十安培）下的实际钳位电压 V_C 必须低于被保护芯片引脚的极限耐压' },
      { id: 'c', text: '结电容 C_j 必须极低（例如 USB 2.0 HS 一般要求 < 1~2 pF，千兆网/USB 3.x 甚至 < 0.5 pF），否则将严重衰减高频眼图' },
      { id: 'd', text: '为了方便布线，可以先将信号线直接连到主控芯片，再从主控芯片旁拉一条 3 cm 长的分叉短桩（Stub）接到 TVS 上' },
    ],
    correctOptionIds: ['a', 'b', 'c'],
    explanation:
      'TVS 布局的黄金法则是“先经过保护器件、再进入被保护芯片（Flow-through / 穿通式布局）”，且 TVS 务必紧靠对外连接器放置，绝对禁止从信号线上拉长分支 Stub 接 TVS，否则 ESD 上升沿（~0.7~1 ns）在分支电感上产生极高感应电压，高压冲击先到达主控芯片才到达 TVS。',
    tags: ['TVS选型', 'ESD', '眼图电容', '穿通布局'],
  },
  {
    id: 'q-s4-esd-tvs-2',
    nodeId: 's4-esd-tvs',
    stageId: 'stage-4',
    type: 'troubleshooting',
    difficulty: 3,
    prompt: '某工控板已在外部接口放置了额定指标合格的 TVS 管，却依然在 ±8 kV 接触静电测试时频繁重启死机，请排查布线根因：',
    scenario: {
      symptom: '板载金属外壳 DB9/USB 接口处安装了 V_C = 12 V 的 TVS 阵列表贴器件，日常功能测试完全正常，但打 ±6 kV / ±8 kV IEC 61000-4-2 接触放电时，MCU 立即发生看门狗复位或屏幕花屏死机。',
      measurements: [
        '拆机显微镜观察 PCB：TVS 的 GND 引脚通过一段 12 mm 长、0.2 mm 宽的表层细走线才绕行到一颗孤立过孔接入内层参考地',
        '该段细走线与主控芯片晶振下方地铜皮直接相连',
        '估算 IEC 61000-4-2 8 kV 脉冲峰值电流约 30 A，上升时间 t_r ≈ 0.8 ns',
      ],
      conditions: '4 层 PCB，TVS 放置在离接口 25 mm 处且接地回流路径细长，与敏感晶振共地。',
    },
    options: [
      { id: 'a', text: 'TVS 接地引线电感过大（12 mm 细线约 10~12 nH），ESD 瞬间超高 di/dt（30 A / 0.8 ns）产生 V = L·di/dt ≈ 400 V 以上的感应尖峰叠加在钳位电压上直接抬升芯片地并击穿后级，且泻放电流污染了敏感数字地；应将 TVS 紧贴接口采用多过孔直连完整机壳/参考地平面' },
      { id: 'b', text: 'TVS 结电容不够大导致静电电压无法被吸收；应直接改用 100 nF 普通 MLCC 电容替代 TVS' },
      { id: 'c', text: 'MCU 晶振频率过低导致抗静电能力下降；只需将 8 MHz 晶振换成 25 MHz 晶振' },
      { id: 'd', text: 'TVS 应该串联在信号线上而非对地并联，这样才能切断静电通路' },
    ],
    correctOptionIds: ['a'],
    explanation:
      '静电放电（ESD）电流虽然持续仅几十纳秒，但上升沿极陡（< 1 ns），di/dt 高达数十 A/ns！哪怕仅仅 10 nH 的走线寄生电感（大约 1 cm 普通细走线），V = L · (di/dt) = 10 nH × (30 A / 0.8 ns) = 375 V，瞬间彻底抵消了 TVS 12 V 钳位电压的价值，同时把海量高频噪声注入邻近敏感电路（如晶振地）。因此 ESD 器件必须紧邻连接器入口、采用最粗最短的直连路径与多颗地过孔泄放至参考地/屏蔽壳地。',
    explanationFormulaLatex: String.raw`V_{\text{overshoot}} = L_{\text{gnd}} \frac{dI_{\text{ESD}}}{dt} \approx 10\text{ nH} \times \frac{30\text{ A}}{0.8\text{ ns}} = 375\text{ V}`,
    tags: ['ESD', '寄生电感', '地弹', 'PCB布局'],
  },

  // ==================== Stage 5: s5-return-ground ====================
  {
    id: 'q-s5-return-ground-1',
    nodeId: 's5-return-ground',
    stageId: 'stage-5',
    type: 'single',
    difficulty: 2,
    prompt:
      '关于高速数字信号（上升沿 ≤ 2 ns）在多层 PCB 中的回流路径分布规律，下列物理描述最准确的是：',
    options: [
      { id: 'a', text: '无论信号频率多高，所有返回电流永远严格沿着两点之间电阻最小的直线抄近路返回源端' },
      { id: 'b', text: '低频（如直流至数 kHz）回流主要遵循最小电阻路径；而在高频下感抗 ωL 远大于电阻 R，返回电流遵循最小电感（即最小环路面积）路径，紧贴信号走线正下方的相邻参考平面流动' },
      { id: 'c', text: '高频返回电流只会沿外层空气路径返回，与内层参考平面是否存在开槽无关' },
      { id: 'd', text: '单端 50 Ω 信号走线的返回电流总是平均分摊到 PCB 所有层的所有铜皮上，包括独立浮空的孤立铜岛' },
    ],
    correctOptionIds: ['b'],
    explanation:
      '阻抗 Z = R + jωL。在直流或低频时 jωL 可忽略，电流按电阻分布铺满整个地平面直线回流；一旦频率进入 MHz 及以上（信号边沿富含百 MHz 谐波），jωL 占据绝对主导，为使互感 M 最大、总环路电感 L_loop = L_sig + L_ret - 2M 最小，返回电流会高度集中于信号走线正下方最近参考平面约 ±3H（介质厚度 3 倍）宽度区域内。任何跨平面分割都会强迫回流绕远，导致环路电感激增、特征阻抗突变及强辐射 EMI。',
    tags: ['回流路径', '最小电感', '参考平面'],
  },
  {
    id: 'q-s5-return-ground-2',
    nodeId: 's5-return-ground',
    stageId: 'stage-5',
    type: 'troubleshooting',
    difficulty: 3,
    prompt: '某高精度混合信号数据采集板出现严重的数字时钟噪声串扰与辐射超标，请根据 PCB 布局信息找出设计败笔：',
    scenario: {
      symptom: '一块 4 层工业采集板集成了 24-bit ADC 与主控 MCU，测试时发现 ADC 底噪中出现强烈 SPI 时钟频率倍频尖峰，且 30~150 MHz 辐射发射超出限值 14 dB。',
      measurements: [
        '工程师在内层第 2 层用 2 mm 宽的间隙将地平面彻底劈开为“AGND”和“DGND”两块，仅在右上角电源接口处用一颗 0 Ω 电阻单点桥接',
        '从 MCU 发往 24-bit ADC 的 12 MHz SPI（SCLK、MOSI、MISO、CS）4 条走线全部横跨过中间那条 2 mm 的地平面分割缝隙',
        '近场探头扫描显示，辐射最强热点恰恰位于 SPI 走线跨越地缝的正上方',
      ],
      conditions: '4 层板（Top-GND-PWR-Bot），ADC 本身内部封装下无地分割但板级强制一刀切分地平面，跨缝布线。',
    },
    options: [
      { id: 'a', text: '高速数字信号线跨越地平面分割缝隙，导致高频回流被迫绕行几十毫米经右上角单点桥接返回，形成巨大环形天线引发严重地弹串扰与辐射超标；绝大多数混合信号板应采用完整统一的参考地平面，通过“物理分区布局（模拟区与数字区互不交叉重叠）”隔离回流，严禁信号线跨缝' },
      { id: 'b', text: '0 Ω 电阻寄生电容太小导致高频不能通过；只需将 0 Ω 电阻换成 100 µH 磁珠连接 AGND 与 DGND 即可彻底消除跨缝辐射' },
      { id: 'c', text: '4 层板层数太少无法支撑 SPI 12 MHz 时钟；必须升版成 12 层板并继续加宽分割缝至 10 mm' },
      { id: 'd', text: 'SPI 时钟应该直接在顶层改用细线蛇形绕线延长 50 mm，以消耗掉高频能量' },
    ],
    correctOptionIds: ['a'],
    explanation:
      '“硬劈地平面却又跨缝布线”是硬件设计中最典型且危害极深的误区！信号高频回流必须紧贴走线下方，遇到地缝后只能绕道单点连接处再绕回来，形成巨大的高频电流环路（磁偶极子辐射天线），不仅让辐射发射暴增，还会把巨大的数字开关地噪声注入模拟地。现代混合信号 PCB 推荐：使用一整块低阻抗完整地平面，将模拟器件与数字器件物理分区摆放（互不踩踏彼此回流区），仅在多芯片独立 AGND/DGND 架构要求时才于 ADC 芯片正下方桥接且绝不跨缝走线。',
    tags: ['AGND/DGND', '跨分割', '混合信号接地'],
  },

  // ==================== Stage 5: s5-power-layout ====================
  {
    id: 'q-s5-power-layout-1',
    nodeId: 's5-power-layout',
    stageId: 'stage-5',
    type: 'multiple',
    difficulty: 3,
    prompt:
      '在进行大电流降压（Buck）转换器 PCB Layout 时，以下哪些做法属于必须严格遵守的黄金准则？（多选）',
    options: [
      { id: 'a', text: '将高频输入陶瓷电容 C_in 紧贴上管漏极（VIN）与下管源极（PGND）放置，将这个承受极高 di/dt 脉冲电流的“热回路（Hot Loop）”面积压缩至最小' },
      { id: 'b', text: '保持 SW 开关节点铜皮面积紧凑且远离敏感模拟/反馈线，避免高 dV/dt 节点通过寄生电容对外产生强电场耦合（E-field）干扰' },
      { id: 'c', text: 'FB 反馈分压采样走线采用 Kelvin 远端采样从输出电容两端平滑引出，并避开 SW 节点和电感下方强磁场区域' },
      { id: 'd', text: '为增强散热，应将 SW 节点铜皮大面积铺满整个顶层和底层，同时把电感下方所有内层地铜皮完整保留以提高辐射能力' },
    ],
    correctOptionIds: ['a', 'b', 'c'],
    explanation:
      'Buck 拓扑中，输入侧（C_in — 上管 — 下管）承载断续脉冲电流，具有最高的 di/dt，是热回路的重中之重，必须做到环路面积最小。SW 节点同时经历剧烈电压跳变（高 dV/dt），大面积铺铜虽然略微散热却会像一块巨大的电容极板向周围和下层耦合开关噪声（因此仅适度加宽满足载流与短距离连接即可，不宜无限制铺满整个板面）。',
    tags: ['Buck Layout', '热回路', 'SW节点', 'FB走线'],
  },
  {
    id: 'q-s5-power-layout-2',
    nodeId: 's5-power-layout',
    stageId: 'stage-5',
    type: 'calculation',
    difficulty: 1,
    prompt:
      '某电源输出大电流 PCB 走线位于 1 oz（35 µm）铜厚表层（室温方块电阻约按 R_□ = 0.5 mΩ/□ 计算），走线宽 W = 0.5 mm、长度 L = 50 mm。当持续流过 I = 3.0 A 直流电流时，仅该段走线产生的直流压降 ΔV 为多少 mV？',
    formulaHintLatex: String.raw`\Delta V = I \cdot R_{\square} \cdot \frac{L}{W}`,
    numericAnswer: {
      value: 150,
      tolerancePercent: 2,
      unit: 'mV',
      displayAnswer: '150 mV',
    },
    explanation:
      '1 oz 铜箔在 25 °C 下体电阻率折合方块电阻约为 0.49~0.5 mΩ/□。50 mm 长、0.5 mm 宽的走线相当于 L/W = 100 个正方形串联，总阻值 R = 100 × 0.5 mΩ = 50 mΩ。流过 3 A 电流时产生 ΔV = 3.0 A × 50 mΩ = 150 mV 压降（且自热功耗达 0.45 W，对低压大电流如 1.0 V 内核供电已是致命跌落）。',
    explanationFormulaLatex: String.raw`N = \frac{50}{0.5} = 100\,\square \implies R = 50\text{ m}\Omega \implies \Delta V = 3.0 \times 50\text{ mV} = 150\text{ mV}`,
    tags: ['方块电阻', '走线压降', '载流能力'],
  },

  // ==================== Stage 5: s5-diff-impedance ====================
  {
    id: 'q-s5-diff-impedance-1',
    nodeId: 's5-diff-impedance',
    stageId: 'stage-5',
    type: 'single',
    difficulty: 2,
    prompt:
      '关于高速差分对（如 USB 2.0/3.0、PCIe、MIPI）的阻抗控制与等长绕线（Length Matching）设计，下列说法最准确的是：',
    options: [
      { id: 'a', text: '差分对内（Intra-pair）等长补偿应遵循“就近补偿”原则——即在拐弯或焊盘扇出导致两线产生偏差的位置立即用小蛇形线补齐，而不是等到走线末端才一次性集中绕一大坨' },
      { id: 'b', text: '只要两根差分线最终总长度完全一致，就算其中 80% 路段分开绕过板子两侧，也完全不会影响共模噪声抑制与信号完整性' },
      { id: 'c', text: '控制 90 Ω 或 100 Ω 差分阻抗只取决于两根线之间的间距 S，与介电常数和到参考平面介质厚度 H 完全无关' },
      { id: 'd', text: '高速差分对下方可以不设参考地平面，因为两根线互为参考回流，无需关注换层回流过孔' },
    ],
    correctOptionIds: ['a'],
    explanation:
      '如果直到路径末端才补偿长度差，意味着在中间大部分传输路径上 P/N 信号在时间上一直是错位的（动态 Skew），会持续将部分差模信号转换为共模辐射（Mode Conversion）并劣化抗干扰能力，因此在产生偏差的源头就近补齐最科学。此外差分对阻抗同时受线宽 W、间距 S、介质厚度 H 与介电常数 ε_r 共同决定，且微带线/松耦合差分对的大部分回流依然走在下方参考平面上。',
    tags: ['差分对', '就近等长', '特征阻抗'],
  },
  {
    id: 'q-s5-diff-impedance-2',
    nodeId: 's5-diff-impedance',
    stageId: 'stage-5',
    type: 'calculation',
    difficulty: 2,
    prompt:
      '某 FR4 内层带状线（Stripline）的有效介电常数 ε_eff = 4.0，信号传播速度 v_p = c / √ε_eff = 1.5 × 10⁸ m/s（即 0.15 mm/ps）。若高速差分对允许的最大对内时延偏差（Intra-pair Skew）为 20 ps，则两条走线允许的最大物理长度差 ΔL_max 为多少 mm？',
    formulaHintLatex: String.raw`\Delta L_{\max} = v_p \cdot \Delta t_{\max} = \frac{c}{\sqrt{\varepsilon_{\text{eff}}}} \cdot \Delta t_{\max}`,
    numericAnswer: {
      value: 3.0,
      tolerancePercent: 1,
      unit: 'mm',
      displayAnswer: '3.0 mm',
    },
    explanation:
      '在 ε_eff = 4.0 的介质中，电磁波传输速度约为光速的一半，即 15 cm/ns = 0.15 mm/ps（换算成常见经验值是每毫米延时约 6.67 ps）。当允许最大时间偏差 Δt_max = 20 ps 时，最大允许物理长度差 ΔL_max = 0.15 mm/ps × 20 ps = 3.0 mm。',
    explanationFormulaLatex: String.raw`\Delta L_{\max} = 0.15\text{ mm/ps} \times 20\text{ ps} = 3.0\text{ mm}`,
    tags: ['传播速度', 'Skew', '差分等长计算'],
  },

  // ==================== Stage 5: s5-emc-debug ====================
  {
    id: 'q-s5-emc-debug-1',
    nodeId: 's5-emc-debug',
    stageId: 'stage-5',
    type: 'multiple',
    difficulty: 2,
    prompt:
      '在 AC-DC / DC-DC 电源传导发射（Conducted Emission，150 kHz ~ 30 MHz）EMC 整改中，关于差模（DM）噪声与共模（CM）噪声的抑制原理，下列说法正确的有：（多选）',
    options: [
      { id: 'a', text: '跨接在火线 L 与零线 N（或正负电源线）之间的 X 电容主要对差模噪声提供低阻回流路径，而对共模噪声几乎无效' },
      { id: 'b', text: '绕制在同一磁芯上同向绕法的共模扼流圈（CM Choke）对同向共模电流呈现高感抗，而对反向差模工作电流磁通相互抵消而不易饱和' },
      { id: 'c', text: '连接电源线与大地（PE/机壳地）的 Y 电容用于旁路高频共模噪声，但其容值必须受限于医疗/安规工频漏电流标准（通常仅 nF 级）' },
      { id: 'd', text: '用电流卡钳同时夹住正负两根电源线所测得的高频电流分量主要是纯差模噪声' },
    ],
    correctOptionIds: ['a', 'b', 'c'],
    explanation:
      '用高频电流卡钳同时夹住 L/N（或 V+/V-）双线时，大小相等方向相反的差模电流磁场在卡钳磁芯内互相抵消，测量得到的恰恰是净共模（CM）电流分量，故 D 错误。其余 X 电容治差模、CM Choke + Y 电容治共模以及 Y 电容受安规漏电流限制均为电源 EMC 标准准则。',
    tags: ['传导EMC', '共模差模', 'X/Y电容', '共模电感'],
  },
  {
    id: 'q-s5-emc-debug-2',
    nodeId: 's5-emc-debug',
    stageId: 'stage-5',
    type: 'troubleshooting',
    difficulty: 3,
    prompt: '某带有外接 1.5 m DC 电源线与通信线的设备在暗室辐射发射（RE）预兼容测试中在 48~96 MHz 严重超标，请给出最精准的排障定位与解决策略：',
    scenario: {
      symptom: '3 米法暗室垂直极化方向在 64 MHz 和 96 MHz 处辐射超标 11 dBµV/m；拔掉外接 1.5 m 非屏蔽线缆后，设备本体单独测试辐射立即下降 18 dB 并全频段顺利通过。',
      measurements: [
        '用近场磁场（H-field）探头扫描 PCB，发现板内 24 V→5 V 异步 Buck 芯片（SW 上升沿极快）的工字形非屏蔽电感及 SW 走线周围 64 MHz/96 MHz 谐波能量极强',
        '用高频电流卡钳卡住外接 1.5 m 电源线，测得在 64 MHz 和 96 MHz 处存在高幅值共模电流（约 45 dBµA）',
        '1.5 m 线缆在 50~100 MHz 频段长度恰接近四分之一至半波长谐振天线尺度',
      ],
      conditions: '塑料外壳产品，未配置屏蔽线缆，Buck 使用非屏蔽工字电感且未设 RC Snubber 或端口共模滤波。',
    },
    options: [
      { id: 'a', text: '板内 Buck 开关谐波通过共模耦合驱动外接 1.5 m 线缆形成高效偶极/单极辐射天线；应源头削弱辐射（换用一体成型磁屏蔽电感、增加 SW 节点 RC Snubber 或适度加大 BOOT 驱动电阻减缓 dV/dt），并在电源/信号出线端口加装共模扼流圈阻断共模电流上缆' },
      { id: 'b', text: '1.5 m 线缆直流电阻太小引起低频谐振；应在线缆正极串联一颗 100 Ω 碳膜电阻耗散辐射能量' },
      { id: 'c', text: '近场探头测出的是电场噪声而非磁场噪声；只需把非屏蔽电感顺时针旋转 90° 即可抵消垂直极化辐射' },
      { id: 'd', text: '说明暗室接收天线校准失效；只需把测试距离从 3 米改成 1 米即可达标' },
    ],
    correctOptionIds: ['a'],
    explanation:
      '30~200 MHz 辐射发射（RE）超标绝大部分并非由几厘米长的 PCB 走线直接辐射出来，而是由板内开关高频共模噪声（如非屏蔽电感的强漏磁、SW 高 dV/dt 振铃）窜上长达 1~2 米的外接电源/通信线缆，使其变成高效谐振发射天线所致。排查铁律是“先拔线验证天线效应、再用电流卡钳测缆上共模电流、最后用近场探头找板内源头”，采取“源头抑制（屏蔽电感 + Snubber + 自举电阻）+ 端口阻断（共模电感/Y 电容回地）”双管齐下。',
    tags: ['辐射发射RE', '近场探头', '共模天线效应', 'EMC整改'],
  },

  // ==================== Stage 5: s5-lab-instruments ====================
  {
    id: 'q-s5-lab-instruments-1',
    nodeId: 's5-lab-instruments',
    stageId: 'stage-5',
    type: 'waveform',
    difficulty: 2,
    waveformId: 'wf-ripple-probe',
    prompt:
      '同一颗 3.3 V Buck 电源输出电容两端，用示波器探头配合 15 cm 长鳄鱼夹地线测量显示峰峰值约 180 mV 的剧烈高频振铃（上方橙色波形）；仅改用短接地弹簧（Tip-and-Barrel，下方青色波形）测量同一焊盘后，波形立即变成平稳的 22 mVpp 真实纹波。导致上方虚假巨大振铃的根本原因是：',
    options: [
      { id: 'a', text: '长鳄鱼夹地线引入约 150 nH 接地引线电感，形成大环路感应天线拾取 Buck 开关空间交变磁场，并与探头电容在 ~100 MHz 产生 LC 谐振放大' },
      { id: 'b', text: '接地弹簧内部自带 20 dB 衰减器，把真实 180 mV 纹波衰减成了 22 mV' },
      { id: 'c', text: '使用鳄鱼夹地线时自动开启了示波器 20 MHz 带宽限制，反而放大了高频噪声' },
      { id: 'd', text: '10× 探头在短弹簧模式下把直流耦合自动切成了交流耦合，因此减小了峰峰值' },
    ],
    correctOptionIds: ['a'],
    explanation:
      '这是测量开关电源纹波最常见的操作陷阱！15 cm 长鳄鱼夹地线与探针构成一个十几平方厘米的环形接收天线，每厘米导线约有 10 nH 寄生电感，空间中 Buck 电感和 SW 节点发射的高频交变磁场会在该环路中感应出远超真实纹波的巨大电动势，同时 150 nH 引线电感与探头尖端约 12~15 pF 电容恰好谐振在百兆赫兹频段。测量电源纹波的铁律是：拆除探头帽与鳄鱼夹，使用接地弹簧（或同轴直焊测量），必要时开启 20 MHz 带宽限制以匹配规范测试口径。',
    tags: ['电源纹波测量', '接地弹簧', '探头环路电感'],
  },
  {
    id: 'q-s5-lab-instruments-2',
    nodeId: 's5-lab-instruments',
    stageId: 'stage-5',
    type: 'calculation',
    difficulty: 2,
    prompt:
      '使用标称带宽 100 MHz 的数字示波器（前端+探头系统固有上升时间 t_r,scope = 0.35 / 100 MHz = 3.5 ns）测量一个真实上升时间为 t_r,sig = 12.0 ns 的高速数字边沿，示波器屏幕上最终显示测得的上升时间 t_r,meas 为多少 ns？',
    formulaHintLatex: String.raw`t_{r,\text{meas}} = \sqrt{t_{r,\text{sig}}^2 + t_{r,\text{scope}}^2}`,
    numericAnswer: {
      value: 12.5,
      tolerancePercent: 1,
      unit: 'ns',
      displayAnswer: '12.5 ns',
    },
    explanation:
      '示波器测量系统与被测信号可近似看作级联的高斯低通环节，其总上升时间按方和根（RSS）叠加：t_r,meas = √(12.0² + 3.5²) = √(144 + 12.25) = √156.25 = 12.5 ns。由此可见，只有当示波器带宽足够高（t_r,scope ≤ t_r,sig / 3，对应至少 3~5 倍信号最高有效谐波带宽）时，上升时间测量误差才能控制在 5% 以内。',
    explanationFormulaLatex: String.raw`t_{r,\text{meas}} = \sqrt{12.0^2 + 3.5^2} = \sqrt{156.25} = 12.5\text{ ns}`,
    tags: ['示波器带宽', '上升时间', '测量误差'],
  },
];
