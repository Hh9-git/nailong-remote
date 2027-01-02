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
  /* -------------------- 1. 工训工程车 / 2027 工创智能搬运 Demo -------------------- */
  {
    id: 'engineering_car',
    name: '工训智能搬运',
    icon: '🚜',
    layout: 'gcxl_et_cart',
    desc: '2027工创智能搬运：保留五项实时机构数显 + 可缩放2400×2400赛道地图 + 任务码与压线/15s停滞监控',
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
        id: 'eng_grp_qr',
        name: '0x01 识别姿态 + 扫码请求',
        desc: '塔吊切识别姿态 → 发送 0x01 扫码请求 → 蜂鸣提示',
        steps: [
          { label: '识别姿态', cmd: '!ACT:IDENT#',  delay: 900 },
          { label: '扫码请求', cmd: '!ACT:REQ_QR#', delay: 400 },
          { label: '蜂鸣提示', cmd: '!ACT:BEEP#',   delay: 200 },
        ],
      },
      {
        id: 'eng_grp_grab_tbl',
        name: '0x04 原料台抓取 → 放托盘1号位',
        desc: '执行 Tower_Grab_Table_ToCar(1) 并计入抓取数',
        steps: [
          { label: '物料台抓取放托盘1', cmd: '!ACT:GRAB_TBL1#', delay: 5000 },
          { label: '完成提示',         cmd: '!ACT:BEEP#',      delay: 200 },
        ],
      },
      {
        id: 'eng_grp_put_ring',
        name: '0x06 色环校准 + 地面放料(中位)',
        desc: '发 0x04 色环校准 → 从托盘1取料 → 放地面2号位',
        steps: [
          { label: '色环校准请求', cmd: '!ACT:REQ_RING#',   delay: 400 },
          { label: '托盘1取料',    cmd: '!ACT:GRAB_TRAY1#', delay: 4800 },
          { label: '地面2号位放料', cmd: '!ACT:PUT_G2#',    delay: 4600 },
          { label: '完成提示',     cmd: '!ACT:BEEP#',       delay: 200 },
        ],
      },
      {
        id: 'eng_grp_grab_ground',
        name: '0x04 地面抓取(中位) → 放托盘1号位',
        desc: '地面2号位抓取 → 放回车上托盘1号位',
        steps: [
          { label: '地面2号位抓取', cmd: '!ACT:GRAB_G2#',  delay: 5200 },
          { label: '放回托盘1号位', cmd: '!ACT:PUT_CAR1#', delay: 3800 },
          { label: '完成提示',      cmd: '!ACT:BEEP#',     delay: 200 },
        ],
      },
      {
        id: 'eng_grp_put_stack',
        name: '0x07 码垛校准 + 码垛放料(中位)',
        desc: '发 0x07 码垛校准 → 从托盘1取料 → 码垛2号位',
        steps: [
          { label: '码垛校准请求', cmd: '!ACT:REQ_STACK#',  delay: 400 },
          { label: '托盘1取料',    cmd: '!ACT:GRAB_TRAY1#', delay: 4800 },
          { label: '码垛2号位放料', cmd: '!ACT:PUT_S2#',    delay: 4200 },
          { label: '完成提示',     cmd: '!ACT:BEEP#',       delay: 200 },
        ],
      },
      {
        id: 'eng_grp_safe',
        name: '行驶姿态 / 安全复位锁定',
        desc: '底盘停车 → 塔吊复位 → 急停锁定',
        steps: [
          { label: '底盘停车', cmd: '!SS#',       delay: 250 },
          { label: '塔吊复位', cmd: '!ACT:HOME#', delay: 900 },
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

  /* -------------------- 3. RC2027 主赛道 · BR 建筑机器人专版 -------------------- */
  {
    id: 'robocon_main',
    name: 'RC2027 · BR建筑机',
    icon: '🏛️',
    layout: 'rc2027_br',
    desc: '女娲补天 BR(R2) 全流程专版：调车/比赛双态锁 · 3×4建塔夺塔矩阵 · L1/L2选点盘 · 保护法则与3分钟计时',
    telemetryLabels: ['双槽', '层高', '气压', '电压'],
    rightMetrics: [
      { label: '升降', keys: ['L', 'LIFT', 'Z'], unit: 'mm' },
      { label: '前探', keys: ['T', 'TELE', 'EXT'], unit: 'mm' },
      { label: '翻腕', keys: ['W', 'WRIST', 'G'], unit: '°' },
      { label: '气压', keys: ['P', 'VAC', 'AIR'], unit: 'kPa' },
      { label: '对位Δ', keys: ['E', 'ERR', 'DX'], unit: 'mm' },
    ],
    dpad: {
      up:    { type: 'cmd', label: '升降+', cmd: '!BR:LIFT_UP#',   repeat: true },
      down:  { type: 'cmd', label: '升降-', cmd: '!BR:LIFT_DN#',   repeat: true },
      left:  { type: 'cmd', label: '前探-', cmd: '!BR:EXT_IN#',    repeat: true },
      right: { type: 'cmd', label: '前探+', cmd: '!BR:EXT_OUT#',   repeat: true },
    },
    brMatrix: [
      { id: 'br_m1',  name: '传递待命',   sub: '安全线外',   cmd: '!BR:TF_WAIT#',        icon: '📥', cat: 'tf' },
      { id: 'br_m2',  name: '车车接料',   sub: 'TR→BR对接',  cmd: '!BR:TF_HANDOFF#',     icon: '🤝', cat: 'tf' },
      { id: 'br_m3',  name: '地面拾块',   sub: '主动抬起',   cmd: '!BR:TF_PICK#',        icon: '🏗️', cat: 'tf', slotDelta: 1 },
      { id: 'br_m4',  name: '接五色石',   sub: '独占锁激活', cmd: '!BR:STONE_PICK#',     icon: '🔮', cat: 'stone', holdStone: true },
      { id: 'br_m5',  name: '放1层塔基',  sub: '0mm·绿框内', cmd: '!BR:PUT_BASE#',       icon: '1️⃣', cat: 'build', towerStep: 1, slotDelta: -1 },
      { id: 'br_m6',  name: '放2层中段',  sub: '+350mm叠放', cmd: '!BR:PUT_MID#',        icon: '2️⃣', cat: 'build', towerStep: 2, slotDelta: -1 },
      { id: 'br_m7',  name: '放3层塔顶',  sub: '+700mm同色', cmd: '!BR:PUT_TOP#',        icon: '3️⃣', cat: 'build', towerStep: 3, slotDelta: -1, needL2Check: true },
      { id: 'br_m8',  name: '基+中连放',  sub: '双槽叠半塔', cmd: '!BR:PUT_DOUBLE#',     icon: '⚡', cat: 'build', towerStep: 2, slotDelta: -2 },
      { id: 'br_m9',  name: '车内翻正',   sub: '本队色朝上', cmd: '!BR:ALIGN_TOP#',      icon: '🎨', cat: 'top' },
      { id: 'br_m10', name: '夺塔翻顶',   sub: '禁碰下层塔', cmd: '!BR:FLIP_ENEMY_TOP#', icon: '⚔️', cat: 'steal', stealTop: true },
      { id: 'br_m11', name: '放中央基座', sub: '800mm·+255', cmd: '!BR:STONE_PLACE#',    icon: '★',  cat: 'stone', placeStone: true },
      { id: 'br_m12', name: '松爪全收',   sub: '<700³脱开',  cmd: '!BR:SAFE_RELEASE#',   icon: '🔓', cat: 'safe', clearHold: true },
    ],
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
      { id: 'br_claw1', name: '1号爪开合', cmd: '!BR:CLAW1_TOG#', icon: '🦾', mood: 'wink',   quick: true,  repeat: false },
      { id: 'br_claw2', name: '2号爪开合', cmd: '!BR:CLAW2_TOG#', icon: '👐', mood: 'ready',  quick: true,  repeat: false },
      { id: 'br_w_p',   name: '翻腕 +90°', cmd: '!BR:WRIST_P90#', icon: '↺',  mood: 'wave',   quick: true,  repeat: true  },
      { id: 'br_w_m',   name: '翻腕 -90°', cmd: '!BR:WRIST_M90#', icon: '↻',  mood: 'peace',  quick: true,  repeat: true  },
      { id: 'br_pump',  name: '吸盘气泵',  cmd: '!BR:PUMP_TOG#',  icon: '💨', mood: 'run',    quick: true,  repeat: false },
      { id: 'br_vis',   name: '绿框对位',  cmd: '!BR:VIS_ALIGN#', icon: '🎯', mood: 'burger', quick: true,  repeat: false },
      { id: 'br_gyro0', name: 'OPS清零',   cmd: '!BR:GYRO0#',     icon: '🧭', mood: 'burger', quick: false, repeat: false },
      { id: 'br_home',  name: '机构归零',  cmd: '!BR:HOME#',      icon: '🏠', mood: 'ready',  quick: false, repeat: false },
    ],
    groups: [
      {
        id: 'br_grp_open',
        name: '开场爬坡 → 传递区接双块',
        desc: '解锁 → 坡道上L1 → 传递区接2块塔基/中段',
        steps: [
          { label: '解锁底盘',   cmd: '!AA#',            delay: 250 },
          { label: '坡道爬上L1', cmd: '!BR:CLIMB:RAMP#', delay: 1200 },
          { label: '传递区拾块', cmd: '!BR:TF_PICK#',    delay: 900 },
        ],
      },
      {
        id: 'br_grp_fulltower',
        name: '当前建塔处一键建全塔',
        desc: '绿框视觉对位 → 连放塔基+中段 → 翻正并放塔顶',
        steps: [
          { label: '绿框对位',   cmd: '!BR:VIS_ALIGN#',  delay: 450 },
          { label: '基+中连放',  cmd: '!BR:PUT_DOUBLE#', delay: 1100 },
          { label: '塔顶翻正',   cmd: '!BR:ALIGN_TOP#',  delay: 500 },
          { label: '放3层塔顶',  cmd: '!BR:PUT_TOP#',    delay: 850 },
        ],
      },
      {
        id: 'br_grp_nvwa',
        name: '女娲补天终极五色石流程',
        desc: '传递区接五色石 → 上L2阶梯 → 安放800mm中央基座 → 脱开',
        steps: [
          { label: '接取五色石', cmd: '!BR:STONE_PICK#',   delay: 800 },
          { label: '上L2阶梯',   cmd: '!BR:CLIMB:L2#',     delay: 1000 },
          { label: '放中央基座', cmd: '!BR:STONE_PLACE#',  delay: 1100 },
          { label: '完全脱离',   cmd: '!BR:SAFE_RELEASE#', delay: 400 },
        ],
      },
      {
        id: 'br_grp_endgame',
        name: '终场紧急脱爪停机 (防4.6.3)',
        desc: '松开全部夹爪/吸盘脱离物品 → 机构收回 → 底盘锁定',
        steps: [
          { label: '全松爪脱离', cmd: '!BR:SAFE_RELEASE#', delay: 300 },
          { label: '底盘急停锁', cmd: '!XX#',              delay: 200 },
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
