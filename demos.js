/**
 * =========================================================================
 *  多项目 Demo 工程配置文件 (demos.js)
 * =========================================================================
 *  你可以在这里自由修改已有项目的按钮、指令、动作组、遥测标签和默认参数，
 *  或者直接复制一个对象块新增第 5 个、第 6 个项目 Demo！
 *
 *  修改保存后，在遥控器「设置 → 项目 Demo 管理」里点「恢复当前 Demo 为工程默认」
 *  即可立即同步你在工程里改好的配置（新增的 Demo 刷新页面会自动出现）。
 * =========================================================================
 */

window.NAILONG_DEMOS = [
  /* -------------------- 1. 工训工程车 Demo (已对齐 Engineering_Training_Cart/MC02 dvc_hc04.c) -------------------- */
  {
    id: 'engineering_car',
    name: '工训工程车',
    icon: '🚜',
    desc: '对齐 dvc_hc04.c：全向底盘 + 塔吊升降/伸缩/云台/夹爪点动与复位',
    telemetryLabels: ['C°', 'G°', 'L mm', 'T mm'],
    rightMetrics: [
      { label: '夹爪', keys: ['C', 'CLAW', 'CA'], unit: '°' },
      { label: '云台', keys: ['G', 'GIM', 'GIMBAL'], unit: '°' },
      { label: '托盘', keys: ['P', 'TRAY', 'PLAT'], unit: '°' },
      { label: '升降', keys: ['L', 'LIFT'], unit: 'mm' },
      { label: '伸缩', keys: ['T', 'TELE', 'TELESCOPE'], unit: 'mm' },
    ],
    dpad: {
      up:    { type: 'cmd', label: '升降+', cmd: '!ACT:UP#',   repeat: true },
      down:  { type: 'cmd', label: '升降-', cmd: '!ACT:DOWN#', repeat: true },
      left:  { type: 'cmd', label: '伸缩-', cmd: '!ACT:IN#',   repeat: true },
      right: { type: 'cmd', label: '伸缩+', cmd: '!ACT:OUT#',  repeat: true },
    },
    settings: {
      protocol: 'hc04',
      blePreset: 'hc04',
      maxMove: 60,
      maxTurn: 30,
      deadzone: 4,
      intervalMs: 40,
      rightHorizontalOnly: true,
      theme: 'dark',
    },
    singleActions: [
      { id: 'eng_grab',  name: '夹爪闭合',   cmd: '!ACT:GRAB#',  icon: '🦾', mood: 'wink',   quick: true,  repeat: false },
      { id: 'eng_drop',  name: '夹爪打开',   cmd: '!ACT:DROP#',  icon: '👐', mood: 'ready',  quick: true,  repeat: false },
      { id: 'eng_giml',  name: '云台 +10°',  cmd: '!ACT:GIML#',  icon: '↺',  mood: 'wave',   quick: true,  repeat: true  },
      { id: 'eng_gimr',  name: '云台 -10°',  cmd: '!ACT:GIMR#',  icon: '↻',  mood: 'peace',  quick: true,  repeat: true  },
      { id: 'eng_trayl', name: '托盘 +10°',  cmd: '!ACT:TRAYL#', icon: '⟲',  mood: 'wave',   quick: true,  repeat: true  },
      { id: 'eng_trayr', name: '托盘 -10°',  cmd: '!ACT:TRAYR#', icon: '⟳',  mood: 'peace',  quick: true,  repeat: true  },
      { id: 'eng_home',  name: '塔吊复位',   cmd: '!ACT:HOME#',  icon: '🏠', mood: 'burger', quick: false, repeat: false },
      { id: 'eng_beep',  name: '蜂鸣测试',   cmd: '!ACT:BEEP#',  icon: '🔔', mood: 'wink',   quick: false, repeat: false },
      { id: 'eng_up',    name: '升降 +10',   cmd: '!ACT:UP#',    icon: '⬆️', mood: 'run',    quick: false, repeat: true  },
      { id: 'eng_down',  name: '升降 -10',   cmd: '!ACT:DOWN#',  icon: '⬇️', mood: 'sit',    quick: false, repeat: true  },
      { id: 'eng_out',   name: '伸缩 +10',   cmd: '!ACT:OUT#',   icon: '➡️', mood: 'run',    quick: false, repeat: true  },
      { id: 'eng_in',    name: '伸缩 -10',   cmd: '!ACT:IN#',    icon: '⬅️', mood: 'sit',    quick: false, repeat: true  },
    ],
    groups: [
      {
        id: 'eng_grp_init',
        name: '解锁 + 塔吊一键复位',
        desc: '解锁底盘 → 塔吊归位 (140/5/0°) → 蜂鸣提示',
        steps: [
          { label: '解锁底盘', cmd: '!AA#',       delay: 300 },
          { label: '塔吊复位', cmd: '!ACT:HOME#', delay: 900 },
          { label: '蜂鸣提示', cmd: '!ACT:BEEP#', delay: 300 },
        ],
      },
      {
        id: 'eng_grp_pick',
        name: '伸出下降夹取测试',
        desc: '张爪 → 伸出 20mm → 下降 20mm → 夹紧 → 抬升 20mm',
        steps: [
          { label: '夹爪打开', cmd: '!ACT:DROP#', delay: 400 },
          { label: '伸缩伸出', cmd: '!ACT:OUT#',  delay: 450 },
          { label: '继续伸出', cmd: '!ACT:OUT#',  delay: 450 },
          { label: '升降下降', cmd: '!ACT:DOWN#', delay: 500 },
          { label: '继续下降', cmd: '!ACT:DOWN#', delay: 500 },
          { label: '夹爪闭合', cmd: '!ACT:GRAB#', delay: 500 },
          { label: '升降抬升', cmd: '!ACT:UP#',   delay: 500 },
          { label: '继续抬升', cmd: '!ACT:UP#',   delay: 500 },
        ],
      },
      {
        id: 'eng_grp_check',
        name: '塔吊与云台全机构自检',
        desc: '开合夹爪 → 云台左右点动 → 塔吊复位 → 蜂鸣',
        steps: [
          { label: '夹爪打开',  cmd: '!ACT:DROP#', delay: 450 },
          { label: '夹爪闭合',  cmd: '!ACT:GRAB#', delay: 450 },
          { label: '云台左转',  cmd: '!ACT:GIML#', delay: 500 },
          { label: '云台右转',  cmd: '!ACT:GIMR#', delay: 500 },
          { label: '塔吊复位',  cmd: '!ACT:HOME#', delay: 900 },
          { label: '完成蜂鸣',  cmd: '!ACT:BEEP#', delay: 300 },
        ],
      },
      {
        id: 'eng_grp_safe',
        name: '工程车安全复位锁定',
        desc: '底盘停车 → 塔吊复位 → 急停锁定',
        steps: [
          { label: '底盘停车', cmd: '!SS#',       delay: 250 },
          { label: '塔吊复位', cmd: '!ACT:HOME#', delay: 800 },
          { label: '停车锁定', cmd: '!XX#',       delay: 200 },
        ],
      },
    ],
  },

  /* -------------------- 2. ROBOCON 四足机器人 Demo -------------------- */
  {
    id: 'robocon_quadruped',
    name: 'ROBOCON 四足',
    icon: '🐕',
    desc: 'ROBOCON 四足机器人步态切换 / 站立趴下 / 越障跳跃与零点标定',
    telemetryLabels: ['步态', '俯仰', '横滚', '电压'],
    rightMetrics: [
      { label: '步态', keys: ['GAIT', 'MODE', 'M'], unit: '' },
      { label: '俯仰', keys: ['P', 'PITCH'], unit: '°' },
      { label: '横滚', keys: ['R', 'ROLL'], unit: '°' },
      { label: '电压', keys: ['V', 'BAT', 'VOLT'], unit: 'V' },
    ],
    dpad: {
      up:    { type: 'cmd', label: '起立', cmd: '!DOG:STAND#', repeat: false },
      down:  { type: 'cmd', label: '趴下', cmd: '!DOG:LIE#',   repeat: false },
      left:  { type: 'cmd', label: '小跑', cmd: '!DOG:TROT#',  repeat: false },
      right: { type: 'cmd', label: '跳跃', cmd: '!DOG:JUMP#',  repeat: false },
    },
    settings: {
      protocol: 'hc04',
      blePreset: 'hc04',
      maxMove: 65,
      maxTurn: 35,
      deadzone: 4,
      intervalMs: 40,
      rightHorizontalOnly: true,
      theme: 'light',
    },
    singleActions: [
      { id: 'dog_stand', name: '起立站姿',   cmd: '!DOG:STAND#', icon: '🧍', mood: 'ready',  quick: true },
      { id: 'dog_trot',  name: '小跑 Trot',  cmd: '!DOG:TROT#',  icon: '🐾', mood: 'run',    quick: true },
      { id: 'dog_jump',  name: '原地跳跃',   cmd: '!DOG:JUMP#',  icon: '🦘', mood: 'peace',  quick: true },
      { id: 'dog_lie',   name: '趴下休眠',   cmd: '!DOG:LIE#',   icon: '🛌', mood: 'sit',    quick: true },
      { id: 'dog_run',   name: '竞速步态',   cmd: '!DOG:RUN#',   icon: '⚡', mood: 'run',    quick: false },
      { id: 'dog_climb', name: '爬坡越障',   cmd: '!DOG:CLIMB#', icon: '🪜', mood: 'wink',   quick: false },
      { id: 'dog_zero',  name: '零点标定',   cmd: '!DOG:ZERO#',  icon: '🎯', mood: 'burger', quick: false },
      { id: 'dog_damp',  name: '阻尼软停',   cmd: '!DOG:DAMP#',  icon: '🛑', mood: 'pout',   quick: false },
    ],
    groups: [
      {
        id: 'dog_grp_start',
        name: '开机起立进入 Trot',
        desc: '解锁 → 起立站稳 → 切换小跑步态',
        steps: [
          { label: '解锁电机', cmd: '!AA#',        delay: 300 },
          { label: '起立站姿', cmd: '!DOG:STAND#', delay: 1000 },
          { label: '小跑步态', cmd: '!DOG:TROT#',  delay: 400 },
        ],
      },
      {
        id: 'dog_grp_leap',
        name: '越障起跳连招',
        desc: '切换越障模式 → 蓄力跳跃 → 恢复 Trot',
        steps: [
          { label: '越障姿态', cmd: '!DOG:CLIMB#', delay: 600 },
          { label: '起跳跨越', cmd: '!DOG:JUMP#',  delay: 900 },
          { label: '恢复小跑', cmd: '!DOG:TROT#',  delay: 400 },
        ],
      },
      {
        id: 'dog_grp_calib',
        name: '零点标定与站立自检',
        desc: '趴下 → 关节零点标定 → 起立站姿',
        steps: [
          { label: '趴下回位', cmd: '!DOG:LIE#',   delay: 800 },
          { label: '零点标定', cmd: '!DOG:ZERO#',  delay: 900 },
          { label: '起立检测', cmd: '!DOG:STAND#', delay: 800 },
        ],
      },
      {
        id: 'dog_grp_safe',
        name: '安全趴下阻尼锁',
        desc: '底盘停车 → 平稳趴下 → 阻尼保护 → 锁定',
        steps: [
          { label: '停止运动', cmd: '!SS#',       delay: 300 },
          { label: '平稳趴下', cmd: '!DOG:LIE#',  delay: 900 },
          { label: '阻尼保护', cmd: '!DOG:DAMP#', delay: 300 },
          { label: '系统锁定', cmd: '!XX#',       delay: 200 },
        ],
      },
    ],
  },

  /* -------------------- 3. RC2027 主赛道 Demo -------------------- */
  {
    id: 'robocon_main',
    name: 'RC2027 主赛道',
    icon: '🏛️',
    desc: 'ROBOCON 2027 女娲补天主赛道全自动 / 半自动机构联调',
    telemetryLabels: ['神石', '机构', '射速', '电压'],
    rightMetrics: [
      { label: '夹爪', keys: ['C', 'CLAW'], unit: '°' },
      { label: '云台', keys: ['G', 'GIM'], unit: '°' },
      { label: '升降', keys: ['L', 'LIFT'], unit: 'mm' },
      { label: '伸缩', keys: ['T', 'TELE'], unit: 'mm' },
    ],
    dpad: {
      up:    { type: 'cmd', label: '展开', cmd: '!RC:EXTEND#',  repeat: false },
      down:  { type: 'cmd', label: '收回', cmd: '!RC:RETRACT#', repeat: false },
      left:  { type: 'cmd', label: '拾取', cmd: '!RC:PICK#',    repeat: false },
      right: { type: 'cmd', label: '投放', cmd: '!RC:PLACE#',   repeat: false },
    },
    settings: {
      protocol: 'hc04',
      blePreset: 'hc04',
      maxMove: 70,
      maxTurn: 35,
      deadzone: 4,
      intervalMs: 40,
      rightHorizontalOnly: true,
      theme: 'nvwa',
    },
    singleActions: [
      { id: 'rc_pick',    name: '拾取神石',   cmd: '!RC:PICK#',    icon: '🪨', mood: 'wink',   quick: true },
      { id: 'rc_place',   name: '补天投放',   cmd: '!RC:PLACE#',   icon: '🏛️', mood: 'peace',  quick: true },
      { id: 'rc_shoot',   name: '发射/击打',  cmd: '!RC:SHOOT#',   icon: '🎯', mood: 'run',    quick: true },
      { id: 'rc_auto',    name: '自动巡航',   cmd: '!RC:AUTO#',    icon: '🤖', mood: 'ready',  quick: true },
      { id: 'rc_extend',  name: '机构展开',   cmd: '!RC:EXTEND#',  icon: '⬆️', mood: 'wave',   quick: false },
      { id: 'rc_retract', name: '机构收回',   cmd: '!RC:RETRACT#', icon: '⬇️', mood: 'sit',    quick: false },
      { id: 'rc_gyro0',   name: '陀螺仪清零', cmd: '!RC:GYRO0#',   icon: '🧭', mood: 'burger', quick: false },
      { id: 'rc_home',    name: '回出发区',   cmd: '!RC:HOME#',    icon: '🏠', mood: 'ready',  quick: false },
    ],
    groups: [
      {
        id: 'rc_grp_init',
        name: '开场展开 + 陀螺仪清零',
        desc: '解锁 → 陀螺仪归零 → 机构展开就绪',
        steps: [
          { label: '解锁出发',   cmd: '!AA#',        delay: 300 },
          { label: '陀螺仪清零', cmd: '!RC:GYRO0#',  delay: 400 },
          { label: '机构展开',   cmd: '!RC:EXTEND#', delay: 800 },
        ],
      },
      {
        id: 'rc_grp_stone',
        name: '神石拾取 → 补天投放',
        desc: '拾取五彩神石 → 稳定抬升 → 补天投放',
        steps: [
          { label: '拾取神石', cmd: '!RC:PICK#',  delay: 700 },
          { label: '补天投放', cmd: '!RC:PLACE#', delay: 800 },
        ],
      },
      {
        id: 'rc_grp_fire',
        name: '自动瞄准发射连招',
        desc: '自动巡航对位 → 触发发射 → 停车待命',
        steps: [
          { label: '自动对位', cmd: '!RC:AUTO#',  delay: 700 },
          { label: '触发发射', cmd: '!RC:SHOOT#', delay: 600 },
          { label: '稳稳停下', cmd: '!SS#',       delay: 250 },
        ],
      },
      {
        id: 'rc_grp_safe',
        name: '赛后安全收拢归位',
        desc: '停车 → 收回机构 → 锁定待机',
        steps: [
          { label: '底盘停车', cmd: '!SS#',         delay: 250 },
          { label: '机构收回', cmd: '!RC:RETRACT#', delay: 750 },
          { label: '停车锁定', cmd: '!XX#',         delay: 200 },
        ],
      },
    ],
  },

  /* -------------------- 4. 默认通用 Demo（原奶龙配置） -------------------- */
  {
    id: 'nailong_default',
    name: '通用 Demo',
    icon: '🐉',
    desc: '通用双摇杆与基础动作连招调试模板（原奶龙默认配置）',
    telemetryLabels: ['CH1', 'CH2', 'CH3', 'CH4'],
    rightMetrics: [
      { label: '夹爪', keys: ['C', 'CLAW'], unit: '°' },
      { label: '云台', keys: ['G', 'GIM'], unit: '°' },
      { label: '升降', keys: ['L', 'LIFT'], unit: 'mm' },
      { label: '伸缩', keys: ['T', 'TELE'], unit: 'mm' },
    ],
    dpad: {
      up:    { type: 'jog', label: '微进', cmd: '!FF#', repeat: true },
      down:  { type: 'jog', label: '微退', cmd: '!BB#', repeat: true },
      left:  { type: 'jog', label: '微左', cmd: '!LL#', repeat: true },
      right: { type: 'jog', label: '微右', cmd: '!RR#', repeat: true },
    },
    settings: {
      protocol: 'hc04',
      blePreset: 'hc04',
      maxMove: 60,
      maxTurn: 30,
      deadzone: 4,
      intervalMs: 40,
      rightHorizontalOnly: true,
      theme: 'nailong',
    },
    singleActions: [
      { id: 'act_wave',   name: '打招呼挥手', cmd: '!ACT:WAVE#',  icon: '👋', mood: 'wave',   quick: true },
      { id: 'act_grab',   name: '夹爪抓取',   cmd: '!ACT:GRAB#',  icon: '🦾', mood: 'wink',   quick: true },
      { id: 'act_drop',   name: '夹爪释放',   cmd: '!ACT:DROP#',  icon: '📦', mood: 'ready',  quick: true },
      { id: 'act_cheer',  name: '比耶庆祝',   cmd: '!ACT:CHEER#', icon: '✌️', mood: 'peace',  quick: true },
      { id: 'act_lift_u', name: '机构抬升',   cmd: '!ACT:UP#',    icon: '⬆️', mood: 'run',    quick: false },
      { id: 'act_lift_d', name: '机构下降',   cmd: '!ACT:DOWN#',  icon: '⬇️', mood: 'sit',    quick: false },
      { id: 'act_beep',   name: '蜂鸣器嘀嘀', cmd: '!ACT:BEEP#',  icon: '🔔', mood: 'wink',   quick: false },
      { id: 'act_home',   name: '一键归中',   cmd: '!ACT:HOME#',  icon: '🏠', mood: 'burger', quick: false },
    ],
    groups: [
      {
        id: 'grp_intro',
        name: '开场元气亮相',
        desc: '解锁 → 挥手打招呼 → 蜂鸣器欢呼 → 比耶定格',
        steps: [
          { label: '解锁准备',   cmd: '!AA#',        delay: 300 },
          { label: '打招呼挥手', cmd: '!ACT:WAVE#',  delay: 800 },
          { label: '蜂鸣器欢呼', cmd: '!ACT:BEEP#',  delay: 500 },
          { label: '比耶庆祝',   cmd: '!ACT:CHEER#', delay: 600 },
        ],
      },
      {
        id: 'grp_pick',
        name: '自动抓取抬升连招',
        desc: '下降对位 → 夹爪抓取 → 抬升到位 → 提示音',
        steps: [
          { label: '机构下降', cmd: '!ACT:DOWN#', delay: 700 },
          { label: '夹爪抓取', cmd: '!ACT:GRAB#', delay: 600 },
          { label: '机构抬升', cmd: '!ACT:UP#',   delay: 800 },
          { label: '完成提示', cmd: '!ACT:BEEP#', delay: 300 },
        ],
      },
      {
        id: 'grp_dance',
        name: '奶龙胜利转圈舞',
        desc: '左旋半圈 → 右旋半圈 → 停车 → 比耶庆祝',
        steps: [
          { label: '开心左旋', cmd: '!QQ#',        delay: 650 },
          { label: '开心右旋', cmd: '!EE#',        delay: 650 },
          { label: '稳稳停下', cmd: '!SS#',        delay: 300 },
          { label: '双手比耶', cmd: '!ACT:CHEER#', delay: 600 },
        ],
      },
      {
        id: 'grp_safe',
        name: '一键安全收尾归位',
        desc: '停车 → 机构归中 → 锁定待机',
        steps: [
          { label: '底盘停车', cmd: '!SS#',       delay: 300 },
          { label: '机构归中', cmd: '!ACT:HOME#', delay: 700 },
          { label: '停车锁定', cmd: '!XX#',       delay: 200 },
        ],
      },
    ],
  },
];
