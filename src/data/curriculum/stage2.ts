import { KnowledgeNode, StageMeta } from '../../types';

export const STAGE_2_META: StageMeta = {
  id: 'stage-2',
  code: 'L2',
  title: '模拟电路与信号链核心',
  subtitle: '从非理想运放边界、高精度拓扑到抗混叠采样与基准噪声预算',
  description:
    '打通模拟前端（AFE）全链路核心原理：掌控运放直流误差与交流带宽/压摆率极限，精通仪表放大器、TIA 光电跨阻与有源滤波器设计，并完成向 ADC 采样驱动与低噪声基准的精确衔接。',
  color: '#10B981',
  nodeIds: [
    's2-opamp-nonideal',
    's2-opamp-topo',
    's2-active-filter',
    's2-adc-sampling',
    's2-vref-noise',
  ],
};

export const STAGE_2_NODES: KnowledgeNode[] = [
  {
    id: 's2-opamp-nonideal',
    stageId: 'stage-2',
    order: 1,
    title: '运放的非理想物理特性：直流误差与交流极限',
    subtitle: '虚短虚断边界 · Vos 失调漂移 · Ib/Ios 平衡电阻 · GBW 增益带宽 · 压摆率 SR · CMRR/PSRR',
    difficulty: 3,
    estimatedMinutes: 50,
    prerequisites: ['s1-resistor', 's1-transistor'],
    tags: ['Vos/Ib', 'GBW', 'Slew Rate', 'CMRR/PSRR', '运放边界'],
    intuition:
      '教科书里的理想运放拥有无穷大增益与无穷快响应，但真实运放是一位力量有限且有起床气的短跑选手：静态时输入端有微弱的直流偏差电压（Vos）和偷喝的偏置电流（Ib）；当信号跑得太快时，它会受制于内部补偿电容的充电极限而彻底“气喘变形”（压摆率 SR 限制，正弦波被强行拉成三角波）。',
    principles: [
      {
        heading: '1. “虚短/虚断”成立的条件与直流精度杀手：Vos、Ib 与平衡电阻',
        body: '运放“虚短（V+ ≈ V-）”和“虚断（I+ = I- ≈ 0）”只在满足“负反馈闭环 + 未饱和 + 环路增益 Aol·β 足够大”时才成立。一旦开环、正反馈、输出顶到电源轨（Rail）或频率过高导致开环增益 Aol 跌落，虚短即刻失效。直流精度方面，输入失调电压 Vos（从零漂斩波运放的 <5 μV 到通用运放的 3 mV）及其温漂 dVos/dT 会被闭环噪声增益（Noise Gain = 1 + Rf/Rg）直接放大到输出端！同时，BJT 输入型运放存在不可忽视的输入偏置电流 Ib（nA~μA 级）及两端差值失调电流 Ios，流经高阻反馈网络会产生额外压降；在同相端串联“平衡电阻” R_bal = R1 || Rf 可抵消 Ib 的共模误差，仅留下更小的 Ios 误差（但 R_bal 会增加热噪声，CMOS/JFET 输入级 Ib 仅 pA 级时通常不加 R_bal）。',
        keyPoints: [
          '区分信号增益与噪声增益：反相放大器信号增益是 -Rf/Rg，但 Vos 与运放自身输入噪声被放大了 (1 + Rf/Rg) 倍！',
          '零漂移（Chopper/Auto-Zero）运放可将 Vos 压至 μV 级且几乎无 1/f 噪声，但在斩波开关频率处存在高频开关纹波尖峰。',
          '高阻传感器（如 pH 探头、压电片、光电管）必须选用 CMOS/JFET 输入运放（Ib < 10 pA），并注意 PCB 表面助焊剂残留漏电比芯片 Ib 更大。',
        ],
      },
      {
        heading: '2. 交流动态双瓶颈：小信号带宽 GBW vs 大信号压摆率 SR',
        body: '常规电压反馈型（VFA）运放内部有主极点补偿电容 Cc，使其开环增益 Aol 在主极点后以 -20 dB/dec 滚降，乘积常数即为增益带宽积（GBW）。闭环可用 -3 dB 带宽约等于 GBW / Noise_Gain（要求至少保留 10 倍以上环路增益以维持闭环精度）。然而很多工程师只算 GBW 却忽略了大信号压摆率（Slew Rate, SR）：当输入阶跃或高频大摆幅正弦波要求的变化速率超过内部尾电流对 Cc 的最大充电速率（SR = I_tail / Cc）时，输入差分对进入非线性截止，输出变成斜率为 SR 的线性三角波（Slew-Induced Distortion）。',
        keyPoints: [
          '小信号看 GBW（决定带宽和相位延迟），大信号（如峰峰值数伏的高频波）必查全功率带宽 FPBW = SR / (2π·Vp)。',
          '即使信号频率远低于 GBW/Gain，只要幅值 Vp 足够大导致 2π·f·Vp > SR，波形依然会严重失真。',
          '运放输出级通常无法真正到达电源轨（非 Rail-to-Rail 输出通常距轨 1.2~1.5V；即使 RRIO 在大负载电流下仍有数百 mV 压降），且部分输入级在接近电源轨切换输入对时会产生 Vos 阶跃（Crossover Distortion）。',
        ],
        table: {
          headers: ['运放工艺/架构', '典型 Vos', '典型 Ib (@25°C)', '典型电压噪声 (1 kHz)', '核心优缺点与适用场景'],
          rows: [
            ['精密 BJT (如 OP07/OPA211)', '10 ~ 75 μV', '1 nA ~ 100 nA', '1.1 ~ 10 nV/√Hz', '电压噪声极低、驱动强，但 Ib 大且随温度变化，不适合高源阻抗'],
            ['CMOS / JFET (如 OPA376/OPA140)', '25 ~ 500 μV', '0.5 ~ 10 pA', '5 ~ 15 nV/√Hz', '输入偏置电流极小，适合高阻传感器/TIA/积分器（注意 85°C 以上 Ib 每 10°C 翻倍）'],
            ['零漂移斩波 (如 OPA388/ADA4528)', '0.5 ~ 5 μV', '50 ~ 300 pA', '5 ~ 10 nV/√Hz (无 1/f)', '几乎零温漂与零 1/f 噪声，适合 μV 级热电偶/称重桥，但输入端怕高频干扰'],
            ['高速 CFA 电流反馈 (如 THS3091)', '1 ~ 3 mV', '2 ~ 15 μA', '2 ~ 4 nV/√Hz', '压摆率极高 (>1000 V/μs) 且带宽几乎不随增益衰减，但直流精度差且反馈电阻 Rf 阻值敏感'],
          ],
        },
      },
      {
        heading: '3. 共模抑制比（CMRR）与电源抑制比（PSRR）的频率崩溃',
        body: 'CMRR 衡量输入共模电压变化 Vcm 引起的等效输入失调变化（ΔVos / ΔVcm）；PSRR 衡量电源电压纹波 ΔVcc 折算到输入端的等效失调（ΔVos / ΔVcc）。规格书首页的“120 dB CMRR/PSRR”仅在直流和低频成立！受限于内部晶体管寄生电容失配，每升高十倍频程，CMRR 与 PSRR 通常以 -20 dB/dec 剧烈滚降——到了 100 kHz（典型开关电源纹波频段），120 dB 的 PSRR 可能已跌至不足 40 dB（衰减仅 100 倍）。若运放供电直接取自 DCDC 未加 LC/LDO 滤波，电源纹波将长驱直入模拟通道。',
        keyPoints: [
          '同相放大器中运放输入端直接承受共模信号 Vin，因此高频 CMRR 非线性失真往往高于反相放大器（反相放大器输入端电位恒定在虚地）。',
          '精密模拟运放电源轨应在距芯片引脚 ≤3 mm 处放置 100 nF + 1 μF 去耦电容，并在高频前端增加低噪声 LDO 或 RC/π 型滤波。',
          '当运放驱动纯容性负载（如长同轴电缆或大滤波电容）时，输出电阻 Ro 与容性负载 CL 形成额外极点，直接吃掉相位裕度引发振铃或自激振荡。',
        ],
      },
    ],
    formulas: [
      {
        name: '闭环带宽与增益带宽积（VFA 运放）',
        latex: String.raw`f_{-3\mathrm{dB}} \approx \frac{\mathrm{GBW}}{G_{\mathrm{noise}}} = \frac{\mathrm{GBW}}{1 + R_f / R_g}`,
        variables: [
          { symbol: 'f_{-3\\mathrm{dB}}', meaning: '闭环 -3 dB 带宽', unit: 'Hz' },
          { symbol: '\\mathrm{GBW}', meaning: '运放单位增益带宽积', unit: 'Hz' },
          { symbol: 'G_{\\mathrm{noise}}', meaning: '电路噪声增益（1 / β）', unit: 'V/V' },
        ],
        note: '若要求在工作频率 f 下闭环增益精度误差 <1%，需保证环路增益 Aol(f)·β > 100，即 GBW ≥ 100 · G_noise · f。',
      },
      {
        name: '压摆率（Slew Rate）与全功率带宽',
        latex: String.raw`\mathrm{SR} \ge 2\pi f_{\max} V_p \quad \Longrightarrow \quad f_{\mathrm{FPBW}} = \frac{\mathrm{SR}}{2\pi V_p}`,
        variables: [
          { symbol: '\\mathrm{SR}', meaning: '运放最大输出电压变化速率', unit: 'V/s (通常标注为 V/μs)' },
          { symbol: 'f_{\\max}', meaning: '不失真输出正弦信号的最高频率', unit: 'Hz' },
          { symbol: 'V_p', meaning: '输出信号峰值幅度（峰-峰值的一半）', unit: 'V' },
        ],
        note: '例如输出 ±5V (Vp=5V)、100 kHz 正弦波，至少需要 SR ≥ 2π × 10^5 × 5 ≈ 3.14 V/μs。',
      },
      {
        name: '含 Vos 与 Ib/Ios 的直流输出总误差',
        latex: String.raw`V_{\mathrm{out,err}} = \left(1 + \frac{R_f}{R_g}\right) V_{\mathrm{os}} + I_{B-} R_f - I_{B+}\left(1 + \frac{R_f}{R_g}\right) R_{\mathrm{bal}}`,
        variables: [
          { symbol: 'V_{\\mathrm{out,err}}', meaning: '直流输出端折算总误差电压', unit: 'V' },
          { symbol: 'V_{\\mathrm{os}}', meaning: '输入失调电压（含温漂项）', unit: 'V' },
          { symbol: 'I_{B-}, I_{B+}', meaning: '反相/同相输入端偏置电流', unit: 'A' },
          { symbol: 'R_{\\mathrm{bal}}', meaning: '同相端串联的偏置电流平衡电阻', unit: 'Ω' },
        ],
        note: '当选取 R_bal = Rf || Rg 时，Ib 共模项完全消去，仅剩 Ios · Rf。',
      },
    ],
    diagram: {
      type: 's2-opamp-nonideal',
      title: '运放开环增益 GBW 交点与压摆率（SR）三角波失真波形',
      caption:
        '左：开环波特图与噪声增益曲线相交确定闭环带宽及环路增益裕量；右：高频大摆幅下突破 SR 极限导致正弦波退化为三角波与相位滞后。',
    },
    pitfalls: [
      {
        title: '只看 GBW 满足带宽，却忽略 Slew Rate 导致大信号严重失真',
        mistake:
          '用 GBW = 10 MHz、但 SR 仅 0.5 V/μs 的微功耗运放做 100 kHz、±5V 单位增益缓冲器，以为 10 MHz 远大于 100 kHz，实测输出变成幅值缩水的三角波。',
        solution:
          '计算全功率所需压摆率 SR_req = 2π·f·Vp = 3.14 V/μs，选用 SR ≥ 5 V/μs（留裕量）的运放。',
        severity: 'critical',
      },
      {
        title: '运放输出端直接挂 100 nF 大电容“滤波”，引发电路自激振荡',
        mistake:
          '为了滤除运放输出端噪声，在 Vout 对地直接并一颗 100 nF 瓷片电容，结果电容与运放输出内阻 Ro 形成极点吃掉相位裕度，输出产生数 MHz 持续振荡。',
        solution:
          '绝不直接用运放引脚驱动大容性负载！应在输出端与电容间串联隔离电阻 R_iso（10~100 Ω），或采用“双反馈（R_iso + Cf）”结构在高频处绕开电容极点恢复相位裕度。',
        severity: 'critical',
      },
      {
        title: '单电源供电时将接地作为输入共模起点，触发输入交越或饱和钳位',
        mistake:
          '单电源 +5V 供电的普通运放（非单电源/轨到轨输入），要求输出 0V 时输入处于 0V 共模电平，导致输入差分级截止并发生“相位反转（Phase Inversion）”输出直接跳到 +5V。',
        solution:
          '单电源零附近采样必须选用标注“Input Range Includes Ground / RRIO”的运放（如 LM358/OPA376），且注意实际输出低电平在吸电流下仍可达数十至数百 mV，必要时加微弱负偏置（如 LM7705）。',
        severity: 'warning',
      },
      {
        title: '精密运放电源直接接入未滤波的 DCDC 开关轨',
        mistake:
          '轻信手册首页 110 dB PSRR，将 +5V Buck 输出直接供电给高增益前置放大器，忽略了 500 kHz 开关频率下 PSRR 已跌至 25 dB，输出混入数十毫伏开关纹波。',
        solution:
          '模拟供电轨先经过磁珠+π型 RC/LC 滤波或低噪声 LDO 稳压后再接入运放电源脚，并紧贴引脚布放高频退耦电容。',
        severity: 'warning',
      },
    ],
    linkedLab: {
      labId: 'calc',
      calcTab: 'divider',
      preset: { r1: 10000, r2: 1000, vin: 3.3 },
      label: '进入运放反馈分压与偏置计算器',
      description: '配合 E24 标准电阻序列快速核算反馈网络比值、分压误差与偏置基准。',
    },
    flashcards: [
      {
        id: 'fc-s2-opn-1',
        nodeId: 's2-opamp-nonideal',
        stageId: 'stage-2',
        category: 'formula',
        front: '某电压反馈运放接成增益为 10 倍的反相放大器（Rf=90 kΩ, Rg=10 kΩ），输入失调电压 Vos=1 mV，GBW=10 MHz。求输出直流失调误差和信号增益与噪声增益分别是多少？',
        back: '信号增益为 -9（若 Rf=100k, Rg=10k 为 -10）；噪声增益为 1 + Rf/Rg = 10。输入失调电压被“噪声增益”放大，导致输出误差为 10 × 1 mV = 10 mV；闭环 -3 dB 带宽为 10 MHz / 10 = 1 MHz。',
        formulaLatex: String.raw`G_{\mathrm{noise}} = 1 + \frac{R_f}{R_g}, \qquad f_{-3\mathrm{dB}} \approx \frac{\mathrm{GBW}}{G_{\mathrm{noise}}}`,
      },
      {
        id: 'fc-s2-opn-2',
        nodeId: 's2-opamp-nonideal',
        stageId: 'stage-2',
        category: 'concept',
        front: '为什么有些 BJT 输入型精密运放在同相端对地要串联电阻 R_bal = Rf || Rg，而 CMOS 运放通常不需要？',
        back: 'BJT 运放输入偏置电流 Ib 较大（几十 nA），流经反馈网络会产生不对称失调电压；加入 R_bal = Rf || Rg 使同相与反相输入端直流源阻抗相等，可将 Ib 转化为共模误差相互抵消（只剩微小的 Ios）。CMOS 运放 Ib 仅 pA 级，压降可忽略，加 R_bal 反而会白白引入额外的 4kTR 热噪声。',
      },
      {
        id: 'fc-s2-opn-3',
        nodeId: 's2-opamp-nonideal',
        stageId: 'stage-2',
        category: 'waveform',
        front: '用示波器观察运放输出正弦波时，发现频率一高、幅值一大，正弦波就变成了斜边平直的“三角波”，这是什么参数触及上限？',
        back: '触及了运放的压摆率（Slew Rate, SR）极限，称为压摆率诱导失真。当 2π · f · Vp > SR 时，内部补偿电容充电电流饱和，输出只能以恒定斜率 SR 线性爬坡。',
        formulaLatex: String.raw`\mathrm{SR}_{\mathrm{req}} = 2\pi f V_p`,
      },
    ],
  },
  {
    id: 's2-opamp-topo',
    stageId: 'stage-2',
    order: 2,
    title: '经典运放拓扑：差分、TIA 跨阻与仪表放大器',
    subtitle: '反相/同相/跟随 · 差分电阻失配 CMRR · 光电 TIA 稳定性与 Cf 补偿 · 三运放 INA 与菱形共模图',
    difficulty: 4,
    estimatedMinutes: 55,
    prerequisites: ['s2-opamp-nonideal'],
    tags: ['差分放大', 'TIA跨阻', '仪表放大器INA', '钻石图DiamondPlot', '相位补偿'],
    intuition:
      '分立四电阻差分放大器像一架靠手工配平的精密天平，只要左右两臂阻值偏差 1%，共模抑制比瞬间从无限大暴跌到不足 40 dB；而光电跨阻放大器（TIA）则是把电流脉冲直接倒进运放虚地的“漏斗”，但传感器自带的寄生结电容会在反馈环里偷偷埋下一个延时炸弹，非得在反馈电阻头上并一颗小电容 Cf 来救场。',
    principles: [
      {
        heading: '1. 反相/同相/跟随器的阻抗特性与四电阻差分放大器的 CMRR 陷阱',
        body: '电压跟随器（G=1）与同相放大器拥有极高输入阻抗，但输入共模电压直接等于信号电压，受限于运放自身 CMRR 与共模输入范围；反相放大器输入端锁定在虚地电位（几乎无共模失真），但输入阻抗等于输入电阻 R1。四电阻分立差分放大器虽可抑制共模信号，却存在两大软肋：(1) 输入阻抗低且正负端不等；(2) 整体共模抑制比 CMRR_sys 不仅取决于运放芯片本身的 CMRR_op，更被外围 4 颗电阻的匹配精度死死锁住！即便用了 120 dB 的顶级运放，只要外围匹配电阻使用 ±1% 普通电阻，在 G=1 时系统实际最差 CMRR 仅剩约 34 dB（共模抑制能力缩水数万倍）。',
        keyPoints: [
          '电流检测（High-Side Current Sense）等存在数十伏共模跳变的场景，分立差分放大器必须使用 ±0.01% 匹配电阻网络（如 LT5400）或集成专用电流检测/差分放大器。',
          '反相放大器对输入信号源来说负载阻抗就是 R_g，设计微弱信号采集时必须确保 R_g 远大于传感器内阻（或前级先加缓冲跟随）。',
          '高增益放大（如 1000 倍）切忌单级强行放大，会导致带宽缩水至 GBW/1000 且自激风险增大，宜分为两级（如 31.6×31.6）串联。',
        ],
      },
      {
        heading: '2. 跨阻放大器（TIA）：光电二极管寄生电容与反馈零点补偿 Cf',
        body: '光电二极管（PD）、雪崩光电管（APD）或光敏电流传感器输出微安甚至纳安级光电流 I_pd，跨阻放大器（TIA）利用运放虚地将 I_pd 线性转换为电压 V_out = -I_pd · R_f。然而 PD 具有几十到几百 pF 的结电容 C_d（叠加运放输入电容 C_cm + C_diff 构成总输入电容 C_in）。该 C_in 与反馈电阻 R_f 在反相端形成一个高频衰减极点 f_p = 1/(2π·R_f·C_in)，使得反馈网络 β(f) 在高频段产生 -90° 相移；叠加运放自身的 -90° 主极点相移后，总相移逼近 -180°（相位裕度归零），TIA 必然发生剧烈高频振铃或自激！工程解法是在 R_f 两端并联一个皮法级补偿电容 C_f，引入一个超前零点来恢复 45°~65° 的相位裕度。',
        keyPoints: [
          'C_f 过小会导致脉冲阶跃过冲与自激振荡；C_f 过大则会不必要地压缩闭环有效信号带宽 f_-3dB = 1/(2π·Rf·Cf)。',
          '精密飞安/皮安级 TIA 的反相输入引脚走线必须在 PCB 上用低阻抗缓冲电位做“保护环（Guard Ring）”包围，隔绝阻焊层表面漏电流，甚至采用“空气飞线/铁氟龙绝缘柱”。',
          '利用逆向偏压（Reverse Bias）加在光电二极管阴极，可减小耗尽层结电容 C_d，从而在同样稳定性下换取更高的 TIA 带宽。',
        ],
      },
      {
        heading: '3. 三运放仪表放大器（INA）与共模菱形图（Vcm-Vout Diamond Plot）',
        body: '工业电桥（应变片、PT100、医疗心电 ECG）需要极高输入阻抗与超高 CMRR，标准拓扑是“三运放仪表放大器（INA）”：前级由两个同相连接的输入缓冲运放（A1/A2）共挂一颗外部增益电阻 R_G 组成，只对差模信号放大 G1 = 1 + 2R1/R_G，而对共模信号保持单位增益（不放大共模）；后级是一个激光修调集成的四电阻差分放大器（A3），专门剥离共模并保留差模。选择和使用集成 INA（如 INA128/AD8421）时，最容易踩的坑是内部节点饱和：即使输出 V_out 看起来还在电源轨内，前级 A1 或 A2 的输出电位（Vcm ± G·Vdiff/2）可能早已撞上内部电源轨！厂商手册用“输入共模 vs 输出摆幅六边形/菱形图（Diamond Plot）”给出完整不饱和区域。',
        keyPoints: [
          '单电阻 R_G 即可调节整颗 INA 的增益，且前置两级匹配抵抗了共模电压，使得系统在低频下轻松实现 >100 dB CMRR。',
          '使用单电源（如 0~5V）驱动三运放 INA 处理 0V 附近微弱差模信号时，必须通过 REF 引脚施加精确直流偏置（如 Vref = 2.5V），并时刻查阅 Vcm vs Vout 菱形图防止内部前级运放饱和。',
          'INA 输入端必须有直流通路到地（Input Bias Return Path）！接浮空电容耦合或热电偶时需在两输入端对地各加一只 MΩ 级偏置回流电阻，否则输入端会被 Ib 充电顶死到电源轨。',
        ],
        table: {
          headers: ['拓扑结构', '输入阻抗', '共模抑制关键依赖', '核心优势', '典型高频/直流限制'],
          rows: [
            ['反相放大器', '低（等于 R_g）', '输入端虚地，无共模摆动', '零共模失真、可做多路求和', '输入阻抗低，噪声增益高于信号增益'],
            ['同相放大器', '极高（>10^9 Ω）', '运放自身 CMRR', '不加载前级高阻源', '全输入共模摆幅引入非线性；增益不能 <1'],
            ['四电阻差分放大器', '中低（R 决定且不等）', '外围四颗电阻阻值匹配度', '可处理高于电源轨的共模电压', '1% 电阻会导致 CMRR 跌落至 ~34 dB'],
            ['跨阻放大器 (TIA)', '极低（虚地电流井）', '极低偏置电流 Ib 与 PCB 漏电', '高线性度将光电流转电压', 'PD 结电容 Cin 极易诱发震荡，必须精准匹配 Cf'],
            ['三运放仪表放大器 (INA)', '极高（平衡差分）', '片内激光修调电阻（>100 dB）', '单电阻调增益、高 CMRR/高阻抗', '注意内部第一级饱和限制（查阅 Diamond Plot）'],
          ],
        },
      },
    ],
    formulas: [
      {
        name: '四电阻差分放大器因电阻失配导致的系统 CMRR 上限',
        latex: String.raw`\mathrm{CMRR}_{\mathrm{res}} \approx \frac{1 + G_{\mathrm{diff}}}{4 \cdot \varepsilon_R}, \qquad \mathrm{CMRR}_{\mathrm{dB}} = 20\log_{10}\left(\mathrm{CMRR}_{\mathrm{res}}\right)`,
        variables: [
          { symbol: 'G_{\\mathrm{diff}}', meaning: '差分放大器的闭环差分增益（Rf / Rg）', unit: 'V/V' },
          { symbol: '\\varepsilon_R', meaning: '单个电阻相对标称值的最大容差（如 1% 取 0.01）', unit: '无量纲' },
        ],
        note: '在 Gdiff=1、使用 1% 电阻（ε=0.01）最坏情况，CMRR ≈ 2 / 0.04 = 50（仅 34 dB！）；改用 0.1% 电阻则升至 54 dB。',
      },
      {
        name: 'TIA 跨阻放大器稳定补偿电容 Cf 与最大带宽（Butterworth 45°~65° 相位裕度）',
        latex: String.raw`C_f \approx \sqrt{\frac{C_{\mathrm{in}}}{2\pi \cdot R_f \cdot \mathrm{GBW}}}, \qquad f_{-3\mathrm{dB}} \approx \sqrt{\frac{\mathrm{GBW}}{2\pi \cdot R_f \cdot C_{\mathrm{in}}}}`,
        variables: [
          { symbol: 'C_f', meaning: '并联在反馈电阻 Rf 两端的最优补偿电容', unit: 'F' },
          { symbol: 'C_{\\mathrm{in}}', meaning: 'PD 结电容 + 运放共模/差模输入电容 + 杂散电容总和', unit: 'F' },
          { symbol: 'R_f', meaning: '跨阻反馈电阻', unit: 'Ω' },
          { symbol: '\\mathrm{GBW}', meaning: '运放单位增益带宽积', unit: 'Hz' },
        ],
        note: '该经典公式给出约 45° 相位裕度（轻微过冲）；若要完全无过冲（65° 裕度），可将 Cf 乘以 ~1.41 倍。',
      },
      {
        name: '三运放仪表放大器增益与 REF 偏置方程',
        latex: String.raw`V_{\mathrm{out}} = \left(1 + \frac{2 R_1}{R_G}\right) \left(V_{\mathrm{IN+}} - V_{\mathrm{IN-}}\right) + V_{\mathrm{REF}}`,
        variables: [
          { symbol: 'R_1', meaning: 'INA 芯片内部固定的前置反馈电阻（如 AD8421 为 4.95 kΩ）', unit: 'Ω' },
          { symbol: 'R_G', meaning: '用户外接的增益设定电阻（需低温漂薄膜电阻）', unit: 'Ω' },
          { symbol: 'V_{\\mathrm{REF}}', meaning: '参考引脚电压（必须由低内阻缓冲器驱动，严禁用高阻分压直连！）', unit: 'V' },
        ],
        note: 'V_REF 引脚串联电阻会破坏芯片内部匹配电阻比例，直接摧毁 INA 的 CMRR！',
      },
    ],
    diagram: {
      type: 's2-opamp-topo',
      title: 'TIA 跨阻波特图相位补偿与三运放 INA 共模菱形图（Diamond Plot）',
      caption:
        '左：TIA 环路中 1/β 因 Cin 上升与 Aol 相交过陡引发振荡，加入 Cf 拉平高频 1/β 恢复相位裕度；右：INA 在不同 Vref 下的 Vcm-Vout 内部防饱和菱形安全窗。',
    },
    pitfalls: [
      {
        title: '用两颗 10 kΩ 电阻分压直接连到仪表放大器 REF 引脚抬升偏置',
        mistake:
          '单电源系统需要将 INA 输出抬升至 2.5V，直接在 REF 引脚接两颗 10 kΩ 分压自 5V 电源，结果分压等效内阻 5 kΩ 串入内部 20 kΩ 匹配网络，导致 CMRR 暴跌且增益严重偏差。',
        solution:
          'REF 引脚的源阻抗必须接近 0 Ω（通常要求 < 1~2 Ω），务必先经过一颗单位增益运放缓冲输出后再接入 REF 引脚，或直接接低内阻电压基准源。',
        severity: 'critical',
      },
      {
        title: '热电偶或交流耦合输入仪表放大器未提供直流偏置回流路径',
        mistake:
          '在 INA 差分输入端串联隔直电容，或连接悬空的热电偶而不对地接电阻，运放输入级几十 nA/pA 的偏置电流 Ib 无处泄放，几秒内就把输入端充电顶死到电源轨，输出彻底锁死。',
        solution:
          '在 INA 两个输入端分别通过一对高阻值匹配电阻（如 100 kΩ ~ 1 MΩ）接到模拟地或参考共模电位，提供 Ib 直流泄放路径。',
        severity: 'critical',
      },
      {
        title: 'TIA 反馈电阻 Rf 上未预留补偿电容 Cf 焊盘，或 Rf 值取太大未做防漏电防护',
        mistake:
          '用 1 MΩ 跨阻放大纳安光电流，设计时忘了并联 Cf，上电后输出产生 2 MHz 正弦自激振荡；或者焊完板子没洗干净助焊剂，漏电比光电流还大。',
        solution:
          '所有 TIA 电路原理图上必须在 Rf 两端强制并联 Cf（哪怕预留 0402 焊盘按公式计算 1~10 pF）；高阻输入端周边走 Guard Ring 保护环并在焊接后超声波彻底清洗。',
        severity: 'warning',
      },
      {
        title: '忽略三运放 INA 内部第一级的 Vcm vs Vout 菱形图边界',
        mistake:
          '使用单电源 5V 供电的经典三运放 INA（Vref=2.5V），输入共模只有 0.2V（仍在器件手册允许共模范围内），放大 100 倍输出看似只需 3.5V，但实际上第一级负半臂内部已被推向负轨饱和削波。',
        solution:
          '使用 ADI/TI 官方 Diamond Plot 工具或查阅手册的 Vcm vs Vout 多边形曲线校核在给定电源、Vref、增益和共模电压下内部节点是否饱和。',
        severity: 'warning',
      },
    ],
    linkedLab: {
      labId: 'calc',
      calcTab: 'divider',
      preset: { r1: 10000, r2: 10000, vin: 5 },
      label: '进入电阻分压与阻抗匹配计算器',
      description: '校验差分网络与分压偏置阻值容差对共模抑制与直流基准的边界影响。',
    },
    flashcards: [
      {
        id: 'fc-s2-opt-1',
        nodeId: 's2-opamp-topo',
        stageId: 'stage-2',
        category: 'formula',
        front: '用一片 CMRR高达 120 dB 的运放搭配 4 颗 ±1% 普通电阻搭成 G=1 的差分放大器，系统实际最差 CMRR 会降到多少 dB？',
        back: '约 34 dB（抑制比仅 50 倍）！电阻失配主导了共模转差模的误差，因此高共模抑制差分场合必须用 ≤0.01% 集成匹配电阻阵列或单片 INA。',
        formulaLatex: String.raw`\mathrm{CMRR}_{\mathrm{min}} \approx \frac{1 + G_{\mathrm{diff}}}{4 \varepsilon_R} = \frac{2}{0.04} = 50 \;(34\,\mathrm{dB})`,
      },
      {
        id: 'fc-s2-opt-2',
        nodeId: 's2-opamp-topo',
        stageId: 'stage-2',
        category: 'concept',
        front: '跨阻放大器（TIA）为什么极易自激振荡？反馈电阻 Rf 两端并联小电容 Cf 起什么作用？',
        back: '光电二极管结电容 Cd 与运放输入电容 Cin 和 Rf 在反相端形成极点，导致反馈网络相位滞后 90°，叠加运放主极点形成 180° 相移而自激。并联 Cf 引入超前零点补偿相位滞后，将相位裕度拉回 45°~65° 稳定区间。',
      },
      {
        id: 'fc-s2-opt-3',
        nodeId: 's2-opamp-topo',
        stageId: 'stage-2',
        category: 'selection',
        front: '使用三运放仪表放大器（INA）时，为什么不能用电阻分压直接给 REF 引脚供电？而且交流耦合时输入端必须接偏置电阻？',
        back: '1) REF 引脚串入的分压等效内阻会破坏芯片内部精密激光修调电阻的对称比例，直接摧毁 CMRR；必须用低内阻运放缓冲器驱动 REF。2) 隔直电容阻断了运放输入偏置电流 Ib 的直流回路，若不加对地偏置电阻，Ib 会把输入电容充电顶死到电源轨。',
      },
    ],
  },
  {
    id: 's2-active-filter',
    stageId: 'stage-2',
    order: 3,
    title: '有源滤波器：二阶响应类型、Q 值与 Sallen-Key/MFB 设计',
    subtitle: '一阶 vs 二阶 · Q 与阻尼 ζ · Butterworth/Chebyshev/Bessel · Sallen-Key vs MFB · GBW 准则',
    difficulty: 4,
    estimatedMinutes: 50,
    prerequisites: ['s2-opamp-topo', 's1-capacitor'],
    tags: ['Butterworth', 'Chebyshev', 'Bessel', 'Sallen-Key', 'MFB滤波'],
    intuition:
      '如果把一阶 RC 滤波比作温和的减速斜坡（-20 dB/dec），二阶有源滤波器就是带有弹性阻尼的悬挂减震器：Q 值（品质因数）决定减震的软硬——Bessel 阻尼恰当（Q=0.577）过减速带绝不弹跳，脉冲波形完美保真；Butterworth（Q=0.707）追求通带极度平坦；而 Chebyshev（Q>1）则牺牲通带平坦换取悬崖般的陡峭阻带滚降。',
    principles: [
      {
        heading: '1. 一阶 vs 二阶传递函数、品质因数 Q 与阻尼比 ζ',
        body: '一阶 RC 无源/有源滤波器每十倍频程仅提供 -20 dB 衰减，很多时候无法有效抑制接近信号带宽的高频噪声或工频混叠。二阶有源滤波器通过运放正反馈（或反相多路反馈）在复平面上配置共轭复极点，实现 -40 dB/dec 的陡峭滚降，必要时还能级联成 4 阶（-80 dB/dec）、6 阶高阶滤波器。核心参数是自然谐振频率 ω0（或截止频率 fc）与品质因数 Q = 1 / (2ζ)：当 Q < 0.5（ζ > 1）为过阻尼，无峰但过渡带极缓；当 Q > 0.707（ζ < 0.707）时通带边缘出现谐振尖峰且阶跃响应产生过冲振铃。',
        keyPoints: [
          '级联高阶滤波器时，各二阶节应按照“Q 值由小到大”的顺序排列（先低 Q 后高 Q），以防高 Q 节先产生峰化削波饱和。',
          '高 Q 值（如 Q > 5）滤波器对电阻电容容差极度敏感，电容 2% 偏差即可导致中心频率和增益峰偏离失控。',
          '滤波电容必须选用 C0G/NP0 或薄膜电容，严禁 X7R/X5R。',
        ],
      },
      {
        heading: '2. Butterworth vs Chebyshev vs Bessel 三大逼近家族对比',
        body: '不同应用场景对幅频陡峭度与时域相移失真的诉求截然不同：Butterworth（巴特沃斯，二阶 Q = 1/√2 ≈ 0.707）追求“通带最大平坦（Maximally Flat）”，通带内无波纹，-3 dB 处开始以 -40 dB/dec 滚降，是通用抗混叠滤波默认首选；Chebyshev（切比雪夫，Q > 0.707）允许通带内存在等波纹起伏（如 0.5 dB 或 1 dB Ripple），换取截止频率附近极快的滚降陡度，代价是通带边缘群延迟剧烈畸变、阶跃振铃严重；Bessel（贝塞尔，二阶 Q = 1/√3 ≈ 0.577）则追求通带内“最大平坦群延迟（线性相位）”，不同频率分量延时一致，脉冲/方波几乎零过冲、无振铃，但过渡带滚降最慢。',
        keyPoints: [
          '采集时域脉冲、超声波回波或数字通信眼图（要求群延迟恒定、零过冲），必须选用 Bessel 滤波器。',
          '频域分析（FFT 频谱仪）对抗通带波纹和陡峭阻带隔离时，Chebyshev 能显著降低所需阶数；但若测直流/低频精准幅值（如传感器直流测量），Chebyshev 通带波纹会直接引入增益误差。',
          '高阶滤波器的总 Q 值极点分布可在通用滤波器表或 TI FilterPro / ADI Filter Wizard 中直接查表获取。',
        ],
        table: {
          headers: ['逼近类型', '二阶 Q 值', '通带幅度平坦度', '过渡带滚降陡度', '群延迟 / 阶跃过冲', '典型适用领域'],
          rows: [
            ['Bessel (贝塞尔)', '0.577 (ζ=0.866)', '无波纹，通带末端略早缓降', '较缓', '线性相位 / 过冲 < 1% (最佳)', '方波脉冲整形、雷达/超声时域测量、DAC 重建'],
            ['Butterworth (巴特沃斯)', '0.707 (ζ=0.707)', '通带最大平坦（无波纹）', '中等（标准 -40 dB/dec）', '轻微过冲 (~4.3%)', '通用 ADC 抗混叠滤波、音频与工业传感信号调理'],
            ['Chebyshev (切比雪夫 1 dB)', '0.957 (ζ=0.522)', '存在等波纹（如 0.5 / 1 dB）', '陡峭（同阶滚降最快）', '群延迟失真大 / 过冲 > 15%', '纯频域通信信道分离、强邻道干扰抑制（不关心时域波形）'],
          ],
        },
      },
      {
        heading: '3. Sallen-Key 与 MFB 拓扑优劣及 GBW ≥ 100·Q·fc 硬约束',
        body: '二阶有源滤波最主流的两大单运放拓扑是 Sallen-Key（压控电压源，同相结构）与 MFB（多路反馈，反相结构）。Sallen-Key 结构简单、可设为纯单位增益（G=1）缓冲且对高输入阻抗友好，但有一个致命隐藏缺陷：在远高于截止频率 fc 的极高频段，运放开环输出阻抗升高失去控制力，高频噪声会直接穿过反馈电容 C1 顺着有限输出阻抗馈通到输出端（Feedthrough），导致高频阻带衰减在 MHz 处触底反弹！MFB 拓扑将运放接成反相积分器型结构，虚地对高频具有更好的隔离度且反相输入共模为零，高 Q 值下元件灵敏度更低且无高频直通，适合高频抗混叠及高 Q 应用。不论哪种拓扑，为保证运放非理想极点不破坏滤波器设计极点，一般需满足工程硬规则：GBW ≥ 100 · Q · fc（至少 50~100 倍）。',
        keyPoints: [
          'Sallen-Key 高频馈通（Stopband Feedthrough）常在几十 MHz 使衰减恶化至 -30 dB 甚至反弹，工程上通常在 Sallen-Key 前方再加一级小 RC 无源低通作为射频预滤波！',
          'MFB 拓扑天然将信号反相（-180°），若系统不能接受反相需额外反相或偶次级联，且其输出可同时兼顾滤波与放大增益。',
          '计算滤波器噪声时，注意高 Q 滤波器在截止频率 fc 附近的噪声增益也会出现峰化，需选用低噪声运放。',
        ],
      },
    ],
    formulas: [
      {
        name: '标准二阶低通滤波器传递函数',
        latex: String.raw`H(s) = \frac{K \cdot \omega_0^2}{s^2 + \frac{\omega_0}{Q} s + \omega_0^2} = \frac{K \cdot \omega_0^2}{s^2 + 2\zeta\omega_0 s + \omega_0^2}`,
        variables: [
          { symbol: 'K', meaning: '直流低频通带增益', unit: 'V/V' },
          { symbol: '\\omega_0 = 2\\pi f_0', meaning: '特征角频率', unit: 'rad/s' },
          { symbol: 'Q', meaning: '品质因数（Q = 1 / (2ζ)）', unit: '无量纲' },
          { symbol: '\\zeta', meaning: '阻尼比', unit: '无量纲' },
        ],
      },
      {
        name: '单位增益 Sallen-Key 低通（等阻 R1=R2=R）设计公式',
        latex: String.raw`f_0 = \frac{1}{2\pi R \sqrt{C_1 C_2}}, \qquad Q = \frac{1}{2}\sqrt{\frac{C_1}{C_2}} \quad (K=1,\; R_1=R_2=R)`,
        variables: [
          { symbol: 'f_0', meaning: '自然特征频率（对 Butterworth 等效于 -3 dB 截止频率）', unit: 'Hz' },
          { symbol: 'C_1', meaning: '接入运放输出端反馈的电容', unit: 'F' },
          { symbol: 'C_2', meaning: '运放同相输入端对地的电容', unit: 'F' },
        ],
        note: '对于 Butterworth (Q=0.707)，直接令 C1 = 2·C2 即可得到优雅的标准比值！',
      },
      {
        name: '有源滤波器运放最低增益带宽积工程准绳',
        latex: String.raw`\mathrm{GBW} \ge 100 \cdot Q \cdot f_c \cdot \max(1, |K|)`,
        variables: [
          { symbol: '\\mathrm{GBW}', meaning: '所选运放的增益带宽积', unit: 'Hz' },
          { symbol: 'Q', meaning: '该二阶滤波节的品质因数', unit: '无量纲' },
          { symbol: 'f_c', meaning: '滤波器截止频率', unit: 'Hz' },
          { symbol: 'K', meaning: '滤波器通带增益', unit: 'V/V' },
        ],
        note: '若 GBW 不足，运放自身相移会直接推高滤波器的有效 Q 值并向下拉低实际截止频率 fc。',
      },
    ],
    diagram: {
      type: 's2-active-filter',
      title: '三大二阶滤波器幅频/阶跃响应对比与 Sallen-Key 高频馈通现象',
      caption:
        '左：Bessel、Butterworth、Chebyshev 的幅频滚降及阶跃过冲对比；右：Sallen-Key 电容 C1 在高频因运放输出阻抗升高导致的阻带衰减触底反弹。',
    },
    pitfalls: [
      {
        title: '高阻带要求单用 Sallen-Key 抗混叠滤波，未防高频馈通',
        mistake:
          '用 1 MHz GBW 运放搭了个 fc = 10 kHz 的 Sallen-Key 二阶低通给 100 kSPS ADC 做抗混叠，以为在 1 MHz 处有 -80 dB 抑制；实测 1 MHz 处运放开环输出阻抗已高达数百欧姆，高频信号经 C1 直接穿过，抑制率跌回 -20 dB 导致严重混叠。',
        solution:
          '在 Sallen-Key 前端先加一节小截止频率（如 5·fc）的无源 RC 低通滤波消除射频馈通，或直接改用 MFB 反相多路反馈拓扑。',
        severity: 'critical',
      },
      {
        title: '忽略运放 GBW ≥ 100·Q·fc 准则，导致实测滤波器峰化失真',
        mistake:
          '用 GBW = 1 MHz 的运放去搭建 fc = 50 kHz、Q = 2 的 Chebyshev 滤波器（按公式需 GBW ≥ 10 MHz），结果运放引入额外相移使实际 Q 值暴增到 4 以上，截止频率下移且通带出现 +6 dB 尖峰甚至自激。',
        solution:
          '严格核算每节 GBW ≥ 100·Q·fc（至少不低于 50 倍）；高频高 Q 滤波器务必换用高速宽带运放。',
        severity: 'critical',
      },
      {
        title: '用 X7R 陶瓷电容与 5% 碳膜电阻搭建多阶 Chebyshev 高 Q 滤波',
        mistake:
          'Q = 4 的滤波器电容选了 10% 容差的 X7R，实际板上电容随偏压和温度飘移了 15%，导致各节极点彻底错位，通带出现不可预测的巨大峰谷。',
        solution:
          '有源滤波器核心电容一律选用 ±1%~±5% 的 C0G/NP0 电容或聚苯硫醚薄膜电容，配合 ±0.1%~±1% 薄膜电阻。',
        severity: 'warning',
      },
      {
        title: '多阶滤波器级联将高 Q 节放在第一级引发大信号中间级削波',
        mistake:
          '将 Q=5 的高 Q 二阶节置于输入首级，后面跟 Q=0.6 的低 Q 节。虽然总响应正确，但 fc 附近输入较大信号时第一级内部先放大了 Q 倍直接顶到电源轨削波失真。',
        solution:
          '多级滤波器级联遵循“先低 Q（或低增益）、后高 Q（或高增益）”的排布原则，先压制高频峰化能量，保护每一级动态范围。',
        severity: 'tip',
      },
    ],
    linkedLab: {
      labId: 'rc-rlc',
      preset: { mode: 'rlc-lp', r: 1000, l: 10e-3, c: 100e-9 },
      label: '进入二阶谐振与阻尼比实验室',
      description: '调节阻尼与 Q 值参数，体验欠阻尼（Chebyshev 类）、临界/平缓（Butterworth/Bessel 类）的波特图与阶跃过冲变化。',
    },
    flashcards: [
      {
        id: 'fc-s2-flt-1',
        nodeId: 's2-active-filter',
        stageId: 'stage-2',
        category: 'selection',
        front: '面对“方波/脉冲时域波形保真”与“频域陡峭抗混叠隔离”两种需求，分别应选哪种逼近滤波器？',
        back: '脉冲时域保真选 Bessel（贝塞尔，Q=0.577，通带内线性相位、群延迟恒定、阶跃几乎无过冲）；频域陡峭隔离选 Chebyshev（切比雪夫，牺牲通带等波纹和相移换取最陡滚降）或高阶 Butterworth（通带平坦折中）。',
      },
      {
        id: 'fc-s2-flt-2',
        nodeId: 's2-active-filter',
        stageId: 'stage-2',
        category: 'concept',
        front: 'Sallen-Key 低通滤波器在远高于截止频率的高频阻带（如数 MHz）经常出现衰减恶化反弹，物理原因是什么？如何低成本解决？',
        back: '原因：在高频段运放开环增益降得很低、输出阻抗飙升，失去了将输出端钳在交流地的能力，高频噪声直接经由反馈电容 C1 和运放输出内阻串扰到输出端（高频馈通）。解法：在 Sallen-Key 前面串联一节高频无源 RC 低通预滤波，或改用 MFB 拓扑。',
      },
      {
        id: 'fc-s2-flt-3',
        nodeId: 's2-active-filter',
        stageId: 'stage-2',
        category: 'formula',
        front: '设计 fc = 20 kHz、Q = 2 的二阶带通或低通有源滤波器（通带增益 K=1），依据工程准绳所选运放的 GBW 至少应达到多少？',
        back: '至少需要 100 × 2 × 20 kHz = 4 MHz 的增益带宽积，以防运放自身高频相移污染滤波器极点位置与 Q 值。',
        formulaLatex: String.raw`\mathrm{GBW} \ge 100 \cdot Q \cdot f_c = 100 \times 2 \times 20\,\mathrm{kHz} = 4\,\mathrm{MHz}`,
      },
    ],
  },
  {
    id: 's2-adc-sampling',
    stageId: 'stage-2',
    order: 4,
    title: 'ADC 采样、混叠折叠与 SAR 电荷回踢驱动设计',
    subtitle: 'Nyquist 采样与混叠折叠 · 量化噪声与 ENOB · SAR 电荷回踢 RC 蓄水池 · 孔径抖动 SNR',
    difficulty: 4,
    estimatedMinutes: 55,
    prerequisites: ['s2-active-filter'],
    tags: ['Nyquist混叠', 'ENOB', 'SAR电荷回踢', 'RC电荷蓄水池', '孔径抖动'],
    intuition:
      '采样就像夜晚用频闪灯看旋转的车轮：灯闪得不够快（fs < 2·fmax），高速正转的轮辐在人眼看来就像在缓慢倒转（高频混叠折叠进基带）；而 SAR ADC 内部则像一只每次开关都要瞬间张嘴吞水（给采样电容 Csh 充电）的小猛兽——若前方运放反应慢，必须紧贴 ADC 引脚放一颗 10~20 倍大的 C_ext 电容充当“随身水壶”（电荷蓄水池）防止采样瞬间电压塌陷。',
    principles: [
      {
        heading: '1. 奈奎斯特采样定理与混叠（Aliasing）频谱折叠数学',
        body: '奈奎斯特-香农采样定理要求采样频率 fs 严格大于信号最高有效频率带宽的 2 倍（fs > 2·f_max）。任何高于奈奎斯特频率（fs/2）的信号分量或宽带热噪声都不会凭空消失，而是以 fs 的整数倍为中心像折纸一样“折叠（Fold）”回第一奈奎斯特区 [0, fs/2] 内，与真实基带信号彻底混在一起无法用数字滤波消除！因此 ADC 前端必须部署模拟抗混叠滤波器（AAF），确保在 fs/2（或系统采样率减去信号带外首频 fs - f_sig）处将无用高频干扰衰减到低于 ADC 1 LSB 量化噪底之下。',
        keyPoints: [
          '混叠折叠频率计算：若输入频率 f_in 落在第 k 个奈奎斯特区，其折叠后的表观数字频率 f_alias = |f_in - n·fs|（取最接近的整数 n 使结果落在 [0, fs/2]）。',
          '过采样（Oversampling）不仅能提高 3 dB/倍频程的动态信噪比，更能极大放宽模拟抗混叠滤波器的过渡带陡度要求（从高阶降至一二阶）。',
          '注意宽带运放自身输出噪声同样会被采样折叠进基带，AAF 滤波必须紧接在驱动级与 ADC 之间！',
        ],
      },
      {
        heading: '2. 量化噪声、理想信噪比 SNR、SINAD 与有效位数 ENOB',
        body: '即使不存在任何模拟噪声与非线性，N 位理想 ADC 将连续模拟量圆整为离散台阶时必然引入均方根值为 q / √12 的量化误差（假设信号均匀分布于各量化台阶）。推导出满量程正弦波下的理论极限信噪比 SNR = 6.02·N + 1.76 dB（如理想 12 位 ADC 为 74 dB，16 位为 98.1 dB）。真实 ADC 还包含热噪声与谐波失真（THD），数据手册用信纳比 SINAD（Signal-to-Noise-and-Distortion）全面衡量两者，并通过反推得到实际工程含金量更高的有效位数 ENOB = (SINAD - 1.76) / 6.02。此外，高频采样下采样时钟边沿的随机时间不确定性（孔径抖动 t_j）会将斜率信号变为电压误差，当频率够高时时钟抖动会超越量化噪声成为 SNR 的绝对天花板！',
        keyPoints: [
          '很多标称 16-bit（甚至 24-bit）的 MCU 片内 SAR ADC，在全带宽下实际 ENOB 往往只有 10.5~12.5 bits，选型核心看 SINAD/ENOB 而非营销位数。',
          '高分辨率高采样率信号链（如 10 MSPS、16-bit 采集 5 MHz 信号）中，时钟晶振必须采用低飞秒级抖动（<100 fs）专用时钟源，严禁直接用普通 MCU PLL 分频驱动高速 ADC 时钟。',
          '理解直流指标（INL 积分非线性、DNL 微分非线性、失调/增益误差）与交流指标（SNR、THD、SFDR 无杂散动态范围）各自针对的应用场景。',
        ],
        table: {
          headers: ['ADC 架构', '典型分辨率', '典型采样率', '核心物理特点', '前端驱动与抗混叠要求'],
          rows: [
            ['SAR (逐次逼近型)', '10 ~ 20 bit', '100 kSPS ~ 10 MSPS', '无流水线延迟、功耗正比于采样率、精度均衡', '极怕电荷回踢，必须设计 RC 蓄水池 + 宽带驱动运放'],
            ['Delta-Sigma (Σ-Δ)', '16 ~ 32 bit', '10 SPS ~ 1 MSPS', '极高过采样 + 噪声整形，极低带内噪声', '模拟抗混叠极简（一阶 RC 即可），但阶跃建立时间慢（多通道切换慎用）'],
            ['Pipeline (流水线)', '8 ~ 16 bit', '10 MSPS ~ 3 GSPS', '多级并行转换速度极快，存在多周期延迟', '常需全差分高速放大器/巴伦驱动，时钟孔径抖动极其敏感'],
          ],
        },
      },
      {
        heading: '3. SAR ADC 电荷回踢（Charge Kickback）与 RC 电荷蓄水池设计',
        body: 'SAR ADC 内部采样保持开关在采集窗口（Acquisition Time, t_acq）开启瞬间，内部采样电容 C_sh（通常 2~50 pF，可能还残留着上次转换的电压或共模电荷）突然直接挂到输入引脚上，瞬间从外部索取陡峭脉冲电流，在输入线上砸出一个毫秒/纳秒级的电压深坑——这就是“电荷回踢（Charge Kickback）”。若前端直接由高阻抗传感器或慢速普通运放驱动，在 t_acq 结束开关断开时电压根本来不及恢复到 1/2 LSB 精度以内，导致严重的非线性失真与串扰！工程标准解法是在驱动运放输出与 ADC 输入脚之间放置一颗“电荷蓄水池电容 C_ext（常取 10·C_sh ~ 20·C_sh，C0G 材质）”和一只串联阻尼电阻 R_ext（5~50 Ω）：开关开启瞬间由近在咫尺的 C_ext 瞬间供给全部电荷将电压跌落限制在可恢复范围内，同时 R_ext 将运放输出级与大容性负载 C_ext 隔离开保证运放不振荡，并在余下 t_acq 时间内完成 τ = R_ext·C_ext 对 C_ext 的精确充电回稳（需达到 N+1 位建立精度）。',
        keyPoints: [
          '切勿忽略多路复用器（MUX）切换通道时的最坏建立场景：从 +FS 满偏瞬间切到 -FS 满偏，需要 ≥ ln(2^(N+1)) ≈ 0.693·(N+1) 个 RC 时间常数来建立至 0.5 LSB 内！',
          '为确保 R_ext 与 C_ext 能按期回稳，驱动运放自身带宽需足够支撑 τ 常数（典型经验：GBW ≥ 4~10 倍 1/(2π·R_ext·C_ext)），并选用 C0G 电容消除压电电压失真。',
          '若外部采样率极低（如每秒仅采 10 次电池电压）想省掉运放直接用大电阻分压采样，可在 ADC 引脚对地并一颗远大于 2^N · C_sh 的 C0G 电容（如 100 nF），靠大电容在两次采样之间慢慢补足电量，确保每次吞水跌落 < 0.5 LSB！',
        ],
      },
    ],
    formulas: [
      {
        name: '奈奎斯特混叠折叠频率计算',
        latex: String.raw`f_{\mathrm{alias}} = \left| f_{\mathrm{in}} - k \cdot f_s \right|, \quad k = \mathrm{round}\left(\frac{f_{\mathrm{in}}}{f_s}\right)`,
        variables: [
          { symbol: 'f_{\\mathrm{alias}}', meaning: '混叠进第一奈奎斯特区 [0, fs/2] 的虚假表观频率', unit: 'Hz' },
          { symbol: 'f_{\\mathrm{in}}', meaning: '实际输入的带外高频信号或干扰频率', unit: 'Hz' },
          { symbol: 'f_s', meaning: 'ADC 采样频率', unit: 'Hz' },
        ],
        note: '例如 fs = 100 kHz 时，输入的 110 kHz 干扰会在频谱中伪装成 10 kHz 信号。',
      },
      {
        name: '理想量化信噪比 SNR 与有效位数 ENOB',
        latex: String.raw`\mathrm{SNR}_{\mathrm{ideal}} = 6.02 N + 1.76\;(\mathrm{dB}), \qquad \mathrm{ENOB} = \frac{\mathrm{SINAD} - 1.76}{6.02}`,
        variables: [
          { symbol: 'N', meaning: 'ADC 标称分辨率位数', unit: 'bit' },
          { symbol: '\\mathrm{SINAD}', meaning: '实测信纳比（包含噪声与全部谐波失真）', unit: 'dB' },
          { symbol: '\\mathrm{ENOB}', meaning: '有效分辨率位数', unit: 'bit' },
        ],
      },
      {
        name: '采样时钟孔径抖动（Aperture Jitter）SNR 天花板',
        latex: String.raw`\mathrm{SNR}_{\mathrm{jitter}} = -20\log_{10}\left( 2\pi f_{\mathrm{in}} t_j \right)`,
        variables: [
          { symbol: '\\mathrm{SNR}_{\\mathrm{jitter}}', meaning: '仅由采样时钟抖动限制的最大可能信噪比', unit: 'dB' },
          { symbol: 'f_{\\mathrm{in}}', meaning: '满摆幅模拟输入信号频率', unit: 'Hz' },
          { symbol: 't_j', meaning: '系统总 RMS 孔径抖动（时钟抖动与 ADC 孔径抖动均方根）', unit: 's' },
        ],
        note: '采集 10 MHz 信号若要保住 74 dB（12-bit 级别），总抖动必须小于 3.1 ps！',
      },
      {
        name: 'SAR ADC RC 电荷蓄水池建立时间常数约束',
        latex: String.raw`t_{\mathrm{acq}} \ge (N + 1)\ln(2) \cdot R_{\mathrm{ext}} C_{\mathrm{ext}} \approx 0.693 (N + 1) \cdot R_{\mathrm{ext}} C_{\mathrm{ext}}`,
        variables: [
          { symbol: 't_{\\mathrm{acq}}', meaning: 'ADC 采样保持开关闭合的采集时间', unit: 's' },
          { symbol: 'N', meaning: '目标建立精度位数（如 16-bit 需约 11.8 个时间常数 τ）', unit: 'bit' },
          { symbol: 'R_{\\mathrm{ext}}, C_{\\mathrm{ext}}', meaning: 'ADC 前端阻尼隔离电阻与 C0G 电荷蓄水池电容', unit: 'Ω, F' },
        ],
        note: '工程中常选 C_ext = 10~20 × C_sh 使回踢跌落降至可微调小范围，再根据 t_acq 反推最大允许 R_ext。',
      },
    ],
    diagram: {
      type: 's2-adc-sampling',
      title: '奈奎斯特混叠折叠示意图与 SAR ADC 电荷回踢 RC 蓄水池机制',
      caption:
        '左：高于 fs/2 的带外信号经采样后按整倍 fs 折叠回基带产生混叠伪影；右：SAR 开关闭合瞬间的电压回踢深坑及 C_ext/R_ext 蓄水池恢复波形。',
    },
    pitfalls: [
      {
        title: '电阻分压采集电池电压直接进 MCU ADC，既无驱动运放也不加够 C_ext',
        mistake:
          '用两颗 100 kΩ 电阻把 12V 分压到 2V 直接连进 MCU ADC 引脚（且手册默认采样时间很短仅几百纳秒），结果 C_sh 吸电瞬间在 50 kΩ 内阻上拉出巨大压降，采样读数比万用表低 20% 且多通道间严重串扰。',
        solution:
          '低频分压直连方案必须减小电阻或紧贴 ADC 引脚并联足够大的 C0G 电容（C_ext ≥ 2^(N+1) · C_sh，如 12-bit 4pF 至少选 ≥33~100 nF），并延长软件 ADC 采样周期（Sampling Cycles）；高采样率则必须加运放 + 精确计算的 RC 蓄水池。',
        severity: 'critical',
      },
      {
        title: '用高精度 16-bit ADC 却没放前端抗混叠滤波，误把开关噪声当低频信号',
        mistake:
          '传感器前方只有直流放大，未做低通滤波直接送入 10 kSPS ADC。环境中的 10.05 kHz 电机 PWM 干扰或 99.9 kHz DCDC 纹波全部混叠成 50 Hz 和 100 Hz 的逼真“低频振荡”，数字滤波根本滤不掉。',
        solution:
          '在 ADC 前端必须配置有效模拟抗混叠滤波（AAF），保证高于 fs/2（或 fs - f_bw）的干扰被压低至 ADC 噪底以下。',
        severity: 'critical',
      },
      {
        title: '多路复用器（MUX）高速轮询切换却没留够单通道建立时间',
        mistake:
          '16 通道 1 MSPS 系统按 1 μs 轮流切换通道，忽略了通道 1 在 +5V、通道 2 在 0V 时，每次切换都相当于 5V 满量程阶跃，前端 C_ext 和抗混叠滤波大电容根本来不及在几百 ns 内充满到 16-bit 精度，造成严重的“幽灵串扰（Ghosting）”。',
        solution:
          '将大时间常数滤波电容放在 MUX 前级各自通道，MUX 与 ADC 之间采用极宽带驱动器 + 小时间常数 RC 蓄水池（在 t_acq 内能完成 12τ 建立），或降低软件切换速率/插入哑采样丢弃首帧。',
        severity: 'warning',
      },
      {
        title: '直接拿 MCU 通用定时器或普通晶振分频作为高速高频 ADC 采样时钟',
        mistake:
          '用 14-bit ADC 采集中频 20 MHz 信号，用普通 MCU PWM 输出（抖动 ~50 ps）当采样时钟，结果理论 SNR_jitter = -20log(2π×20M×50p) ≈ 44 dB（等效仅 7 bit 精度！），浪费了昂贵的 14-bit ADC。',
        solution:
          '高速高频直接中频采样必须使用专用超低相位噪声晶振或时钟分配器直接就近输入 ADC CLK 引脚，避免经过 MCU/FPGA 内部长 PLL 布线。',
        severity: 'warning',
      },
    ],
    linkedLab: {
      labId: 'rc-rlc',
      preset: { mode: 'rc-lp', r: 100, c: 10e-9 },
      label: '进入 RC 建立时间与抗混叠计算器',
      description: '观察 RC 电荷蓄水池的瞬态阶跃建立（N·τ）与抗混叠低通截止频率权衡。',
    },
    flashcards: [
      {
        id: 'fc-s2-adc-1',
        nodeId: 's2-adc-sampling',
        stageId: 'stage-2',
        category: 'formula',
        front: '采样率 fs = 100 kSPS 的 ADC，若前端抗混叠不够充分，混入了一个 135 kHz 的高频干扰信号，在 FFT 频谱中它会折叠出现在多少 kHz 的位置？',
        back: '出现在 35 kHz（|135 - 1×100| = 35 kHz）。且一旦采样完成，数字域无法区分它是真实的 35 kHz 信号还是 135 kHz 的混叠幽灵。',
        formulaLatex: String.raw`f_{\mathrm{alias}} = |135 - 1 \times 100|\,\mathrm{kHz} = 35\,\mathrm{kHz}`,
      },
      {
        id: 'fc-s2-adc-2',
        nodeId: 's2-adc-sampling',
        stageId: 'stage-2',
        category: 'concept',
        front: 'SAR ADC 前端为什么要放一组“小电阻 R_ext + 电容 C_ext（10~20倍 C_sh）”，而不是只放电容或直接连运放？',
        back: '1) C_ext 作为紧贴 ADC 引脚的电荷蓄水池，在采样开关瞬间直接向 C_sh 吐出电荷，防止输入电压剧烈跌落失真；2) R_ext 将大容性负载 C_ext 与运放输出级隔离开来，防止运放因容性负载失稳自激；3) 两者在采样期内提供可控的充电恢复通道。',
      },
      {
        id: 'fc-s2-adc-3',
        nodeId: 's2-adc-sampling',
        stageId: 'stage-2',
        category: 'formula',
        front: '某 16-bit ADC 实测 SINAD 为 86 dB，它的实际有效位数 ENOB 是多少？相比理想 16-bit 损失了多少位？',
        back: 'ENOB = (86 - 1.76) / 6.02 ≈ 14.0 bit。相比理想 16-bit 损失了 2 个有效位（即最低 2 位主要淹没在热噪声与失真中）。',
        formulaLatex: String.raw`\mathrm{ENOB} = \frac{86 - 1.76}{6.02} \approx 14.0\,\mathrm{bits}`,
      },
    ],
  },
  {
    id: 's2-vref-noise',
    stageId: 'stage-2',
    order: 5,
    title: '电压基准（Vref）与模拟信号链全链路噪声预算',
    subtitle: 'Bandgap vs Buried Zener · 温漂/老化/1/f 噪声 · 热噪声/散粒噪声/闪烁噪声 · RSS 总噪声 vs ADC LSB',
    difficulty: 5,
    estimatedMinutes: 60,
    prerequisites: ['s2-adc-sampling', 's1-diode'],
    tags: ['Bandgap基准', '埋层齐纳', '热噪声4kTR', '1/f拐点', 'RSS噪声预算'],
    intuition:
      '电压基准 Vref 是整个采集系统的“米尺”——米尺自身若随温度热胀冷缩（ppm/°C）或微观抖动（1/f 噪声），再高精度的 ADC 也会测不准。而整条信号链上的电阻热噪声、运放白噪声与基准噪声互不相关，像一队各自乱走的醉汉，总偏差不是直接相加，而是遵循均方根（RSS）平方和开根号，工程目标是把总模拟噪底稳稳压在 ADC 1 LSB 以下！',
    principles: [
      {
        heading: '1. Bandgap（带隙）vs Buried Zener（埋层齐纳）与并联/串联拓扑',
        body: '半导体电压基准主要分为两大流派：带隙基准（Bandgap）巧妙将具有负温度系数的 PN 结压降 Vbe（约 -2 mV/°C）与正温度系数的热电压差 ΔVbe（∝ kT/q）按权重相加，在约 1.22V 处实现一阶零温漂（如经典 TL431、REF5025）；特点是工作电压低（适合 1.8V~5V 系统）、功耗极低、成本低，但低频 1/f 噪声与长期老化漂移（几十 ppm/√khr）相对较大。埋层齐纳基准（Buried Zener，如 LTZ1000、LM399、ADR1000）将雪崩击穿区埋入硅片深层以摆脱表面晶格缺陷捕获效应，具有极其惊人的超低噪声（<1 μVp-p）与极高长期稳定性（<2 ppm/yr），但击穿电压高（通常需 >7V 供电）且功耗大。拓扑上，串联型（Series，3端类 LDO）静态功耗低、带载稳压精度高；并联型（Shunt，2端类齐纳）只需配合限流电阻，容易实现负压基准或极宽输入高压兼容。',
        keyPoints: [
          '温度系数通常按“盒式法（Box Method）”测定，20 ppm/°C 的基准在 50°C 温升下会产生 1000 ppm = 0.1% 满量程误差，这相当于 16-bit 系统里的 65 个 LSB！',
          '基准芯片焊在 PCB 上时的回流焊热应力与主板机械弯曲会导致不可逆的初始精度偏移（Solder Shift）与加速漂移，计量级电路甚至会在基准芯片四周开“U 型应力隔离槽（Stress Relief Slots）”。',
          '注意高分辨率 SAR ADC 转换瞬间会向 Vref 引脚抽取高频瞬态脉冲电流，Vref 输出端必须严格按手册放置低 ESR 旁路储能电容（如 10 μF + 100 nF），且确认该基准驱动运放能稳定带容性负载！',
        ],
        table: {
          headers: ['基准类型/工艺', '最低供电要求', '典型温漂 (ppm/°C)', '0.1~10 Hz 低频噪声', '核心优势与典型代表'],
          rows: [
            ['低成本并联 Bandgap (TL431)', '≥ 2.5V (需阴极 ≥1mA)', '30 ~ 100', '高 (~10~30 μVp-p)', '成本极低、极易构建隔离电源反馈与宽压负基准'],
            ['精密串联 Bandgap (REF50xx/ADR45xx)', 'Vout + 0.2~0.5V', '1 ~ 5', '低 (1.2 ~ 3 μVp-p)', '低压低功耗高精度标杆，直接适配 16~24 bit ADC'],
            ['XFET / 浮栅参考 (ADR43x / ISL21090)', 'Vout + 1~2V', '1 ~ 3', '极低 (~1~3 μVp-p)', '比常规 Bandgap 更低长期漂移与更小热滞回'],
            ['埋层齐纳 Buried Zener (LM399/LTZ1000)', '≥ 9V ~ 15V', '0.05 ~ 1 (含恒温槽)', '极致低 (<1.2 μVp-p)', '国家计量基准与 6位半/8位半台式万用表核心'],
          ],
        },
      },
      {
        heading: '2. 电路三大内在噪声物理本质：热噪声、散粒噪声与 1/f 闪烁噪声',
        body: '模拟电路的底噪不可通过屏蔽消除，根源在于三大基础物理噪声：(1) 热噪声（Johnson-Nyquist Noise）：导体内自由电子热运动产生，功率谱密均匀平坦（白噪声），均方根电压 e_n = √(4kTRΔf)——阻值越大、温度越高、带宽越宽，热噪声越大（25°C 下 1 kΩ 电阻噪声密度约 4.07 nV/√Hz）；(2) 散粒噪声（Shot Noise）：载流子离散地跨越 PN 结势垒导致的泊松起伏，均方根电流 i_n = √(2qI_dc·Δf)，同样呈白噪声；(3) 1/f 闪烁噪声（Flicker Noise）：半导体表面陷阱对载流子的随机捕获与释放，功率谱密度与频率成反比（1/f），在 0.1~10 Hz 超低频段主导峰峰值漂移！白噪声曲线与 1/f 斜坡的交点称为“1/f 转折频率（Corner Frequency）”，评估运放与基准时，0.1~10 Hz 的 μVp-p 值代表 1/f 噪声水平，而 1 kHz 的 nV/√Hz 代表白噪声地平线。',
        keyPoints: [
          '1 kΩ 电阻本身产生的热噪声是 4.07 nV/√Hz；若选了一颗输入噪声密度仅 1 nV/√Hz 的超贵低噪运放，却在输入端串了 100 kΩ 电阻（热噪声高达 40.7 nV/√Hz！），运放钱就彻底白花了。',
          '工程上将高斯白噪声的 RMS 值换算为峰峰值（99.7% 置信区间）通常乘以经验波峰因数 6.0 或 6.6（±3σ ~ ±3.3σ）。',
          '限制系统有效噪声带宽 ENBW（Equivalent Noise Bandwidth，一阶低通为 1.57 · f_-3dB）是压缩白噪声最直接的手段。',
        ],
      },
      {
        heading: '3. 全链路 AFE RSS 噪声预算与 ADC 1 LSB 对齐法则',
        body: '一个完整的高精度数据采集模拟前端（AFE）包含传感器电阻热噪声、前置放大器电压/电流噪声、抗混叠滤波器噪声、电压基准 Vref 噪声以及 ADC 自身量化/内部噪底。因为各个噪声源在统计上互不相关，折算到 ADC 输入端的总噪声有效值 V_n_total 不是线性相加，而是按平方和开根号（Root-Sum-Square, RSS）合成：V_n_total = √(V_n_amp² + V_n_res² + V_n_vref² + V_n_adc²)。工程黄金目标是将总均方根噪声控制在满量程所需的无噪声分辨能力之内，并算出系统的实际无噪声分辨率（Noise-Free Resolution = log2(V_FSR / (6.6 · V_n_total))）以检验是否兑现了设计指标。',
        keyPoints: [
          'RSS 合成有一个关键工程法则（Dominant Noise Rule）：若某一项噪声源只有最大噪声源的 1/3 以下，它对总 RSS 噪声的贡献不到 5%（√(1 + 0.11) ≈ 1.05），优化时应集中火力干掉第一大噪声源！',
          '基准源噪声折算到 ADC 输出的比例随输入信号接近满量程（FS）而线性放大（V_n_vref_eff = (Vin / Vref) · V_n_vref）；信号接近 0V 时，基准噪声几乎不直接叠加到输出上，此时由运放和 ADC 本底主导。',
          '多通道高分辨率系统中，在 Vref 输出端增加 RC 低通 + 低噪缓冲器（如 10 Ω + 100 μF 压低宽带噪声至几 Hz 截止），可将基准对宽带 SNR 的拖累彻底归零。',
        ],
      },
    ],
    formulas: [
      {
        name: '电阻热噪声（Johnson-Nyquist）电压与有效噪声带宽',
        latex: String.raw`e_{n,R} = \sqrt{4 k_B T R}, \qquad V_{n,\mathrm{rms}} = e_n \sqrt{\mathrm{ENBW}}, \qquad \mathrm{ENBW}_{1\mathrm{st}} = \frac{\pi}{2} f_{-3\mathrm{dB}} \approx 1.57 f_{-3\mathrm{dB}}`,
        variables: [
          { symbol: 'e_{n,R}', meaning: '电阻电压噪声频谱密度（25°C 时 1 kΩ ≈ 4.07 nV/√Hz）', unit: 'V/√Hz' },
          { symbol: 'k_B', meaning: '玻尔兹曼常数（1.380649 × 10^-23）', unit: 'J/K' },
          { symbol: 'T', meaning: '绝对温度（298.15 K @ 25°C）', unit: 'K' },
          { symbol: '\\mathrm{ENBW}', meaning: '等效噪声带宽（二阶 Butterworth 为 1.11·fc）', unit: 'Hz' },
        ],
      },
      {
        name: '电流散粒噪声（Shot Noise）与高斯峰峰值换算',
        latex: String.raw`i_{n,\mathrm{shot}} = \sqrt{2 q I_{\mathrm{DC}}}, \qquad V_{n,\mathrm{pp}}(99.7\%) \approx 6.6 \cdot V_{n,\mathrm{rms}}`,
        variables: [
          { symbol: 'i_{n,\\mathrm{shot}}', meaning: '直流电流引起的散粒噪声电流密度', unit: 'A/√Hz' },
          { symbol: 'q', meaning: '元电荷量（1.602 × 10^-19）', unit: 'C' },
          { symbol: 'I_{\\mathrm{DC}}', meaning: '流过 PN 结的直流平均电流', unit: 'A' },
          { symbol: 'V_{n,\\mathrm{pp}}', meaning: '6.6σ 置信度下工程等效峰-峰值噪声', unit: 'Vpp' },
        ],
      },
      {
        name: '信号链总噪声 RSS 合成与无噪声分辨率估算',
        latex: String.raw`V_{n,\mathrm{total}} = \sqrt{V_{n,\mathrm{AFE}}^2 + \left(\frac{V_{\mathrm{in}}}{V_{\mathrm{ref}}} V_{n,\mathrm{ref}}\right)^2 + V_{n,\mathrm{ADC}}^2}, \qquad N_{\mathrm{free}} = \log_2\left(\frac{V_{\mathrm{FSR}}}{6.6 \cdot V_{n,\mathrm{total}}}\right)`,
        variables: [
          { symbol: 'V_{n,\\mathrm{total}}', meaning: '折算至 ADC 输入端的总均方根噪声', unit: 'Vrms' },
          { symbol: 'V_{n,\\mathrm{AFE}}', meaning: '前端传感器电阻 + 运放折算至输出的总滤波后噪声', unit: 'Vrms' },
          { symbol: 'V_{n,\\mathrm{ref}}', meaning: '参考电压源的带内总积分均方根噪声', unit: 'Vrms' },
          { symbol: 'N_{\\mathrm{free}}', meaning: '无噪声码闪烁的有效分辨率位数（Noise-Free Bits）', unit: 'bit' },
        ],
        note: '工程上通常追求 6.6 · V_n_total ≤ 1 LSB（或 V_n_total < 0.3 LSB）以获得完全无跳码的稳定读数。',
      },
    ],
    diagram: {
      type: 's2-vref-noise',
      title: '模拟器件噪声频谱（1/f 拐点与白噪声地平线）及全链路 RSS 噪声预算流',
      caption:
        '左：1/f 低频噪声斜坡与 4kTR 白噪声平线交汇成 1/f Corner；右：传感器、运放、基准源与 ADC 噪声经 ENBW 限制后汇入 RSS 预算对标 1 LSB。',
    },
    pitfalls: [
      {
        title: '选用 1 nV/√Hz 昂贵低噪运放，却串联了 50 kΩ 高阻分压反馈网络',
        mistake:
          '工程师花高价选了一颗 1 nV/√Hz 的超低噪声运放，但为了省功耗把分压和反馈电阻全用 50 kΩ~100 kΩ 级，结果单颗电阻 40 nV/√Hz 的热噪声把系统总噪声拉高了 40 倍，超低噪运放形同虚设。',
        solution:
          '低噪声运放必须搭配低阻值反馈网络（通常数百欧姆到数千欧姆，保证电阻自身 √(4kTR) 低于运放输入噪声 e_n），同时核查运放电流噪声 i_n · R_eq 不能反超电压噪声。',
        severity: 'critical',
      },
      {
        title: '给 SAR ADC 的 Vref 直接串一颗 100 Ω 电阻“滤波”而不加缓冲运放',
        mistake:
          '想用 100 Ω + 10 μF RC 低通滤除 Bandgap 基准的高频噪声，直接接进 16-bit SAR ADC 的 REF 引脚。ADC 每次转换时抽取的瞬态电流在 100 Ω 电阻上产生微伏到毫伏级平均压降，随采样率变化出现严重的线性度恶化（DNL 丢码）！',
        solution:
          'SAR ADC 的参考引脚只能由低输出阻抗宽带基准缓冲运放 + 紧贴引脚的低 ESR 大储能电容（如 10~47 μF）直接驱动，RC 低通必须放在缓冲运放的同相输入端之前！',
        severity: 'critical',
      },
      {
        title: '只比较运放或基准的 1 kHz 白噪声，忽略 0.1~10 Hz 低频 1/f 闪烁噪声',
        mistake:
          '设计 10 SPS 的电子秤或慢速热电偶采集，看见某通用运放 1 kHz 噪声仅 8 nV/√Hz 就直接采用，忽略了其 1/f 转折频率高达 200 Hz，在 0.1~10 Hz 频段内输出像波浪一样缓慢漂移数个微伏（折合数十个 LSB 跳码）。',
        solution:
          '低频精密直流/慢变采集务必检查 0.1~10 Hz 峰峰值噪声指标，并优先采用无 1/f 噪声的零漂移斩波运放及低噪声基准（或用斩波调制/交流激励剔除低频 1/f）。',
        severity: 'warning',
      },
      {
        title: '高精密电压基准紧邻大功耗 DCDC 或放在 PCB 螺丝孔/折弯受力区',
        mistake:
          '花了重金买 2 ppm/°C 的精密基准芯片，却紧挨着 90°C 的大功率 MOSFET 和板边螺钉安装孔，热梯度热电偶效应与螺丝拧紧产生的 PCB 机械应力直接把基准输出拉偏 0.08%（800 ppm）。',
        solution:
          '精密基准应布置在板卡热分布最均匀的独立低功率区，远离发热功率器件与安装孔，必要时在基准三面铣出 U 型防应力隔离槽，并注意单面焊盘对称布局消除热电势（Seebeck 效应）。',
        severity: 'warning',
      },
    ],
    linkedLab: {
      labId: 'calc',
      calcTab: 'db',
      preset: { ratio: 1000, mode: 'voltage' },
      label: '进入 dB、动态范围与 ENOB 换算计算器',
      description: '快速换算信噪比 dB 标度、电压衰减倍数与系统噪声分辨率对应关系。',
    },
    flashcards: [
      {
        id: 'fc-s2-vrf-1',
        nodeId: 's2-vref-noise',
        stageId: 'stage-2',
        category: 'formula',
        front: '常温 25°C 下，1 kΩ 电阻的热噪声电压频谱密度是多少？若将电阻增大到 100 kΩ，热噪声密度变为多少倍？',
        back: '1 kΩ 约 4.07 nV/√Hz；增大 100 倍阻值到 100 kΩ，因热噪声正比于 √R，噪声密度变为 √100 = 10 倍，即约 40.7 nV/√Hz。',
        formulaLatex: String.raw`e_{n,R} = \sqrt{4 k_B T R} \approx 4.07 \times \sqrt{R\,(\mathrm{k}\Omega)}\;\mathrm{nV}/\sqrt{\mathrm{Hz}}`,
      },
      {
        id: 'fc-s2-vrf-2',
        nodeId: 's2-vref-noise',
        stageId: 'stage-2',
        category: 'concept',
        front: '工程上做模拟信号链（AFE）RSS 总噪声预算时，为什么常说“抓大放小（1/3 法则）”？',
        back: '因为不相关噪声源按平方和开根号（RSS）合成。若某噪声源只有主导最大噪声源的 1/3，其平方仅占 (1/3)² = 1/9 ≈ 11%，开根号后仅让总噪声微增 √(1.11) ≈ 5.4%，几乎可忽略；优化成本应全部集中到第一大噪声源。',
        formulaLatex: String.raw`V_{n,\mathrm{total}} = \sqrt{V_{n1}^2 + V_{n2}^2 + \cdots}`,
      },
      {
        id: 'fc-s2-vrf-3',
        nodeId: 's2-vref-noise',
        stageId: 'stage-2',
        category: 'selection',
        front: 'Bandgap 带隙基准与 Buried Zener 埋层齐纳基准各有什么典型工程特征与适用范围？',
        back: 'Bandgap 可工作于低电压（1.8~5V）、低功耗、成本可控，主流精密型号可达 1~5 ppm/°C，适合绝大多数 12~24 位嵌入式精密采集；Buried Zener 需较高供电电压（通常 >9V）且功耗较大，但拥有极致低的 1/f 噪声（<1.2 μVp-p）与极佳年老化稳定性（<2 ppm/yr），专用于计量级仪表。',
      },
      {
        id: 'fc-s2-vrf-4',
        nodeId: 's2-vref-noise',
        stageId: 'stage-2',
        category: 'concept',
        front: '为什么高分辨率 SAR ADC 的参考输入端（Vref）前如果用了 RC 低通降噪滤波器，必须加一颗运放缓冲器再进 ADC？',
        back: 'SAR ADC 每次逐次逼近比较时都会通过内部电容 DAC 向 Vref 引脚抽取纳秒级脉冲电荷。若中间隔着滤波电阻 R，脉冲平均电流会在 R 上造成压降且电容无法在微秒内精准建立，导致丢码与严重失真；加运放缓冲+近端储能大电容才能提供低阻抗硬参考轨。',
      },
    ],
  },
];
