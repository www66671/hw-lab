import { KnowledgeNode, StageMeta } from '../../types';

export const STAGE_3_META: StageMeta = {
  id: 'stage-3',
  code: 'L3',
  title: '电源架构与功率电子',
  subtitle: 'LDO、DC-DC拓扑、CCM/DCM与环路保护',
  description:
    '贯穿线性稳压与开关电源核心工程体系：从 LDO 压差、PSRR 与热耗散到 Buck/Boost 伏秒平衡与器件定容，深入 CCM/DCM 边界振铃、MOSFET 开关交叠与米勒损耗，最终掌控电压/电流模环路补偿与全套功率保护架构。',
  color: '#06B6D4',
  nodeIds: [
    's3-ldo',
    's3-dcdc-topo',
    's3-ccm-dcm',
    's3-gate-loss',
    's3-loop-protect',
  ],
};

export const STAGE_3_NODES: KnowledgeNode[] = [
  {
    id: 's3-ldo',
    stageId: 'stage-3',
    order: 1,
    title: 'LDO 线性稳压：压差、PSRR、稳定性与热极限',
    subtitle: 'PMOS vs NMOS 调整管 · Vdo = Iout·Rds(on) · 静态电流 Iq · PSRR 与 Cout ESR · 铜箔散热',
    difficulty: 2,
    estimatedMinutes: 40,
    prerequisites: ['s1-transistor', 's2-opamp-nonideal'],
    tags: ['LDO', '压差 Vdo', 'PSRR', 'ESR 稳定性', '结温热阻'],
    intuition:
      'LDO 就像一道受反馈阀门精密控制的自动水闸：无论上游水位（Vin）如何起伏或下游用水量（Iout）如何突变，它都通过实时调节闸门开度（调整管导通电阻）把多余的水头压差直接消耗成热量，以此换取下游绝对平静的无纹波直流水面；但水位差越深、流量越大，闸门发烫就越剧烈。',
    principles: [
      {
        heading: '1. 调整管架构（PMOS / NMOS / BJT）与压差、静态电流权衡',
        body: '传统 7805 等 NPN 达林顿稳压器需要约 1.8~2.5 V 的最小压差（Vbe + Vce_sat），无法满足现代低压大电流供电需求。低压差线性稳压器（LDO）改用共源极 PMOS 或共漏极 NMOS 作为调整管：PMOS 仅需栅极拉低即可导通，压差由导通电阻决定（Vdo = Iout · Rds(on)），最低可达数十毫伏；NMOS 在相同硅片面积下 Rds(on) 更小、高频 PSRR 更佳且输出极点阻抗低，但栅极必须高于输出电压 Vgs_th 以上，因此需要片内电荷泵或外接更高 Vbias 轨。此外，轻载时电池续航高度依赖静态电流 Iq（超低功耗 LDO 可低至 0.5~2 μA），但过低的内部偏置电流会直接恶化瞬态响应与高频 PSRR。',
        keyPoints: [
          '接近压差区（Dropout Region）时，PMOS 被误差放大器完全拉至线性欧姆区，环路增益骤降为零，PSRR 几乎彻底丧失（输入纹波直通输出）。',
          'PNP 型 LDO（如早期 LM1117）在进入压差区时，基极驱动电流会暴增至负载电流的 1/β（数 mA~数十 mA），造成地面电流（Ground Pin Current）尖峰。',
          'LDO 效率理论上限为 Vout / Vin（忽略 Iq），仅当压差小或负载电流小、且对噪声/EMI 极度敏感时才优于开关电源。',
        ],
        table: {
          headers: ['调整管类型', '典型压差 Vdo', '输出电容 ESR 要求', '轻载地电流 Ignd', '典型工程特性与适用场景'],
          rows: [
            ['NPN 达林顿 (如 78xx)', '1.5 ~ 2.5 V', '极宽松（低输出阻抗）', '3 ~ 8 mA', '高耐压、成本极低、抗扰强，但压差与自身功耗极大'],
            ['PNP (如 LM1117)', '1.0 ~ 1.3 V', '严苛（常需 0.1~1 Ω 钽/铝电解）', '压差区剧增至 Iout/β', '压差中等，对超低 ESR MLCC 极易产生相位不足自激振荡'],
            ['PMOS (主流通用 LDO)', '50 ~ 300 mV', '现代型号支持 0.005~0.5 Ω MLCC', '1 μA ~ 100 μA', '结构简单无需电荷泵，中低压电池与通用数字/模拟供电主力'],
            ['NMOS + 电荷泵/Vbias', '20 ~ 100 mV', '极宽松（源极跟随器天然稳定）', '20 μA ~ 500 μA', '超低压差大电流（如 1.8V→1.2V/3A）、优异瞬态与中高频 PSRR'],
          ],
        },
      },
      {
        heading: '2. PSRR 频响滚降与输出电容 ESR 零点稳定性',
        body: '电源抑制比（PSRR）衡量 LDO 衰减输入端开关纹波的能力。在低频段（<1 kHz），PSRR 主要由内部带隙基准抑制与误差放大器高开环增益支撑，可达 60~90 dB；随着频率升至数十 kHz 甚至 MHz（恰逢前级 DC-DC 开关基频），误差放大器开环增益以 -20 dB/dec 滚降，导致 PSRR 急剧跌落；超过 MHz 后，输入纹波通过调整管寄生电容 Cgd/Cgs 直接耦合至输出，此时全靠输出电容 Cout 的低阻抗（低 ESL/ESR）与串联磁珠去耦承担滤波。另一方面，PMOS/PNP 属于高输出阻抗电流源型拓扑，输出电容 Cout 与负载 RL 会形成一个很低的输出主极点，若直接使用超低 ESR 陶瓷电容（<5 mΩ），环路中会存在两个相近极点而使相位裕度跌破 0° 引发持续振荡——旧式 LDO 依靠 Cout 自身 ESR 产生的零点（fz = 1/(2π·Cout·ESR)）来补偿相位，而现代全陶瓷稳定型 LDO 则内部集成了密勒补偿或伪 ESR 零点电路。',
        keyPoints: [
          '查阅 PSRR 曲线时必须同时核对测试条件（Iout、Vin-Vout 余量、Cout 容值）：压差留有 ≥1 V 时 PSRR 往往比刚够压差时高 20 dB 以上。',
          '若选用老式 LDO（如 LM1117/AMS1117）搭配纯 MLCC 输出电容，必须串联 0.2~0.5 Ω 阻尼电阻或改用钽电容，否则轻载极易高频振荡。',
          '部分超低噪声 LDO 设有 NR/BYP 引脚，外接 10 nF~100 nF 电容滤除内部带隙基准宽带噪声，能将输出积分噪声压低至 <10 μVrms，但会延长上电软启动时间。',
        ],
      },
      {
        heading: '3. 功率耗散、热阻 RθJA 与 PCB 铺铜散热工程',
        body: 'LDO 几乎所有降压能量都转化为芯片内部晶圆热量：Pd = (Vin - Vout)·Iout + Vin·Iq。数据手册给出的结到环境热阻 RθJA 通常基于 JEDEC 2s2p 标准测试板（往往带有大面积 1 oz 铜箔与过孔）；在实际紧凑型 PCB 中，若只给 SOT-23 留出细走线焊盘，实测 RθJA 可能恶化至标称值的 1.5~2 倍（超过 250 °C/W）。一旦结温 Tj 超过热关断阈值（通常 150~165 °C），芯片就会进入周期性热打嗝（Thermal Cycling），输出电压间歇性跌落。',
        keyPoints: [
          '工程热估算应采用两阶段校核：先算稳态功耗 Pd，再确保最高环境温度 Ta_max（如 70~85 °C）下结温 Tj ≤ 125 °C（留 25 °C 安全裕量）。',
          '对于带裸露散热焊盘（Exposed Pad，如 DFN/QFN/SO-8EP）的 LDO，必须在底部焊盘布置 3×3 或 4×4 阵列的 0.3 mm 热过孔（Thermal Vias）连通内层/底层大面积铺铜。',
          '当 LDO 温升过高时，可在前端串联一颗小阻值功率电阻或二级前置预降压（DC-DC 降至 Vout+0.5 V），把热量分流到板外或电阻上。',
        ],
      },
    ],
    formulas: [
      {
        name: 'LDO 功率耗散与结温热平衡方程',
        latex: String.raw`P_D = (V_{\mathrm{in}} - V_{\mathrm{out}}) \cdot I_{\mathrm{out}} + V_{\mathrm{in}} \cdot I_q, \qquad T_J = T_A + P_D \cdot R_{\theta JA}`,
        variables: [
          { symbol: 'P_D', meaning: 'LDO 芯片总耗散功率', unit: 'W' },
          { symbol: 'V_{\\mathrm{in}}, V_{\\mathrm{out}}', meaning: '输入电压与输出稳压值', unit: 'V' },
          { symbol: 'I_{\\mathrm{out}}, I_q', meaning: '负载电流与静态接地电流', unit: 'A' },
          { symbol: 'T_J, T_A', meaning: '芯片结温与环境温度', unit: '°C' },
          { symbol: 'R_{\\theta JA}', meaning: '实际 PCB 布局下的结到环境热阻', unit: '°C/W' },
        ],
        note: '例如 12V 转 3.3V @ 0.3A，仅压差功耗就达 2.61W；若 SOT-223 RθJA=60°C/W，Ta=50°C 时 Tj 已高达 206.6°C（必然触发热关断）。',
      },
      {
        name: 'MOS 调整管压差与 LDO 转换效率',
        latex: String.raw`V_{\mathrm{do}} \approx I_{\mathrm{out}} \cdot R_{\mathrm{DS(on)}}, \qquad \eta = \frac{V_{\mathrm{out}} \cdot I_{\mathrm{out}}}{V_{\mathrm{in}} \cdot (I_{\mathrm{out}} + I_q)}`,
        variables: [
          { symbol: 'V_{\\mathrm{do}}', meaning: '最小允许输入输出压差（Dropout Voltage）', unit: 'V' },
          { symbol: 'R_{\\mathrm{DS(on)}}', meaning: 'PMOS/NMOS 调整管完全导通时的等效电阻', unit: 'Ω' },
          { symbol: '\\eta', meaning: 'LDO 能量转换效率（无量纲小数或百分比）', unit: '%' },
        ],
        note: 'Rds(on) 具有正温度系数（125°C 时约为 25°C 的 1.4~1.6 倍），高温下 Vdo 会同步增大。',
      },
      {
        name: '电源抑制比 PSRR 与输出电容 ESR 补偿零点',
        latex: String.raw`\mathrm{PSRR}(f) = 20 \log_{10} \left| \frac{\Delta V_{\mathrm{in}}(f)}{\Delta V_{\mathrm{out}}(f)} \right|, \qquad f_{z,\mathrm{ESR}} = \frac{1}{2\pi \cdot C_{\mathrm{out}} \cdot R_{\mathrm{ESR}}}`,
        variables: [
          { symbol: '\\mathrm{PSRR}(f)', meaning: '频率 f 下的电源纹波抑制比', unit: 'dB' },
          { symbol: '\\Delta V_{\\mathrm{in}}, \\Delta V_{\\mathrm{out}}', meaning: '输入与输出端的交流纹波幅值', unit: 'V' },
          { symbol: 'f_{z,\\mathrm{ESR}}', meaning: '输出电容等效串联电阻引入的补偿零点频率', unit: 'Hz' },
          { symbol: 'C_{\\mathrm{out}}, R_{\\mathrm{ESR}}', meaning: '输出电容有效容值（含直流偏置降额）与等效串联电阻', unit: 'F, Ω' },
        ],
      },
    ],
    diagram: {
      type: 's3-ldo',
      title: 'PMOS LDO 内部环路结构、压差与 PSRR 频响特性',
      caption:
        '误差放大器驱动 PMOS 调整管维持 Vout 稳定；左侧体现 Vin-Vout 压差边界与发热路径，右侧展现 PSRR 随频率滚降及 Cout ESR 对环路稳定性的影响。',
    },
    pitfalls: [
      {
        title: '高输入压差下误用小封装 LDO 导致热打嗝',
        mistake:
          '只核对了 LDO 最大输出电流标称值（如 500 mA）和最大输入耐压（如 18 V），却把 12 V 直接降到 3.3 V 供 300 mA 负载，忽视了 2.6 W 功耗使 SOT-23 结温飙升至 250 °C 以上。',
        solution:
          '必须按 Pd = (Vin - Vout)·Iout 校核最坏环境温度下的结温；大压差或电流 >150 mA 优先改用前级 Buck 预降压至 3.8~4.0 V 后再接 LDO。',
        severity: 'critical',
      },
      {
        title: '为老式 PNP LDO 配全贴片 MLCC 引发环路自激',
        mistake:
          '为了节省空间把原理图推荐的 10 μF 钽电容直接替换成 10 μF X7R MLCC（ESR < 5 mΩ），导致 LM1117 等依赖 ESR 零点补偿的 LDO 在输出端产生数百 mV 的高频正弦振荡。',
        solution:
          '确认数据手册的“ESR Stability Window”曲线；使用 MLCC 时应选用明确标注“MLCC Stable / Cap-Free”的现代 PMOS/NMOS LDO，或在 MLCC 下方串联 0.2~0.5 Ω 阻尼电阻。',
        severity: 'critical',
      },
      {
        title: '贴近压差区工作导致前级开关纹波直穿输出',
        mistake:
          '为了追求最高效率，把 3.3 V LDO 的输入设计为 3.45 V（Vdo=150 mV），以为仍能提供 60 dB PSRR，结果前级 Buck 的 500 kHz 纹波毫无衰减地灌入精密 ADC 模拟电源。',
        solution:
          '高 PSRR 需求场景必须保证 Vin - Vout ≥ Vdo + 0.5~1.0 V 的 Headroom 余量，让调整管工作在饱和区而非深线性欧姆区。',
        severity: 'warning',
      },
      {
        title: '忽略反向电流倒灌烧毁 LDO 调整管',
        mistake:
          '系统掉电瞬间，输出端大容量电容电压高于输入端（或 Vout 接了备用电池），电流通过 PMOS 调整管的寄生体二极管反灌至 Vin 造成过流击穿。',
        solution:
          '存在输入短路或备用电池倒灌风险时，在 Vin 与 Vout 之间反向并联肖特基旁路二极管，或选用内置真反向电流阻断（True Reverse Current Protection）的 LDO。',
        severity: 'tip',
      },
    ],
    linkedLab: {
      labId: 'calc',
      calcTab: 'thermal',
      label: '核验 LDO 热耗散与结温',
      description: '计算 (Vin-Vout)·Iout 功耗与不同封装 RθJA 下的结温 Tj',
    },
    flashcards: [
      {
        id: 'fc-s3-ldo-1',
        nodeId: 's3-ldo',
        stageId: 'stage-3',
        category: 'concept',
        front: '为什么压差（Vin - Vout）过小时，LDO 的 PSRR 会断崖式下跌？',
        back: '当 Vin - Vout 逼近或小于 Vdo 时，调整管被完全推入线性欧姆区（类似闭合开关），误差放大器失去对调整管的调节余量（环路增益趋近于零），输入端纹波几乎直接通过 Rds(on) 传递到输出端。',
        hint: '考虑误差放大器在饱和输出时的环路增益变化。',
      },
      {
        id: 'fc-s3-ldo-2',
        nodeId: 's3-ldo',
        stageId: 'stage-3',
        category: 'formula',
        front: '某 LDO 将 5.0 V 降至 3.3 V 输出 0.5 A（Iq 忽略），若实际 PCB 下 RθJA = 75 °C/W、Ta = 55 °C，求结温 Tj。',
        back: '功耗 Pd = (5.0 - 3.3) × 0.5 = 0.85 W；温升 ΔT = 0.85 × 75 = 63.75 °C；结温 Tj = 55 + 63.75 = 118.75 °C（接近 125 °C 工程降额警戒线）。',
        formulaLatex: String.raw`T_J = T_A + (V_{\mathrm{in}} - V_{\mathrm{out}}) I_{\mathrm{out}} R_{\theta JA} = 55 + 0.85 \times 75 = 118.75^\circ\mathrm{C}`,
      },
      {
        id: 'fc-s3-ldo-3',
        nodeId: 's3-ldo',
        stageId: 'stage-3',
        category: 'selection',
        front: '相比 PMOS 调整管，NMOS 架构 LDO 有何核心优势与代价？',
        back: '优势：相同硅面积下 Rds(on) 更小（超低压差）、源极跟随器输出阻抗低（对电容 ESR 极不敏感、瞬态响应极快）、高频 PSRR 更优。代价：栅极驱动电压必须高于 Vout + Vgs_th，需片内电荷泵或额外 Vbias 电源轨。',
      },
      {
        id: 'fc-s3-ldo-4',
        nodeId: 's3-ldo',
        stageId: 'stage-3',
        category: 'concept',
        front: '为什么早期的 PNP 型 LDO（如 LM1117）在使用超低 ESR 的陶瓷电容时容易发生输出振荡？',
        back: 'PNP 调整管呈高输出阻抗，输出电容 Cout 与负载构成低频极点，再加上内部寄生极点构成双极点系统；旧式 LDO 依赖输出电容自身的 ESR 制造一个补偿零点来拉回相位裕度，而 MLCC 的 ESR 低至数毫欧，把该零点推到了极高频处，导致相位裕度丧失。',
      },
    ],
  },
  {
    id: 's3-dcdc-topo',
    stageId: 'stage-3',
    order: 2,
    title: 'DC-DC 三大基础拓扑：伏秒平衡、电感纹波与电容选型',
    subtitle: '伏秒平衡 · Buck/Boost/Inverting 增益 · 右半平面零点 RHPZ · 纹波率 r · 输出电容 ΔVout',
    difficulty: 3,
    estimatedMinutes: 55,
    prerequisites: ['s3-ldo', 's1-inductor'],
    tags: ['伏秒平衡', 'Buck/Boost', 'RHPZ', '电感选型', '输出纹波'],
    intuition:
      '如果说 LDO 是靠阀门把水头白白磨耗掉，DC-DC 开关电源就是一位高速搬运工：电感像一桶沉重的水车，MOSFET 高频开合让水车在“储能蓄势”与“向高处或低处甩水”之间交替切换；只要每个周期内水车获得的推力冲量等于释放的反推冲量（伏秒平衡），就能以 90% 以上的效率实现任意升降压。',
    principles: [
      {
        heading: '1. 伏秒平衡定律与三大基础拓扑转换关系',
        body: '根据电感电压电流关系 v_L = L·di/dt，在稳态周期性开关电源中，一个完整开关周期 Ts 结束时电感电流必须回到起点，因此电感两端在一个周期内的电压积分（伏秒面积）代数和必然为零，即 V_on·D·Ts + V_off·(1-D)·Ts = 0。由伏秒平衡可直接推导出 CCM（连续导通模式）下三大基础拓扑的电压传输比：降压 Buck（Vout = D·Vin）、升压 Boost（Vout = Vin/(1-D)）以及反相升降压 Inverting Buck-Boost（Vout = -Vin·D/(1-D)）。此外，四开关（4-Switch）升降压拓扑则通过两组半桥组合实现同极性升降压，满足锂电池（2.8~4.2 V）转 3.3 V 的全范围稳压需求。',
        keyPoints: [
          'Boost 与 Inverting Buck-Boost 存在物理天敌——右半平面零点（RHPZ）：当负载突变增大时，占空比 D 必须瞬间拉大给电感多充能，但这会先挤占 (1-D) 的向输出释放时间，导致输出电压先短暂下陷再回升！RHPZ 会带来 +20 dB/dec 幅度抬升却叠加 -90° 相位滞后，强行限制环路带宽必须低于 f_RHPZ / 3。',
          'Buck 拓扑的输入电流呈脉冲断续状（必须紧贴芯片放置高频低 ESL 输入陶瓷电容），输出电流有电感串联而连续；Boost 拓扑恰恰相反，输入电流连续、输出二极管/续流管电流呈脉冲断续状（极考验输出电容 ESR 与布局环路）。',
          '实际占空比受开关管导通压降、电感 DCR 与最小导通/关断时间（t_on_min / t_off_min）限制，高频高压比（如 24V→1.8V @ 2 MHz）需严密校核 t_on_min。',
        ],
        table: {
          headers: ['拓扑结构', 'CCM 理想增益 Vout/Vin', '输入电流波形', '输出电流波形', '功率管电压应力', 'RHPZ 与核心选型考量'],
          rows: [
            ['Buck (降压)', 'D', '脉冲断续（高 di/dt）', '连续三角波', 'Vin', '无 RHPZ，环路带宽高，输入热环路布局要求最严苛'],
            ['Boost (升压)', '1 / (1 - D)', '连续三角波', '脉冲断续（高 di/dt）', 'Vout', '存在 RHPZ（随负载增大而左移），输出滤波电容承受高 RMS 纹波电流'],
            ['Inverting Buck-Boost', '-D / (1 - D)', '脉冲断续', '脉冲断续', 'Vin + |Vout|', '存在 RHPZ，输入输出电流均断续，功率管耐压与电感电流应力均最高'],
            ['4-Switch Buck-Boost', 'D / (1 - D) (或三模式)', '依工作模式而定', '依工作模式而定', 'max(Vin, Vout)', '支持 Vin 跨越 Vout 同极性平滑过渡，4 颗管子导通损耗需优化'],
          ],
        },
      },
      {
        heading: '2. 电感电流纹波率 r (0.2–0.4) 与电感值、饱和电流定容',
        body: '工程上定义电感纹波率 r = ΔIL / IL_dc（峰峰值纹波电流与电感平均直流电流之比），通常选取 r = 0.2 ~ 0.4 作为最佳工程折中点。电感值选得过大（r < 0.15）虽然电流纹波小，但体积庞大、绕组 DCR 损耗增大且动态负载响应变慢（受限于 di/dt = (Vin - Vout)/L）；电感值选得过小（r > 0.5）则会导致开关管峰值电流飙升、磁芯铁损与电容 RMS 发热剧增，并在较高负载下过早滑入 DCM 模式。电感额定电流选型必须同时校核温升电流 I_rms 与饱和电流 I_sat（要求 I_sat > I_L_peak = I_L_dc + ΔIL/2，且需覆盖芯片逐周期限流阈值）。',
        keyPoints: [
          '对于 Buck 拓扑，电感平均电流等于负载电流（IL_dc = Iout）；但对于 Boost 拓扑，电感处于输入侧，IL_dc = Iout / (1 - D)，升压比越高电感电流越大！',
          '磁芯饱和是硬拐点：一旦峰值电流超出 I_sat，感量 L 会骤降 30%~70%，di/dt 失控并引发过流炸管，因此 I_sat 至少要按满载峰值电流再留 ≥20%~30% 余量，或直接对标 IC 的 Peak Current Limit。',
          '一体成型屏蔽电感（Molded Inductor）漏磁极小、高频磁芯损耗适中，且拥有软饱和特性，是高密度板载 DC-DC 的首选。',
        ],
      },
      {
        heading: '3. 输出电容纹波合成：容性纹波 ΔVc 与 ESR 压降 ΔVesr',
        body: '开关电源输出端电压纹波并非单纯的电容充放电曲线，而是三项分量之和：电感电流纹波在电容容抗上的积分电压 ΔVc、纹波电流流经等效串联电阻产生的欧姆压降 ΔVesr，以及由电流换向瞬态 di/dt 流经寄生电感 ESL 产生的高频毛刺 ΔVesl。在 Buck 拓扑中，电感三角波纹波对输出电容充电的电荷量为 ΔQ = (ΔIL/2)·(Ts/2)/2 = ΔIL/(8·fsw)，所以全陶瓷 MLCC 方案下 ΔVc 呈与电感电流正交的抛物线（近似正弦），而铝电解/钽电容方案下 ΔVesr = ΔIL·ESR 往往占据主导并呈与电流同相的三角波。在 Boost 拓扑中，开关管导通期间完全由输出电容独自向负载供电，因此电容电压会产生线性斜坡跌落 ΔVc_boost = Iout·D/(fsw·Cout)，往往需要比 Buck 大得多的输出电容容值。',
        keyPoints: [
          '计算 Buck 输出陶瓷电容有效容值时，务必叠加 MLCC 直流偏置降额（例如 10 μF/10 V 在 5 V 下可能仅剩 4 μF）与容差。',
          '输出总电容不仅满足稳态纹波指标，更要满足负载阶跃（Load Transient）下的最大过冲/跌落要求：ΔV_step ≈ ΔI_step · √(L / Cout) 或基于环路响应时间核算。',
          '高频开关毛刺（50~200 MHz 振铃）主要由寄生电感 ESL 和测试探头接地环路感应造成，不可盲目增大主电容容值，应靠小封装（0402/0603）去耦与热环路最小化消除。',
        ],
      },
    ],
    formulas: [
      {
        name: 'Buck 与 Boost 理想稳态电压转换及电感纹波电流',
        latex: String.raw`V_{\mathrm{out,Buck}} = D \cdot V_{\mathrm{in}}, \quad \Delta I_{L,\mathrm{Buck}} = \frac{(V_{\mathrm{in}} - V_{\mathrm{out}}) \cdot D}{L \cdot f_{\mathrm{sw}}}; \qquad V_{\mathrm{out,Boost}} = \frac{V_{\mathrm{in}}}{1 - D}, \quad \Delta I_{L,\mathrm{Boost}} = \frac{V_{\mathrm{in}} \cdot D}{L \cdot f_{\mathrm{sw}}}`,
        variables: [
          { symbol: 'D', meaning: '主开关管稳态占空比（t_on / Ts）', unit: '无量纲 (0~1)' },
          { symbol: 'V_{\\mathrm{in}}, V_{\\mathrm{out}}', meaning: '输入电压与输出电压', unit: 'V' },
          { symbol: '\\Delta I_L', meaning: '电感峰峰值纹波电流', unit: 'A' },
          { symbol: 'L', meaning: '功率电感感值', unit: 'H' },
          { symbol: 'f_{\\mathrm{sw}}', meaning: '开关频率', unit: 'Hz' },
        ],
        note: '工程常用纹波率 r = ΔIL / IL_dc = 0.2~0.4 来反推所需电感 L。',
      },
      {
        name: 'Boost 拓扑右半平面零点（RHPZ）频率',
        latex: String.raw`f_{\mathrm{RHPZ}} = \frac{R_{\mathrm{load}} \cdot (1 - D)^2}{2\pi \cdot L} = \frac{V_{\mathrm{out}} \cdot (1 - D)^2}{2\pi \cdot L \cdot I_{\mathrm{out}}}`,
        variables: [
          { symbol: 'f_{\\mathrm{RHPZ}}', meaning: '右半平面零点频率', unit: 'Hz' },
          { symbol: 'R_{\\mathrm{load}}', meaning: '等效输出负载电阻（Vout / Iout）', unit: 'Ω' },
          { symbol: 'D', meaning: 'Boost 占空比（1 - Vin/Vout）', unit: '无量纲' },
          { symbol: 'L', meaning: '升压电感感值', unit: 'H' },
        ],
        note: 'Vin 最低（D 最大）且 Iout 最大（Rload 最小）时 f_RHPZ 降至最恶劣值，环路穿越频率 fc 必须 ≤ f_RHPZ / 3~5。',
      },
      {
        name: 'Buck 输出电容电压纹波合成（容性 + ESR）',
        latex: String.raw`\Delta V_{\mathrm{out,Buck}} \approx \Delta V_C + \Delta V_{\mathrm{ESR}} = \frac{\Delta I_L}{8 \cdot f_{\mathrm{sw}} \cdot C_{\mathrm{out}}} + \Delta I_L \cdot R_{\mathrm{ESR}}`,
        variables: [
          { symbol: '\\Delta V_{\\mathrm{out,Buck}}', meaning: 'Buck 输出端稳态峰峰值纹波电压（不含 ESL 高频尖峰）', unit: 'V' },
          { symbol: '\\Delta V_C', meaning: '电容充放电引起的容性纹波分量', unit: 'V' },
          { symbol: '\\Delta V_{\\mathrm{ESR}}', meaning: '纹波电流流经电容 ESR 产生的压降分量', unit: 'V' },
          { symbol: 'C_{\\mathrm{out}}, R_{\\mathrm{ESR}}', meaning: '输出电容有效总容值与并联等效 ESR', unit: 'F, Ω' },
        ],
        note: 'MLCC 主导时 ΔVc 与 ΔVesr 相位差 90°（几何叠加更精确）；而 Boost 输出电容电流呈矩形脉冲，ΔVout_Boost ≈ Iout·D/(fsw·Cout) + IL_peak·ESR。',
      },
    ],
    diagram: {
      type: 's3-dcdc-topo',
      title: 'Buck 与 Boost 拓扑开关回路、电感电流波形及纹波合成',
      caption:
        '展示伏秒平衡下的充磁/退磁回路与高 di/dt 热环路位置，并拆解输出电压纹波的容性抛物线分量（ΔVc）与 ESR 三角波分量（ΔVesr）。',
    },
    pitfalls: [
      {
        title: '按输出电流直接挑选 Boost 功率电感导致磁饱和',
        mistake:
          '设计 5V 转 12V / 1A 的 Boost 电源时，误以为电感流过 1A，选用了 Isat=1.5A 的电感；忽略了 Boost 输入电流约为 1/(1-D) = 2.4 倍输出电流（均值 2.4A，峰值近 3A），一上电电感直接深度饱和烧毁开关管。',
        solution:
          'Boost 与 Buck-Boost 电感峰值电流必须按 I_L_dc = Iout / (1-D) 加上 ΔIL/2 计算，且 Isat 至少高于芯片逐周期限流保护阈值（I_LIM）。',
        severity: 'critical',
      },
      {
        title: '高电压降压选高开关频率却触发最小导通时间 t_on_min 失稳',
        mistake:
          '把 24V 降至 1.2V 供 FPGA 内核，为减小电感体积把 fsw 设在 2.2 MHz（Ts = 454 ns）；理论占空比 D = 5%，要求导通时间仅 22.7 ns，远小于芯片 60 ns 的最小导通时间，导致芯片被迫丢脉冲跳频（Pulse Skipping）引起剧烈低频纹波。',
        solution:
          '按 t_on = Vout / (Vin_max · fsw) 校验是否大于芯片规格书 t_on_min；若不足则降低 fsw，或采用两级降压（24V→5V→1.2V）。',
        severity: 'critical',
      },
      {
        title: '设计 Boost 电源按 Buck 经验套用高带宽环路导致高频啸叫振荡',
        mistake:
          '在低输入电压大电流 Boost 中将穿越频率设在 fsw/5 = 100 kHz，忽略了重载下右半平面零点 f_RHPZ 已跌落至 45 kHz，在 100 kHz 处带来不可补偿的 90° 相位滞后，相位裕度跌为负值引发振荡。',
        solution:
          '针对 Boost 与反相 Buck-Boost 必须计算最恶劣工况（Vin_min, Iout_max）下的 f_RHPZ，并将闭环穿越频率 fc 严格压制在 f_RHPZ / 3 以下。',
        severity: 'warning',
      },
      {
        title: '忽视 MLCC 直流偏置直接按标称值算纹波',
        mistake:
          '12V 输出 Buck 端放了两颗 0805 10μF/16V X5R 电容，按 20 μF 计算纹波；实际在 12V 直流偏压下每颗有效容值只剩 2.5 μF（总计 5 μF），导致输出纹波和负载瞬态跌落超出规格 4 倍。',
        solution:
          '在电容厂商官网工具（如 Murata SimSurfing / TDK SEAT）中查询对应偏压与温度下的实测容值，或改用 25V/35V 耐压、1206/1210 封装的 X7R 电容。',
        severity: 'warning',
      },
    ],
    linkedLab: {
      labId: 'dcdc',
      preset: { topology: 'buck', vin: 12, duty: 0.275, l: 10, fsw: 500, iout: 1.5 },
      label: '打开 Buck/Boost 动态波形模拟器',
      description: '验证占空比、电感值与输出电容 ESR 对纹波的影响',
    },
    flashcards: [
      {
        id: 'fc-s3-topo-1',
        nodeId: 's3-dcdc-topo',
        stageId: 'stage-3',
        category: 'concept',
        front: '为什么 Boost 和 Buck-Boost 拓扑存在右半平面零点（RHPZ），而 Buck 拓扑没有？',
        back: '当负载突然增大时，控制器增大占空比 D 以给电感补充更多能量；但在 Boost/Buck-Boost 中电感只在开关关断阶段 (1-D) 向输出供电，增大 D 反而瞬间缩短了向输出供电的时间，导致输出电压在上升前先出现短暂“反向下陷”，这种非最小相位特性在频域表现为 RHPZ（幅度 +20 dB/dec 上升但相位 -90° 滞后）。',
      },
      {
        id: 'fc-s3-topo-2',
        nodeId: 's3-dcdc-topo',
        stageId: 'stage-3',
        category: 'formula',
        front: 'Buck 电源 12V 转 3.3V、开关频率 500 kHz、输出电流 2 A，若设定电感纹波率 r = 0.3，需要多大的电感？',
        back: '占空比 D = 3.3/12 = 0.275，目标纹波 ΔIL = 0.3 × 2 = 0.6 A。代入 L = (Vin - Vout)·D / (fsw · ΔIL) = 8.7 × 0.275 / (500e3 × 0.6) ≈ 7.98 μH，工程选标准值 8.2 μH 或 10 μH。',
        formulaLatex: String.raw`L = \frac{(V_{\mathrm{in}} - V_{\mathrm{out}}) \cdot D}{f_{\mathrm{sw}} \cdot (r \cdot I_{\mathrm{out}})} = \frac{(12 - 3.3) \times 0.275}{500\,\mathrm{kHz} \times 0.6\,\mathrm{A}} \approx 7.98\,\mu\mathrm{H}`,
      },
      {
        id: 'fc-s3-topo-3',
        nodeId: 's3-dcdc-topo',
        stageId: 'stage-3',
        category: 'selection',
        front: '为什么 Buck 电源的输入电容比输出电容更容易因为布局不当引发严重 EMI 辐射？',
        back: 'Buck 输入侧电流是具有极陡上升/下降沿的梯形脉冲（断续电流），含极高 di/dt 谐波分量；而输出侧有电感串联，电流为连续三角波，高频 di/dt 谐波远小于输入热环路（Hot Loop）。',
      },
      {
        id: 'fc-s3-topo-4',
        nodeId: 's3-dcdc-topo',
        stageId: 'stage-3',
        category: 'concept',
        front: '电感饱和电流 Isat 与温升电流 Irms 分别受什么物理机制限制，选型时各看什么工况？',
        back: 'Isat 受磁芯磁通密度 Bsat 限制（瞬时峰值电感电流触发，超过后感量骤降导致电流失控），需大于满载峰值电流及 IC 限流点；Irms 受绕组铜损/铁损发热限制（有效值电流触发），决定稳态温升，需大于最大连续有效值电流。',
      },
    ],
  },
  {
    id: 's3-ccm-dcm',
    stageId: 'stage-3',
    order: 3,
    title: 'CCM / BCM / DCM 工作模式、寄生振铃与轻载调制',
    subtitle: '临界电流 Icrit = ΔIL/2 · DCM 电压增益抬升 · SW 死区寄生振铃 · PFM/PSM vs FPWM',
    difficulty: 4,
    estimatedMinutes: 45,
    prerequisites: ['s3-dcdc-topo'],
    tags: ['CCM/DCM', '临界电流', 'SW 振铃', 'PFM/PSM', 'FPWM'],
    intuition:
      '如果把电感电流看作水桶里的水位：重载时桶里的水永远用不完，下一轮注水前底部还有余水（CCM 连续导通）；当负载降到临界值以下，水桶在周期结束前就彻底见底归零（DCM 断续导通）；水抽干后的闲置期里，开关节点就像一根松弛的琴弦被寄生电感电容轻轻弹响，奏出高频衰减振铃。',
    principles: [
      {
        heading: '1. CCM、BCM 与 DCM 的物理边界及临界电流 Icrit',
        body: '以 Buck 拓扑为例，当电感电流在一个开关周期内始终大于零时，处于连续导通模式（CCM）；当负载减小到电感电流谷值恰好在周期终点触及零点时，称为临界导通模式（BCM / CRM），此时的输出负载电流即为临界电流 Icrit = ΔIL / 2。当负载进一步跌破 Icrit 时，对于非同步整流（肖特基二极管续流）或开启防倒流（Zero-Current Detection, ZCD）的同步 Buck，电感电流无法反向流向输入端，只能在归零后被二极管/ZCD 关断截断，进入断续导通模式（DCM）——一个周期被切分为三段：t_on（电感充磁）、t_off（电感退磁至零）与 D3·Ts（电感零电流闲置期）。相反，如果强制同步整流下管保持导通（FPWM 模式），电感电流可负向倒灌回输入端，电源将全负载范围内强制维持 CCM。',
        keyPoints: [
          '减小开关频率 fsw 或增大电感感值 L 可减小 ΔIL，从而降低临界电流 Icrit，让电源在更轻负载下仍保持 CCM。',
          'BCM（临界导通模式）常用于升压 PFC（功率因数校正）与准谐振反激电源，因为它在电感电流归零瞬间开通主开关管，天然实现零电流开通（ZCS）及无二极管反向恢复损耗。',
          'Boost 拓扑临界条件对应电感平均电流等于 ΔIL_boost/2，折算到输出临界电流时需再乘以 (1 - D)：Iout_crit = Vin·D·(1-D)² / (2·L·fsw)。',
        ],
      },
      {
        heading: '2. DCM 电压增益攀升机理与 SW 节点 D3 死区寄生振铃',
        body: '进入 DCM 后，电感仅在 (D + D2)·Ts 时间内存在电压，而在 D3·Ts 闲置期内开关节点 SW 悬空并维持在 Vout 附近（v_L = 0）。对 Buck 重新应用伏秒平衡可得 (Vin - Vout)·D = Vout·D2，而输入功率等于输出功率推导出的增益关系为 M = Vout/Vin = 2 / [1 + √(1 + 4K/D²)]（其中无量纲导通参数 K = 2L/(R_load·Ts)）。可见在固定占空比 D 下，负载越轻（R_load 越大、K 越小），DCM 的电压转换比 M 越趋近于 1（Buck 输出飙升至 Vin，Boost 甚至飙升至远超耐压）！因此闭环稳压进入 DCM 时，控制器必须大幅压缩占空比 D。此外，在 D3 闲置期开始瞬间，电感 L 与开关节点总寄生电容 C_sw（上下管 Coss 之和 + PCB 走线寄生电容）形成串联 RLC 谐振腔，在 SW 节点上激励出频率 f_ring = 1/(2π√(L·C_sw))（通常几百 kHz 到数 MHz）的正弦衰减振铃，振铃中心直流电平等于 Vout。',
        keyPoints: [
          '切勿将 DCM 下 SW 节点的几 MHz “正弦阻尼振铃”（以 Vout 为中心）误判为芯片损坏或高频开关震荡（开关边沿上百 MHz 的过冲振铃由热环路寄生电感 Ls 与 Coss 引起，两者频率相差一到两个数量级）。',
          'DCM 闲置期振铃幅度通常在 Vout ± Vout 范围内摆动（在 Buck 刚关断时甚至跌向 0V 后回弹），属于无害的 LC 自由衰减能量交换；但若在敏感射频系统产生低频 EMI 干扰，可在 SW 加 RC Snubber 或切入 FPWM 模式消除。',
          '开环测试 DCM 电路（尤其是 Boost 空载）极度危险，输出电压失控抬升可在数毫秒内击穿输出电容与芯片。',
        ],
      },
      {
        heading: '3. 轻载调制策略：PFM / PSM（Burst Mode）vs 强制连续 FPWM',
        body: '在轻载或待机状态（Iout 仅数 mA 甚至几十 μA）下，若 DC-DC 依然维持 500 kHz~2 MHz 固定频率切换，栅极驱动损耗、Coss 充放电损耗与电感磁芯损耗将把轻载效率压低至 30% 以下。为此现代芯片广泛采用脉冲频率调制（PFM）或突发脉冲跳频模式（PSM / Burst Mode）：芯片突发输出几个开关脉冲把输出电容充至略高于目标值（如 +1%），随即关闭所有开关与驱动电路进入微安级休眠，待负载把电容电压放低至下限阈值再唤醒打下一组脉冲，轻载效率可保持在 80%~90% 以上。其代价是输出纹波增大，且脉冲包络频率极易落入几十 Hz~20 kHz 可闻声频或干扰敏感模拟/射频信号链。因此多模式芯片通常提供 MODE 引脚，允许用户在省电 PFM 与恒频低噪 FPWM（Forced PWM）之间切换。',
        keyPoints: [
          'PFM/Burst 模式下开关频率随负载线性变化，频谱分散且含大量低频分量，为精密 ADC、音频 CODEC 或高速射频供电时建议锁定 FPWM 模式。',
          'FPWM 模式通过允许同步下管流过负向电感电流，在空载时仍维持恒定 fsw 与极小输出纹波，同时具备双象限动态响应（可吸收过冲电荷），但空载静态功耗会飙升至数 mA~数十 mA。',
          '部分芯片提供“Ultrasonic Mode（超声模式）”，强制 PFM 最低脉冲频率 ≥25 kHz，在维持高轻载效率的同时避免 MLCC 发出人耳可听的“滋滋”啸叫。',
        ],
        table: {
          headers: ['轻载调制模式', '电感电流形态', '轻载效率 (10 mA 以下)', '输出纹波特征', 'EMI 频谱与声学噪声', '典型适用场景'],
          rows: [
            ['FPWM (强制连续 PWM)', '可双向负流，始终 CCM', '较低（固定开关与驱动损耗）', '极小（恒定高频小纹波）', '开关基频固定，易滤波，无音频啸叫', '精密模拟前端、RF 收发机、高速 ADC、FPGA 内核'],
            ['PFM / Burst (突发脉冲)', '严格 DCM（ZCD 关断防倒流）', '极高（可达 85%+，休眠电流 μA 级）', '较大（锯齿状突发包络纹波）', '频率随负载漂移，可能跌入 <20 kHz 诱发电容啸叫', '电池供电 IoT 节点、休眠待机系统、可穿戴设备'],
            ['超声脉冲跳跃 (Ultrasonic)', 'DCM（强制最小脉冲周期 ≤40 μs）', '中高（略低于纯 Burst）', '中等', '把脉冲频率锁在 >25 kHz，消除人耳可闻噪音', '笔记本电脑、音频播放器、车载座舱显示供电'],
          ],
        },
      },
    ],
    formulas: [
      {
        name: 'Buck 与 Boost 进入 DCM 的临界负载电流 Icrit',
        latex: String.raw`I_{\mathrm{crit,Buck}} = \frac{\Delta I_{L,\mathrm{Buck}}}{2} = \frac{(V_{\mathrm{in}} - V_{\mathrm{out}}) \cdot D}{2 \cdot L \cdot f_{\mathrm{sw}}}, \qquad I_{\mathrm{crit,Boost}} = \frac{V_{\mathrm{in}} \cdot D \cdot (1 - D)^2}{2 \cdot L \cdot f_{\mathrm{sw}}}`,
        variables: [
          { symbol: 'I_{\\mathrm{crit,Buck}}', meaning: 'Buck 拓扑由 CCM 退化为 DCM 的临界输出电流', unit: 'A' },
          { symbol: 'I_{\\mathrm{crit,Boost}}', meaning: 'Boost 拓扑临界输出电流（已折算至输出端）', unit: 'A' },
          { symbol: '\\Delta I_{L,\\mathrm{Buck}}', meaning: 'CCM 下的电感峰峰值纹波电流', unit: 'A' },
          { symbol: 'L, f_{\\mathrm{sw}}', meaning: '电感感值与开关频率', unit: 'H, Hz' },
        ],
        note: '当 Iout < Icrit 且无负向续流路径时，变换器必然进入 DCM。Boost 在 D = 1/3 时 Icrit_Boost 取得最大值。',
      },
      {
        name: 'DCM 下 Buck 拓扑电压转换比与导通因子 K',
        latex: String.raw`M_{\mathrm{DCM,Buck}} = \frac{V_{\mathrm{out}}}{V_{\mathrm{in}}} = \frac{2}{1 + \sqrt{1 + \dfrac{4K}{D^2}}}, \qquad K = \frac{2L}{R_{\mathrm{load}} \cdot T_s} = \frac{2 L f_{\mathrm{sw}}}{R_{\mathrm{load}}}`,
        variables: [
          { symbol: 'M_{\\mathrm{DCM,Buck}}', meaning: 'DCM 下 Buck 的实际电压增益', unit: '无量纲' },
          { symbol: 'K', meaning: '无量纲电感导通参数（K < 1 - D 时处于 DCM）', unit: '无量纲' },
          { symbol: 'R_{\\mathrm{load}}', meaning: '输出负载等效电阻（Vout / Iout）', unit: 'Ω' },
          { symbol: 'D', meaning: '主开关管占空比', unit: '无量纲' },
        ],
        note: '负载越轻（Rload 越大），K 越小，相同占空比 D 下输出电压越高，闭环控制必须相应缩短 D。',
      },
      {
        name: 'DCM 死区（D3 闲置期）SW 节点寄生振铃频率',
        latex: String.raw`f_{\mathrm{ring,DCM}} = \frac{1}{2\pi \sqrt{L \cdot C_{\mathrm{SW}}}}`,
        variables: [
          { symbol: 'f_{\\mathrm{ring,DCM}}', meaning: 'D3 闲置期 SW 节点自由衰减振铃频率', unit: 'Hz' },
          { symbol: 'L', meaning: '主功率电感感值', unit: 'H' },
          { symbol: 'C_{\\mathrm{SW}}', meaning: 'SW 节点总对地/对输入等效寄生电容（Coss_HS + Coss_LS + Cpcb）', unit: 'F' },
        ],
        note: '实测 f_ring 往往在 1~15 MHz 之间（如 L=4.7 μH、Csw=150 pF 时 f_ring ≈ 6.0 MHz），注意区分边沿 100+ MHz 寄生开关振铃。',
      },
    ],
    diagram: {
      type: 's3-ccm-dcm',
      title: 'CCM / BCM / DCM 电感电流对比及 DCM 死区 SW 节点衰减振铃',
      caption:
        '随负载电流降至临界值 Icrit 以下，电感电流在周期结束前归零进入 D3 闲置期，SW 节点围绕 Vout 产生频率为 1/(2π√(LCsw)) 的阻尼正弦振铃。',
    },
    pitfalls: [
      {
        title: '把示波器上 DCM 闲置期的正弦振铃当成电路故障返工改板',
        mistake:
          '轻载调试 Buck 时在 SW 节点看到数 MHz 的衰减正弦波，误以为环路不稳定或 MOSFET 开关震荡，反复调大补偿电容和栅极电阻反而把效率搞垮。',
        solution:
          '检查电感电流是否归零以及振铃直流中心是否稳在 Vout；确认属于正常 DCM 寄生谐振且输出纹波达标后无需处理，或切至 FPWM 即可消失。',
        severity: 'tip',
      },
      {
        title: '空载测试开环或最小负载不足的 Boost/Flyback 导致电容爆裂',
        mistake:
          '在未接假负载或控制器未开启 Burst 跳频的情况下上电测试 Boost/反激变换器，极轻载下深度进入 DCM 且最小脉冲宽度无法再压缩，输出电压一路爬升击穿电解电容与芯片。',
        solution:
          '所有 Boost/反激电路必须在输出端并联微功耗假负载电阻（或 FB 分压电流本身充当最小预载），且确认控制器具备可靠的轻载跳频与 OVP 保护。',
        severity: 'critical',
      },
      {
        title: '电池供电设备误选 FPWM 模式导致待机续航缩水十倍',
        mistake:
          '在休眠电流仅 50 μA 的传感器节点上，把 Buck 芯片的 MODE 脚接成了强制连续 FPWM 模式，空载静态功耗达 12 mA，纽扣/小锂电几天即耗尽。',
        solution:
          '电池待机或 IoT 轻载设备默认配置 PFM / Auto-Skip 模式；仅在 RF/ADC 采样等短暂高噪声敏感窗口通过 MCU GPIO 动态切至 FPWM。',
        severity: 'warning',
      },
      {
        title: '忽略 DCM 模式与 CCM 模式下环路极点漂移引发的轻重切换振荡',
        mistake:
          '仅在满载 CCM 下测试波特图相位裕度合格，却未测试轻载 DCM 边缘；实际上进入 DCM 后功率级从双极点退化为单极点且增益骤降，某些电压模系统在交界处产生亚谐波跳动。',
        solution:
          '对宽负载范围电源应在 10%、50%、100% 负载及 CCM/DCM 临界点均实测负载阶跃响应，确保全程无连续振铃。',
        severity: 'warning',
      },
    ],
    linkedLab: {
      labId: 'dcdc',
      preset: { topology: 'buck', vin: 12, duty: 0.3, l: 4.7, fsw: 400, iout: 0.15 },
      label: '进入 DCM 轻载振铃仿真',
      description: '观察 Iout 低于临界电流 Icrit 时电感电流归零与 SW 死区寄生振铃',
    },
    flashcards: [
      {
        id: 'fc-s3-dcm-1',
        nodeId: 's3-ccm-dcm',
        stageId: 'stage-3',
        category: 'formula',
        front: '已知 Buck 电源 Vin=12V，D=0.3（Vout=3.6V），L=4.7 μH，fsw=400 kHz，负载电流降到多少以下会进入 DCM？',
        back: '先算 ΔIL = (12 - 3.6) × 0.3 / (4.7e-6 × 400e3) ≈ 1.34 A；临界电流 Icrit = ΔIL / 2 ≈ 0.67 A。当 Iout < 0.67 A（且开启防倒流）时进入 DCM。',
        formulaLatex: String.raw`I_{\mathrm{crit}} = \frac{\Delta I_L}{2} = \frac{(12 - 3.6) \times 0.3}{2 \times 4.7\,\mu\mathrm{H} \times 400\,\mathrm{kHz}} \approx 0.67\,\mathrm{A}`,
      },
      {
        id: 'fc-s3-dcm-2',
        nodeId: 's3-ccm-dcm',
        stageId: 'stage-3',
        category: 'waveform',
        front: '轻载时示波器测得 Buck SW 引脚出现以 Vout 为中心、约 5 MHz 的正弦衰减振铃，这是哪里来的？',
        back: '这是 DCM 第三阶段（D3 闲置期）电感电流归零、上下管均关断后，主电感 L 与 SW 节点总寄生电容 Csw 形成的自由 RLC 阻尼谐振，属于正常物理现象（区别于上百 MHz 的开关边沿寄生过冲）。',
        hint: '考虑电感电流归零后 SW 节点处于高阻浮空状态。',
      },
      {
        id: 'fc-s3-dcm-3',
        nodeId: 's3-ccm-dcm',
        stageId: 'stage-3',
        category: 'selection',
        front: '同样是轻载，为什么在为射频 LNA 或精密 ADC 供电时常常宁愿牺牲效率也要选择 FPWM 模式？',
        back: 'PFM/Burst 模式开关频率随负载随机变化且包络频谱可能落入低频/音频或射频中频带宽内，极难用固定滤波器清除；而 FPWM 保持恒定开关频率与极低稳定纹波，频谱纯净易过滤。',
      },
      {
        id: 'fc-s3-dcm-4',
        nodeId: 's3-ccm-dcm',
        stageId: 'stage-3',
        category: 'concept',
        front: '固定占空比下，非同步 Buck 从 CCM 进入 DCM 后输出电压为什么会上升？',
        back: '因为电感释放完能量后电流在 D3 期内保持为零，相同开关周期内如果还维持原来的充磁时间 D·Ts，充入电感的能量相对于变轻的负载过剩，电容电压只能不断抬高直到减少有效充磁压差来重新建立功率平衡。',
      },
    ],
  },
  {
    id: 's3-gate-loss',
    stageId: 'stage-3',
    order: 4,
    title: '功率 MOSFET 损耗全景、自举驱动与直通预防',
    subtitle: '导通损耗 Irms²·Rds(on) · 开关交叠损耗 · 米勒平台 · 自举电容 · 死区体二极管与 Qrr',
    difficulty: 4,
    estimatedMinutes: 55,
    prerequisites: ['s3-dcdc-topo', 's1-transistor'],
    tags: ['开关损耗', '米勒平台', '自举驱动', '死区 Qrr', '直通预防'],
    intuition:
      'MOSFET 就像一扇沉重的电动闸门：全开时只要门缝电阻够小损耗就很低；但在打开与关闭的短短几十纳秒过渡期内，门外高水位（Vbus）与急水流（Id）同时撞在半开的门板上，撕裂出巨大的瞬时热浪（交叠损耗）；而每次推拉大门还要给门轴油箱充放一次油（Qg 驱动损耗），推得越快、每秒开关越频繁，驱动与防撞死区的开销就越惊人。',
    principles: [
      {
        heading: '1. 同步整流 vs 肖特基续流及功率损耗全分解',
        body: '低压大电流 DC-DC（如 12V→1.0V/20A）中，传统肖特基续流二极管约 0.45 V 的正向导通压降会造成 P_diode = 20 A × 0.45 V × (1-D) ≈ 8.25 W 的灾难性热损耗。同步整流改用一颗低 Rds(on)（如 3 mΩ）的下管 MOSFET 替代二极管，导通压降骤降至 60 mV，损耗锐减至 1.1 W。但 MOSFET 总损耗绝不仅有导通损耗 P_cond = I_rms²·Rds(on)（注意 125°C 下 Rds(on) 较 25°C 升高 40%~60%！），还必须计入：栅极驱动损耗 P_gate = Qg·Vdrive·fsw、电流电压交叠引起的开关损耗 P_sw = ½·Vbus·Id·(tr+tf)·fsw、输出电容充放电损耗 P_coss = ½·Coss·Vbus²·fsw，以及同步整流死区时间内下管寄生体二极管导通损耗 P_dead 与反向恢复损耗 P_qrr = Qrr·Vbus·fsw。',
        keyPoints: [
          '高频轻载时 P_gate 与 P_coss（仅随 Vbus/Vdrive 与 fsw 线性上升，与负载电流无关）占主导，因此不宜盲目选用 Rds(on) 极小但 Qg 和 Coss 巨大的大芯片 MOSFET。',
          '品质因数 FOM = Rds(on) × Qg（及 Rds(on) × Qoss）是筛选开关管的核心指标：上管（控制管）通常占空比小、承受硬开关，优先低 Qg/Qgd 管；下管（同步管）占空比大、几乎零电压开关（ZVS），优先低 Rds(on) 及低 Qrr 管。',
          '交叠时间 tr、tf 主要受米勒平台阶段（Vgs 停滞在 V_plateau）栅极电流对栅漏电容 Cgd（对应电荷 Qgd）充放电速度支配：t_sw ≈ Qgd · R_g_total / (Vdrive - V_plateau)。',
        ],
        table: {
          headers: ['损耗类型', '数学主导公式', '影响核心参数', '降低损耗工程手段'],
          rows: [
            ['导通损耗 P_cond', 'I_rms² · Rds(on)(Tj)', '负载电流、占空比、结温', '选更低 Rds(on) 管子（注意兼顾 Qg）、加强散热压低 Tj'],
            ['开关交叠损耗 P_sw', '0.5 · Vbus · Id · (tr + tf) · fsw', 'Qgd、Rg、Vdrive、fsw', '减小外部 Rg、选用低 Qgd 管、提升驱动峰值电流、适度降低 fsw'],
            ['栅极驱动损耗 P_gate', 'Qg · Vdrive · fsw', '总栅极电荷 Qg、Vdrive', '在确保完全饱和导通的前提下，避免过高的 Vdrive（如 10V 改 6~7V）'],
            ['输出电容损耗 P_coss', '0.5 · Coss · Vbus² · fsw', 'Vbus、Coss、fsw', '高压高频场景选低 Qoss 器件或利用 ZVS 软开关拓扑'],
            ['死区与反向恢复 P_dead+Qrr', '2·Vf·Id·t_dead·fsw + Qrr·Vbus·fsw', '死区时间 t_dead、体二极管 Qrr', '压缩死区至刚好安全（10~30 ns）、下管并联小肖特基吸收体二极管电荷'],
          ],
        },
      },
      {
        heading: '2. 高边 NMOS 自举驱动（Bootstrap）电路设计与占空比极限',
        body: '同步 Buck 的上管几乎全部使用 N 沟道 MOSFET（相比 PMOS 具有更低 Rds(on) 与成本），但其源极连接在剧烈跳变的 SW 节点上（0 V 到 Vin）。为了使上管完全导通，栅极驱动电压必须比 SW 高出 Vdrive（如 5 V 或 10 V），即对地达到 Vin + Vdrive。最经典方案是自举浮地驱动：在下管导通、SW 被拉低至 GND 时，VCC 通过自举二极管 D_boot 向悬空的自举电容 C_boot 充电至 VCC - Vf；当上管需要导通时，SW 跃升至 Vin，C_boot 随 SW 浮升将驱动芯片 HB 脚托举至 Vin + VCC - Vf，从而独立供电推高上管栅极。',
        keyPoints: [
          'C_boot 容值选型准则：每次开关仅消耗电荷 Qg，为保证自举电容电压跌落 ΔV_boot < 0.1~0.2 V，通常取 C_boot ≥ 10 × Qg / ΔV_boot（常见 100 nF ~ 1 μF 低 ESL X7R 陶瓷电容）。',
          '自举二极管 D_boot 必须采用超快恢复二极管或高压小肖特基二极管（耐压 > Vin_max，极小反向恢复电荷 Qrr），切忌用 1N4007 等慢管！',
          '纯自举架构无法支持 100% 占空比长期直通，因为上管常闭后下管不再导通，C_boot 电荷会因漏电耗尽导致上管关断；如需 100% 压差直通模式，芯片必须内置电荷泵或强制定期短脉冲刷新 C_boot。',
        ],
      },
      {
        heading: '3. 死区防直通、寄生米勒误导通（Shoot-Through）与驱动电阻不对称配置',
        body: '桥式半桥上下两管绝不允许同时导通，否则输入电容通过两个毫欧级 MOSFET 直接对地短路，瞬间数百安培“直通电流（Shoot-Through）”可秒炸芯片，因此控制器必须插入死区时间（Dead Time，通常 10~50 ns）。然而即使控制器发出了完美死区，当上管高速开通、SW 节点电压以极高 dV/dt（10~50 V/ns）急速上升时，该瞬变电压会通过下管的寄生栅漏电容 Cgd 向处于关断状态的下管栅极注入位移电流 i_miller = Cgd · dV/dt。若下管栅极关断下拉阻抗（R_g_off + R_driver_sink）不够低，栅极电位就会被抬高超过阈值 Vgs(th) 而发生“米勒寄生误导通”，依然造成严重隐性直通！',
        keyPoints: [
          '防米勒误导通黄金法则：采用不对称栅极驱动——开通电阻 R_g_on 串联（例如 4.7~10 Ω）控制合适 dV/dt 与 EMI 过冲，并联反向肖特基二极管加极小关断电阻 R_g_off（0~2.2 Ω）为米勒电流提供强力低阻泄放通道。',
          '分立大功率 MOSFET 务必使用四脚封装（如 TO-247-4 或 LFPAK56 开尔文源极驱动），将功率源极（Power Source）与栅极返回端（Kelvin Source）彻底分离，消除共源电感 L_s·di/dt 负反馈对开关速度的钳制及栅极振铃。',
          '如使用串联小电阻 R_boot 限制上管开通速度以抑制 SW 过冲，阻值一般控制在 1~4.7 Ω，过大将恶化上管交叠损耗。',
        ],
      },
    ],
    formulas: [
      {
        name: 'MOSFET 导通损耗与结温降额估算',
        latex: String.raw`P_{\mathrm{cond,HS}} = D \cdot I_{\mathrm{out}}^2 \cdot R_{\mathrm{DS(on)}}(T_J), \qquad P_{\mathrm{cond,LS}} = (1 - D) \cdot I_{\mathrm{out}}^2 \cdot R_{\mathrm{DS(on)}}(T_J)`,
        variables: [
          { symbol: 'P_{\\mathrm{cond,HS}}, P_{\\mathrm{cond,LS}}', meaning: '上管与同步下管导通损耗（忽略小纹波时 RMS 简化形式）', unit: 'W' },
          { symbol: 'D', meaning: '上管导通占空比', unit: '无量纲' },
          { symbol: 'I_{\\mathrm{out}}', meaning: '直流输出电流（更精确应乘以 √(1 + r²/12) 纹波修正因子）', unit: 'A' },
          { symbol: 'R_{\\mathrm{DS(on)}}(T_J)', meaning: '结温 TJ 下的实际导通电阻（约等于 25°C 值 × 1.45 @125°C）', unit: 'Ω' },
        ],
      },
      {
        name: '硬开关交叠损耗、栅极驱动损耗与 Coss 损耗',
        latex: String.raw`P_{\mathrm{sw}} = \frac{1}{2} V_{\mathrm{bus}} I_D (t_r + t_f) f_{\mathrm{sw}}, \qquad P_{\mathrm{gate}} = Q_g V_{\mathrm{drive}} f_{\mathrm{sw}}, \qquad P_{\mathrm{coss}} = \frac{1}{2} C_{\mathrm{oss}} V_{\mathrm{bus}}^2 f_{\mathrm{sw}}`,
        variables: [
          { symbol: 'V_{\\mathrm{bus}}, I_D', meaning: '直流母线电压与开关瞬间漏极电流', unit: 'V, A' },
          { symbol: 't_r, t_f', meaning: '漏源电压与电流交叉重合的上升与下降过渡时间', unit: 's' },
          { symbol: 'Q_g, V_{\\mathrm{drive}}', meaning: 'Vdrive 下的总栅极电荷与驱动摆幅电压', unit: 'C, V' },
          { symbol: 'C_{\\mathrm{oss}}', meaning: '输出等效能量电容（Coss(er)）', unit: 'F' },
          { symbol: 'f_{\\mathrm{sw}}', meaning: '开关频率', unit: 'Hz' },
        ],
        note: '米勒平台支配了电压上升/下降核心时间：t_miller ≈ Qgd / I_gate_avg = Qgd · R_g_tot / (Vdrive - V_plt)。',
      },
      {
        name: '死区体二极管续流损耗与反向恢复损耗',
        latex: String.raw`P_{\mathrm{dead}} = 2 \cdot V_{f,\mathrm{body}} \cdot I_{\mathrm{out}} \cdot t_{\mathrm{dead}} \cdot f_{\mathrm{sw}}, \qquad P_{\mathrm{Qrr}} = Q_{\mathrm{rr}} \cdot V_{\mathrm{bus}} \cdot f_{\mathrm{sw}}`,
        variables: [
          { symbol: 'V_{f,\\mathrm{body}}', meaning: 'MOSFET 内部寄生体二极管正向压降（约 0.7~1.0 V）', unit: 'V' },
          { symbol: 't_{\\mathrm{dead}}', meaning: '单边死区时间（一个周期包含开通前和关断后两次死区）', unit: 's' },
          { symbol: 'Q_{\\mathrm{rr}}', meaning: '下管体二极管反向恢复电荷', unit: 'C' },
        ],
      },
      {
        name: '高边自举电容最小容值工程选型',
        latex: String.raw`C_{\mathrm{boot}} \ge \frac{10 \cdot Q_g}{\Delta V_{\mathrm{boot,max}}}`,
        variables: [
          { symbol: 'C_{\\mathrm{boot}}', meaning: '自举电容有效容值（须考虑直流偏置与温度降额）', unit: 'F' },
          { symbol: 'Q_g', meaning: '高边 MOSFET 在驱动电压下的总栅极电荷', unit: 'C' },
          { symbol: '\\Delta V_{\\mathrm{boot,max}}', meaning: '允许的单个周期自举电压最大跌落（通常取 0.1~0.2 V）', unit: 'V' },
        ],
        note: '一般推荐取电荷比 10 倍以上（部分手册要求 ≥ 100 nF），同时远小于 VCC 旁路电容（通常 VCC 电容需 ≥ 10 × Cboot）。',
      },
    ],
    diagram: {
      type: 's3-gate-loss',
      title: 'MOSFET 硬开通米勒平台时序、交叠损耗及半桥自举防直通架构',
      caption:
        '左：Vgs 跨越阈值并停滞在米勒平台期充电 Qgd 时，Vds 与 Id 剧烈交叉形成交叠功耗三角；右：半桥自举供电及 Rgon/Rgoff 不对称防米勒误导通电路。',
    },
    pitfalls: [
      {
        title: '只挑 Rds(on) 极小器件当 Buck 上管导致整体效率不升反降',
        mistake:
          '在 24V→3.3V @ 500 kHz、3A 设计中，把上管从 15 mΩ / Qg=6 nC 换成 3 mΩ / Qg=35 nC 的“超大硅片低阻管”，结果温度飙升、效率跌了 4%。',
        solution:
          '占空比 D = 13.75% 时上管导通损耗占比极低，主导热源是开关交叠与驱动损耗！上管应选低 Qgd/Qg、低 Coss 器件，仅下管（1-D=86.25%）追求超低 Rds(on)。',
        severity: 'critical',
      },
      {
        title: '同步下管与驱动芯片距离过远且 Rg 过大诱发米勒寄生直通',
        mistake:
          '为了降低 SW 振铃把下管 Rg 统一放到 22 Ω，结果上管急速开通产生 30 V/ns 的 dV/dt，下管 Cgd 耦合电流把下管瞬间顶开造成局部隐性直通与炸管。',
        solution:
          '下管栅极布线必须极短且紧靠驱动芯片返回地，优先采用“开通限流电阻 + 反并联肖特基快速关断”或具有强力主动米勒钳位（Active Miller Clamp）的驱动器。',
        severity: 'critical',
      },
      {
        title: '自举电路未按直流偏置选型或误用普通整流二极管',
        mistake:
          '用了一颗 1N4148 或慢恢复二极管配 0402 100 nF/6.3V 电容在 10 V 自举电压下工作，实测高边驱动电压不断下跌，上管长期处于半导通高阻热区迅速烧毁。',
        solution:
          '自举电容按至少 25V 耐压 0603 X7R 选取（保留有效容值 ≥100 nF），自举二极管选用 ≥Vin_max 耐压的超快恢复或低漏电肖特基二极管。',
        severity: 'warning',
      },
      {
        title: '未在高温下校核 Rds(on) 导致热失控正反馈',
        mistake:
          '按数据手册首页 25°C 的 5 mΩ 算出功耗 1.2 W 就省掉散热铜皮，忽略了芯片发热至 125°C 时 Rds(on) 涨到 7.5 mΩ，功耗随之升至 1.8 W 进一步推高结温形成正反馈雪崩。',
        solution:
          '所有热设计与导通损耗核算必须统一代入 Tj = 125°C 下的 Rds(on) 降额系数（通常查阅手册 Normalized Rds(on) vs Temperature 曲线，约 1.4~1.6 倍）。',
        severity: 'warning',
      },
    ],
    linkedLab: {
      labId: 'mosfet',
      preset: { vdrive: 10, rg: 4.7, qg: 25, qgdRatio: 0.3, vbus: 24, id: 5, fsw: 500 },
      label: '仿真 MOSFET 开关交叠损耗与米勒平台',
      description: '调节驱动电阻 Rg 与开关频率观察 Eon/Eoff 与 dV/dt',
    },
    flashcards: [
      {
        id: 'fc-s3-gate-1',
        nodeId: 's3-gate-loss',
        stageId: 'stage-3',
        category: 'concept',
        front: 'MOSFET 导通过程中，为什么栅极电压 Vgs 会在米勒平台（Miller Plateau）停滞不变？',
        back: '当 Vgs 到达使漏极承载全部负载电流的平台电压后，漏源电压 Vds 开始从 Vbus 急剧下降；此时驱动器提供的大部分栅极电流全部被用来给急速下降的 Vds 抽取栅漏寄生电容 Cgd 中的电荷（Qgd），Cgs 电压暂时停止上升直到 Vds 彻底降至低电平。',
      },
      {
        id: 'fc-s3-gate-2',
        nodeId: 's3-gate-loss',
        stageId: 'stage-3',
        category: 'formula',
        front: '某同步降压变换器在 Vbus=24V、Id=5A、fsw=500 kHz 下实测交叠上升/下降时间之和 tr+tf = 30 ns，估算开关交叠损耗。',
        back: '根据线性交叠模型 P_sw = 0.5 × 24 × 5 × 30e-9 × 500e3 = 0.90 W。如果再计入 Coss 损耗与体二极管 Qrr 损耗，总开关损耗会更高。',
        formulaLatex: String.raw`P_{\mathrm{sw}} = \frac{1}{2} \cdot 24\,\mathrm{V} \cdot 5\,\mathrm{A} \cdot 30\,\mathrm{ns} \cdot 500\,\mathrm{kHz} = 0.90\,\mathrm{W}`,
      },
      {
        id: 'fc-s3-gate-3',
        nodeId: 's3-gate-loss',
        stageId: 'stage-3',
        category: 'concept',
        front: '什么是“米勒寄生误导通”，如何在 PCB 与驱动电阻上抑制它？',
        back: '半桥中对管快速开通引起的极高 dV/dt 会经由 Cgd 向已关断管子的栅极注入电流 i = Cgd·dV/dt；若栅极下拉关断阻抗过大，Vgs 被抬升突破阈值 Vgs(th) 导致上下管同时直通。对策是增加反向肖特基旁路关断二极管配合极小 Rgoff、缩短栅极返回回路或开启驱动器米勒钳位。',
      },
      {
        id: 'fc-s3-gate-4',
        nodeId: 's3-gate-loss',
        stageId: 'stage-3',
        category: 'selection',
        front: '同步 Buck 的上管（HS）和下管（LS）在选型时关注参数有何核心不同？',
        back: '当降压比较大（D 较小）时，上管承担全部硬开关和交叠损耗但导通时间短，应优选低 Qg/Qgd 与低 Coss 器件；下管占空比高达 (1-D) 且在死区后近似零电压开通，应优选极低 Rds(on) 与低体二极管 Qrr 器件。',
      },
    ],
  },
  {
    id: 's3-loop-protect',
    stageId: 'stage-3',
    order: 5,
    title: '控制环路补偿与全套功率保护架构',
    subtitle: '电压模 vs 电流模斜坡补偿 · Type II/III 补偿 · 相位/增益裕度 · 防反接/缓启/打嗝保护',
    difficulty: 5,
    estimatedMinutes: 55,
    prerequisites: ['s3-ccm-dcm', 's3-gate-loss'],
    tags: ['环路补偿', '斜坡补偿', '相位裕度', '防反接/缓启', '打嗝 OCP'],
    intuition:
      '电源控制环路就像高速自动驾驶系统：传感器（FB 分压网络）不断监测车速（Vout），误差放大器根据偏差踩油门（占空比）；如果反应过快过猛（穿越频率太高或相位滞后太大），车辆就会左右剧烈画龙（输出自激振荡）；而在车头加装防撞保险杠（TVS/OVP）、防逆行单向阀（防反接）和缓慢起步油门（Soft-Start/eFuse），才能让整车在任何故障冲击下安全脱险。',
    principles: [
      {
        heading: '1. 电压模（VMC）vs 峰值电流模（CMC）与斜坡补偿（Slope Compensation）',
        body: '电压模控制（VMC）仅采样输出电压，将误差放大器输出直接与固定斜坡锯齿波比较产生 PWM；由于功率级 LC 滤波器产生双极点（-40 dB/dec 斜率与最终 -180° 相位滞后），VMC 往往必须使用含双零点的复杂 Type III 补偿网络，且输入电压前馈瞬态响应较慢。峰值电流模控制（CMC）则在内环直接采样电感/上管峰值电流与误差电压比较：内环把电感电流变成受控电流源，使功率级降阶为单极点系统（-20 dB/dec 与仅 -90° 滞后），仅用简单的 Type II 补偿即可稳妥工作，且天然具备逐周期限流与优良输入线电压抑制。但峰值 CMC 在占空比 D > 50% 时存在固有缺陷——电感电流任何微小扰动都会在周期之间交替放大发散，引发“次谐波振荡（Sub-harmonic Oscillation）”，必须在电流采样信号上叠加人工斜坡补偿（m_a > 0.5·m_2）。',
        keyPoints: [
          '现代高频降压芯片流行恒定导通时间（COT / D-CAP）控制：无需误差放大器补偿网络即可实现极快负载阶跃响应，但需要足够的输出电容 ESR 纹波（或内部虚拟纹波注入）才能稳定触发比较器。',
          '为避免轻重负载、高低温与电容容差漂移引发环路失稳，穿越频率 fc 应控制在 fsw / 10 ~ fsw / 5 之间（Boost 须再受 ≤ f_RHPZ / 3 约束）。',
          '环路稳定黄金判据：穿越频率处（Gain = 0 dB）相位裕度 PM > 45°（推荐 55°~65° 兼顾无过冲与快速恢复），相位 -180° 处的增益裕度 GM > 10 dB。',
        ],
        table: {
          headers: ['控制架构', '功率级主极点阶数', '典型补偿网络', '动态响应与抗线扰', '核心局限与注意事项'],
          rows: [
            ['电压模控制 (VMC)', '二阶 LC 双极点 (-180°)', 'Type III（3 极点 2 零点）', '输入扰动需靠输出反馈才能修正，瞬态较慢', '抗噪能力强、极小占空比表现稳健，但补偿设计繁琐'],
            ['峰值电流模 (CMC)', '降阶为一阶单极点 (-90°)', 'Type II（2 极点 1 零点）', '天然前馈抗 Vin 波动，逐周期快速限流', 'D > 50% 须加斜坡补偿，前沿开关毛刺易误触发（需 LEB 消隐）'],
            ['COT / D-CAP 谷值模式', '伪一阶（直接纹波触发）', '几乎无需外部复杂补偿', '加载瞬态响应极快（直接延长或加密导通脉冲）', '开关频率随负载/输入微变；全 MLCC 需虚拟纹波注入防抖动'],
          ],
        },
      },
      {
        heading: '2. Type II / Type III 补偿网络与前馈电容 Cff 的工程运用',
        body: '对于内建跨导型（OTA / gm）误差放大器的电流模芯片，其 COMP 引脚对地只需接一套 RC 串联加并联小电容即可构成 Type II 补偿：串联电容 C_comp 与 R_comp 制造零点抵消输出主极点，串联电阻 R_comp 设定中频段平坦增益以确定穿越频率 fc，并联高频小电容 C_hf 则产生高频极点抑制开关噪声（通常设在 fsw/2 以上）。对于分压反馈电阻网络（R_top 与 R_bot），常在上臂电阻 R_top 两端并联一颗几十 pF 的前馈电容 C_ff：它在反馈网络中引入一对高通零极点（f_z = 1/(2π·R_top·C_ff) < f_p），无需改动芯片内部固定补偿即可额外抬升穿越频率附近的相位裕度 15°~25° 并加速负载瞬态响应。',
        keyPoints: [
          'FB 分压电阻不宜选得过大（建议总阻值 10 kΩ ~ 100 kΩ）：阻值过大（如 MΩ 级）会导致 FB 节点戴维南阻抗过高，极易耦合 SW 噪声并受芯片 FB 漏电流影响精度；过小则增加待机静态损耗。',
          '测量波特图（Bode Plot）注入测试电阻（通常 10~50 Ω）必须串联在闭环高阻抗主干（即 Vout 到上分压电阻 R_top 之间），不可串在分压节点或 C_ff 支路内！',
          '切勿盲目加大大容量的前馈电容 C_ff：如果 C_ff 过大把极点拉进带宽内反而会削弱高频抗噪能力，甚至引发轻载突发模式（PFM）下基准检测振荡。',
        ],
      },
      {
        heading: '3. 全套功率保护：防反接、浪涌缓启、OCP 打嗝与 OVP/UVLO',
        body: '工业与车载电源必须能扛住人为反接、上电冲击、输出短接等极限摧残。(1) 防反接保护：传统串联肖特基二极管功耗过高；大电流下常采用 P-MOSFET（串联在正极输入，源极接负载侧、漏极接输入侧，栅极接地/稳压管，利用体二极管导通后自动将 Vgs 拉负实现数毫欧无损导通）或理想二极管控制器（N-MOS + 反向零压差快速关断，不仅防反接还能无缝切换双电源冗余）；(2) 浪涌抑制（Inrush Limit）：大容性负载上电瞬间会产生数十安培冲击电流，小功率可用冷态高阻 NTC 热敏电阻（但热重启无效！），可靠系统应采用电源 Soft-Start 软启动斜坡或集成热插拔 eFuse（精准设定 dV/dt 充电与电流钳位）；(3) 故障保护：过流保护（OCP）除逐周期限流外，更常在持续短路时进入打嗝模式（Hiccup Mode，短暂试探关断数十毫秒，大幅拉低平均短路热功耗）；过压保护（OVP）分非锁存（恢复后重启）与锁存/撬棒（Latch/Crowbar）；欠压锁定（UVLO）必须设置合理迟滞电压防止电池内阻压降引起上下反复重启震荡。',
        keyPoints: [
          'PMOS 防反接看似完美，但在 12V/24V 汽车抛负载（Load Dump）或热插拔尖峰下，必须给 G-S 之间并联 12~15V 稳压管（Zener）加限流电阻保护脆弱的栅氧化层不被击穿（|Vgs_max| 通常仅 ±20 V）。',
          'NTC 防浪涌最大死穴是“热重启失效”：断电 2 秒后立刻再上电，NTC 温度仍高（阻值已跌至 0.5 Ω），完全丧失限流能力，此时必须用继电器旁路 NTC 或改用主动式 eFuse/MOSFET 缓启。',
          '若外部电路直接将 EN 脚拉上电阻连到 Vin 而未设迟滞电阻，当系统带着大负载上电导致输入线缆压降拉低 Vin 时，芯片会陷入“开启→压降→UVLO关断→电压回弹→再开启”的高频打嗝震荡。',
        ],
      },
    ],
    formulas: [
      {
        name: '峰值电流模防次谐波振荡斜坡补偿判据',
        latex: String.raw`m_a > \frac{1}{2} m_2 = \frac{V_{\mathrm{out}}}{2L} \quad (\text{Buck, 当 } D > 50\% \text{ 时必须满足})`,
        variables: [
          { symbol: 'm_a', meaning: '控制器额外叠加的人工补偿斜坡斜率（折算至电流尺度）', unit: 'A/s' },
          { symbol: 'm_2', meaning: '电感电流关断阶段的下降斜率（Buck 为 Vout/L）', unit: 'A/s' },
          { symbol: 'D', meaning: '稳态占空比', unit: '无量纲' },
        ],
        note: '工程常取 m_a ≈ 0.75·m_2 ~ 1.0·m_2，保证极端容差与高 D 下也完全消除次谐波周期倍增振荡。',
      },
      {
        name: '电流模 Type II 补偿器关键零极点定位',
        latex: String.raw`f_{z,\mathrm{comp}} = \frac{1}{2\pi R_{\mathrm{comp}} C_{\mathrm{comp}}}, \qquad f_{p,\mathrm{hf}} = \frac{1}{2\pi R_{\mathrm{comp}} C_{\mathrm{hf}}}, \qquad f_c \le \frac{f_{\mathrm{sw}}}{5}`,
        variables: [
          { symbol: 'f_{z,\\mathrm{comp}}', meaning: '补偿器主零点频率（用于抵消输出功率级主极点）', unit: 'Hz' },
          { symbol: 'f_{p,\\mathrm{hf}}', meaning: '高频滤波极点频率（用于衰减 fsw 及 ESR 零点以上高频噪声）', unit: 'Hz' },
          { symbol: 'R_{\\mathrm{comp}}, C_{\\mathrm{comp}}, C_{\\mathrm{hf}}', meaning: 'COMP 引脚外部补偿网络电阻与电容', unit: 'Ω, F, F' },
          { symbol: 'f_c', meaning: '闭环开环增益穿越 0 dB 的带宽频率', unit: 'Hz' },
        ],
      },
      {
        name: '反馈分压网络稳压值与前馈电容 Cff 零极点',
        latex: String.raw`V_{\mathrm{out}} = V_{\mathrm{ref}} \left(1 + \frac{R_{\mathrm{top}}}{R_{\mathrm{bot}}}\right), \qquad f_{z,\mathrm{ff}} = \frac{1}{2\pi R_{\mathrm{top}} C_{\mathrm{ff}}}, \qquad f_{p,\mathrm{ff}} = \frac{1}{2\pi (R_{\mathrm{top}} \parallel R_{\mathrm{bot}}) C_{\mathrm{ff}}}`,
        variables: [
          { symbol: 'V_{\\mathrm{ref}}', meaning: '电源芯片 FB 引脚内部基准电压（常见 0.6 V、0.8 V 或 1.2 V）', unit: 'V' },
          { symbol: 'R_{\\mathrm{top}}, R_{\\mathrm{bot}}', meaning: '上、下反馈分压电阻', unit: 'Ω' },
          { symbol: 'C_{\\mathrm{ff}}', meaning: '并联在 Rtop 两端的前馈加速电容', unit: 'F' },
        ],
        note: '最大相位抬升出现在几何中心频率 f_center = √(f_z,ff · f_p,ff) 处，选型时将其对准目标穿越频率 fc 效果最佳。',
      },
      {
        name: '大容性负载上电缓启充电电流计算',
        latex: String.raw`I_{\mathrm{inrush}} = C_{\mathrm{load}} \cdot \frac{dV_{\mathrm{out}}}{dt} \approx C_{\mathrm{load}} \cdot \frac{V_{\mathrm{out}}}{t_{\mathrm{ss}}}`,
        variables: [
          { symbol: 'I_{\\mathrm{inrush}}', meaning: '软启动期间向输出电容充电的附加浪涌电流', unit: 'A' },
          { symbol: 'C_{\\mathrm{load}}', meaning: '电源输出端及后级板卡总去耦电容容值', unit: 'F' },
          { symbol: 't_{\\mathrm{ss}}', meaning: '软启动电压线性爬升时间', unit: 's' },
        ],
        note: '总启动电流为 I_inrush + I_load_startup，必须低于芯片限流保护点避免启动失败。',
      },
    ],
    diagram: {
      type: 's3-loop-protect',
      title: '电流模 Type II 补偿波特图裕度及功率保护前端架构',
      caption:
        '左：开环波特图穿越频率 fc、相位裕度 PM（>45°）与增益裕度 GM（>10 dB）定位；右：集成 PMOS/理想二极管防反接、eFuse 浪涌缓启与打嗝 OCP 保护链。',
    },
    pitfalls: [
      {
        title: '波特图测试时把注入电阻错接在 FB 下方或忽略输入输出地环路',
        mistake:
          '将 20 Ω 注入电阻串在 FB 分压点与下电阻之间，或用示波器探头地夹直接跨接注入变压器两端，导致高频共模噪声彻底淹没增益相位曲线、测出虚假 90° 假稳定波形。',
        solution:
          '必须串联在 Vout 至 R_top 顶端的唯一反馈单支路上（Cff 必须包在下游），且使用隔离注入变压器及同轴弹簧针就近两点测试。',
        severity: 'warning',
      },
      {
        title: '高输入电压下直接使用 PMOS 防反接而漏掉栅极稳压保护',
        mistake:
          '在 24V 工业总线前端直接将 PMOS 栅极通过电阻接地做防反接，上电瞬间 24V（叠加 30V 浪涌）直接全额加在 GS 两端，超过 ±20V 栅氧极限瞬间击穿损毁。',
        solution:
          '超过 12V 系统必须在 PMOS G-S 间并联 10V~12V 稳压二极管，并在栅极串入 10 kΩ ~ 100 kΩ 限流电阻；高压更推荐使用集成泵驱动的 NMOS 理想二极管控制器。',
        severity: 'critical',
      },
      {
        title: '电源 UVLO 未设计足够迟滞导致电池带载上电反复抽搐重启',
        mistake:
          '锂电池组线缆内阻 0.3 Ω，空载 11.2 V 触发上电；瞬间 3 A 负载拉低端子电压至 10.3 V 触发 UVLO 关断，随后电压弹回 11.2 V 再次开启，形成每秒数十次震荡彻底烧毁后级芯片。',
        solution:
          '通过分压电阻精确配置 EN 引脚内部电流源或外部正反馈迟滞网络，确保上电开启阈值（V_on）比掉电关断阈值（V_off）高出至少 1.5~2.0 V 以上。',
        severity: 'critical',
      },
      {
        title: '为追求极低待机功耗将 FB 分压电阻选在 1 MΩ 以上引发输出跳变',
        mistake:
          '电池设备中使用 2.2 MΩ + 1.0 MΩ 分压反馈，PCB 沾染微弱手汗/助焊剂湿气后表面漏电并联上去直接把输出拉偏 10%，且 FB 节点极其容易拾取旁边 SW 的开关辐射。',
        solution:
          'FB 分压电阻流过的偏置电流一般建议 ≥ 50~100 μA（通常总阻值 10 kΩ ~ 100 kΩ 级），走线极短并远离 SW、电感，必要时刷三防漆保护高阻反馈节点。',
        severity: 'tip',
      },
    ],
    linkedLab: {
      labId: 'calc',
      calcTab: 'divider',
      label: '匹配电源反馈分压 E24 电阻',
      description: '为 FB 分压网络匹配高精度 E24 电阻对并评估戴维南阻抗',
    },
    flashcards: [
      {
        id: 'fc-s3-loop-1',
        nodeId: 's3-loop-protect',
        stageId: 'stage-3',
        category: 'concept',
        front: '为什么峰值电流模控制（CMC）在占空比 D > 50% 时如果不加斜坡补偿会发生次谐波振荡？',
        back: '当 D > 50% 时，电感电流关断下降斜率大于开通上升斜率，任何初始电流微小扰动在经过“上升触发固定峰值→下降时间偏短”后，下个周期的误差会被放大 -(D/(1-D)) 倍（绝对值 > 1），形成大小脉冲交替发散的半频振荡；叠加工频斜坡后可将放大因子压至小于 1。',
      },
      {
        id: 'fc-s3-loop-2',
        nodeId: 's3-loop-protect',
        stageId: 'stage-3',
        category: 'concept',
        front: '电源环路波特图测试中，合格的稳定判据对穿越频率 fc、相位裕度 PM 与增益裕度 GM 有何要求？',
        back: '通常要求穿越频率 fc < fsw/5（Boost 还须 < f_RHPZ/3）；0 dB 穿越处相位裕度 PM > 45°（工程目标常设 55°~65°）；相位到达 -180° 处的增益裕度 GM > 10 dB。',
        hint: '记住三个关键阈值：1/5、45°、10 dB。',
      },
      {
        id: 'fc-s3-loop-3',
        nodeId: 's3-loop-protect',
        stageId: 'stage-3',
        category: 'selection',
        front: '为什么大容性负载频繁冷热开关的场景中，NTC 热敏电阻不能替代 eFuse / MOSFET 缓启电路？',
        back: 'NTC 依靠冷态高阻限流、发热后低阻导通；如果设备断电后在几秒内立即热重启，NTC 温度尚未冷却，电阻值依然处于低阻态，浪涌保护形同虚设，极易打火或拉塌前级母线。',
      },
      {
        id: 'fc-s3-loop-4',
        nodeId: 's3-loop-protect',
        stageId: 'stage-3',
        category: 'formula',
        front: '某电源芯片 Vref = 0.8 V，下电阻 Rbot = 10 kΩ，目标输出 3.3 V。求上电阻 Rtop 及并联 22 pF 前馈电容 Cff 引入的零点频率。',
        back: 'Rtop = 10k × (3.3/0.8 - 1) = 31.25 kΩ（取 E96 标准值 31.6 kΩ 或 E24 组合）；Cff = 22 pF 引入的零点 fz,ff = 1 / (2π × 31.25 kΩ × 22 pF) ≈ 231 kHz。',
        formulaLatex: String.raw`R_{\mathrm{top}} = R_{\mathrm{bot}}\left(\frac{V_{\mathrm{out}}}{V_{\mathrm{ref}}} - 1\right) = 31.25\,\mathrm{k}\Omega, \quad f_{z,\mathrm{ff}} = \frac{1}{2\pi R_{\mathrm{top}} C_{\mathrm{ff}}} \approx 231\,\mathrm{kHz}`,
      },
    ],
  },
];
