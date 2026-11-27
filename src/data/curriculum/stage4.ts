import { KnowledgeNode, StageMeta } from '../../types';

export const STAGE_4_META: StageMeta = {
  id: 'stage-4',
  code: 'L4',
  title: '数字接口、MCU 最小系统与防护',
  subtitle: '供电复位时钟树、总线物理层与ESD防护',
  description:
    '打通嵌入式硬件系统的生命线与对外边界：从 MCU 最小系统的供电时序、多级退耦、复位监控与皮尔斯晶振负阻裕量，到电平转换、UART/I2C/SPI/RS-485 总线物理层时序与端接，最终构建符合 IEC 61000-4-2 标准的 TVS 瞬态防护体系。',
  color: '#8B5CF6',
  nodeIds: [
    's4-mcu-min',
    's4-level-pull',
    's4-uart-i2c',
    's4-spi-diff',
    's4-esd-tvs',
  ],
};

export const STAGE_4_NODES: KnowledgeNode[] = [
  {
    id: 's4-mcu-min',
    stageId: 'stage-4',
    order: 1,
    title: 'MCU 最小系统：供电、复位、时钟与调试',
    subtitle: 'VDD/VDDA 退耦树 · POR/BOR 监控 · 皮尔斯晶振负阻 · BOOT/SWD',
    difficulty: 3,
    estimatedMinutes: 40,
    prerequisites: ['s3-ldo', 's1-capacitor'],
    tags: ['最小系统', '退耦网络', '复位监控', '皮尔斯晶振', 'SWD调试'],
    intuition:
      'MCU 就像一座精密运转的微型城市：多组电源引脚是必须按时序通电的电网，100nF 与 10μF 退耦电容分别充当街边蓄水池与区域水塔以平抑内核开关瞬态压降；复位芯片如同守门调度员，确保电压稳定达标后才放行总线；而晶振与皮尔斯电路则是全城的心跳节拍器，唯有匹配电容与负阻裕量充足，数字逻辑才不会在起振边缘失步宕机。',
    principles: [
      {
        heading: '1. VDD/VDDA/VBAT 供电域隔离、上电时序与多级退耦',
        body: '现代 MCU 通常划分数字核/IO 域（VDD/VDDIO）、模拟与 PLL 域（VDDA/VREF+）及备份域（VBAT）。高频 CMOS 门翻转在 ns 级抽取脉冲电流，要求每对 VDD/VSS 引脚紧贴放置 100 nF 低 ESL 陶瓷电容（如 0402 X7R/X5R），并在电源入口配 4.7~10 μF 储能电容，形成宽频段低阻抗供电平面（PDN）。VDDA 应通过磁珠（如 120 Ω @ 100 MHz）或 10 Ω 电阻从主 VDD 滤波引出，并单独配 1 μF + 100 nF 电容抑制数字开关毛刺串入 ADC 与锁相环；同时必须遵守芯片手册对 VDD 与 VDDA 上电/掉电压差（典型 ≤ 0.3 V）的约束，防止内部 ESD 钳位二极管正向导通触发闩锁。',
        keyPoints: [
          '退耦电容必须“先过电容焊盘，再进 MCU 引脚”，严禁将退耦电容支路拉出长细走线或置于背面绕远路。',
          '若使用 VBAT 纽扣电池供电，应确认芯片内部是否集成切换开关；外部供电掉电时 VDDA 不得悬空或倒灌。',
          '磁珠串联在 VDDA 支路时，应校核 DC 电流下的饱和特性及磁珠与退耦电容形成的 LC 谐振峰（必要时串 1~2 Ω 阻尼或选低 Q 值磁珠）。',
        ],
      },
      {
        heading: '2. 复位电路演进：简易 RC 延迟 vs 电压监控芯片（POR/BOR）',
        body: '上电瞬间晶振尚未稳定且电源爬升斜率不定，NRST 引脚必须在 VDD 达标后保持足够长的低电平（通常数毫秒至数十毫秒）。传统 10 kΩ + 100 nF 的 RC 复位网络成本低，但存在三大盲区：电源缓升时电容同步充电导致有效复位脉宽缩水、瞬态跌落（Brown-out）掉电又未完全归零时无法可靠重新复位、以及温度与容差带来的阈值漂移。工业级与高可靠性系统应依赖 MCU 内部 BOR（欠压复位）或外置精密电压监控 IC（如 TPS3823/MAX809），当 VDD 低于精准阈值（如 2.93 V ±1.5%）时立即强制拉低复位并锁定 140~200 ms 释放延时。',
        keyPoints: [
          '手动复位按键并联在 100 nF 电容两端时，必须串联 100~330 Ω 小电阻限流，防止按键按下瞬间电容大电流放电烧蚀触点并产生地弹。',
          '若外接精密复位芯片，需注意其输出结构为推挽还是开漏：调试器（ST-Link/J-Link）需要强下拉 NRST，因此复位 IC 优选开漏输出或串联隔离电阻。',
          '高速工业设备若出现低温冷启动死机，常见根因是 RC 复位脉宽在 VDD 慢斜坡上电时不足以等待 HSE 晶振起振。',
        ],
        table: {
          headers: ['复位方案', '阈值精度', '掉电/跌落保护 (BOR)', '缓升斜坡适应性', '典型 BOM 成本与适用场景'],
          rows: [
            ['外部 RC 阻容 (10kΩ+100nF)', '极差（受 MCU VIH 离散度影响 ±30%）', '无（短暂跌落电容来不及放完）', '差（电源慢升时复位脉宽消失）', '极低，仅限内部已使能 POR/BOR 的消费类补强'],
            ['RC + 反向放电二极管', '差（仍受 VIH 漂移限制）', '弱（仅加快完全掉电放电速度）', '差（未解决慢斜坡问题）', '极低，改善快速重复上下电残留电荷问题'],
            ['MCU 内置 POR/BOR', '中等（±3% ~ ±5%）', '有（可配置多档 BOR 阈值）', '好（硬阈值比较器触发）', '零外围成本，通用嵌入式首选（注意确认出厂默认是否开启）'],
            ['外置电压监控 IC (Supervisor)', '极高（±1% ~ ±2%）', '强（带迟滞与固定 140~200ms 延迟）', '极好（严格等待电压过线才计时）', '中低，工业控制/汽车/医疗及带外部看门狗系统必选'],
          ],
        },
      },
      {
        heading: '3. 皮尔斯晶振匹配电容、负阻裕量与 BOOT/SWD 引脚规范',
        body: 'MCU 内部反相放大器与外部石英晶体、两颗负载电容 C1/C2 及反馈/限流电阻构成皮尔斯（Pierce）振荡器。晶体标称的负载电容 CL 是晶体两端对外看到的等效串联电容：CL = (C1·C2)/(C1+C2) + Cstray，其中 Cstray 包含 PCB 走线与 MCU 引脚寄生电容（典型 3~5 pF）。起振可靠性取决于环路负阻 |-R| 与晶体等效串联电阻 ESR 的比值，工程上要求振荡裕量（Gain Margin）|-R| > 5·ESR；同时需校核激励功率（Drive Level）防止高频小封装（如 2016/1612）音叉晶体过驱老化或碎裂。调试与启动配置方面，BOOT0 应通过 10 kΩ 下拉电阻确定默认从主 Flash 启动，SWDIO/SWCLK 保留测试点与规范上下拉（SWDIO 上拉、SWCLK 下拉防悬空误触发）。',
        keyPoints: [
          '例如某 8 MHz 晶体标称 CL = 12 pF，估算 Cstray = 4 pF，则 C1 = C2 = 2×(12 - 4) = 16 pF（工程取标准值 15 pF）。',
          '测量负阻的方法：在晶体支路临时串联一颗可变电阻 R_add，测得起振临界停止时的电阻值，则 |-R| ≈ R_add + ESR，须大于 5·ESR。',
          '32.768 kHz LSE 音叉晶振激励功率极限通常仅 0.5~1 μW 且 ESR 高达 50~90 kΩ，PCB 必须包地隔离且严禁在其下方走高速数字线。',
        ],
      },
    ],
    formulas: [
      {
        name: 'RC 复位上电延迟时间',
        latex: String.raw`t_{\mathrm{rst}} = -R \cdot C \ln\left(1 - \frac{V_{\mathrm{th}}}{V_{\mathrm{DD}}}\right)`,
        variables: [
          { symbol: 't_{rst}', meaning: '电容充电达到复位释放阈值的时间', unit: 's' },
          { symbol: 'R', meaning: '上拉电阻阻值', unit: 'Ω' },
          { symbol: 'C', meaning: '复位对地电容容值', unit: 'F' },
          { symbol: 'V_{th}', meaning: 'MCU NRST 引脚高电平识别阈值 VIH', unit: 'V' },
          { symbol: 'V_{DD}', meaning: '数字供电电压', unit: 'V' },
        ],
        note: '当 Vth = 0.632·VDD 时，t_rst = τ = RC；若按 CMOS 常见 VIH = 0.7·VDD 计算，t_rst ≈ 1.204·RC（10 kΩ + 100 nF 约 1.2 ms）。',
      },
      {
        name: '皮尔斯晶振负载电容匹配公式',
        latex: String.raw`C_L = \frac{C_1 \cdot C_2}{C_1 + C_2} + C_{\mathrm{stray}} \quad \Longrightarrow \quad C_1 = C_2 = 2\,(C_L - C_{\mathrm{stray}})`,
        variables: [
          { symbol: 'C_L', meaning: '晶振规格书规定的标称负载电容', unit: 'pF' },
          { symbol: 'C_1, C_2', meaning: '外部匹配电容（通常取相等值）', unit: 'pF' },
          { symbol: 'C_{stray}', meaning: 'PCB 走线与 MCU 引脚总寄生电容（通常 3~5 pF）', unit: 'pF' },
        ],
        note: '切勿把规格书的 CL 直接当成 C1、C2 焊上去！直接焊 CL 会使总负载电容减半，导致频率明显偏高且负阻变化。',
      },
      {
        name: '晶振起振负阻裕量与驱动功耗',
        latex: String.raw`\frac{|-R|}{\mathrm{ESR}} \ge 5, \qquad P_D = I_{\mathrm{xtal,rms}}^2 \cdot \mathrm{ESR}`,
        variables: [
          { symbol: '|-R|', meaning: '皮尔斯振荡电路提供的等效负阻绝对值', unit: 'Ω' },
          { symbol: 'ESR', meaning: '石英晶体谐振时的等效串联电阻', unit: 'Ω' },
          { symbol: 'P_D', meaning: '晶体实际消耗的激励功率（需低于手册 Max Drive Level）', unit: 'W' },
          { symbol: 'I_{xtal,rms}', meaning: '流过晶体支路的有效值电流', unit: 'A' },
        ],
        note: '当激励功率超标时，可在 OSC_OUT 端串联阻尼电阻 R_ext（典型几十至数百欧姆）限幅，但需同步复测负阻裕量。',
      },
    ],
    diagram: {
      type: 's4-mcu-min',
      title: 'MCU 最小系统核心架构与皮尔斯晶振拓扑',
      caption: '展示 VDD/VDDA 磁珠隔离退耦树、开漏电压监控复位与皮尔斯晶振负载电容匹配网络',
    },
    pitfalls: [
      {
        title: '把晶振手册标称 CL=12 pF 直接当成 C1=C2=12 pF 焊接',
        mistake:
          '未考虑两颗匹配电容在晶振环路中是串联关系且存在 4 pF 寄生电容，直接焊 12 pF 导致等效负载仅 10 pF，或误焊过大电容导致环路增益不足，高低温下起振失败。',
        solution:
          '严格套用 C1 = C2 = 2(CL - Cstray) 计算并选用 NP0/C0G 材质电容（温漂 < ±30 ppm/°C），在量产前实测高温/低温及最低供电电压下的负阻裕量（≥5 倍 ESR）。',
        severity: 'critical',
      },
      {
        title: 'BOOT0 引脚悬空未加下拉电阻导致偶发无法启动',
        mistake:
          '认为不使用系统串口 Bootloader 就可以把 BOOT0 悬空，结果电路板受潮或手触碰引脚时 BOOT0 感应为高电平，MCU 上电进入内部 Bootloader 死等串口指令。',
        solution:
          '所有启动模式配置引脚（BOOT0/BOOT1）必须通过 10 kΩ 电阻明确下拉或上拉到确定电平；如后期需留升级入口，可配合跳线帽或受控测试点。',
        severity: 'critical',
      },
      {
        title: 'VDDA 供电脚直接悬空或忘记接退耦电容，导致内部 ADC 与 PLL 异常',
        mistake:
          '原理图只接了数字 VDD，遗漏 VDDA/VSSA（或认为芯片内部会自动连通），导致片内 ADC 读数跳变甚至主频 PLL 无法锁定、芯片无法烧录。',
        solution:
          '即使工程中不用 ADC，也必须给 VDDA 正常供电（通常经磁珠接 VDD）并放置 100 nF + 1 μF 退耦电容，同时确保上电过程中 |VDD - VDDA| 满足数据手册限制。',
        severity: 'warning',
      },
      {
        title: '晶振下方内层或表层穿过高频信号线且未包地隔离',
        mistake:
          '为了布线方便，把 SPI 时钟或 DC-DC 开关节点走线从 32.768 kHz/8 MHz 晶振焊盘正下方穿过，开关噪声耦合进高阻皮尔斯节点导致 RTC 走时狂飙或系统随机死机。',
        solution:
          '晶振紧贴 MCU 引脚摆放，下方局部挖空内层电源/信号并铺设专用干净地皮（Guard Ring），晶体外壳金属焊盘可靠接至该局部静地后单点连主地。',
        severity: 'warning',
      },
    ],
    linkedLab: {
      labId: 'rc-rlc',
      preset: { mode: 'rc-lp', r: 10000, c: 100e-9 },
      label: '仿真 NRST 复位 RC 延迟时间常数',
      description: '观察 10kΩ + 100nF 上电复位充电阶跃曲线与时间常数 τ',
    },
    flashcards: [
      {
        id: 'fc-s4-mcu-1',
        nodeId: 's4-mcu-min',
        stageId: 'stage-4',
        category: 'formula',
        front: '若选用标称负载电容 CL = 18 pF 的无源晶振，估算 PCB 与引脚寄生电容 Cstray = 4 pF，两颗外部匹配电容 C1、C2（取相等值）应选多大？',
        back: '根据 CL = (C1·C2)/(C1+C2) + Cstray，当 C1 = C2 = C 时，C = 2×(CL - Cstray) = 2×(18 - 4) = 28 pF，工程上取最接近的标准 NP0 电容 27 pF。',
        formulaLatex: String.raw`C_1 = C_2 = 2\,(C_L - C_{\mathrm{stray}}) = 2 \times (18 - 4) = 28\,\mathrm{pF}`,
      },
      {
        id: 'fc-s4-mcu-2',
        nodeId: 's4-mcu-min',
        stageId: 'stage-4',
        category: 'concept',
        front: '为什么工业高可靠性 MCU 系统不建议仅靠“10kΩ + 100nF”的外部 RC 电路完成全部复位保护？',
        back: 'RC 复位存在三大缺陷：① 电源缓升时电容同步充电，导致有效复位低电平时间严重缩水甚至失效；② 短暂电源跌落（Brown-out）未跌至 0V 时电容来不及放电，无法触发复位使程序跑飞；③ 受 MCU 引脚 VIH 离散度与温漂影响大。应启用内置 BOR 或外置电压监控芯片。',
      },
      {
        id: 'fc-s4-mcu-3',
        nodeId: 's4-mcu-min',
        stageId: 'stage-4',
        category: 'selection',
        front: '测量皮尔斯晶振电路的振荡裕量（负阻裕量）时，工程上合格的最低标准是什么？如何实测？',
        back: '要求 |-R| ≥ 5·ESR。实测时在晶振支路串联一颗可调无感电阻，逐渐增大阻值直到电路刚好停止起振（读出临界值 R_add），则负阻 |-R| ≈ R_add + ESR。',
      },
      {
        id: 'fc-s4-mcu-4',
        nodeId: 's4-mcu-min',
        stageId: 'stage-4',
        category: 'concept',
        front: '给 MCU 放置 100 nF 退耦电容时，为什么强调电源走线“先经过电容焊盘，再进入芯片引脚”？',
        back: '退耦电容承担芯片门电路翻转瞬间的 ns 级高频电流供应。若先过芯片引脚再拉分支去电容，分支走线和过孔的寄生电感（约 1 nH/mm）会极大削弱高频旁路能力，导致芯片电源轨瞬间塌陷（Rail Collapse）。',
      },
    ],
  },
  {
    id: 's4-level-pull',
    stageId: 'stage-4',
    order: 2,
    title: '逻辑电平、上下拉与双向电平转换',
    subtitle: '噪声容限 · 推挽 vs 开漏 · 上下拉折中 · BSS138 vs 专用转换器',
    difficulty: 3,
    estimatedMinutes: 35,
    prerequisites: ['s4-mcu-min', 's1-transistor'],
    tags: ['噪声容限', '推挽/开漏', '上拉电阻', '电平转换', 'BSS138'],
    intuition:
      '数字电平接口犹如不同电压语言区的跨界对话：VIL 与 VIH 之间划出的噪声容限，就是听清“0”或“1”的安全缓冲区；推挽输出如同双臂主动推拉门板，开漏输出则像弹簧回弹加单向拉绳，只能拉低而靠上拉电阻复位；而单 NMOS 电平转换器就像单向止回阀，利用体二极管与栅源阈值自动实现双向高低压的无冲突转译。',
    principles: [
      {
        heading: '1. 数字逻辑噪声容限（VIL/VIH/VOL/VOH）与跨压直连风险',
        body: '接收端与发送端能否可靠通信，取决于高电平噪声容限 NM_H = VOH(min) - VIH(min) 与低电平噪声容限 NM_L = VIL(max) - VOL(max) 是否同时为正且留有足够抗干扰余量。常见误区是把 CMOS 器件（VIH ≈ 0.7·VDD）与 TTL 器件（VIH = 2.0 V, VIL = 0.8 V）混接：例如 5 V CMOS 器件的 VIH(min) = 3.5 V，若用 3.3 V MCU（VOH ≈ 3.1~3.3 V）直接驱动，高电平噪声容限为负值，系统极易误判或处于亚稳态；反之若 5 V 输出直接灌入无 5V-Tolerant（5V 容忍）的 3.3 V GPIO，引脚内部 ESD 钳位二极管会导通并将 5 V 灌入 3.3 V 电源轨，甚至抬高全局 VDD 烧毁外设。',
        keyPoints: [
          '查手册时必须核对测试电流条件下的 VOH/VOL（如 IOH = -4 mA 时 VOH 往往比空载跌落 0.3~0.5 V）。',
          '“5V Tolerant（FT）”引脚仅允许输入耐压 5V，其推挽输出高电平依然只有 3.3V，驱动 5V CMOS 时需确认对方 VIH 是否 ≤ 2.0 V（即 TTL 兼容输入）。',
          '对于仅单向降压（5V → 3.3V）且频率不高的数字信号，可用精密电阻分压（如 1.8 kΩ + 3.3 kΩ），但必须计入后级输入电容对上升沿的 RC 滤波。',
        ],
      },
      {
        heading: '2. 推挽输出 vs 开漏输出，以及上下拉电阻的三维权衡',
        body: '推挽输出（Push-Pull）由上管 PMOS 与下管 NMOS 交替导通，高低电平均具强驱动能力、切换快且静态功耗近零，但严禁两个推挽输出直接并联，否则一高一低会造成电源到地直接短路烧毁 IO。开漏输出（Open-Drain）省去上管，仅靠下管拉低，释放时呈现高阻态（Hi-Z），必须靠外部上拉电阻拉高；其核心优势在于支持多节点“线与”仲裁及通过将上拉电阻接到不同电源轨轻松实现升压/降压转换。上拉/下拉阻值选取是三方博弈：① 阻值过小导致低电平静态灌电流功耗剧增（I = VDD/Rp）且拉高 VOL 恶化 NM_L；② 阻值过大导致与总线寄生电容形成过大 RC 时间常数，上升沿迟缓；③ 若阻值过大（如 >100 kΩ）还会因引脚漏电流（I_leak 1~10 μA）或 PCB 表面漏电产生明显压降，使高电平跌破 VIH。',
        keyPoints: [
          '低功耗电池设备中，对长期处于低电平的开漏信号（如中断线或片选），应避免选用 1 kΩ 等强上拉电阻，以免白白消耗毫安级待机电流。',
          '在强电磁干扰工业环境中，输入端悬空靠“弱上拉”（如 MCU 内部 40 kΩ）极易耦合干扰，建议外部加 4.7~10 kΩ 强上拉并在近端配小滤波电容。',
          '开漏输出上升时间受制于外部上拉与负载电容（tr ≈ 2.2·Rp·Cload），而下降时间由下管 Rds(on) 决定（ns 级），因此波形天然呈“快降慢升”不对称特征。',
        ],
      },
      {
        heading: '3. 电平转换方案对比：BSS138 单管 vs TXB/TXS vs 方向控制芯片',
        body: '跨电压域接口（如 1.8V 传感器 ↔ 3.3V MCU ↔ 5V 外设）必须匹配拓扑与速率：经典的单 NMOS 管（如 BSS138）电路把栅极接低压侧 VDD_L，源极接低压端，漏极接高压端且两侧各挂上拉电阻。当低压端拉低时 Vgs = VDD_L > Vgs(th) 使管子导通拉低高压端；当高压端拉低时，内部体二极管先导通把源极拉低至 ~0.7 V，瞬间扩大 Vgs 使沟道完全开启将低压端拉至接近 0 V，无需方向引脚即实现双向开漏转换（适合 I2C ≤ 400 kHz~1 MHz）。对于更高速率推挽信号，自动方向感测型（TXB010x）靠内部弱保持+单稳态加速脉冲实现双向切换，但极度挑剔负载容性与外部上拉（禁止挂 >50 kΩ 以下的强上下拉电阻或长排线，否则易自激振荡）；高速 SPI/UART 工业首选带 DIR 方向引脚或固定方向的缓冲型转换器（如 SN74LVCxT245 / SN74AXC4T774），驱动力强（24~32 mA）且抗容性负载稳如磐石。',
        keyPoints: [
          'BSS138 方案的致命前提：低压侧电源 VDD_L 必须大于 MOSFET 的最大 Vgs(th) 至少 0.5~1 V，若低压侧为 1.2V/1.8V，必须选用超低阈值 NMOS（如 FDV301N/RUM002N02）。',
          'TXB0104/0108 系列内部依靠仅 4 kΩ 等效弱驱动维持稳态，严禁用于 I2C 或接外部强上下拉电阻，否则信号会被死锁在中间电平或高频震荡。',
          '双电源电平转换芯片（如 SN74AXC 系列）应重点核查是否支持“Ioff 部分掉电隔离特性”，防止一侧断电另一侧有电压时产生倒灌电流。',
        ],
        table: {
          headers: ['电平转换方案', '代表器件/结构', '方向控制', '最高典型速率', '驱动能力与关键限制'],
          rows: [
            ['电阻分压降压', '两颗串联分压电阻', '单向（仅高压→低压）', '< 1~5 MHz', '功耗持续存在，输出阻抗高，易受后级容性负载拖慢边沿'],
            ['单 NMOS 双向电路', 'BSS138 + 双侧上拉', '自动双向（开漏兼容）', '≤ 1 MHz (I2C)', '成本极低，上升沿靠上拉决定；需关注 Vgs(th) 是否兼容 1.8V'],
            ['内部加速单稳态型', 'TXS0102 / TXB0104', '自动双向（无 DIR）', 'TXS ~24Mbps / TXB ~100Mbps', '极怕长线大容性负载（<70pF）；TXB 严禁接强外部上下拉'],
            ['方向控制缓冲型', 'SN74LVC1T45 / AXC4T774', 'DIR 引脚或固定单向', '100~300+ Mbps', '推挽强驱动（±12~32mA），波形干净抗干扰强，SPI/UART 最可靠'],
          ],
        },
      },
    ],
    formulas: [
      {
        name: '数字逻辑高低电平噪声容限',
        latex: String.raw`\mathrm{NM}_H = V_{\mathrm{OH(\min)}} - V_{\mathrm{IH(\min)}}, \qquad \mathrm{NM}_L = V_{\mathrm{IL(\max)}} - V_{\mathrm{OL(\max)}}`,
        variables: [
          { symbol: 'NM_H', meaning: '高电平噪声容限（必须 > 0）', unit: 'V' },
          { symbol: 'NM_L', meaning: '低电平噪声容限（必须 > 0）', unit: 'V' },
          { symbol: 'V_{OH(min)}', meaning: '发送端额定负载下的最低输出高电平', unit: 'V' },
          { symbol: 'V_{IH(min)}', meaning: '接收端保证识别为逻辑“1”的最低输入电平', unit: 'V' },
          { symbol: 'V_{IL(max)}', meaning: '接收端保证识别为逻辑“0”的最高输入电平', unit: 'V' },
          { symbol: 'V_{OL(max)}', meaning: '发送端额定灌电流下的最高输出低电平', unit: 'V' },
        ],
      },
      {
        name: '开漏上拉电阻上升时间与低电平静态功耗',
        latex: String.raw`t_r \approx 2.2\,R_p C_{\mathrm{load}}, \qquad P_{\mathrm{low}} = \frac{(V_{\mathrm{DD}} - V_{\mathrm{OL}})^2}{R_p}`,
        variables: [
          { symbol: 't_r', meaning: '10% 至 90% 电压阶跃上升时间', unit: 's' },
          { symbol: 'R_p', meaning: '外部上拉电阻阻值', unit: 'Ω' },
          { symbol: 'C_{load}', meaning: '走线、引脚与器件总负载电容', unit: 'F' },
          { symbol: 'P_{low}', meaning: '输出拉低时上拉电阻持续消耗的功率', unit: 'W' },
        ],
        note: '高阻值上拉省电但上升沿变缓（如 100 kΩ 配 50 pF 电容时 tr ≈ 11 μs），且需核算漏电流压降 I_leak · Rp。',
      },
      {
        name: '单向分压降压等效输出阻抗',
        latex: String.raw`V_{\mathrm{out}} = V_{\mathrm{in}} \cdot \frac{R_2}{R_1 + R_2}, \qquad R_{\mathrm{eq}} = \frac{R_1 R_2}{R_1 + R_2}`,
        variables: [
          { symbol: 'V_{out}', meaning: '分压后的低压端输入电平', unit: 'V' },
          { symbol: 'V_{in}', meaning: '高压端输出电压', unit: 'V' },
          { symbol: 'R_1, R_2', meaning: '上分压与下分压电阻', unit: 'Ω' },
          { symbol: 'R_{eq}', meaning: '戴维南等效输出阻抗（决定边沿时间常数 Req·Cin）', unit: 'Ω' },
        ],
      },
    ],
    diagram: {
      type: 's4-level-pull',
      title: '噪声容限窗口与 BSS138 双向电平转换电路原理',
      caption: '对比推挽/开漏逻辑电平边界，剖析单 NMOS 双向电平转换器在双侧拉低时的导通路径',
    },
    pitfalls: [
      {
        title: '用 TXB0104/0108 驱动长排线外设或挂接了外部 4.7 kΩ 上拉电阻的 I2C',
        mistake:
          '看到 TXB0108 标称支持“自动双向、100 Mbps”，直接拿它转接 30 cm 排线上的 SPI 或带强上拉的传感器总线，结果示波器上出现 50 MHz 持续自激振铃，通信全部乱码。',
        solution:
          'TXB 系列依靠极弱输出维持电平并靠边沿单稳态脉冲加速，容性负载必须 <70 pF 且禁止接外部强上下拉；I2C 应选用专门针对开漏优化的 TXS0102/PCA9306，长线高速 SPI 选用 SN74AXC/LVC 带方向缓冲器。',
        severity: 'critical',
      },
      {
        title: '1.8V 与 3.3V 接口直接套用普通的 BSS138 电平转换电路',
        mistake:
          '沿用 3.3V↔5V 成熟的 BSS138（Vgs(th) 最大 1.5V）做 1.8V↔3.3V 转换，当 1.8V 芯片输出 VOL=0.35V 时，Vgs 仅 1.45V，批次离散下管子无法充分导通导致 3.3V 端拉不到低电平。',
        solution:
          '低压侧为 1.8V 或 1.2V 时，必须核查 MOSFET 手册的 Rds(on) @ Vgs=1.5V 指标（如改用 RUM002N02 或专用低压双电源电平转换芯片）。',
        severity: 'critical',
      },
      {
        title: '单电源系统一侧断电，另一侧高电平通过 IO 引脚向断电芯片倒灌供电',
        mistake:
          '外接调试串口或子卡已关闭电源，但主控 MCU 的 TX 引脚仍保持 3.3V 高电平，电流通过子卡引脚的内部保护二极管倒灌至子卡 VDD，把子卡撑到 2.6V 处于半死不活的鬼影供电状态。',
        solution:
          '跨电源域或可插拔模块接口应串联限流/隔离电阻、或在掉电前将发送端设为模拟输入/低电平，关键链路采用具备 Ioff 部分掉电高阻保护的隔离缓冲器（如 SN74LVC1G125）。',
        severity: 'warning',
      },
      {
        title: '两个推挽输出引脚被硬件短接或软件初始化时序冲突导致大电流对打',
        mistake:
          '在半双工总线或冗余切换电路中，两颗芯片的 IO 同时配置为推挽输出且一高一低（如上电默认状态冲突），瞬间产生数十毫安以上对地短路电流导致芯片过热降压。',
        solution:
          '多驱动源共用信号线必须强制采用开漏输出+上拉电阻，或串联 100~330 Ω 限流保护电阻并确保严格的使能互斥时序。',
        severity: 'warning',
      },
    ],
    linkedLab: {
      labId: 'calc',
      calcTab: 'divider',
      label: '计算电平分压与上拉阻值',
      description: '核算单向分压匹配与 CMOS 电平噪声容限',
    },
    flashcards: [
      {
        id: 'fc-s4-lvl-1',
        nodeId: 's4-level-pull',
        stageId: 'stage-4',
        category: 'concept',
        front: '在 BSS138 单 NMOS 双向电平转换电路中，为什么高压侧（如 5V）拉低时也能把低压侧（如 3.3V）顺利拉低？',
        back: 'MOSFET 的栅极接 3.3V、源极接低压侧、漏极接高压侧。当高压侧被拉至 0V 时，电流通过 NMOS 内部从源极指向漏极的体二极管导通，将源极拉低至约 0.7V；此时 Vgs = 3.3 - 0.7 = 2.6V > Vgs(th)，MOSFET 沟道随之彻底导通，进一步把低压侧拉至接近 0V。',
      },
      {
        id: 'fc-s4-lvl-2',
        nodeId: 's4-level-pull',
        stageId: 'stage-4',
        category: 'formula',
        front: '某 3.3V 驱动器 VOH(min) = 2.9V、VOL(max) = 0.4V；5V CMOS 接收器 VIH(min) = 3.5V、VIL(max) = 1.5V。高电平与低电平噪声容限分别是多少？能否直接直连？',
        back: 'NM_H = 2.9 - 3.5 = -0.6 V（负值！），NM_L = 1.5 - 0.4 = 1.1 V。因为高电平噪声容限为负，绝对不能直接连接，必须升压转换或改用 TTL 兼容输入（VIH ≤ 2.0V）接收器件。',
        formulaLatex: String.raw`\mathrm{NM}_H = 2.9 - 3.5 = -0.6\,\mathrm{V} < 0`,
      },
      {
        id: 'fc-s4-lvl-3',
        nodeId: 's4-level-pull',
        stageId: 'stage-4',
        category: 'selection',
        front: '为什么 5V 信号直接接入没有“5V Tolerant”标志的 3.3V MCU 引脚不仅可能损坏该 IO，甚至会抬高整个 3.3V 电源轨？',
        back: '普通 3.3V IO 内部包含接向 VDD 的上钳位 ESD 二极管。5V 输入会使其正向导通（压降 ~0.7V），把 4.3V 电压直接灌入 3.3V 电源轨；如果整板 LDO 无法反向吸电流且负载较轻，全局 3.3V 电压将被抬升导致全板器件过压损坏。',
      },
    ],
  },
  {
    id: 's4-uart-i2c',
    stageId: 'stage-4',
    order: 3,
    title: '低速板内总线：UART 时钟容差与 I2C 上拉物理',
    subtitle: 'UART 帧容差 <2% · I2C 线与仲裁 · Rp(min)/Rp(max) 精确推导 · 9脉冲解锁',
    difficulty: 3,
    estimatedMinutes: 40,
    prerequisites: ['s4-level-pull'],
    tags: ['UART', 'I2C', '上拉计算', '鲨鱼鳍波形', '死锁恢复'],
    intuition:
      'UART 与 I2C 是嵌入式的两条经典乡间公路：UART 靠各自随身携带的石英表（波特率时钟）同步发车，双方表速差一旦超过 2% 就会在帧尾采样滑出车位；I2C 则把所有节点挂在同一根弹簧拉高的单线上，谁想发“0”就把线拽到地，靠“线与”仲裁礼让，总线电容越大则弹簧回弹越慢，波形便被拖成危险的鲨鱼鳍。',
    principles: [
      {
        heading: '1. UART 异步成帧、波特率累计误差与 TTL vs RS-232 物理层',
        body: 'UART 没有随路时钟线，全靠接收端检测到起始位下降沿后，以本地过采样时钟（常见 16× 波特率）在每比特正中央采样。对于标准的 8N1（1 起始 + 8 数据 + 1 停止 = 10 bit）数据帧，停止位中心距离起始沿相差 9.5 个比特周期；理论上收发双方累积时钟偏差达到 ±0.5/9.5 ≈ ±5.26% 就会踩到边沿，但扣除 16× 过采样量化误差（±1/16 bit）及收发器上升/下降不对称失真后，工程黄金准则是“收发双方总时钟误差严格控制在 2% 以内”（单端 ≤ ±1%）。此外，TTL UART 仅限同板或极短屏蔽线通信（0/3.3V 抗扰弱）；长距离板外连线需经 MAX3232 等转为 RS-232 负逻辑（+3~+15 V 为 0，-3~-15 V 为 1），靠大摆幅抵御共模压降，但注意其仅点对点且摆率受限。',
        keyPoints: [
          '内部 RC 振荡器（HSI）温漂可达 ±2%~±5%，在 115200 bps 以上或宽温环境下极易触发 UART 帧错误（FE），串口通信优先使用外部晶振。',
          '高波特率（如 921600 bps 或 3 Mbps）下，APB 总线分频比取整也会引入固定波特率误差，必须在固件配置前核算实际误差百分比。',
          'TTL 与 RS-232 绝对禁止直接互联，不仅电平反相，RS-232 的 ±12 V 压摆会瞬间击穿 MCU IO。',
        ],
      },
      {
        heading: '2. I2C 开漏仲裁与 Rp(min) / Rp(max) 的严格数学边界',
        body: 'I2C 的 SDA 与 SCL 均为开漏结构，形成天然的“线与（Wired-AND）”关系：只要任一主/从机拉低，总线即为低电平。多主机竞争时，若某主机发出“1”（释放总线）却回读到“0”，说明另一主机正在拉低，前者立即退出仲裁且不破坏当前字节。上拉电阻 Rp 的计算必须同时卡死上下两条红线：① 下限 Rp(min) 由灌电流能力决定，当器件以最大规定灌电流 IOL（标准/快速模式 3 mA）下拉时，必须保证总线电压低于 VOL(max)（通常 0.4 V），即 Rp(min) = (VDD - VOLmax)/IOL；② 上限 Rp(max) 由总线总电容 Cbus（限值 400 pF）与协议最大允许上升时间 tr 决定，I2C 规范定义 tr 为从 0.3·VDD 升至 0.7·VDD 的时间，由一阶 RC 充电方程精确解出 tr = ln(0.7/0.3)·Rp·Cbus ≈ 0.8473·Rp·Cbus，从而锁定 Rp(max) = tr / (0.8473·Cbus)。',
        keyPoints: [
          '当 Cbus = 150 pF、VDD = 3.3 V 运行在 400 kHz 快速模式（tr_max = 300 ns，IOL = 3 mA）时：Rp(min) = (3.3-0.4)/0.003 = 967 Ω，Rp(max) = 300ns/(0.8473×150pF) = 2.36 kΩ！',
          '若工程师仍惯性焊接 4.7 kΩ 或 10 kΩ 上拉，上升时间将拉长至 600 ns~1.2 μs，示波器出现典型“鲨鱼鳍”波形，导致通信间歇丢包或高低温误码。',
          '长排线或多器件并联使 Cbus 接近或超过 400 pF 时，单纯减小 Rp 会超出 IO 灌电流能力，此时必须引入双向电流源加速芯片（如 LTC4311）或总线缓冲器（TCA9517）。',
        ],
        table: {
          headers: ['I2C 速度模式', '最高时钟频率', '最大总线电容 Cbus', '规定最大上升时间 tr (0.3~0.7 VDD)', '3.3V/150pF 典型 Rp 建议'],
          rows: [
            ['标准模式 (Sm)', '100 kHz', '400 pF', '1000 ns', '2.2 kΩ ~ 4.7 kΩ (Rp_max ≈ 7.87 kΩ)'],
            ['快速模式 (Fm)', '400 kHz', '400 pF', '300 ns', '1.2 kΩ ~ 2.2 kΩ (Rp_max ≈ 2.36 kΩ)'],
            ['快速模式增强 (Fm+)', '1 MHz', '550 pF', '120 ns (需 IOL=20mA 强灌)', '330 Ω ~ 820 Ω (Rp_max ≈ 944 Ω)'],
          ],
        },
      },
      {
        heading: '3. I2C 总线锁死机理与 9 脉冲（9-Clock）硬件/软件恢复机制',
        body: 'I2C 最经典的现场故障是“总线死锁（Bus Hang）”：当从机（尤其是 EEPROM 或传感器）正在向主机发送数据比特“0”（即从机正死死拉低 SDA 等待第 9 个时钟脉冲释放）时，主机 MCU 突然看门狗复位或异常重启。由于绝大多数纯硬件 I2C 从机内部状态机没有独立超时复位，从机在重启后依然保持拉低 SDA，而恢复过来的主机检测到 SDA 为低便认为总线忙，拒绝发出 SCL 脉冲，双方陷入永久僵局。标准解锁方案是主机初始化 I2C 外设前先将 SCL、SDA 配为普通开漏 GPIO：主机向 SCL 连续发送至少 9 个时钟脉冲（同时监测 SDA），迫使从机走完当前字节并在第 9 个时钟周期释放 SDA（NACK），随后主机再发出一个完整的 STOP 信号（SCL 为高时 SDA 由低跳高）彻底复位所有从机状态机。',
        keyPoints: [
          '极少数支持 Clock Stretching（时钟延展）的从机甚至可能拉低 SCL；若硬件允许，对电源敏感的从机最好由 MOSFET/负载开关受控供电以便硬重启。',
          '不要在硬件层用纯推挽强行把死锁的 SDA 拽高，否则主机上管与从机下管直接短路，可能烧毁传感器引脚。',
          '多传感器挂载同一 I2C 总线时，使用带总线隔离与死锁恢复功能的开关芯片（如 TCA9548A）可防止单一故障器件拖垮整条总线。',
        ],
      },
    ],
    formulas: [
      {
        name: 'UART 异步通信总时钟误差容限',
        latex: String.raw`|\delta_{\mathrm{TX}}| + |\delta_{\mathrm{RX}}| < \frac{0.5 - \delta_{\mathrm{sample}}}{9.5} \times 100\% \quad \Longrightarrow \quad \delta_{\mathrm{total}} \le 2\%`,
        variables: [
          { symbol: '\\delta_{TX}, \\delta_{RX}', meaning: '发送端与接收端波特率相对理想值的时钟偏差', unit: '%' },
          { symbol: '\\delta_{sample}', meaning: '16x 过采样量化与信号边沿不对称占用的半比特裕量', unit: 'bit' },
          { symbol: '9.5', meaning: '8N1 帧从起始沿到停止位采样中心的比特周期数', unit: 'bit' },
        ],
        note: '工程设计应保证双方总误差 < 2%（即单侧晶振/分频误差控制在 ±1% 以内）。',
      },
      {
        name: 'I2C 最小上拉电阻（灌电流与 VOL 约束）',
        latex: String.raw`R_{p(\min)} = \frac{V_{\mathrm{DD}} - V_{\mathrm{OL(\max)}}}{I_{\mathrm{OL}}}`,
        variables: [
          { symbol: 'R_{p(min)}', meaning: '保证输出低电平不超标的最小上拉电阻', unit: 'Ω' },
          { symbol: 'V_{DD}', meaning: 'I2C 总线上拉电源电压', unit: 'V' },
          { symbol: 'V_{OL(max)}', meaning: '协议允许的最大低电平阈值（VDD>2V 时为 0.4 V）', unit: 'V' },
          { symbol: 'I_{OL}', meaning: '器件引脚额定最大低电平灌电流（Sm/Fm 为 3 mA，Fm+ 为 20 mA）', unit: 'A' },
        ],
      },
      {
        name: 'I2C 最大上拉电阻（上升时间精确推导）',
        latex: String.raw`R_{p(\max)} = \frac{t_r}{\ln(0.7 / 0.3) \cdot C_{\mathrm{bus}}} \approx \frac{t_r}{0.8473 \cdot C_{\mathrm{bus}}}`,
        variables: [
          { symbol: 'R_{p(max)}', meaning: '满足协议上升时间要求的最大上拉电阻', unit: 'Ω' },
          { symbol: 't_r', meaning: 'I2C 规范最大允许上升时间（100kHz: 1000ns; 400kHz: 300ns）', unit: 's' },
          { symbol: 'C_{bus}', meaning: '总线总电容（走线 + 连接器 + 所有器件引脚电容之和）', unit: 'F' },
        ],
        note: '系数 0.8473 精确来源于从 0.3·VDD 充电至 0.7·VDD 的时间差：ln(0.7) - ln(0.3) = ln(7/3) ≈ 0.847298。',
      },
    ],
    diagram: {
      type: 's4-uart-i2c',
      title: 'UART 8N1 采样滑移窗口与 I2C 上拉鲨鱼鳍波形',
      caption: '左图展示波特率偏差在帧尾累积导致采样点飘移；右图对比 1.5kΩ 与 4.7kΩ 上拉在 150pF 总线下的上升沿差异',
    },
    pitfalls: [
      {
        title: '400 kHz 快速模式 I2C 总线仍套用祖传 10 kΩ 上拉电阻',
        mistake:
          '原理图直接抄用 10 kΩ 上拉，板载 6 颗传感器加接插件使 Cbus 达到 180 pF，结果上升时间高达 1.52 μs（远超 300 ns 规范），SCL/SDA 呈尖锐鲨鱼鳍，高温下读传感器频繁 NACK。',
        solution:
          '按实际测量或估算的 Cbus 与目标速率严格核算 Rp(min) 与 Rp(max)；3.3V 400kHz 总线典型值在 1.2~2.2 kΩ 之间，并务必用示波器实测 0.3VDD 到 0.7VDD 的 tr。',
        severity: 'critical',
      },
      {
        title: '使用 MCU 内部 40 kΩ 弱上拉替代外部 I2C 上拉电阻',
        mistake:
          '为了省两颗电阻，开启 GPIO 内部上拉跑 I2C，实测总线即便只有 50 pF 电容，上升时间也高达 1.7 μs，稍有干扰总线完全瘫痪。',
        solution:
          '内部弱上拉仅适用于静态按键检测，I2C 物理层必须使用明确的外部上拉电阻（一般 1 kΩ ~ 4.7 kΩ）。',
        severity: 'critical',
      },
      {
        title: 'I2C 从机拉低 SDA 导致死锁后，软件仅反复 Reset MCU 却无法恢复',
        mistake:
          '调试时经常遇到一按 MCU 复位键，重启后 I2C 永远卡死在 BUSY 状态，只有整板断电重上电才能恢复。',
        solution:
          '在 MCU 上电初始化 I2C 外设之前，先用 GPIO 模拟输出 9 个 SCL 时钟脉冲外加一个 STOP 条件释放可能被从机卡住的 SDA，然后再切换复用功能为硬件 I2C。',
        severity: 'warning',
      },
      {
        title: '高波特率 UART 依赖未经校准的内部 RC 时钟导致偶发丢包',
        mistake:
          '室温下 115200 bps 测试正常，装入密闭机箱温升至 65°C 后内部 HSI 频率漂移超过 2.5%，出现大量 CRC 校验错误与帧错误。',
        solution:
          '高速或宽温 UART 通信必须使用外部石英晶振作为时钟源，或采用支持接收自动波特率检测（Auto-Baud）及出厂精细温度补偿的时钟方案。',
        severity: 'warning',
      },
    ],
    linkedLab: {
      labId: 'rc-rlc',
      preset: { mode: 'rc-lp', r: 4700, c: 150e-12 },
      label: '仿真 I2C 上拉电阻与总线电容波形',
      description: '直观对比 4.7kΩ vs 1.5kΩ 上拉在 150pF 总线下的上升时间与鲨鱼鳍波形',
    },
    flashcards: [
      {
        id: 'fc-s4-i2c-1',
        nodeId: 's4-uart-i2c',
        stageId: 'stage-4',
        category: 'formula',
        front: 'I2C 最大上拉电阻公式 Rp(max) = tr / (0.8473 · Cbus) 中的常数 0.8473 是如何推导出来的？',
        back: 'I2C 规范定义上升时间 tr 为总线电压从 VIL(0.3·VDD) 上升至 VIH(0.7·VDD) 所需时间。根据一阶 RC 充电方程 V(t)=VDD(1-e^(-t/RC))，t1 = -ln(0.7)RC，t2 = -ln(0.3)RC，故 tr = t2 - t1 = ln(0.7/0.3)·RC ≈ 0.8473·Rp·Cbus。',
        formulaLatex: String.raw`t_r = \left[\ln(0.7) - \ln(0.3)\right] R_p C_{\mathrm{bus}} = \ln\!\left(\frac{7}{3}\right) R_p C_{\mathrm{bus}} \approx 0.8473\,R_p C_{\mathrm{bus}}`,
      },
      {
        id: 'fc-s4-i2c-2',
        nodeId: 's4-uart-i2c',
        stageId: 'stage-4',
        category: 'formula',
        front: '某 3.3V I2C 总线运行在 400 kHz 快速模式（tr_max = 300 ns，IOL = 3 mA），实测总线电容 Cbus = 150 pF，允许的 Rp 范围是多少？',
        back: 'Rp(min) = (3.3 - 0.4) / 0.003 = 967 Ω；Rp(max) = 300×10^-9 / (0.8473 × 150×10^-12) ≈ 2.36 kΩ。因此工程上应选 1.5 kΩ ~ 2.2 kΩ（推荐 1.5 kΩ 留出温漂裕量）。',
        formulaLatex: String.raw`R_{p(\min)} = 967\,\Omega \le R_p \le R_{p(\max)} = 2.36\,\mathrm{k\Omega}`,
      },
      {
        id: 'fc-s4-i2c-3',
        nodeId: 's4-uart-i2c',
        stageId: 'stage-4',
        category: 'concept',
        front: '遇到 I2C 总线死锁（SDA 被从机一直拉低、SCL 为高）时，标准的“9 脉冲解锁”应如何操作？',
        back: 'MCU 初始化 I2C 控制器前，先把 SCL/SDA 设为开漏 GPIO，向 SCL 发送 9 个（或最多 9 个直到检测到 SDA 变高）时钟脉冲迫使从机走完剩余位并在 ACK 周期释放 SDA，最后发一个完整的 STOP 条件（SCL 高时 SDA 由低变高）复位总线。',
      },
      {
        id: 'fc-s4-i2c-4',
        nodeId: 's4-uart-i2c',
        stageId: 'stage-4',
        category: 'waveform',
        front: '为什么 UART 8N1 通信在工程上要求收发双方的总时钟偏差必须控制在 2% 以内？',
        back: '每帧有 10 位，末位停止位采样点距起始沿已累计 9.5 个比特周期；理论最大偏差 0.5/9.5 ≈ 5.26%，但扣除 16× 过采样量化误差及收发器边沿失真后，总误差超 2% 就极易在帧尾采错位。',
      },
    ],
  },
  {
    id: 's4-spi-diff',
    stageId: 'stage-4',
    order: 4,
    title: '高速同步 SPI 与抗扰长线 RS-485 / CAN',
    subtitle: 'CPOL/CPHA 4模式 · 高速往返时序与源端端接 · 120Ω匹配 · 失效保护与隔离',
    difficulty: 4,
    estimatedMinutes: 45,
    prerequisites: ['s4-level-pull'],
    tags: ['SPI', '源端阻尼', '飞行时间', 'RS-485/CAN', '失效保护偏置'],
    intuition:
      '如果说 I2C 是慢条斯理的共享单道，高速 SPI 就是全速奔跑的同步短跑接力：时钟与数据在 PCB 铜线上的往返飞行延迟会直接吞噬建立保持裕量，源端串联 22~33Ω 电阻就像给撞墙回弹的声波加装阻尼棉；而 RS-485 与 CAN 则是扛着双绞线穿越强电磁风暴的差分铁军，末端 120Ω 匹配吸波，靠两线压差免疫地电位漂移。',
    principles: [
      {
        heading: '1. SPI 四种时钟模式（CPOL/CPHA）、往返延迟瓶颈与源端阻尼',
        body: 'SPI 通过时钟极性（CPOL：空闲电平 0/1）与相位（CPHA：0 为第 1 边沿采样、1 为第 2 边沿采样）组合出 Mode 0~3 四种时序。当 SCLK 突破 20~50 MHz（如 QSPI Flash 或高速 ADC）时，单向半周期仅 10~25 ns，主机发出 SCLK 到达从机、从机触发输出（t_v）、MISO 再跑回主机建立（t_su）构成了严苛的“往返飞行时间（Round-Trip Flight Delay）”约束：FR4 走线延迟约 65 ps/cm，20 cm 往返即消耗 ~2.6 ns，加上隔离器或电平转换延迟极易导致读数据超时（可利用采样点延迟半周期或 Rx Sample Delay 寄存器补偿）。物理层上，现代 MCU IO 边沿极快（tr ≈ 1~2 ns，输出内阻 R_out ≈ 15~25 Ω），驱动 50 Ω 走线时因末端高阻开路会发生全反射振铃，在 SCLK/MOSI 源端紧靠驱动器串联 22~33 Ω 阻尼电阻（使 Rs + R_out ≈ Z0），即可实现一次入射到末端达到满幅值且无反射过冲！',
        keyPoints: [
          '最常见的 Mode 0（CPOL=0, CPHA=0）与 Mode 3（CPOL=1, CPHA=1）均在上升沿采样，但很多高速传感器严格要求片选拉低前的时钟空闲极性，读写异常时优先用逻辑分析仪核对 CPOL/CPHA。',
          '源端串联端接电阻必须紧靠发送端（SCLK/MOSI 靠近 MCU，MISO 靠近从机），放在接收端则无法吸收返回源端的反射波。',
          '长排线传输高频 SPI 时，必须为 SCLK 与数据线穿插多根就近 GND 回流线，否则环路电感暴增会导致严重地弹与振铃误触发双时钟。',
        ],
        table: {
          headers: ['SPI 模式', 'CPOL (空闲电平)', 'CPHA (采样边沿)', '数据更新边沿', '数据采样边沿'],
          rows: [
            ['Mode 0', '0（空闲低）', '0（第 1 边沿）', '下降沿（及 CS 下降沿提前输出首位）', '上升沿'],
            ['Mode 1', '0（空闲低）', '1（第 2 边沿）', '上升沿', '下降沿'],
            ['Mode 2', '1（空闲高）', '0（第 1 边沿）', '上升沿（及 CS 下降沿提前输出首位）', '下降沿'],
            ['Mode 3', '1（空闲高）', '1（第 2 边沿）', '下降沿', '上升沿'],
          ],
        },
      },
      {
        heading: '2. RS-485 与 CAN 差分物理层、120 Ω 终端匹配与拓扑规范',
        body: '单端信号在长距离工业现场极易受共模电磁耦合与地环路电位差（GPD）淹没。RS-485（均衡电压差分，识别门限 ±200 mV）与 CAN（显性差压 ~2 V 覆写隐性 ~0 V 实现非破坏性仲裁）均采用特征阻抗约 120 Ω 的双绞线传输。为消除长线末端阻抗突变引起的多重反射畸变，必须在总线物理链路的最远两端各并联一颗 120 Ω（0.5 W 及以上耐浪涌）终端匹配电阻；绝对禁止在总线中间节点也并联 120 Ω 电阻（否则并联等效阻抗跌至 40 Ω 以下，超载烧毁收发器或幅度不足），也应避免长支线“星形”连接（Stub 分支长度应远小于信号边沿空间长度，CAN 500 kbps 建议支线 < 0.3 m，优选手牵手菊花链 Daisy-Chain）。',
        keyPoints: [
          'RS-485 为半双工（两线制）时，需精准控制 DE/RE 使能切换时序：发完最后一字节移位寄存器（TC 标志，而非 TXE 发送空！）后才能拉低 DE 切换回接收态。',
          'CAN 总线依靠显性（Tx=0 时 CANH拉高、CANL拉低）强驱动、隐性（高阻/电阻拉至 2.5V）弱恢复实现帧 ID 无损仲裁，因此绝不可用普通 RS-485 推挽驱动方式去硬连 CAN。',
          '高速长线若末端接电容阻断直流功耗（Split Termination：两个 60 Ω 串联中间接 4.7 nF 到地），可同时实现高频 120 Ω 阻抗匹配与共模噪声滤波。',
        ],
      },
      {
        heading: '3. 失效保护偏置（Fail-Safe）与共模地电位隔离（GPD）',
        body: 'RS-485 总线处于全节点高阻空闲态、开路或短接时，若无额外偏置，两线差分电压 V_AB ≈ 0 V，恰好落入接收器 -200 mV ~ +200 mV 的不确定盲区，导致接收端因噪声狂吐乱码（虚假起始位）。虽然现代收发器常自带内部开路失效保护（门限偏移至 -50 mV ~ -200 mV），但当外部挂接了两个 120 Ω 终端电阻（等效仅 60 Ω）导致微弱偏移电流无法拉开足够压差时，仍需外置失效保护偏置电阻：将 A+ 通过上拉电阻 R_pu 接 VCC，B- 通过下拉电阻 R_pd 接 GND，使静止时 V_AB > +200 mV（例如 5V 下取 560 Ω 上下拉配合 60 Ω 终端可得 ~254 mV）。此外，RS-485 收发器共模耐受范围仅 -7 V ~ +12 V，跨楼宇或电机变频器旁长线通信常存在数十伏地电位差，必须使用隔离收发器（如 ADM2587E/ISO1410）+ 隔离 DC-DC 彻底切断地环路。',
        keyPoints: [
          '增加外置 560 Ω 偏置电阻后，静态电流持续流过终端电阻（约 4~8 mA），会略微增加总功耗并降低重负载下的差分摆幅，全网仅需在一处（如主站）放置偏置电阻即可。',
          '许多现场烧毁 RS-485 芯片的案例并非信号过压，而是两台设备地线之间存在 30V 交流/开关共模压差（GPD），接上屏蔽层或公共地线后产生安培级地环路电流。',
          '屏蔽双绞线（STP）的屏蔽层推荐单端可靠接大地（或在高频电磁场下经高压 Y 电容单端/多点泄放），严禁直接拿屏蔽层充当信号参考地线。',
        ],
      },
    ],
    formulas: [
      {
        name: '高速 SPI 读路径半周期时序预算',
        latex: String.raw`\frac{T_{\mathrm{SCLK}}}{2} \ge t_{\mathrm{flight,clk}} + t_{v(\mathrm{slave})} + t_{\mathrm{flight,miso}} + t_{\mathrm{su(master)}} + t_{\mathrm{jitter}}`,
        variables: [
          { symbol: 'T_{SCLK}', meaning: 'SPI 时钟周期（1 / f_SCLK）', unit: 's' },
          { symbol: 't_{flight,clk}', meaning: '时钟从主控传送到从机的 PCB 飞行延迟', unit: 's' },
          { symbol: 't_{v(slave)}', meaning: '从机时钟沿触发至 MISO 数据有效输出延迟', unit: 's' },
          { symbol: 't_{flight,miso}', meaning: 'MISO 数据返回主控的 PCB 飞行延迟', unit: 's' },
          { symbol: 't_{su(master)}', meaning: '主控端输入数据最小建立时间', unit: 's' },
          { symbol: 't_{jitter}', meaning: '时钟抖动与串扰引起的时序压缩余量', unit: 's' },
        ],
        note: 'FR4 微带线传输延迟约 6.5 ps/mm；25 MHz（半周期 20 ns）下若 t_v=12ns、t_su=4ns，剩余总飞行+抖动预算仅 4 ns。',
      },
      {
        name: '高速时钟源端串联端接阻值',
        latex: String.raw`R_s = Z_0 - R_{\mathrm{out(drv)}}`,
        variables: [
          { symbol: 'R_s', meaning: '紧靠驱动端放置的串联阻尼电阻（典型 22~33 Ω）', unit: 'Ω' },
          { symbol: 'Z_0', meaning: 'PCB 单端走线特征阻抗（通常 50 Ω）', unit: 'Ω' },
          { symbol: 'R_{out(drv)}', meaning: 'CMOS IO 驱动器等效输出内阻（典型 15~25 Ω）', unit: 'Ω' },
        ],
        note: '源端分压使初波以约 50% 幅度传向高阻接收端，在接收端发生全反射翻倍恰好恢复至 100% 满幅值，返回源端后被匹配电阻完全吸收。',
      },
      {
        name: 'RS-485 失效保护偏置电阻计算',
        latex: String.raw`V_{\mathrm{AB}} = V_{\mathrm{CC}} \cdot \frac{R_{\mathrm{eq}}}{R_{\mathrm{pu}} + R_{\mathrm{pd}} + R_{\mathrm{eq}}} > +200\,\mathrm{mV}, \qquad R_{\mathrm{eq}} = R_{T1} \parallel R_{T2}`,
        variables: [
          { symbol: 'V_{AB}', meaning: '总线全空闲时 A+ 对 B- 维持的确定正差压', unit: 'V' },
          { symbol: 'V_{CC}', meaning: '收发器及偏置电路供电电压（3.3V 或 5V）', unit: 'V' },
          { symbol: 'R_{eq}', meaning: '总线两端 120 Ω 终端电阻的并联等效阻值（60 Ω）', unit: 'Ω' },
          { symbol: 'R_{pu}, R_{pd}', meaning: 'A+ 上拉与 B- 下拉失效保护偏置电阻', unit: 'Ω' },
        ],
        note: '例如 5 V 供电、R_eq = 60 Ω 时，取 R_pu = R_pd = 560 Ω，可得 V_AB ≈ 254 mV > 200 mV（实际应再留裕量防噪声）。',
      },
    ],
    diagram: {
      type: 's4-spi-diff',
      title: 'SPI 源端串联端接消振与 RS-485/CAN 菊花链物理拓扑',
      caption: '对比无阻尼与 33Ω 源端端接对高速时钟反射过冲的抑制，以及双端 120Ω 匹配与失效保护偏置网络',
    },
    pitfalls: [
      {
        title: '高速 SPI 时钟线未加源端阻尼且过长，振铃过冲被从机误识别为双倍脉冲',
        mistake:
          '24 MHz SPI 驱动板外屏幕或 Flash，示波器只看大时基没发现问题，放大 SCLK 上升沿却发现过冲跌落回踩 1.5 V 阈值线，从机随机多计一个时钟导致全帧移位。',
        solution:
          '在紧邻主控的 SCLK、MOSI 以及紧邻从机的 MISO 线上串联 22~33 Ω 阻尼电阻，配合紧邻地回流层消除振铃；必要时降低 IO 驱动强度（GPIO Speed）。',
        severity: 'critical',
      },
      {
        title: 'RS-485 半双工发送完最后一个字节时，提前切回接收态截断停止位',
        mistake:
          '固件在写入最后一个字节到发送缓冲后看到 TXE=1 就立刻拉低 DE 引脚，此时移位寄存器里的最后 1~2 比特及停止位尚未发出，对方永远漏收最后一个字节或报校验错误。',
        solution:
          '必须在硬件确认“发送完全完成（TC=1）”且最好延时半个比特时间后，才拉低 DE 退出驱动态；或在硬件层采用自动流向控制电路。',
        severity: 'critical',
      },
      {
        title: 'RS-485 总线上每个从机模块都默认焊接一颗 120 Ω 终端电阻',
        mistake:
          '开发时每个从机板子都贴了 120 Ω 电阻，现场挂接 10 个节点后总线等效阻抗仅剩 12 Ω，导致收发器过流发热保护，波形幅值跌至 0.5 V 以下通信彻底崩溃。',
        solution:
          '120 Ω 终端电阻有且仅允许焊接在物理总线最始端和最末端的两个节点上；从机模块中应通过拨码开关或跳线帽默认断开 120 Ω 电阻。',
        severity: 'warning',
      },
      {
        title: '长距离跨接设备的 RS-485 仅接 A/B 两根线不共地也不做电气隔离',
        mistake:
          '认为差分线只看 A-B 压差就不需要参考地，结果两台设备间地电位差达到 25 V，超出收发器 -7V~+12V 共模极限，上电几分钟芯片批量烧穿。',
        solution:
          '短距离非隔离必须拉第三根信号参考地线（并串 100 Ω 限流电阻防地环流）；工业跨区或强干扰长线则必须采用集成隔离电源与磁/容耦的隔离收发器。',
        severity: 'critical',
      },
    ],
    linkedLab: {
      labId: 'rc-rlc',
      preset: { mode: 'rlc-lp', r: 33, l: 15e-9, c: 15e-12 },
      label: '观察 SPI 源端串联阻尼抑制过冲',
      description: '调节 R 从 5Ω 到 33Ω，体会临界阻尼如何消除高速时钟振铃',
    },
    flashcards: [
      {
        id: 'fc-s4-spi-1',
        nodeId: 's4-spi-diff',
        stageId: 'stage-4',
        category: 'concept',
        front: '为什么 SPI 高速时钟线上的串联端接电阻（22~33 Ω）必须紧靠“发送端（MCU）”放置，而不是接收端？',
        back: '接收端通常为高阻输入。源端串联电阻 R_s 与驱动内阻之和匹配走线特征阻抗 Z0（50 Ω）。初次发出的半幅行波到达高阻接收端发生全反射立即翻倍恢复至满幅度，反射波沿原路返回源端时被 R_s + R_out = Z0 完美吸收不再二次反射。若放在接收端则无法吸收返回反射。',
      },
      {
        id: 'fc-s4-spi-2',
        nodeId: 's4-spi-diff',
        stageId: 'stage-4',
        category: 'formula',
        front: '计算在 3.3 V 供电、双端各接 120 Ω 终端电阻的 RS-485 总线上，若选用两颗相等阻值的失效保护偏置电阻 R_pu = R_pd，为保证空闲 V_AB ≥ 250 mV，电阻最大不能超过多少？',
        back: '等效终端 R_eq = 120 || 120 = 60 Ω。由 3.3 × 60 / (2R + 60) ≥ 0.25 解得 2R + 60 ≤ 792，即 R ≤ 366 Ω（工程取 330 Ω）。若 5V 供电则 R ≤ 570 Ω（取 510~560 Ω）。',
        formulaLatex: String.raw`V_{\mathrm{AB}} = 3.3 \times \frac{60}{2R + 60} \ge 0.25\,\mathrm{V} \implies R \le 366\,\Omega`,
      },
      {
        id: 'fc-s4-spi-3',
        nodeId: 's4-spi-diff',
        stageId: 'stage-4',
        category: 'concept',
        front: 'RS-485 总线如果没有外部失效保护偏置，为什么空载无节点发送时接收端经常输出乱码？',
        back: '所有驱动器关闭时两线差分电压 V_AB ≈ 0 V，正好落在传统收发器 -200 mV ~ +200 mV 的不确定阈值盲区中间；外界微小噪声即可使输出脚在 0/1 间随机跳变被 UART 误判为起始位。',
      },
      {
        id: 'fc-s4-spi-4',
        nodeId: 's4-spi-diff',
        stageId: 'stage-4',
        category: 'selection',
        front: '当 SPI 时钟超过 25 MHz 且经过电平转换或较长走线时，为什么常出现“写入正常但读回 MISO 全错位”的现象？',
        back: '写入时 SCLK 与 MOSI 同向传播延迟相互抵消；但读取时受“往返飞行延迟”限制：SCLK 先传到从机，加上从机 t_v 延迟后 MISO 再飞回主机，总延迟极易突破半个时钟周期导致主机建立时间不足。可通过开启主机延迟半周期采样或降低时钟解决。',
      },
    ],
  },
  {
    id: 's4-esd-tvs',
    stageId: 'stage-4',
    order: 5,
    title: '端口 ESD 与瞬态浪涌防护（TVS 工程设计）',
    subtitle: 'IEC 61000-4-2 波形 · Vrwm/Vc/Cj 选型 · Snapback · 限流协同与极简回流布局',
    difficulty: 4,
    estimatedMinutes: 40,
    prerequisites: ['s1-diode', 's4-uart-i2c'],
    tags: ['ESD防护', 'TVS选型', 'IEC61000-4-2', 'Snapback', 'PCB布局'],
    intuition:
      '静电放电（ESD）如同一道不到 1 纳秒就劈落的微型闪电，峰值电流高达数十安培但总能量微薄。TVS 二极管便是焊在板边门框上的毫秒级避雷针，一旦瞬态高压越过击穿阈值便迅速导通泄流至地；后级串联限流电阻则像一道缓冲堤坝，把残余钳位电压挡在芯片引脚耐压之内，让高频浪涌在进门第一步就被就地消解。',
    principles: [
      {
        heading: '1. IEC 61000-4-2 静电脉冲特征与 TVS 核心参数选型',
        body: '工业与消费电子最严苛的静电标准 IEC 61000-4-2（Level 4：±8 kV 接触放电 / ±15 kV 空气放电）要求防护器件能扛住极快的前沿脉冲：上升时间仅 0.7~1 ns，8 kV 接触放电在 1 ns 内即达到 30 A 峰值电流，随后在 30 ns 与 60 ns 处衰减（能量虽仅毫焦耳级，但 dv/dt 与 di/dt 极其恐怖）。选型 TVS 必须严守五个参数：① 反向关断电压 V_RWM ≥ 线路最高工作电压（含误差与纹波，如 3.3V 线选 3.6V/5V，防正常漏电）；② 击穿电压 V_BR（在 1 mA 测得）；③ 最大钳位电压 V_C @ I_PP，在额定浪涌电流下 V_C 必须留足后级耐压安全空间；④ 结电容 C_j，低速 GPIO/电源可选几十至数百 pF，但 USB 2.0 (480 Mbps)、HDMI/USB3 (5~10 Gbps) 等高速差分线必须选用 <0.3~1.0 pF 的超低容阵列表贴 TVS，避免严重衰减高频眼图；⑤ 单向（单极性信号，反向钳位电压低至 -0.7V，防护更优）与双向（允许负压摆动的 RS-485/音频/交流端口）。',
        keyPoints: [
          '千万别混淆 V_RWM、V_BR 与 V_C：5 V TVS 的 V_BR 约 6.4 V，在 10 A 浪涌下的钳位电压 V_C 可能高达 10~15 V！',
          '若芯片引脚绝对最大耐压仅 4.0 V 或 6.0 V，靠一颗 V_C = 12 V 的普通 TVS 直接保护是远远不够的，必须配合限流电阻协同降压或选用深回弹型 TVS。',
          'IEC 61000-4-2（ns 级 ESD）与 IEC 61000-4-5（8/20 μs 雷击浪涌）能量相差千倍以上，不能指望一颗 0402 静电管去扛交流电源口几百安培的雷击浪涌。',
        ],
      },
      {
        heading: '2. 深回弹（Snapback）vs 非回弹 TVS，以及串联限流电阻协同',
        body: '常规雪崩击穿 TVS 的钳位曲线呈正斜率线性上升（V_C = V_BR + I_PP · R_dyn），对于现代 1.8V/3.3V 核心低压工艺（栅氧耐压极低），常规 3.3V TVS 在 16 A ESD 脉冲下的 V_C 往往飙升到 10 V 以上，极易让后级 IC 内部更脆弱的片上保护管“抢先导通”而烧毁。深回弹（Snapback / Foldback）TVS 在触发击穿后，内部寄生三极管或 SCR 结构导通，瞬间将端电压“折返”跌落至极低的维持电压 V_hold（例如仅 3.8~4.5 V）并伴随极低动态内阻 R_dyn，即便灌入 30 A 大电流也能把钳位压死锁在安全区内。此外，在普通数字/UART/ADC 接口上，更稳妥的工程架构是在 TVS 后级到 MCU 引脚之间串联一颗限流电阻 R_series（如 22~220 Ω）：利用 TVS 先吞掉绝大部分电流，残余的 (V_C - V_IC_clamp) 压差由 R_series 限流至 MCU 引脚安全注入电流（通常 ≤ 5~10 mA）以内。',
        keyPoints: [
          '使用 Snapback TVS 有一条生死红线：其最低回弹维持电压 V_hold 必须绝对大于系统最高工作电源电压（含瞬态过冲），否则 ESD 触发后电源会一直维持 TVS 导通直到炸毁（Latch-up）！',
          '串联限流电阻应校核脉冲耐受能力（Pulse Load）：1206 或耐浪涌厚膜电阻抗高压脉冲远强于 0402 精密薄膜电阻，重要端口禁止用普通薄膜电阻充当限流保护。',
          '保护电路协同顺序永远是：外部大能量先经过一级粗保护/TVS 泄放到机壳或地平面，再经过限流电阻进芯片引脚的精细二极管。',
        ],
        table: {
          headers: ['防护器件/拓扑', '典型钳位电压 (8kV ESD)', '典型结电容 Cj', '主要优势', '工程局限与风险点'],
          rows: [
            ['常规雪崩 TVS (Non-Snapback)', '较高 (9 ~ 15 V)', '0.5 ~ 300 pF', '无 Latch-up 风险，选型成熟，耐受大电流稳健', '对耐压仅 3.6~5V 的先进工艺低压 IC 钳位偏高'],
            ['回弹型 TVS (Snapback)', '极低 (4 ~ 7 V)', '0.2 ~ 1.5 pF', 'V_C 极低且超低电容，完美契合高速低压接口', 'V_hold 必须高于电源最大电压，否则会触发电源闩锁烧毁'],
            ['压敏电阻 / MLV (ESD Varistor)', '较高 (15 ~ 30 V)', '10 ~ 500 pF', '成本低、封装小，部分型号能吸受一定浪涌', '漏电流随多次冲击恶化，响应稍慢，电容大不宜高速线'],
            ['TVS + 串联限流电阻', 'IC 端锁定在 VDD+0.7V', '取决于串联阻抗', '彻底隔离残余高压，把注入电流限死在 mA 级', '不适用于需极低内阻的电源线或超高速阻抗匹配线'],
          ],
        },
      },
      {
        heading: '3. PCB 物理布局铁律：Connector → TVS → Series R → IC 与零支线电感',
        body: '对于上升沿仅 0.7 ns（等价带宽 >500 MHz）的 ESD 脉冲，PCB 走线的寄生电感（约 1 nH/mm）才是决定成败的隐形杀手。哪怕 TVS 自身参数完美，只要接向 TVS 的分支走线（Stub）或接地过孔长了 5 mm（≈ 5 nH），30 A/ns 的电流变化率就会在分支上感应出 V_stub = L · di/dt = 5 nH × 30 A/ns = 150 V 的可怕感应电压直接越过 TVS 冲进后级芯片！因此布局必须死守三大铁律：① 路径严格串联穿行（Flow-through Routing）：信号从连接器引脚出来，必须“直线穿过”TVS 焊盘中心，再经串联限流电阻进入 IC，绝不能把 TVS 当成“T 型分支”挂在主线旁边；② TVS 的接地焊盘必须就近打多个宽大过孔直连完整参考地平面（或独立干净的接插件大地），将回流电感压至 <0.5 nH；③ 保护链路前半段（连接器至 TVS）应远离敏感模拟/时钟走线，防止瞬态大电流通过空间互感串扰整板。',
        keyPoints: [
          '“先经过 TVS，再过限流电阻，最后进芯片”——若把电阻放在连接器与 TVS 之间，不仅电阻承受全部 8kV 高压易击穿打火，还增加了 TVS 前端阻抗。',
          '高速差分对（USB/HDMI）选型应优先选择“直通式封装”（如 DFN2510-10/DFN1006 阵列），让差分对无需绕弯打孔即可从 TVS 焊盘直穿过去。',
          '若外壳为金属机箱，接插件外壳与 TVS 接地可经由低感路径泄放至机壳大地（Chassis GND），并与板内数字地（DGND）单点或通过阻容可控耦合。',
        ],
      },
    ],
    formulas: [
      {
        name: 'TVS 动态钳位电压与峰值脉冲功率',
        latex: String.raw`V_C \approx V_{\mathrm{BR}} + I_{\mathrm{PP}} \cdot R_{\mathrm{dyn}}, \qquad P_{\mathrm{PP}} = V_C \cdot I_{\mathrm{PP}}`,
        variables: [
          { symbol: 'V_C', meaning: '大电流冲击下 TVS 两端实际达到的最高钳位电压', unit: 'V' },
          { symbol: 'V_{BR}', meaning: '击穿电压（1 mA 测试条件）', unit: 'V' },
          { symbol: 'I_{PP}', meaning: '峰值脉冲泄放电流', unit: 'A' },
          { symbol: 'R_{dyn}', meaning: 'TVS 击穿后的动态等效串联内阻', unit: 'Ω' },
          { symbol: 'P_{PP}', meaning: 'TVS 额定峰值脉冲功率（常见 8/20μs 或 10/1000μs 标定）', unit: 'W' },
        ],
      },
      {
        name: 'TVS 与限流电阻协同降压计算',
        latex: String.raw`R_{\mathrm{series}} \ge \frac{V_{C(\max)} - (V_{\mathrm{DD}} + V_f)}{I_{\mathrm{inj(\max)}}}`,
        variables: [
          { symbol: 'R_{series}', meaning: 'TVS 与 IC 引脚之间的最小串联限流电阻', unit: 'Ω' },
          { symbol: 'V_{C(max)}', meaning: 'ESD 冲击下 TVS 的最大残余钳位电压', unit: 'V' },
          { symbol: 'V_{DD} + V_f', meaning: 'IC 内部保护二极管导通钳位电位（约 VDD + 0.7 V）', unit: 'V' },
          { symbol: 'I_{inj(max)}', meaning: 'IC 引脚允许的最大瞬态/持续注入电流', unit: 'A' },
        ],
        note: '例如 VC=14V、VDD=3.3V(钳位 4.0V)，若限流进芯片不超过 100 mA 瞬态冲击，R_series ≥ (14-4)/0.1 = 100 Ω。',
      },
      {
        name: 'TVS 支线寄生电感感应尖峰压降',
        latex: String.raw`V_{\mathrm{stub}} = L_{\mathrm{stub}} \cdot \frac{\mathrm{d}i}{\mathrm{d}t}`,
        variables: [
          { symbol: 'V_{stub}', meaning: '由分支走线及过孔电感引起的额外瞬态尖峰电压', unit: 'V' },
          { symbol: 'L_{stub}', meaning: 'TVS 支路及地回流路径总寄生电感（约 1 nH/mm）', unit: 'H' },
          { symbol: '\\mathrm{d}i/\\mathrm{d}t', meaning: 'ESD 电流上升斜率（8kV 接触放电达 30~40 A/ns）', unit: 'A/s' },
        ],
        note: '哪怕仅有 2 mm 额外分支走线（约 2 nH），在 30 A/ns 下也会叠加 60 V 尖峰，这就是穿行式布局如此关键的物理原因。',
      },
    ],
    diagram: {
      type: 's4-esd-tvs',
      title: 'TVS 钳位特性曲线对比与零支线直通 PCB 布局',
      caption: '左图对比常规雪崩型与回弹型 TVS 的 I-V 特性；右图展示“连接器→TVS→限流电阻→IC”的零支线穿行布线法',
    },
    pitfalls: [
      {
        title: '把 TVS 挂在主干信号线旁边的长“T 型支线”上，导致静电测试依然打死芯片',
        mistake:
          '布局时把信号线从连接器直接拉向 MCU，最后在空余角落顺手拉出一根 8 mm 长的分支走线接 TVS，自以为“已经焊了防静电管”。',
        solution:
          '8 mm 分支电感在 30 A/ns 下会产生超过 200 V 的感性阻挡，ESD 脉冲会直接跳过支线冲进芯片！必须改为无支线穿行式走线（信号线直接经过 TVS 焊盘后再去限流电阻与芯片）。',
        severity: 'critical',
      },
      {
        title: '在电源轨或热插拔接口错用 V_hold 低于最高工作电压的 Snapback TVS',
        mistake:
          '给 5 V USB VBUS 挑了一颗回弹维持电压 V_hold = 4.2 V 的深回弹 TVS 来追求低钳位压，结果打一次 4 kV 静电后 TVS 发生闩锁不恢复，直接把 5 V 电源短路拉死冒烟。',
        solution:
          '电源线优先使用非回弹型（Non-Snapback）大功率 TVS，或严格确保 Snapback 器件的最小 V_hold_min 大于电源极限最高电压（含过冲至少 20% 裕量）。',
        severity: 'critical',
      },
      {
        title: '把普通几十 pF 结电容的通用 TVS 焊在 USB 2.0 高速或千兆以太网线上',
        mistake:
          'BOM 库里随便抓了一颗低成本 30 pF 的双向 TVS 贴在 USB D+/D- 上，静电过了，但电脑频繁识别不到高速设备或传输频频断连。',
        solution:
          '高速差分口必须根据速率严格限制 TVS 结电容：USB 2.0 Full Speed (<15 pF)，USB 2.0 High Speed (<1.5 pF)，USB 3.x / HDMI / Type-C (<0.3 pF)。',
        severity: 'warning',
      },
      {
        title: '把限流电阻放在连接器最前端，TVS 放在限流电阻后面',
        mistake:
          '错误地画成“连接器 → 100Ω 电阻 → TVS → IC”，测试 8 kV 接触放电时高压直接跨接在贴片电阻两端导致表面飞弧拉裂甚至电阻阻值永久漂移开路。',
        solution:
          '永远采用“连接器 → TVS（泄放 99% 能量）→ 限流电阻（消耗残压）→ IC”的拓扑顺序，且限流电阻功率/脉冲耐压需按最恶劣残压校核。',
        severity: 'warning',
      },
    ],
    linkedLab: {
      labId: 'calc',
      calcTab: 'led',
      label: '核算保护串口限流电阻功耗',
      description: '评估端口串联限流电阻在瞬态或持续过压下的功率裕量',
    },
    flashcards: [
      {
        id: 'fc-s4-esd-1',
        nodeId: 's4-esd-tvs',
        stageId: 'stage-4',
        category: 'concept',
        front: '为什么 PCB 布局时要求信号线必须“直线穿过 TVS 焊盘”，而不能把 TVS 放在一段 5 mm 长的“T 型支线”上？',
        back: 'IEC 61000-4-2 接触放电上升沿仅 0.7~1 ns，电流变化率 di/dt 高达 30 A/ns。5 mm 支线约有 5 nH 寄生电感，会产生 V = L·di/dt = 150 V 的感应反压，把高频脉冲“堵”回主线直接冲入后级 IC。',
        formulaLatex: String.raw`V_{\mathrm{stub}} = L_{\mathrm{stub}} \cdot \frac{\mathrm{d}i}{\mathrm{d}t} \approx 5\,\mathrm{nH} \times 30\,\mathrm{A/ns} = 150\,\mathrm{V}`,
      },
      {
        id: 'fc-s4-esd-2',
        nodeId: 's4-esd-tvs',
        stageId: 'stage-4',
        category: 'selection',
        front: '选型回弹型（Snapback）TVS 保护电源或强驱动总线时，最致命的一条禁止触碰的红线是什么？',
        back: 'Snapback TVS 触发后会回弹跌落到低维持电压 V_hold。必须保证器件手册规定的 V_hold(min) 绝对高于该线路可能出现的最高稳态及瞬态电源电压，否则一次 ESD 触发后电源会持续维持 TVS 导通（闩锁效应），直到把电源或 TVS 烧毁。',
      },
      {
        id: 'fc-s4-esd-3',
        nodeId: 's4-esd-tvs',
        stageId: 'stage-4',
        category: 'formula',
        front: '某 3.3 V MCU UART 引脚前端保护电路为“接口→TVS→R_series→MCU”，已知 8kV ESD 下 TVS 钳位压 V_C = 12 V，MCU 内部保护管钳位 4.0 V 且允许最大瞬态注入 50 mA，限流电阻最小选多大？',
        back: 'R_series ≥ (12 - 4.0) / 0.05 = 160 Ω（工程取 180 Ω 或 220 Ω 抗脉冲厚膜电阻，需同时核查该阻值对 UART 波特率上升沿 RC 延迟的影响）。',
        formulaLatex: String.raw`R_{\mathrm{series}} \ge \frac{12 - 4.0}{0.05} = 160\,\Omega`,
      },
      {
        id: 'fc-s4-esd-4',
        nodeId: 's4-esd-tvs',
        stageId: 'stage-4',
        category: 'selection',
        front: '保护 USB 2.0 High-Speed (480 Mbps) 与普通低速 GPIO 时，TVS 关键参数中最显著的选型差异是什么？',
        back: '结电容 Cj。普通低速 GPIO 可接受几十到上百 pF 的通用 TVS；而 480 Mbps 高速差分线必须选用超低电容 ESD 阵列（Cj < 1~1.5 pF，5 Gbps 以上需 < 0.3 pF）并采用直通式封装，否则信号边沿被严重滤波导致眼图闭合。',
      },
    ],
  },
];
