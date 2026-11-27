import type { QuizQuestion } from '../../types';

export const STAGE_1_2_QUESTIONS: QuizQuestion[] = [
  // ==================== Stage 1: s1-resistor ====================
  {
    id: 'q-s1-resistor-1',
    nodeId: 's1-resistor',
    stageId: 'stage-1',
    type: 'calculation',
    difficulty: 1,
    prompt:
      '某 24.0 V 工业直流总线电压监测电路采用电阻分压接至 MCU 的 3.3 V ADC 引脚：上拉电阻 R1 = 68 kΩ，下拉电阻 R2 = 10 kΩ。忽略 ADC 输入漏电流，当总线电压为 24.0 V 时，ADC 引脚电压是多少 V？（保留两位小数）',
    formulaHintLatex: String.raw`V_{\text{ADC}} = V_{\text{bus}} \cdot \frac{R_2}{R_1 + R_2}`,
    numericAnswer: {
      value: 3.08,
      tolerancePercent: 1.5,
      unit: 'V',
      displayAnswer: '3.08 V',
    },
    explanation:
      '根据电阻分压公式计算，68 kΩ 与 10 kΩ 串联总阻值为 78 kΩ，分压比约为 0.1282。在 24.0 V 输入下，ADC 端口电压为 3.077 V（约 3.08 V），为 3.3 V 量程留出了约 7% 的过压裕量。工程上若直接以 24 V 对应 3.3 V 满量程设计，在 24 V 系统±10%波动时极易打穿 MCU ESD 保护二极管。',
    explanationFormulaLatex: String.raw`V_{\text{ADC}} = 24.0 \times \frac{10}{68 + 10} = \frac{240}{78} \approx 3.077\text{ V}`,
    tags: ['电阻分压', 'ADC前端', '电压裕量'],
  },
  {
    id: 'q-s1-resistor-2',
    nodeId: 's1-resistor',
    stageId: 'stage-1',
    type: 'waveform',
    difficulty: 2,
    waveformId: 'wf-rc-undershoot',
    prompt:
      '用示波器 10× 无源探头测量一个标准 1 kHz 理想方波校准信号，屏幕显示出如图所示的圆角阶跃响应（欠补偿/高频衰减）。从 RC 分压网络匹配原理分析，应当如何调节探头补偿电容？',
    options: [
      { id: 'a', text: '当前探头补偿电容 Ct 偏大（或等效时间常数不匹配导致高频分压比小于低频），应微调补偿电容使 R1·C1 = R2·C2' },
      { id: 'b', text: '当前示波器触发电平设置过高，应将触发电平调低至 0 V' },
      { id: 'c', text: '方波信号频率过低导致示波器耦合电容隔直，应改用 AC 耦合模式' },
      { id: 'd', text: '10× 探头串联了过小的 1 MΩ 电阻，应将探头切换至 1× 档位测量 100 MHz 高频信号' },
    ],
    correctOptionIds: ['a'],
    explanation:
      '10× 探头内部有一个 9 MΩ 电阻并联可调补偿电容 C1，与示波器输入端 1 MΩ 并联输入电容 C2 构成阻容分压网络。直流与低频分压比由电阻决定（1:10），高频分压比由电容决定。当 R1·C1 ≠ R2·C2 时就会出现高频过补偿（尖峰过冲）或欠补偿（圆角上升/下冲），必须调节补偿电容直至满足 R1·C1 = R2·C2 才能实现全频段平坦响应。',
    explanationFormulaLatex: String.raw`R_1 C_1 = R_2 C_2 \implies \frac{Z_2}{Z_1 + Z_2} = \frac{R_2}{R_1 + R_2} = \frac{1}{10}`,
    tags: ['RC网络', '探头补偿', '阶跃响应'],
  },

  // ==================== Stage 1: s1-capacitor ====================
  {
    id: 'q-s1-capacitor-1',
    nodeId: 's1-capacitor',
    stageId: 'stage-1',
    type: 'waveform',
    difficulty: 2,
    waveformId: 'wf-cap-srf',
    prompt:
      '如图所示为某 100 nF 0603 MLCC 电容的阻抗-频率（|Z|-f）曲线，在约 22 MHz 处出现阻抗极小值谷底（约 25 mΩ）。关于该谷底及其右侧（> 22 MHz）区域的物理意义，下列说法正确的是：',
    options: [
      { id: 'a', text: '22 MHz 是该电容的自谐振频率（SRF），高于 22 MHz 后电容呈感性，去耦效果急剧恶化' },
      { id: 'b', text: '22 MHz 处阻抗等于电容的纯容抗 1/(2πfC)，右侧阻抗上升是因为介电常数增大' },
      { id: 'c', text: '高于 22 MHz 后电容进入纯阻性区，可以替代磁珠用于电源滤波' },
      { id: 'd', text: '谷底阻抗 25 mΩ 主要由电容的绝缘漏电阻（IR）决定' },
    ],
    correctOptionIds: ['a'],
    explanation:
      '实际 MLCC 可等效为理想电容 C、等效串联电感 ESL 和等效串联电阻 ESR 的串联。在自谐振频率 SRF 处，容抗与感抗大小相等、相位相消，总阻抗达到最小值且等于 ESR（约 25 mΩ）。当频率高于 SRF 时，感抗 2πf·ESL 占主导，器件对外表现为电感，失去低阻抗旁路高频噪声的能力。',
    explanationFormulaLatex: String.raw`f_{\text{SRF}} = \frac{1}{2\pi\sqrt{L_{\text{ESL}} C}}, \quad |Z(f_{\text{SRF}})| = R_{\text{ESR}}`,
    tags: ['自谐振频率', 'MLCC', '阻抗曲线'],
  },
  {
    id: 'q-s1-capacitor-2',
    nodeId: 's1-capacitor',
    stageId: 'stage-1',
    type: 'multiple',
    difficulty: 2,
    prompt:
      '在一款紧凑型 12 V 转 3.3 V Buck 电源输出端，工程师用一颗 0402 封装、耐压 6.3 V、标称容值 22 µF 的 X5R MLCC 作为输出滤波电容，结果发现输出纹波远高于预期。以下哪些因素是导致 MLCC 实际有效容值大幅缩水的核心原因？（多选）',
    options: [
      { id: 'a', text: '直流偏置效应（DC Bias）：Class II 铁电陶瓷在 3.3 V 偏压（超耐压 50%）下有效容值可能跌落 60%~80%' },
      { id: 'b', text: '小封装高容值加剧铁电晶畴极化饱和：相同容值与耐压下，0402 比 0805/1206 的 DC 偏置衰减更严重' },
      { id: 'c', text: 'X5R 介质在高温（接近 85 °C）下会有最高 ±15% 的温度容差变化，进一步减小有效容量' },
      { id: 'd', text: 'C0G/NP0 介质的铁电效应比 X5R 更强，因此绝不能用于高频滤波' },
    ],
    correctOptionIds: ['a', 'b', 'c'],
    explanation:
      'Class II 陶瓷电容（X5R/X7R）采用钛酸钡等铁电材料，施加直流偏压会导致电偶极子提前饱和，介电常数骤降；封装体积越小（介质层越薄、场强越高），DC Bias 跌落越剧烈。C0G/NP0 属于 Class I 顺电材料，几乎无直流偏置衰减和温度漂移，但单颗容值通常在 100 nF 以下。',
    tags: ['DC偏置', 'X5R', '电容选型'],
  },

  // ==================== Stage 1: s1-inductor ====================
  {
    id: 'q-s1-inductor-1',
    nodeId: 's1-inductor',
    stageId: 'stage-1',
    type: 'single',
    difficulty: 2,
    prompt:
      '查阅功率电感规格书时，通常会同时标注饱和电流 I_sat（例如感值下降 30%）与温升电流 I_rms（例如 ΔT = 40 °C）。关于这两个指标的工程设计准则，下列说法最准确的是：',
    options: [
      { id: 'a', text: '电感直流负载电流只需小于 I_rms 即可，瞬态峰值电流短时超过 I_sat 没有任何风险' },
      { id: 'b', text: '必须确保变换器最大峰值电感电流 I_peak < I_sat，且有效值电流 I_L(rms) < I_rms；铁氧体磁芯饱和极其陡峭，一旦饱和感值骤降会引发开关管过流炸机' },
      { id: 'c', text: 'I_sat 只与铜线绕组线径有关，I_rms 只与磁芯截面积和气隙大小有关' },
      { id: 'd', text: '温度升高时铁氧体磁芯的饱和磁通密度 B_sat 会显著增大，因此高温下 I_sat 比常温更高' },
    ],
    correctOptionIds: ['b'],
    explanation:
      'I_sat 由磁芯饱和磁通密度 B_sat 决定（且铁氧体 B_sat 随温度升高而下降），一旦峰值电流超过 I_sat，感值雪崩式跌落，di/dt 失控并损坏开关管；I_rms 主要由铜损（DCR）和磁芯损耗发热决定，对应有效值电流。两者必须分别按峰值与有效值留足裕量。',
    explanationFormulaLatex: String.raw`I_{\text{peak}} = I_{\text{out}} + \frac{\Delta I_L}{2} < I_{\text{sat}}, \quad I_{L(\text{rms})} = \sqrt{I_{\text{out}}^2 + \frac{\Delta I_L^2}{12}} < I_{\text{rms}}`,
    tags: ['电感饱和', 'I_sat', 'I_rms'],
  },
  {
    id: 'q-s1-inductor-2',
    nodeId: 's1-inductor',
    stageId: 'stage-1',
    type: 'calculation',
    difficulty: 1,
    prompt:
      '某功率电感 L = 10 µH，初始流过的电流 I_0 = 0.5 A。若在其两端施加恒定正向电压 V_L = 5.0 V 并持续 Δt = 4.0 µs（忽略 DCR 压降且电感未饱和），则 4.0 µs 结束瞬间电感电流为多少 A？',
    formulaHintLatex: String.raw`\Delta I_L = \frac{V_L \cdot \Delta t}{L}`,
    numericAnswer: {
      value: 2.5,
      tolerancePercent: 1,
      unit: 'A',
      displayAnswer: '2.5 A',
    },
    explanation:
      '由电感伏秒特性 V = L·(dI/dt) 可知，恒定电压下电流呈线性斜坡上升：ΔI = (5.0 V × 4.0 µs) / 10 µH = 2.0 A。叠加初始电流 0.5 A，结束瞬间电流达到 2.5 A。这是所有开关电源电感电流纹波与伏秒平衡分析的基础。',
    explanationFormulaLatex: String.raw`I_{\text{end}} = I_0 + \frac{V_L \cdot \Delta t}{L} = 0.5 + \frac{5.0 \times 4.0}{10} = 2.5\text{ A}`,
    tags: ['伏秒特性', '电感电流', '基础计算'],
  },

  // ==================== Stage 1: s1-diode ====================
  {
    id: 'q-s1-diode-1',
    nodeId: 's1-diode',
    stageId: 'stage-1',
    type: 'troubleshooting',
    difficulty: 2,
    prompt: '请分析以下户外电池供电设备的异常漏电与热失效故障，判断最可能的根本原因及改进方案：',
    scenario: {
      symptom: '设备在常温 25 °C 下待机电流正常（约 15 µA），但放入 70 °C 恒温箱老化 2 小时后，主控 LDO 温度异常升高且电池电压迅速跌落，甚至出现 5 V 副电源关闭后 MCU 引脚仍有 3.8 V 残压的现象。',
      measurements: [
        '常温 25 °C 测得电源防反接/ORing 肖特基二极管（SS34，40 V / 3 A）反向漏电流约 20 µA',
        '70 °C 环境下拆除后级负载，单独测得该肖特基二极管反向漏电流飙升至 4.8 mA，且随管壳自热继续呈指数攀升',
        '该二极管同时承担双电源切换隔离，当 5 V 外电断开时电池反加 4.2 V 反向电压于其两端',
      ],
      conditions: '环境温度 70 °C；采用常见低 Vf 肖特基二极管 SS34 做电源防倒灌/防反接隔离。',
    },
    options: [
      { id: 'a', text: '肖特基二极管高温反向漏电流（I_R）呈指数级暴增引发热失控风险；应更换高耐压（如 60~100 V）低漏电肖特基，或改用理想二极管控制器+背靠背 MOSFET 方案' },
      { id: 'b', text: '肖特基二极管正向恢复时间 t_fr 过长导致反向漏电；应串联一个 100 Ω 电阻限制正向电流' },
      { id: 'c', text: 'SS34 属于稳压二极管误用，在 4.2 V 反向电压下发生了齐纳击穿；应更换为 1N4148' },
      { id: 'd', text: 'LDO 内部基准源在 70 °C 下发生低温漂移；只需在 LDO 输出端并联更大容量电解电容即可解决' },
    ],
    correctOptionIds: ['a'],
    explanation:
      '肖特基势垒越低（即标称 V_F 越低），其反向饱和漏电流 I_R 越大，且温度每升高 10 °C 漏电流大约翻倍甚至更高。高温下 I_R 产生额外的反向功耗 P = V_R · I_R，进一步推高结温，形成正反馈热失控（Thermal Runaway）。低功耗及高温应用应避免盲目选用低压降肖特基，而应选用高 V_R 低漏电型号或 MOSFET 理想二极管方案。',
    tags: ['肖特基漏电流', '热失控', '电源防倒灌'],
  },
  {
    id: 'q-s1-diode-2',
    nodeId: 's1-diode',
    stageId: 'stage-1',
    type: 'single',
    difficulty: 1,
    prompt:
      '在异步 Boost 升压或高频续流电路中，若用普通整流二极管（如 1N4007）替代超快恢复/肖特基二极管，最致命的问题是什么？',
    options: [
      { id: 'a', text: '1N4007 的正向导通压降仅 0.2 V，会导致输出电压高于输入电压' },
      { id: 'b', text: '1N4007 的反向恢复时间 t_rr 长达微秒级，开关瞬间产生巨大反向恢复电流尖峰、剧烈发热并直接烧毁开关管' },
      { id: 'c', text: '1N4007 无法承受 50 V 以上的反向耐压' },
      { id: 'd', text: '1N4007 属于双向导通器件，无法实现整流隔离' },
    ],
    correctOptionIds: ['b'],
    explanation:
      '普通工频整流管（1N400x）少子复合慢，反向恢复时间 t_rr 高达 2~30 µs。在几十至数百 kHz 开关电源中，开关管导通瞬间二极管仍处于反向导通状态，等效于输入对地短暂直通，产生极大反向恢复电荷 Q_rr 与尖峰电流，造成极高开关损耗与 EMI 炸机。肖特基二极管为多数载流子导电，几乎无少子存储效应（t_rr ≈ 0）。',
    tags: ['反向恢复', '二极管选型', '开关电源'],
  },

  // ==================== Stage 1: s1-transistor ====================
  {
    id: 'q-s1-transistor-1',
    nodeId: 's1-transistor',
    stageId: 'stage-1',
    type: 'multiple',
    difficulty: 2,
    prompt:
      '在大电流功率开关应用中，工程上通常优先选用多颗功率 MOSFET 直接并联，而很少直接将多颗 BJT 三极管发射极硬并联。下列原因中正确的有：（多选）',
    options: [
      { id: 'a', text: 'MOSFET 的导通电阻 R_DS(on) 具有正温度系数，电流大的管子发热后电阻变大，自动将电流分摊给其他支路，实现自然均流' },
      { id: 'b', text: 'BJT 的 V_BE 具有负温度系数（约 -2 mV/°C），某颗管子分流略多发热后导通更强，容易引发热失控（Current Hogging）' },
      { id: 'c', text: 'MOSFET 属于电压控制型器件，稳态栅极几乎不消耗连续基极电流，大电流下驱动损耗远低于低 β 值的功率 BJT' },
      { id: 'd', text: 'MOSFET 内部没有寄生体二极管，因此天然具备双向阻断能力' },
    ],
    correctOptionIds: ['a', 'b', 'c'],
    explanation:
      '功率 MOSFET 的 R_DS(on) 呈正温度系数，具备良好的并联自均流特性；而 BJT 不仅需要持续的基极电流（大电流下饱和 β 值很低），且 V_BE 随温度升高而降低，直接并联极易出现单管抢电流烧毁。D 错在分立功率 MOSFET 均存在寄生体二极管，只能单向阻断。',
    tags: ['MOSFET', 'BJT', '并联均流', '正温度系数'],
  },
  {
    id: 'q-s1-transistor-2',
    nodeId: 's1-transistor',
    stageId: 'stage-1',
    type: 'troubleshooting',
    difficulty: 2,
    prompt: '某新手设计的 12 V 负载高边开关电路出现输出电压严重偏低和发热异常，请根据实测数据定位根本问题：',
    scenario: {
      symptom: '用 3.3 V MCU GPIO 直接驱动一颗 N-MOSFET（V_GS(th) = 1.8 V）作为 12 V 电源的高边开关（漏极接 12 V，源极接负载后到地），使能后负载端电压仅约 1.5 V，无法驱动 12 V 继电器且 MOSFET 烫手。',
      measurements: [
        'MCU GPIO 输出高电平：V_G = 3.30 V',
        'MOSFET 漏极电压：V_D = 12.00 V',
        'MOSFET 源极（负载正端）电压：V_S = 1.48 V，测得 V_GS = 1.82 V',
        '若将栅极改接至 12 V，负载端电压仍只有约 9.8 V',
      ],
      conditions: '12 V 供电，负载等效电阻 50 Ω；N-MOSFET 放在电源正极与负载之间（高边）。',
    },
    options: [
      { id: 'a', text: 'N-MOSFET 接成源极跟随器，源极电位随导通抬升使 V_GS 被钳位在阈值附近导致管子工作在线性放大区；应改用 P-MOSFET 高边开关（加 NPN 下拉驱动）或带电荷泵/自举的高边 N-MOS 驱动方案' },
      { id: 'b', text: 'MOSFET 寄生体二极管接反导致 12 V 被钳位在 1.5 V；应将漏极和源极对调即可完全导通' },
      { id: 'c', text: 'MCU GPIO 驱动电流不足导致栅极漏电；只需将 GPIO 配置为推挽高速模式即可使 V_S 升至 12 V' },
      { id: 'd', text: 'MOSFET 的 R_DS(on) 随频率升高而增大；在栅极并联 10 µF 电容即可降低压降' },
    ],
    correctOptionIds: ['a'],
    explanation:
      'N-MOSFET 导通条件是 V_GS > V_GS(th)（通常需高于开启阈值达到平台电压如 4.5 V 或 10 V 才能进入深饱和/低阻导通区）。高边放置 N-MOS 时，源极电压随负载电流升高而升高，若栅极只给 3.3 V，源极最高只能被拉到 V_G - V_GS(th) ≈ 1.5 V，MOSFET 承受超过 10 V 压降并严重发热。正确做法是高边用 P-MOSFET（配三极管反相驱动）或采用自举/电荷泵使 V_G 高于 V_CC + 5~10 V。',
    tags: ['高边开关', '源极跟随器', 'MOSFET驱动'],
  },

  // ==================== Stage 2: s2-opamp-nonideal ====================
  {
    id: 'q-s2-opamp-nonideal-1',
    nodeId: 's2-opamp-nonideal',
    stageId: 'stage-2',
    type: 'waveform',
    difficulty: 2,
    waveformId: 'wf-opamp-slew',
    prompt:
      '某运放接成单位增益电压跟随器（GBW = 10 MHz，小信号带宽充足），输入幅度 4 Vpp、频率 500 kHz 的正弦波时，示波器测得输出波形如上图所示变成了三角波且幅值有所下降。该失真现象称为：',
    options: [
      { id: 'a', text: '压摆率（Slew Rate）受限引起的非线性大信号失真，当前输入最大斜率 2πf·Vp 已超过运放的 SR 极限' },
      { id: 'b', text: '输入失调电压 V_OS 过大引起的削顶饱和失真' },
      { id: 'c', text: '运放输入共模电压超出下限导致的相位反转（Phase Reversal）' },
      { id: 'd', text: '电源抑制比（PSRR）不足导致的 50 Hz 工频干扰调制' },
    ],
    correctOptionIds: ['a'],
    explanation:
      '当输出正弦波 V_p·sin(2πft) 的最大变化率 2πf·V_p 超过运放内部补偿电容的充放电最大速率（压摆率 SR）时，输出只能以恒定斜率 ±SR 线性爬坡，正弦波遂畸变为三角波。本题 2π × 500 kHz × 2 V ≈ 6.28 V/µs，若选用低功耗通用运放（如 LM358，SR ≈ 0.3~0.5 V/µs）就会出现明显的三角波压摆失真。',
    explanationFormulaLatex: String.raw`f_{\text{FPBW}} = \frac{\text{SR}}{2\pi V_p}`,
    tags: ['压摆率', 'Slew Rate', '波形失真'],
  },
  {
    id: 'q-s2-opamp-nonideal-2',
    nodeId: 's2-opamp-nonideal',
    stageId: 'stage-2',
    type: 'calculation',
    difficulty: 2,
    prompt:
      '某运算放大器增益带宽积 GBW = 10 MHz，采用理想电阻配置为反相放大电路：输入电阻 R_in = 10 kΩ，反馈电阻 R_f = 40 kΩ。请问该反相放大器实际的闭环 -3 dB 带宽为多少 MHz？（注意区分信号增益与噪声增益）',
    formulaHintLatex: String.raw`f_{-3\text{dB}} = \frac{\text{GBW}}{\text{NG}}, \quad \text{NG} = 1 + \frac{R_f}{R_{\text{in}}}`,
    numericAnswer: {
      value: 2.0,
      tolerancePercent: 1,
      unit: 'MHz',
      displayAnswer: '2.0 MHz',
    },
    explanation:
      '反相放大器的信号闭环增益为 -R_f/R_in = -4，但决定反馈环路稳定性与闭环带宽的是噪声增益（Noise Gain, NG = 1 + R_f/R_in = 1 + 4 = 5）。因此闭环 -3 dB 带宽为 10 MHz / 5 = 2.0 MHz，而非 10 MHz / 4 = 2.5 MHz。在高速精密设计中误把信号增益当成带宽分母是高频衰减超标的重要诱因。',
    explanationFormulaLatex: String.raw`\text{NG} = 1 + \frac{40\text{ k}\Omega}{10\text{ k}\Omega} = 5 \implies f_{-3\text{dB}} = \frac{10\text{ MHz}}{5} = 2.0\text{ MHz}`,
    tags: ['GBW', '噪声增益', '闭环带宽'],
  },

  // ==================== Stage 2: s2-opamp-topo ====================
  {
    id: 'q-s2-opamp-topo-1',
    nodeId: 's2-opamp-topo',
    stageId: 'stage-2',
    type: 'single',
    difficulty: 2,
    prompt:
      '测量电桥传感器微弱差分信号（源内阻高达数 kΩ 且存在强共模干扰）时，为什么通常首选三运放集成仪表放大器（INA）而非单个分立电阻搭建的减法器（差分放大器）？',
    options: [
      { id: 'a', text: '分立减法器不仅正反相输入阻抗不对称且偏低（受反馈电阻限制，易产生负载效应），而且 1% 电阻失配就会使 CMRR 骤降至 40 dB 左右；集成 INA 具备超高对称输入阻抗与激光修调电阻（CMRR > 90~110 dB）' },
      { id: 'b', text: '集成仪表放大器内部不包含反馈电阻，因此永远不会产生自激振荡' },
      { id: 'c', text: '分立减法器只能放大交流信号，无法响应直流微伏信号' },
      { id: 'd', text: '三运放仪表放大器的输入失调电压天生为零，无需考虑零点漂移' },
    ],
    correctOptionIds: ['a'],
    explanation:
      '单运放差分电路输入阻抗直接取决于外接分压电阻，当传感器源内阻较大且不平衡时，会直接破坏电阻桥比值，导致共模抑制比（CMRR）大幅恶化；1% 精度外接电阻在增益 G=1 时最坏 CMRR 仅约 34~40 dB。三运放 INA 第一级为同相并联跟随结构，提供极高且对称的输入阻抗，且第二级差分电阻在芯片内部精密激光修调，CMRR 极高。',
    explanationFormulaLatex: String.raw`\text{CMRR}_{\text{diff}} \approx \frac{1 + G}{4 \cdot (\Delta R / R)}`,
    tags: ['仪表放大器', 'CMRR', '差分拓扑'],
  },
  {
    id: 'q-s2-opamp-topo-2',
    nodeId: 's2-opamp-topo',
    stageId: 'stage-2',
    type: 'troubleshooting',
    difficulty: 3,
    prompt: '某高速电压跟随器在空载测试时完全正常，接上后级电路后却输出严重高频振荡，请分析故障根源与标准修复拓扑：',
    scenario: {
      symptom: '单位增益缓冲运放（GBW = 15 MHz）在输入直流 1.0 V 时，输出引脚叠加上幅度约 600 mVpp、频率约 1.8 MHz 的持续正弦振荡波，芯片温升明显。',
      measurements: [
        '断开后级长屏蔽电缆与 22 nF 去耦/采样电容后，振荡立即消失，输出恢复纯净 1.000 V',
        '运放数据手册标明其开环输出电阻 R_o ≈ 50 Ω，容性负载驱动能力极限为 100 pF',
        '电源退耦正常（100 nF + 10 µF 紧贴电源引脚，电源轨纹波 < 5 mV）',
      ],
      conditions: '运放输出端直接连接 1.5 m 同轴电缆及 22 nF 滤波电容。',
    },
    options: [
      { id: 'a', text: '容性负载与运放开环输出电阻 R_o 在反馈环路内引入额外极点，吃掉相位裕度引发振荡；可在运放输出与容性负载之间串联小隔离电阻 R_iso（如 10~47 Ω）或采用双反馈补偿（R_iso + C_f）' },
      { id: 'b', text: '容性负载减小了运放增益带宽积；只需把闭环反馈电阻短路并改用更大功率的稳压管即可消除振荡' },
      { id: 'c', text: '22 nF 电容自谐振频率过低产生负阻效应；应在运放同相输入端对地串联 100 µH 电感' },
      { id: 'd', text: '这是输入失调电流引发的弛豫振荡；必须在输出端对地再并联一颗 10 µF 电解电容' },
    ],
    correctOptionIds: ['a'],
    explanation:
      '运放的开环输出阻抗 R_o 与容性负载 C_L 构成低通极点 f_p = 1/(2π·R_o·C_L)，在环路增益曲线中引入高达 90° 的额外相位滞后，使相位裕度跌破 0° 而自激。环外串联隔离电阻 R_iso（10~50 Ω）能引入零点 f_z = 1/(2π·R_iso·C_L) 恢复相位裕度；若需维持直流精度，可同时从 R_iso 负载侧引出慢速直流反馈并由 C_f 提供高频反馈（双反馈拓扑）。',
    tags: ['容性负载振荡', '相位裕度', '隔离电阻'],
  },

  // ==================== Stage 2: s2-active-filter ====================
  {
    id: 'q-s2-active-filter-1',
    nodeId: 's2-active-filter',
    stageId: 'stage-2',
    type: 'calculation',
    difficulty: 2,
    prompt:
      '某二阶单位增益 Sallen-Key 巴特沃斯低通滤波器，取等值电阻 R1 = R2 = 10 kΩ，电容 C1 = 22 nF、C2 = 11 nF（使品质因数 Q ≈ 0.707）。请计算该滤波器的 -3 dB 截止频率 f_c（单位：Hz，取整数）。',
    formulaHintLatex: String.raw`f_c = \frac{1}{2\pi \sqrt{R_1 R_2 C_1 C_2}}`,
    numericAnswer: {
      value: 1023,
      tolerancePercent: 1.5,
      unit: 'Hz',
      displayAnswer: '1023 Hz',
    },
    explanation:
      '对于单位增益 Sallen-Key 拓扑，特征频率 f_c = 1 / (2π√(R1·R2·C1·C2))。代入 R1=R2=10 kΩ、C1=22 nF、C2=11 nF，√(C1·C2) = 15.556 nF，算得 f_c ≈ 1023 Hz；且 Q = 0.5·√(C1/C2) = 0.707，恰好对应二阶巴特沃斯最平坦幅频响应。',
    explanationFormulaLatex: String.raw`f_c = \frac{1}{2\pi \times 10^4 \times \sqrt{22 \times 11} \times 10^{-9}} \approx 1023\text{ Hz}`,
    tags: ['Sallen-Key', '有源滤波器', '截止频率'],
  },
  {
    id: 'q-s2-active-filter-2',
    nodeId: 's2-active-filter',
    stageId: 'stage-2',
    type: 'multiple',
    difficulty: 2,
    prompt:
      '在同等阶数（如四阶）低通滤波器设计中，对比巴特沃斯（Butterworth）、切比雪夫（Chebyshev）与贝塞尔（Bessel）三种逼近类型，以下工程特性描述正确的有：（多选）',
    options: [
      { id: 'a', text: '切比雪夫滤波器在过渡带滚降最陡峭，但通带内存在等波纹幅度起伏且阶跃响应过冲最严重' },
      { id: 'b', text: '贝塞尔滤波器具有最平坦的群延时（线性相位）和最小的方波过冲振铃，但过渡带滚降最平缓' },
      { id: 'c', text: '巴特沃斯滤波器通带幅频响应最大平坦（无纹波），在幅度平坦度与瞬态过冲之间取得折中' },
      { id: 'd', text: '四阶滤波器在阻带远端的渐近衰减斜率：切比雪夫为 -120 dB/dec，远大于巴特沃斯的 -80 dB/dec' },
    ],
    correctOptionIds: ['a', 'b', 'c'],
    explanation:
      '全极点 N 阶低通滤波器在高频远端的渐近滚降斜率统一为 -20N dB/dec（四阶均为 -80 dB/dec），因此 D 错误。切比雪夫之所以在截止频率附近更陡，是靠牺牲通带纹波把极点挤在通带边缘，代价是相位非线性恶化与强烈瞬态振铃；贝塞尔以平坦群延时保真脉冲波形，常用于时域信号调理。',
    tags: ['巴特沃斯', '切比雪夫', '贝塞尔', '群延时'],
  },

  // ==================== Stage 2: s2-adc-sampling ====================
  {
    id: 'q-s2-adc-sampling-1',
    nodeId: 's2-adc-sampling',
    stageId: 'stage-2',
    type: 'waveform',
    difficulty: 2,
    waveformId: 'wf-adc-aliasing',
    prompt:
      '如图示波器/采样重构图所示，一个 90 kHz 的高频正弦干扰信号（虚线）在采样率 f_s = 100 kSPS 的 ADC 中被采样，数字域重构后变成了一个清晰的 10 kHz 低频正弦波（实线）。这一现象及其工程对策为：',
    options: [
      { id: 'a', text: '奈奎斯特混叠（Aliasing）：高于 f_s/2 的频谱被折叠回基带 f_alias = |f_in - k·f_s| = 10 kHz；必须在 ADC 前端加入模拟抗混叠低通滤波器（AAF）' },
      { id: 'b', text: 'ADC 量化误差导致的频谱泄漏；只需把采样结果做滑动平均软件滤波即可将 10 kHz 还原为 90 kHz' },
      { id: 'c', text: '采样保持电容充放电不足导致的谐波失真；将 ADC 分辨率从 12-bit 升级到 16-bit 即可彻底消除' },
      { id: 'd', text: '数字滤波器群延时造成的相移，不影响幅度测量精度' },
    ],
    correctOptionIds: ['a'],
    explanation:
      '根据奈奎斯特采样定理，当输入信号频率 f_in 超过 f_s/2（50 kHz）时，90 kHz 信号会混叠到 |90 - 100| = 10 kHz 处，一旦发生混叠，数字域无法区分真实 10 kHz 信号与混叠产物，任何数字软件滤波都无能为力！必须在采样动作发生之前通过模拟抗混叠滤波器将 f_s/2 以上的带外干扰充分衰减。',
    explanationFormulaLatex: String.raw`f_{\text{alias}} = \left| f_{\text{in}} - k \cdot f_s \right|, \quad k = \text{round}\!\left(\frac{f_{\text{in}}}{f_s}\right)`,
    tags: ['奈奎斯特', '混叠失真', '抗混叠滤波器'],
  },
  {
    id: 'q-s2-adc-sampling-2',
    nodeId: 's2-adc-sampling',
    stageId: 'stage-2',
    type: 'calculation',
    difficulty: 1,
    prompt:
      '某 14-bit 高速 ADC 在输入 1 MHz 满量程正弦波时，实测信噪比与失真比 SINAD = 74.0 dB。请计算该 ADC 在此工况下的有效位数 ENOB（保留一位小数）。',
    formulaHintLatex: String.raw`\text{ENOB} = \frac{\text{SINAD} - 1.76}{6.02}`,
    numericAnswer: {
      value: 12.0,
      tolerancePercent: 1,
      unit: 'bits',
      displayAnswer: '12.0 bits',
    },
    explanation:
      '理想 N 位 ADC 仅考虑量化噪声时的理论 SNR = 6.02N + 1.76 dB。实际测试中引入热噪声、时钟抖动与谐波失真后，用 SINAD 反推真实有效分辨率 ENOB = (74.0 - 1.76) / 6.02 = 72.24 / 6.02 = 12.0 bits，说明高出的 2 位已被噪声与失真淹没。',
    explanationFormulaLatex: String.raw`\text{ENOB} = \frac{74.0 - 1.76}{6.02} = \frac{72.24}{6.02} = 12.0\text{ bits}`,
    tags: ['ENOB', 'SINAD', 'ADC指标'],
  },

  // ==================== Stage 2: s2-vref-noise ====================
  {
    id: 'q-s2-vref-noise-1',
    nodeId: 's2-vref-noise',
    stageId: 'stage-2',
    type: 'single',
    difficulty: 2,
    prompt:
      '高分辨率 SAR ADC 的基准电压引脚 VREF 在每次逐次逼近转换的 bit 判决瞬间都会从基准源抽取脉冲电荷。关于 VREF 退耦与驱动设计的最佳工程实践，下列说法正确的是：',
    options: [
      { id: 'a', text: '在 VREF 引脚紧邻处放置低 ESR 大容量储能电容（通常 1~10 µF MLCC + 100 nF），若基准源瞬态带载/建立能力不足，则需经高带宽低噪声运放缓冲并注意缓冲器容性负载补偿' },
      { id: 'b', text: 'VREF 引脚应串联一颗 10 kΩ 大电阻组成低通滤波，这样能最彻底地滤除基准噪声' },
      { id: 'c', text: '直接用普通数字 3.3 V LDO 供电引脚作为 16-bit ADC 基准源即可满足 ±1 LSB 精度，无需专用 VREF 芯片' },
      { id: 'd', text: 'VREF 储能电容只需放在离 ADC 3 cm 远的电源区，走线细一些可以抑制高频振铃' },
    ],
    correctOptionIds: ['a'],
    explanation:
      'SAR ADC 在高速逐次逼近过程中，内部电容 DAC 阵列在几十纳秒内反复切换抽取脉冲电荷。若 VREF 引脚缺乏紧邻的低电感、低 ESR 本地电荷库（储能电容），或中间串联大电阻导致压降无法在下一个时钟沿前建立（Settling），就会引入严重的非线性 INL/DNL 误差与增益跌落。',
    tags: ['VREF', 'SAR ADC', '电荷库退耦'],
  },
  {
    id: 'q-s2-vref-noise-2',
    nodeId: 's2-vref-noise',
    stageId: 'stage-2',
    type: 'multiple',
    difficulty: 2,
    prompt:
      '在微伏级精密低噪信号调理电路设计中，以下哪些措施能有效降低系统的等效输入噪声（多选）：',
    options: [
      { id: 'a', text: '在满足输入阻抗和功耗前提下尽量减小前级电阻阻值，以降低电阻热噪声 e_n = √(4kTR)' },
      { id: 'b', text: '针对直流与超低频传感器信号，选用斩波稳零（Chopper / Zero-Drift）运放以消除 1/f 闪烁噪声拐点' },
      { id: 'c', text: '将所有电路增益集中放在最末级，第一级保持单位增益，以防止第一级把噪声放大' },
      { id: 'd', text: '严格限制后级有效噪声带宽（NEBW），避免宽带白噪声在无用高频段积分混入基带' },
    ],
    correctOptionIds: ['a', 'b', 'd'],
    explanation:
      '由 Friis 级联噪声公式可知，多级放大系统的总等效输入噪声主要由第一级贡献，因此必须把最高增益放在低噪声第一级（使后续各级折算到输入端的噪声被第一级增益除掉），故 C 相反错误。减小阻值降低热噪声（每 1 kΩ 室温下约 4 nV/√Hz）、采用斩波运放消除 1/f 噪声以及限制后级带宽都是降噪铁律。',
    explanationFormulaLatex: String.raw`e_{n,\text{res}} = \sqrt{4kTR\cdot \Delta f}, \quad e_{n,\text{total,in}} = \sqrt{e_{n1}^2 + \left(\frac{e_{n2}}{A_1}\right)^2 + \cdots}`,
    tags: ['热噪声', '1/f噪声', '级联噪声'],
  },
];
