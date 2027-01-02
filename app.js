(() => {
  'use strict';

  /* ==================== 奶龙图鉴与台词 ==================== */
  const MASCOTS = {
    pout:   { img: 'assets/nl_pout.png',   name: '嘟嘴卖萌', line: '主人，连上蓝牙或开模拟模式一起玩吧~' },
    wave:   { img: 'assets/nl_wave.png',   name: '挥手打招呼', line: '哈喽主人！蓝牙连上啦，好开心~' },
    sit:    { img: 'assets/nl_sit.png',    name: '乖乖坐着', line: '我乖乖坐好啦！点「解锁出发」就可以开动~' },
    ready:  { img: 'assets/nl_ready.png',  name: '叉腰就绪', line: '已解锁！推动左右摇杆带我起飞吧！' },
    run:    { img: 'assets/nl_run.png',    name: '元气奔跑', line: '冲呀冲呀！嗖嗖嗖~ 奶龙全速前进！' },
    wink:   { img: 'assets/nl_wink.png',   name: '眨眼挥手', line: '收到动作指令！看我帅气完成~' },
    peace:  { img: 'assets/nl_peace.png',  name: '双手比耶', line: '耶！动作连招大成功，给奶龙点个赞！' },
    burger: { img: 'assets/nl_burger.png', name: '抱汉堡充能', line: '吃饱大汉堡，调好参数干劲满满！' },
  };

  const POKE_LINES = [
    '嘿嘿，别戳我肚子，痒痒的~',
    '奶龙能量 100%！今天也要稳稳上分！',
    '主人请给我一个大汉堡 🍔',
    '双摇杆手感超顺滑，快来试试呀！',
    '比个耶 ✌️ 一切都在掌控中！',
  ];

  const BLE_PRESETS = {
    hc04: { service: '0000ffe0-0000-1000-8000-00805f9b34fb', char: '0000ffe1-0000-1000-8000-00805f9b34fb' },
    nus:  { service: '6e400001-b5a3-f393-e0a9-e50e24dcca9e', char: '6e400002-b5a3-f393-e0a9-e50e24dcca9e', notify: '6e400003-b5a3-f393-e0a9-e50e24dcca9e' },
  };

  /* ==================== 默认配置与数据 ==================== */
  const DEFAULT_SETTINGS = {
    protocol: 'hc04',
    blePreset: 'hc04',
    serviceUuid: BLE_PRESETS.hc04.service,
    charUuid: BLE_PRESETS.hc04.char,
    maxMove: 60,
    maxTurn: 30,
    deadzone: 4,
    intervalMs: 40,
    rightHorizontalOnly: true,
    mascotMode: 'auto',
    theme: 'light',
  };

  const DEFAULT_SINGLE_ACTIONS = [
    { id: 'act_wave',   name: '打招呼挥手', cmd: '!ACT:WAVE#',  icon: '👋', mood: 'wave',   quick: true },
    { id: 'act_grab',   name: '夹爪抓取',   cmd: '!ACT:GRAB#',  icon: '🦾', mood: 'wink',   quick: true },
    { id: 'act_drop',   name: '夹爪释放',   cmd: '!ACT:DROP#',  icon: '📦', mood: 'ready',  quick: true },
    { id: 'act_cheer',  name: '比耶庆祝',   cmd: '!ACT:CHEER#', icon: '✌️', mood: 'peace',  quick: true },
    { id: 'act_lift_u', name: '机构抬升',   cmd: '!ACT:UP#',    icon: '⬆️', mood: 'run',    quick: false },
    { id: 'act_lift_d', name: '机构下降',   cmd: '!ACT:DOWN#',  icon: '⬇️', mood: 'sit',    quick: false },
    { id: 'act_beep',   name: '蜂鸣器嘀嘀', cmd: '!ACT:BEEP#',  icon: '🔔', mood: 'wink',   quick: false },
    { id: 'act_home',   name: '一键归中',   cmd: '!ACT:HOME#',  icon: '🏠', mood: 'burger', quick: false },
  ];

  const DEFAULT_GROUPS = [
    {
      id: 'grp_intro',
      name: '开场元气亮相',
      desc: '解锁 → 挥手打招呼 → 蜂鸣器欢呼 → 比耶定格',
      steps: [
        { label: '解锁准备', cmd: '!AA#', delay: 300 },
        { label: '打招呼挥手', cmd: '!ACT:WAVE#', delay: 800 },
        { label: '蜂鸣器欢呼', cmd: '!ACT:BEEP#', delay: 500 },
        { label: '比耶庆祝', cmd: '!ACT:CHEER#', delay: 600 },
      ],
    },
    {
      id: 'grp_pick',
      name: '自动抓取抬升连招',
      desc: '下降对位 → 夹爪抓取 → 抬升到位 → 提示音',
      steps: [
        { label: '机构下降', cmd: '!ACT:DOWN#', delay: 700 },
        { label: '夹爪抓取', cmd: '!ACT:GRAB#', delay: 600 },
        { label: '机构抬升', cmd: '!ACT:UP#', delay: 800 },
        { label: '完成提示', cmd: '!ACT:BEEP#', delay: 300 },
      ],
    },
    {
      id: 'grp_dance',
      name: '奶龙胜利转圈舞',
      desc: '左旋半圈 → 右旋半圈 → 停车 → 比耶庆祝',
      steps: [
        { label: '开心左旋', cmd: '!QQ#', delay: 650 },
        { label: '开心右旋', cmd: '!EE#', delay: 650 },
        { label: '稳稳停下', cmd: '!SS#', delay: 300 },
        { label: '双手比耶', cmd: '!ACT:CHEER#', delay: 600 },
      ],
    },
    {
      id: 'grp_safe',
      name: '一键安全收尾归位',
      desc: '停车 → 机构归中 → 锁定待机',
      steps: [
        { label: '底盘停车', cmd: '!SS#', delay: 300 },
        { label: '机构归中', cmd: '!ACT:HOME#', delay: 700 },
        { label: '停车锁定', cmd: '!XX#', delay: 200 },
      ],
    },
  ];

  /* ==================== 多项目 Demo 工程配置加载 (demos.js) ==================== */
  const DEMO_CATALOG = (Array.isArray(window.NAILONG_DEMOS) && window.NAILONG_DEMOS.length > 0)
    ? window.NAILONG_DEMOS
    : [{
        id: 'nailong_default',
        name: '通用 Demo',
        icon: '🐉',
        desc: '默认通用遥控配置',
        telemetryLabels: ['CH1', 'CH2', 'CH3', 'CH4'],
        settings: DEFAULT_SETTINGS,
        singleActions: DEFAULT_SINGLE_ACTIONS,
        groups: DEFAULT_GROUPS,
      }];

  function getDemoById(id) {
    return DEMO_CATALOG.find((d) => d.id === id) || DEMO_CATALOG[0];
  }

  function getDemoDefaultSettings(demo) {
    return Object.assign({}, DEFAULT_SETTINGS, (demo && demo.settings) ? demo.settings : {});
  }

  const savedDemoId = (() => {
    try { return localStorage.getItem('nl_remote_active_demo_v1') || DEMO_CATALOG[0].id; } catch { return DEMO_CATALOG[0].id; }
  })();
  const initialDemo = getDemoById(savedDemoId);

  const DEFAULT_DPAD = {
    up:    { type: 'jog', label: '微进', cmd: '!FF#', repeat: true },
    down:  { type: 'jog', label: '微退', cmd: '!BB#', repeat: true },
    left:  { type: 'jog', label: '微左', cmd: '!LL#', repeat: true },
    right: { type: 'jog', label: '微右', cmd: '!RR#', repeat: true },
  };

  function getDemoDefaultDpad(demo) {
    return structuredClone((demo && demo.dpad) ? demo.dpad : DEFAULT_DPAD);
  }

  const STORAGE_KEYS = {
    activeDemo: 'nl_remote_active_demo_v1',
    get settings() { return `nl_remote_demo_${state.activeDemoId}_settings_v1`; },
    get actions()  { return `nl_remote_demo_${state.activeDemoId}_actions_v1`; },
    get groups()   { return `nl_remote_demo_${state.activeDemoId}_groups_v3`; },
    get dpad()     { return `nl_remote_demo_${state.activeDemoId}_dpad_v1`; },
  };

  /* ==================== 全局运行状态 ==================== */
  const state = {
    activeDemoId: initialDemo.id,
    settings: loadJson(`nl_remote_demo_${initialDemo.id}_settings_v1`, getDemoDefaultSettings(initialDemo)),
    singleActions: loadJson(`nl_remote_demo_${initialDemo.id}_actions_v1`, initialDemo.singleActions || DEFAULT_SINGLE_ACTIONS),
    groups: loadJson(`nl_remote_demo_${initialDemo.id}_groups_v3`, initialDemo.groups || DEFAULT_GROUPS),
    dpad: loadJson(`nl_remote_demo_${initialDemo.id}_dpad_v1`, getDemoDefaultDpad(initialDemo)),
    mechTelemetry: {},
    bleLatencyMs: 0,
    bleLastRxMs: 0,
    bleRxJitterMs: 0,

    currentPage: 'drive',
    simMode: false,
    bleConnected: false,
    bleDevice: null,
    bleWriteChar: null,
    bleNotifyChar: null,
    rxBuffer: '',

    unlocked: false,
    speedScale: 0.7,
    leftJoy: { x: 0, y: 0, active: false, pointerId: null },
    rightJoy: { x: 0, y: 0, active: false, pointerId: null },
    keys: new Set(),

    vx: 0,
    vy: 0,
    w: 0,
    ops: { x: 0, y: 0, heading: 0 },

    txCount: 0,
    rxCount: 0,
    lastRx: '--',
    logs: [],

    runningGroupId: null,
    runningStepIdx: -1,
    groupAbortController: null,

    tempMood: null,
    tempMoodTimer: null,
    sendTimer: null,
    wasMoving: false,

    // 串口绘图状态
    plotter: {
      paused: false,
      demoRunning: false,
      demoTimer: null,
      demoPhase: 0,
      source: 'auto',
      windowSize: 160,
      autoY: true,
      yMin: -100,
      yMax: 100,
      hoverIdx: -1,
      maxHistory: 1000,
      channels: {}, // name -> { color, visible, data: number[], last: number, min: number, max: number }
      channelOrder: [],
      timestamps: [],
    },
  };

  const PLOT_PALETTE = [
    '#FFE15D', // 奶龙黄
    '#5EE8A8', // 薄荷绿
    '#FF9F5A', // 蜜桃橙
    '#6EC4FF', // 天空蓝
    '#FF7B95', // 草莓粉
    '#C79BFF', // 薰衣草紫
    '#5CE1E6', // 冰青
    '#FFD1A9', // 杏桃
  ];

  const encoder = new TextEncoder();
  const decoder = new TextDecoder();

  /* ==================== DOM 引用 ==================== */
  const $ = (id) => document.getElementById(id);

  const dom = {
    brandAvatar: $('brandAvatar'),
    connSubText: $('connSubText'),
    btnFullscreen: $('btnFullscreen'),
    btnSimToggle: $('btnSimToggle'),
    btnBleConnect: $('btnBleConnect'),
    bleBtnText: $('bleBtnText'),

    leftJoyBase: $('leftJoyBase'),
    leftJoyKnob: $('leftJoyKnob'),
    leftReadout: $('leftReadout'),
    rightJoyBase: $('rightJoyBase'),
    rightJoyKnob: $('rightJoyKnob'),
    rightReadout: $('rightReadout'),
    chkRightHorizontalOnly: $('chkRightHorizontalOnly'),

    mascotCard: $('mascotCard'),
    mascotFrame: $('mascotFrame'),
    mascotImg: $('mascotImg'),
    speechBubble: $('speechBubble'),
    robotStateTag: $('robotStateTag'),
    protoTag: $('protoTag'),

    btnUnlock: $('btnUnlock'),
    unlockBtnText: $('unlockBtnText'),
    btnEstop: $('btnEstop'),
    speedSegs: $('speedSegs'),

    barVx: $('barVx'), barVy: $('barVy'), barW: $('barW'),
    valVx: $('valVx'), valVy: $('valVy'), valW: $('valW'),
    quickActionBtns: $('quickActionBtns'),

    singleActionsGrid: $('singleActionsGrid'),
    groupsList: $('groupsList'),
    btnAddSingleAction: $('btnAddSingleAction'),
    btnNewGroup: $('btnNewGroup'),
    btnStopGroup: $('btnStopGroup'),
    groupRunnerBanner: $('groupRunnerBanner'),
    runnerTitle: $('runnerTitle'),
    runnerStep: $('runnerStep'),
    runnerProgressBar: $('runnerProgressBar'),

    statMode: $('statMode'),
    statDevice: $('statDevice'),
    statTxCount: $('statTxCount'),
    statRxCount: $('statRxCount'),
    statLastRx: $('statLastRx'),
    statOps: $('statOps'),
    logConsole: $('logConsole'),
    chkAutoScroll: $('chkAutoScroll'),
    chkShowJoyLog: $('chkShowJoyLog'),
    btnExportLog: $('btnExportLog'),
    btnClearLog: $('btnClearLog'),
    cmdSendForm: $('cmdSendForm'),
    cmdInput: $('cmdInput'),
    chkAppendCrlf: $('chkAppendCrlf'),

    btnPlotPause: $('btnPlotPause'),
    btnPlotDemo: $('btnPlotDemo'),
    btnPlotCsv: $('btnPlotCsv'),
    btnPlotPng: $('btnPlotPng'),
    btnPlotClear: $('btnPlotClear'),
    selPlotSource: $('selPlotSource'),
    selPlotWindow: $('selPlotWindow'),
    chkPlotAutoY: $('chkPlotAutoY'),
    plotYRangeBox: $('plotYRangeBox'),
    inpPlotYMin: $('inpPlotYMin'),
    inpPlotYMax: $('inpPlotYMax'),
    plotRateTag: $('plotRateTag'),
    plotChannelsBar: $('plotChannelsBar'),
    plotCanvasWrap: $('plotCanvasWrap'),
    plotCanvas: $('plotCanvas'),
    plotTooltip: $('plotTooltip'),

    selProtocol: $('selProtocol'),
    selBlePreset: $('selBlePreset'),
    inpServiceUuid: $('inpServiceUuid'),
    inpCharUuid: $('inpCharUuid'),
    rngMaxMove: $('rngMaxMove'),
    rngMaxTurn: $('rngMaxTurn'),
    rngDeadzone: $('rngDeadzone'),
    rngInterval: $('rngInterval'),
    lblMaxMove: $('lblMaxMove'),
    lblMaxTurn: $('lblMaxTurn'),
    lblDeadzone: $('lblDeadzone'),
    lblInterval: $('lblInterval'),
    btnResetSettings: $('btnResetSettings'),
    btnExportConfig: $('btnExportConfig'),
    inpImportConfig: $('inpImportConfig'),
    mascotGallery: $('mascotGallery'),

    singleActionModal: $('singleActionModal'),
    singleActionForm: $('singleActionForm'),
    singleModalTitle: $('singleModalTitle'),
    saId: $('saId'), saName: $('saName'), saCmd: $('saCmd'),
    saIcon: $('saIcon'), saMood: $('saMood'), saQuick: $('saQuick'),

    groupModal: $('groupModal'),
    groupForm: $('groupForm'),
    groupModalTitle: $('groupModalTitle'),
    grpId: $('grpId'), grpName: $('grpName'), grpDesc: $('grpDesc'),
    stepsEditorList: $('stepsEditorList'),
    btnAddStepRow: $('btnAddStepRow'),

    toastWrap: $('toastWrap'),
  };

  /* ==================== 工具函数 ==================== */
  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return structuredClone(fallback);
      return Object.assign(structuredClone(fallback), JSON.parse(raw));
    } catch {
      return structuredClone(fallback);
    }
  }

  function saveJson(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {
      /* ignore quota errors */
    }
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function padHex2(n) {
    return (n & 0xff).toString(16).toUpperCase().padStart(2, '0');
  }

  function nowTime() {
    const d = new Date();
    return d.toTimeString().slice(0, 8) + '.' + String(d.getMilliseconds()).padStart(3, '0');
  }

  let toastDismissTimer = null;
  function showToast(text) {
    if (!dom.toastWrap) return;
    // 单胶囊复用替换：连发微调按键时绝不堆叠一长串提示挡屏
    dom.toastWrap.innerHTML = '';
    clearTimeout(toastDismissTimer);
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = text;
    dom.toastWrap.appendChild(el);
    toastDismissTimer = setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(-6px) scale(0.96)';
      el.style.transition = 'opacity 0.18s ease, transform 0.18s ease';
      setTimeout(() => {
        if (el.parentNode) el.remove();
      }, 200);
    }, 1450);
  }

  function isConnected() {
    return state.bleConnected || state.simMode;
  }

  /* ==================== HC-04 协议编码与解码 ==================== */
  function encodeHc04Joy(vx, vy, w) {
    const xx = clamp(Math.round(vx) + 128, 0, 255);
    const yy = clamp(Math.round(vy) + 128, 0, 255);
    const ww = clamp(Math.round(w) + 128, 0, 255);
    const cc = (0x5A + 3 * xx + 5 * yy + 7 * ww) & 0xFF;
    return `!V${padHex2(xx)}${padHex2(yy)}${padHex2(ww)}${padHex2(cc)}#`;
  }

  function recordBleRxHeartbeat() {
    const now = performance.now();
    if (state.bleLastRxMs > 0) {
      const gap = now - state.bleLastRxMs;
      // 下位机默认 200ms 周期上报，以偏离 200ms 的抖动估算链路延迟变化
      const jitter = Math.min(250, Math.abs(gap - 200));
      state.bleRxJitterMs = state.bleRxJitterMs > 0
        ? Math.round(state.bleRxJitterMs * 0.7 + jitter * 0.3)
        : Math.round(jitter);
      if (state.bleLatencyMs <= 0) {
        state.bleLatencyMs = Math.max(12, Math.min(180, Math.round(14 + state.bleRxJitterMs * 0.5)));
      }
    }
    state.bleLastRxMs = now;
  }

  function updateBleLinkPill() {
    const pill = document.getElementById('bleLinkPill');
    const bars = document.getElementById('bleSigBars');
    const txt = document.getElementById('bleLatencyText');
    if (!pill || !bars || !txt) return;

    if (!isConnected()) {
      pill.classList.add('hidden');
      return;
    }
    pill.classList.remove('hidden');

    if (state.simMode && !state.bleConnected) {
      bars.setAttribute('data-level', '4');
      txt.textContent = '12ms';
      return;
    }

    const now = performance.now();
    const stale = state.bleLastRxMs > 0 ? (now - state.bleLastRxMs) : 0;
    const ms = state.bleLatencyMs > 0 ? state.bleLatencyMs : (stale > 0 ? Math.min(199, Math.round(15 + state.bleRxJitterMs * 0.4)) : 16);

    let level = 4;
    if (state.bleLastRxMs > 0 && stale > 3200) level = 1;
    else if (ms >= 140 || stale > 1800) level = 2;
    else if (ms >= 65 || stale > 900) level = 3;
    else level = 4;

    bars.setAttribute('data-level', String(level));
    txt.textContent = (state.bleLastRxMs > 0 && stale > 3500) ? '弱信号' : `${ms}ms`;
  }

  function parseRxText(chunk) {
    recordBleRxHeartbeat();
    state.rxBuffer += chunk;
    if (state.rxBuffer.length > 1024) {
      state.rxBuffer = state.rxBuffer.slice(-512);
    }

    // 1. 优先按换行符拆出通用串口绘图行（如 VOFA+ FireWater: "12.3,45.6\n" 或 "vx:10,vy:20\n"）
    let nlIdx;
    while ((nlIdx = state.rxBuffer.indexOf('\n')) !== -1) {
      const line = state.rxBuffer.slice(0, nlIdx).trim();
      state.rxBuffer = state.rxBuffer.slice(nlIdx + 1);
      if (!line) continue;
      if (line.includes('@') && line.includes('#')) {
        const start = line.lastIndexOf('@');
        const end = line.indexOf('#', start);
        if (end !== -1) handleProtocolFrame(line.slice(start, end + 1));
      } else {
        onGenericRx(line);
      }
    }

    // 2. 再按 '#' 拆出无换行的 HC-04 帧
    let idx;
    while ((idx = state.rxBuffer.indexOf('#')) !== -1) {
      const frame = state.rxBuffer.slice(0, idx + 1);
      state.rxBuffer = state.rxBuffer.slice(idx + 1);
      const start = frame.lastIndexOf('@');
      if (start !== -1) {
        handleProtocolFrame(frame.slice(start));
      } else if (frame.trim()) {
        onGenericRx(frame.trim());
      }
    }
  }

  function handleProtocolFrame(frame) {
    state.rxCount++;
    state.lastRx = frame;
    addLog('rx', frame);

    if (frame === '@X#') {
      state.unlocked = false;
    } else if (frame === '@S#' || frame === '@V#') {
      state.unlocked = true;
    } else if (frame.startsWith('@T') && frame.length === 24 && frame.endsWith('#')) {
      const st = frame[2];
      const hex = frame.slice(3, 23);
      if (/^[0-9A-Fa-f]{20}$/.test(hex)) {
        const bytes = [];
        for (let i = 0; i < 20; i += 2) bytes.push(parseInt(hex.slice(i, i + 2), 16));
        let sum = st.charCodeAt(0);
        for (let i = 0; i < 9; i++) sum = (sum + bytes[i]) & 0xFF;
        if (sum === bytes[9]) {
          const s16 = (hi, lo) => {
            const v = (hi << 8) | lo;
            return v >= 0x8000 ? v - 0x10000 : v;
          };
          state.ops.x = s16(bytes[0], bytes[1]);
          state.ops.y = s16(bytes[2], bytes[3]);
          state.ops.heading = s16(bytes[4], bytes[5]) / 10;
          const rVx = bytes[6] - 128;
          const rVy = bytes[7] - 128;
          const rW  = bytes[8] - 128;
          state.unlocked = (st === 'S' || st === 'V' || 'FBLRQE'.includes(st));
          if (state.plotter.source === 'auto' || state.plotter.source === 'rx') {
            pushPlotSample({
              VX: rVx,
              VY: rVy,
              W: rW,
              Heading: state.ops.heading,
            });
          }
        }
      }
    }
    updateStatusUI();
  }

  function onGenericRx(text) {
    state.rxCount++;
    state.lastRx = text;
    addLog('rx', text);
    // 提取下位机回传的键值对机构数据（如 "G:12.5 L:140.0 T:5.0#" 或 "C:45.0 G:0.0 L:140.0 T:5.0#"）
    const kvRegex = /([A-Za-z_][A-Za-z0-9_]*)\s*[:=]\s*(-?\d+(?:\.\d+)?)/g;
    let m;
    while ((m = kvRegex.exec(text)) !== null) {
      const k = m[1].toUpperCase();
      const v = Number(m[2]);
      if (Number.isFinite(v)) state.mechTelemetry[k] = v;
    }
    // 自动捕获工创赛 4 组三位数二维码任务码（例如 "452+321+254+312"）与抓取/放置计数
    const qrMatch = text.match(/\b([1-6]{3}\+[1-6]{3}\+[1-6]{3}\+[1-6]{3})\b/);
    if (qrMatch && typeof setEtQrCode === 'function') setEtQrCode(qrMatch[1], true);
    if (state.et) {
      if (Object.prototype.hasOwnProperty.call(state.mechTelemetry, 'GRAB') || Object.prototype.hasOwnProperty.call(state.mechTelemetry, 'GC')) {
        state.et.grabCnt = Math.round(state.mechTelemetry.GRAB ?? state.mechTelemetry.GC);
      }
      if (Object.prototype.hasOwnProperty.call(state.mechTelemetry, 'PLACE') || Object.prototype.hasOwnProperty.call(state.mechTelemetry, 'PC')) {
        state.et.placeCnt = Math.round(state.mechTelemetry.PLACE ?? state.mechTelemetry.PC);
      }
    }
    if (state.plotter.source === 'auto' || state.plotter.source === 'rx') {
      const parsed = parsePlotLine(text);
      if (parsed) pushPlotSample(parsed);
    }
    updateStatusUI();
  }

  /* ==================== 日志系统 ==================== */
  function addLog(dir, msg, isJoyFrame = false) {
    if (isJoyFrame && !dom.chkShowJoyLog.checked) return;
    const entry = { time: nowTime(), dir, msg };
    state.logs.push(entry);
    if (state.logs.length > 400) state.logs.shift();

    const line = document.createElement('div');
    line.className = 'log-line';
    line.innerHTML = `<span class="log-time">${entry.time}</span><span class="log-dir ${dir}">${dir.toUpperCase()}</span><span class="log-msg"></span>`;
    line.querySelector('.log-msg').textContent = msg;
    dom.logConsole.appendChild(line);

    if (dom.logConsole.childElementCount > 400) {
      dom.logConsole.firstElementChild.remove();
    }
    if (dom.chkAutoScroll.checked) {
      dom.logConsole.scrollTop = dom.logConsole.scrollHeight;
    }
  }

  /* ==================== 蓝牙发送与模拟回传 ==================== */
  async function sendCommand(rawStr, { isJoy = false, silent = false } = {}) {
    if (!isConnected()) {
      if (!silent) showToast('请先连接蓝牙，或开启右上角「模拟模式」~');
      return false;
    }

    state.txCount++;
    addLog('tx', rawStr, isJoy);

    if (state.simMode) {
      handleSimResponse(rawStr, isJoy);
      updateStatusUI();
      return true;
    }

    if (state.bleWriteChar) {
      // 防止高频 25~40Hz 摇杆帧并发写入导致 GATT busy 报错（非摇杆关键指令如急停/动作始终放行）
      if (isJoy && state.bleWriting) return false;
      state.bleWriting = true;
      const t0 = performance.now();
      try {
        const data = encoder.encode(rawStr);
        if (state.bleWriteChar.properties.writeWithoutResponse) {
          await state.bleWriteChar.writeValueWithoutResponse(data);
        } else {
          await state.bleWriteChar.writeValue(data);
        }
        const writeDt = Math.max(2, performance.now() - t0);
        // 结合 BLE 实际写入耗时与空中链路基准（~12ms）做平滑估算
        const est = Math.round(writeDt + 12);
        state.bleLatencyMs = state.bleLatencyMs > 0
          ? Math.round(state.bleLatencyMs * 0.7 + est * 0.3)
          : est;
        updateStatusUI();
        return true;
      } catch (err) {
        if (!isJoy) {
          addLog('err', `蓝牙发送失败: ${err.message}`);
          showToast('蓝牙发送失败，请检查连接');
        }
        return false;
      } finally {
        state.bleWriting = false;
      }
    }
    return false;
  }

  function handleSimResponse(cmd, isJoy) {
    if (cmd === '!AA#') {
      state.unlocked = true;
      setTimeout(() => handleProtocolFrame('@S#'), 40);
    } else if (cmd === '!XX#') {
      state.unlocked = false;
      state.vx = state.vy = state.w = 0;
      setTimeout(() => handleProtocolFrame('@X#'), 40);
    } else if (cmd === '!SS#') {
      state.vx = state.vy = state.w = 0;
      if (!isJoy) setTimeout(() => handleProtocolFrame('@S#'), 40);
    } else if (cmd.startsWith('!V') || cmd.startsWith('JOY:')) {
      // 模拟底盘位置积分
      state.ops.x = Math.round(state.ops.x + state.vx * 0.45);
      state.ops.y = Math.round(state.ops.y + state.vy * 0.45);
      state.ops.heading = Number(((state.ops.heading + state.w * 0.15 + 360) % 360).toFixed(1));
      state.rxCount++;
      state.lastRx = '@V#';
      if (state.plotter.source === 'auto' || state.plotter.source === 'rx') {
        pushPlotSample({ VX: state.vx, VY: state.vy, W: state.w });
      }
    } else {
      setTimeout(() => onGenericRx(`@OK:${cmd.replace(/[!#]/g, '')}#`), 60);
    }
  }

  /* ==================== Web Bluetooth 连接 ==================== */
  async function toggleBleConnection() {
    if (state.bleConnected && state.bleDevice) {
      try {
        if (state.unlocked) await sendCommand('!XX#', { silent: true });
        state.bleDevice.gatt.disconnect();
      } catch { /* ignore */ }
      onBleDisconnected();
      return;
    }

    if (!navigator.bluetooth) {
      addLog('err', '当前浏览器不支持 Web Bluetooth，请用 Chrome/Edge（localhost 或 HTTPS）或使用模拟模式。');
      showToast('浏览器不支持蓝牙，已为你提示模拟模式 🐾');
      return;
    }

    if (state.simMode) {
      setSimMode(false);
    }

    const svcUuid = normalizeUuid(state.settings.serviceUuid);
    const charUuid = normalizeUuid(state.settings.charUuid);

    try {
      addLog('sys', `正在扫描 BLE 设备 (Service: ${svcUuid})...`);
      const device = await navigator.bluetooth.requestDevice({
        acceptAllDevices: true,
        optionalServices: [svcUuid, BLE_PRESETS.hc04.service, BLE_PRESETS.nus.service],
      });

      device.addEventListener('gattserverdisconnected', onBleDisconnected);
      addLog('sys', `已选择设备: ${device.name || '未命名设备'}，正在连接 GATT...`);
      const server = await device.gatt.connect();

      let service;
      try {
        service = await server.getPrimaryService(svcUuid);
      } catch {
        const services = await server.getPrimaryServices();
        service = services[0];
      }
      if (!service) throw new Error('未找到可用 GATT Service');

      let writeChar = null;
      let notifyChar = null;
      try {
        const c = await service.getCharacteristic(charUuid);
        writeChar = c;
        notifyChar = c;
      } catch {
        const chars = await service.getCharacteristics();
        writeChar = chars.find(c => c.properties.write || c.properties.writeWithoutResponse) || chars[0];
        notifyChar = chars.find(c => c.properties.notify || c.properties.indicate) || writeChar;
      }

      if (notifyChar && (notifyChar.properties.notify || notifyChar.properties.indicate)) {
        await notifyChar.startNotifications();
        notifyChar.addEventListener('characteristicvaluechanged', (ev) => {
          const text = decoder.decode(ev.target.value);
          parseRxText(text);
        });
      }

      state.bleDevice = device;
      state.bleWriteChar = writeChar;
      state.bleNotifyChar = notifyChar;
      state.bleConnected = true;
      state.unlocked = false;

      addLog('sys', `蓝牙连接成功！设备: ${device.name || 'BLE 设备'}`);
      triggerTempMood('wave', '哈喽主人！蓝牙连上啦，点「解锁出发」吧~', 2800);
      showToast(`已连接 ${device.name || 'BLE 设备'} 🎉`);
      updateStatusUI();
    } catch (err) {
      if (err.name !== 'NotFoundError') {
        addLog('err', `蓝牙连接失败: ${err.message}`);
        showToast('蓝牙连接失败，请查看通信日志');
      } else {
        addLog('sys', '已取消选择蓝牙设备');
      }
    }
  }

  function normalizeUuid(u) {
    const s = (u || '').trim().toLowerCase();
    if (/^0x[0-9a-f]{4}$/.test(s)) return parseInt(s, 16);
    if (/^[0-9a-f]{4}$/.test(s)) return parseInt(s, 16);
    return s;
  }

  function onBleDisconnected() {
    state.bleConnected = false;
    state.bleWriteChar = null;
    state.bleNotifyChar = null;
    state.unlocked = false;
    stopActionGroup();
    addLog('sys', '蓝牙连接已断开');
    showToast('蓝牙已断开连接');
    updateStatusUI();
  }

  function setSimMode(enable) {
    if (enable && state.bleConnected) {
      toggleBleConnection();
    }
    state.simMode = enable;
    state.unlocked = false;
    if (enable) {
      addLog('sys', '已开启奶龙模拟模式（本地仿真 BLE 通信）');
      triggerTempMood('wave', '模拟模式启动！点「解锁出发」就能愉快玩耍啦~', 2600);
      showToast('已开启模拟模式 🐾');
    } else {
      stopActionGroup();
      addLog('sys', '已关闭模拟模式');
    }
    updateStatusUI();
  }

  /* ==================== 奶龙动态看板娘 ==================== */
  function triggerTempMood(moodKey, customLine, duration = 1800) {
    clearTimeout(state.tempMoodTimer);
    state.tempMood = { moodKey, customLine };
    dom.mascotFrame.classList.remove('is-pop');
    void dom.mascotFrame.offsetWidth;
    dom.mascotFrame.classList.add('is-pop');
    setTimeout(() => dom.mascotFrame.classList.remove('is-pop'), 460);
    updateMascotUI();
    state.tempMoodTimer = setTimeout(() => {
      state.tempMood = null;
      updateMascotUI();
    }, duration);
  }

  function getJoyMotionLine(lx, ly, rx) {
    const spinMag = Math.abs(rx);
    const moveMag = Math.hypot(lx, ly);
    if (spinMag > 0.18 && spinMag >= moveMag * 0.7) {
      return rx < 0 ? '呼呼呼~ 奶龙向左陀螺转圈圈！🌀' : '呼呼呼~ 奶龙向右陀螺转圈圈！🌀';
    }
    if (moveMag > 0.15) {
      if (ly > 0.45 && Math.abs(lx) < 0.45) return '冲呀冲呀！全速向前起飞咯~ 🚀';
      if (ly < -0.45 && Math.abs(lx) < 0.45) return '滴滴滴~ 倒车请注意，奶龙倒退中！🐾';
      if (lx < -0.35) return '咻~ 向左丝滑漂移中！💨';
      if (lx > 0.35) return '咻~ 向右丝滑漂移中！💨';
      return '冲呀冲呀！嗖嗖嗖~ 奶龙全速前进！';
    }
    return null;
  }

  function updateMascotJoyAnimation(lx, ly, rx) {
    const frame = dom.mascotFrame;
    if (!frame) return;

    const moveMag = Math.hypot(lx, ly);
    const spinMag = Math.abs(rx);
    const isMoving = moveMag > 0.08;
    const isSpinning = spinMag > 0.12;

    // 即使未解锁，轻推摇杆也让奶龙微微歪头/挪动，解锁后展示完整奔跑与旋风特效
    const boost = state.unlocked ? 1 : 0.45;
    const tx = (lx * 18 * boost).toFixed(1);
    const ty = (-ly * 14 * boost).toFixed(1);
    const tilt = ((lx * 16 + rx * 12) * boost).toFixed(1);
    const scale = (1 + ly * 0.13 * boost + moveMag * 0.04 * boost).toFixed(3);

    frame.style.setProperty('--tx', `${tx}px`);
    frame.style.setProperty('--ty', `${ty}px`);
    frame.style.setProperty('--tilt', `${tilt}deg`);
    frame.style.setProperty('--scale', scale);

    if (Math.abs(lx) > 0.18) {
      frame.style.setProperty('--flip', lx < 0 ? '-1' : '1');
    } else if (!isMoving) {
      frame.style.setProperty('--flip', '1');
    }

    const runDur = clamp(0.56 - moveMag * 0.28 * state.speedScale, 0.22, 0.56).toFixed(2);
    const spinDur = clamp(1.05 - spinMag * 0.65 * state.speedScale, 0.32, 1.05).toFixed(2);
    frame.style.setProperty('--run-dur', `${runDur}s`);
    frame.style.setProperty('--spin-dur', `${spinDur}s`);

    frame.classList.toggle('is-moving', isMoving && state.unlocked);
    frame.classList.toggle('is-spinning', isSpinning && state.unlocked);
    frame.classList.toggle('spin-ccw', rx < 0);

    state.lastJoyNorm = { lx, ly, rx };
  }

  function getAutoMoodKey() {
    if (state.runningGroupId) return 'peace';
    if (!isConnected()) return 'pout';
    if (!state.unlocked) return 'sit';
    if (Math.abs(state.vx) > 1 || Math.abs(state.vy) > 1 || Math.abs(state.w) > 1) return 'run';
    return 'ready';
  }

  function updateMascotUI() {
    let moodKey;
    let line;
    const joyNorm = state.lastJoyNorm || { lx: 0, ly: 0, rx: 0 };
    const joyLine = state.unlocked ? getJoyMotionLine(joyNorm.lx, joyNorm.ly, joyNorm.rx) : null;

    if (state.settings.mascotMode !== 'auto' && MASCOTS[state.settings.mascotMode]) {
      moodKey = state.settings.mascotMode;
      line = state.tempMood ? state.tempMood.customLine : (joyLine || MASCOTS[getAutoMoodKey()].line);
    } else if (state.tempMood) {
      moodKey = state.tempMood.moodKey;
      line = state.tempMood.customLine || MASCOTS[moodKey].line;
    } else {
      moodKey = getAutoMoodKey();
      line = joyLine || MASCOTS[moodKey].line;
    }

    const info = MASCOTS[moodKey] || MASCOTS.ready;
    if (dom.mascotImg.getAttribute('src') !== info.img) {
      dom.mascotImg.setAttribute('src', info.img);
      dom.brandAvatar.setAttribute('src', info.img);
    }
    dom.speechBubble.textContent = line;
  }

  /* ==================== 顶部与状态 UI 更新 ==================== */
  function updateStatusUI() {
    dom.btnSimToggle.classList.toggle('active', state.simMode);
    dom.btnBleConnect.classList.toggle('connected', state.bleConnected);
    dom.bleBtnText.textContent = state.bleConnected ? '断开蓝牙' : '连接蓝牙';

    if (state.bleConnected) {
      const name = state.bleDevice?.name || 'HC-04 BLE';
      dom.connSubText.textContent = `已连接 ${name} · ${state.unlocked ? '已解锁' : '已锁定'}`;
      dom.statMode.textContent = '真实 BLE 蓝牙';
      dom.statDevice.textContent = name;
    } else if (state.simMode) {
      dom.connSubText.textContent = `模拟调试中 · ${state.unlocked ? '已解锁' : '已锁定'}`;
      dom.statMode.textContent = '奶龙模拟模式';
      dom.statDevice.textContent = 'Virtual-Nailong-Bot';
    } else {
      dom.connSubText.textContent = '未连接 · 点击右侧连接蓝牙或开启模拟';
      dom.statMode.textContent = '未连接';
      dom.statDevice.textContent = '--';
    }

    dom.robotStateTag.classList.remove('unlocked', 'locked');
    if (!isConnected()) {
      dom.robotStateTag.textContent = '待连接';
    } else if (state.unlocked) {
      dom.robotStateTag.textContent = '已解锁 · 可驾驶';
      dom.robotStateTag.classList.add('unlocked');
    } else {
      dom.robotStateTag.textContent = '已锁定 · 待机';
      dom.robotStateTag.classList.add('locked');
    }

    dom.unlockBtnText.textContent = state.unlocked ? '锁定待机' : '解锁出发';
    const uIco = document.getElementById('unlockIco');
    if (uIco) uIco.textContent = state.unlocked ? '🔒' : '🔓';
    if (dom.btnUnlock) dom.btnUnlock.classList.toggle('is-unlocked', state.unlocked);
    dom.protoTag.textContent = state.settings.protocol === 'hc04' ? 'HC-04 协议' : '通用文本协议';

    dom.statTxCount.textContent = state.txCount;
    dom.statRxCount.textContent = state.rxCount;
    dom.statLastRx.textContent = state.lastRx;
    dom.statOps.textContent = `X:${state.ops.x} Y:${state.ops.y} H:${state.ops.heading.toFixed(1)}°`;

    // 同步主屏下位机实时回传遥测条
    const dX = document.getElementById('driveOpsX');
    const dY = document.getElementById('driveOpsY');
    const dH = document.getElementById('driveOpsH');
    const dTr = document.getElementById('driveTxRx');
    const dRx = document.getElementById('driveLastRx');
    if (dX) dX.textContent = state.ops.x;
    if (dY) dY.textContent = state.ops.y;
    if (dH) dH.textContent = state.ops.heading.toFixed(1);
    if (typeof onEtOpsUpdated === 'function') onEtOpsUpdated();
    if (dTr) dTr.textContent = `${state.txCount}/${state.rxCount}`;
    if (dRx) dRx.textContent = state.lastRx || '--';
    updateRightTelemetryUI();
    updateBleLinkPill();

    // 自动把下位机回传的最近 4 个解析通道数值同步到左侧 CH1~CH4 数值格
    const P = state.plotter;
    if (P && P.channelOrder && P.channelOrder.length) {
      for (let i = 0; i < 4; i++) {
        const name = P.channelOrder[i];
        const kEl = document.getElementById(`mcuK${i}`);
        const vEl = document.getElementById(`mcuV${i}`);
        if (name && kEl && vEl && P.channels[name]) {
          kEl.textContent = name;
          vEl.textContent = formatNum(P.channels[name].last);
        }
      }
    }

    // 同步右侧迷你 RX 实时回传流（最近 3 条）
    const rxFeed = document.getElementById('driveRxFeed');
    if (rxFeed && state.logs && state.logs.length) {
      const rxLines = state.logs.filter((l) => l.dir === 'rx').slice(-3);
      if (rxLines.length) {
        rxFeed.textContent = rxLines.map((l) => `${l.time.slice(3)} ${l.msg}`).join('\n');
      }
    }

    updateMascotUI();
  }

  /* ==================== 双摇杆核心控制 ==================== */
  function setupJoystick(baseEl, knobEl, joyState, isRight) {
    const updateFromClient = (clientX, clientY) => {
      const rect = baseEl.getBoundingClientRect();
      const knobW = knobEl.getBoundingClientRect().width || 72;
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const maxR = Math.max(24, rect.width / 2 - knobW / 2 - 4);

      let dx = clientX - cx;
      let dy = clientY - cy;
      if (isRight && state.settings.rightHorizontalOnly) {
        dy = 0;
      }

      const dist = Math.hypot(dx, dy);
      if (dist > maxR && dist > 0) {
        dx = (dx / dist) * maxR;
        dy = (dy / dist) * maxR;
      }

      knobEl.style.transform = `translate(${dx}px, ${dy}px)`;

      let nx = dx / maxR;
      let ny = -dy / maxR; // 向上为正
      const dz = state.settings.deadzone / 100;
      if (Math.hypot(nx, ny) < dz) {
        nx = 0;
        ny = 0;
      }
      joyState.x = clamp(nx, -1, 1);
      joyState.y = clamp(ny, -1, 1);
      recalcVelocity();
    };

    const resetJoy = () => {
      joyState.active = false;
      joyState.pointerId = null;
      joyState.x = 0;
      joyState.y = 0;
      baseEl.classList.remove('active');
      knobEl.style.transform = 'translate(0px, 0px)';
      recalcVelocity();
    };

    baseEl.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (joyState.pointerId !== null) return;
      joyState.active = true;
      joyState.pointerId = e.pointerId;
      baseEl.classList.add('active');
      baseEl.setPointerCapture(e.pointerId);
      updateFromClient(e.clientX, e.clientY);
    });

    baseEl.addEventListener('pointermove', (e) => {
      if (e.pointerId !== joyState.pointerId) return;
      e.preventDefault();
      updateFromClient(e.clientX, e.clientY);
    });

    const onUp = (e) => {
      if (e.pointerId !== joyState.pointerId) return;
      resetJoy();
    };
    baseEl.addEventListener('pointerup', onUp);
    baseEl.addEventListener('pointercancel', onUp);

    return resetJoy;
  }

  const resetLeftJoy = setupJoystick(dom.leftJoyBase, dom.leftJoyKnob, state.leftJoy, false);
  const resetRightJoy = setupJoystick(dom.rightJoyBase, dom.rightJoyKnob, state.rightJoy, true);

  function recalcVelocity() {
    if (typeof isBrManualLocked === 'function' && isBrManualLocked()) {
      state.vx = 0; state.vy = 0; state.w = 0;
      return;
    }
    let lx = state.leftJoy.x;
    let ly = state.leftJoy.y;
    let rx = state.rightJoy.x;

    // 键盘辅助 (WASD + QE)
    if (!state.leftJoy.active) {
      if (state.keys.has('KeyW')) ly += 1;
      if (state.keys.has('KeyS')) ly -= 1;
      if (state.keys.has('KeyD')) lx += 1;
      if (state.keys.has('KeyA')) lx -= 1;
      const len = Math.hypot(lx, ly);
      if (len > 1) { lx /= len; ly /= len; }
    }
    if (!state.rightJoy.active) {
      if (state.keys.has('KeyQ')) rx -= 1;
      if (state.keys.has('KeyE')) rx += 1;
    }

    const maxM = state.settings.maxMove * state.speedScale;
    const maxT = state.settings.maxTurn * state.speedScale;

    // 轻度 Expo 精细曲线 (gamma=1.35)：小推幅细腻控速对位，推满仍达 100% 极速
    const expoVec = (x, y) => {
      const r = Math.hypot(x, y);
      if (r <= 1e-4) return [0, 0];
      const er = Math.pow(Math.min(1, r), 1.35);
      const scale = er / r;
      return [x * scale, y * scale];
    };
    const [elx, ely] = expoVec(lx, ly);
    const erx = Math.sign(rx) * Math.pow(Math.min(1, Math.abs(rx)), 1.35);

    const prevVx = state.vx, prevVy = state.vy, prevW = state.w;
    // HC-04 约定：左推为逆时针(+)或右推顺时针(-)，此处 vx=左右/前后 直观映射
    state.vx = Math.round(ely * maxM);
    state.vy = Math.round(-elx * maxM);
    state.w  = Math.round(-erx * maxT);

    // 事件驱动零等待直发：起步瞬间、松手急刹瞬间、大幅变速瞬间立刻发包，不等定时器！
    if (isConnected() && state.unlocked && !state.runningGroupId) {
      const wasMovingNow = prevVx !== 0 || prevVy !== 0 || prevW !== 0;
      const isMovingNow = state.vx !== 0 || state.vy !== 0 || state.w !== 0;
      const delta = Math.abs(state.vx - prevVx) + Math.abs(state.vy - prevVy) + Math.abs(state.w - prevW);
      const nowMs = performance.now();
      const minGap = Math.max(20, Math.min(30, state.settings.intervalMs * 0.6));
      if (!isMovingNow && (wasMovingNow || state.wasMoving)) {
        state.wasMoving = false;
        state.lastJoySentMs = nowMs;
        const stopFrame = state.settings.protocol === 'hc04' ? '!SS#' : 'JOY:0,0,0\n';
        sendCommand(stopFrame, { isJoy: false, silent: true });
      } else if (isMovingNow && (!wasMovingNow || (delta >= 6 && nowMs - (state.lastJoySentMs || 0) >= minGap))) {
        state.wasMoving = true;
        state.lastJoySentMs = nowMs;
        const frame = state.settings.protocol === 'hc04'
          ? encodeHc04Joy(state.vx, state.vy, state.w)
          : `JOY:${state.vx},${state.vy},${state.w}\n`;
        sendCommand(frame, { isJoy: true, silent: true });
      }
    }

    // 更新显示条
    dom.leftReadout.textContent = `VX: ${state.vx} · VY: ${state.vy}`;
    dom.rightReadout.textContent = state.settings.rightHorizontalOnly
      ? `W: ${state.w}`
      : `W: ${state.w} · AUX: ${Math.round(state.rightJoy.y * 100)}`;

    setCenterBar(dom.barVx, dom.valVx, state.vx, state.settings.maxMove);
    setCenterBar(dom.barVy, dom.valVy, state.vy, state.settings.maxMove);
    setCenterBar(dom.barW,  dom.valW,  state.w,  state.settings.maxTurn);

    updateMascotJoyAnimation(lx, ly, rx);
    updateMascotUI();
  }

  function setCenterBar(barEl, valEl, val, maxVal) {
    if (!barEl || !valEl) return;
    valEl.textContent = val;
    const pct = clamp(Math.abs(val) / Math.max(1, maxVal), 0, 1) * 50;
    barEl.style.width = `${pct}%`;
    barEl.style.left = val >= 0 ? '50%' : `${50 - pct}%`;
  }

  function startJoyLoop() {
    clearInterval(state.sendTimer);
    state.sendTimer = setInterval(() => {
      if (!isConnected() || !state.unlocked || state.runningGroupId) return;
      const moving = state.vx !== 0 || state.vy !== 0 || state.w !== 0;
      if (moving) {
        state.wasMoving = true;
        const frame = state.settings.protocol === 'hc04'
          ? encodeHc04Joy(state.vx, state.vy, state.w)
          : `JOY:${state.vx},${state.vy},${state.w}\n`;
        sendCommand(frame, { isJoy: true, silent: true });
        if (state.plotter.source === 'joy') {
          pushPlotSample({ VX: state.vx, VY: state.vy, W: state.w });
        }
      } else if (state.wasMoving) {
        state.wasMoving = false;
        const stopFrame = state.settings.protocol === 'hc04' ? '!SS#' : 'JOY:0,0,0\n';
        sendCommand(stopFrame, { isJoy: false, silent: true });
        if (state.plotter.source === 'joy') {
          pushPlotSample({ VX: 0, VY: 0, W: 0 });
        }
      }
    }, state.settings.intervalMs);
  }

  function openGroupDetailModal(grp) {
    if (!grp) return;
    let overlay = document.getElementById('grpDetailOverlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'grpDetailOverlay';
      overlay.className = 'grp-detail-overlay hidden';
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) overlay.classList.add('hidden');
      });
      document.body.appendChild(overlay);
    }

    const steps = Array.isArray(grp.steps) ? grp.steps : [];
    const isRunning = state.runningGroupId === grp.id;
    const totalMs = steps.reduce((sum, s) => sum + (Number(s.delay) || 0), 0);
    const stepsHtml = steps.map((s, idx) => `
      <div class="grp-detail-step">
        <span class="grp-detail-idx">${idx + 1}</span>
        <div class="grp-detail-info">
          <div class="grp-detail-label">${escapeHtml(s.label || `步骤 ${idx + 1}`)}</div>
          <div class="grp-detail-meta"><code>${escapeHtml(s.cmd || '')}</code><span>${Number(s.delay) || 0} ms</span></div>
        </div>
        <button type="button" class="grp-detail-send" data-step-cmd="${escapeHtml(s.cmd || '')}">单发</button>
      </div>
    `).join('');

    overlay.innerHTML = `
      <div class="grp-detail-sheet">
        <div class="grp-detail-head">
          <div>
            <div class="grp-detail-title">${escapeHtml(grp.name)}</div>
            <div class="grp-detail-sub">${steps.length} 步 · 预计 ${(totalMs / 1000).toFixed(1)}s（长按/右键查看明细）</div>
          </div>
          <button type="button" class="grp-detail-close" id="btnCloseGrpDetail">✕</button>
        </div>
        <div class="grp-detail-list">${stepsHtml || '<div class="hint-text">暂无步骤</div>'}</div>
        <div class="grp-detail-foot">
          <button type="button" class="btn-3d btn-cream btn-sm" id="btnCancelGrpDetail">关闭</button>
          <button type="button" class="btn-3d btn-yellow btn-sm" id="btnRunGrpDetail">${isRunning ? '⏹ 停止运行' : '▶ 执行整组'}</button>
        </div>
      </div>
    `;

    overlay.querySelector('#btnCloseGrpDetail')?.addEventListener('click', () => overlay.classList.add('hidden'));
    overlay.querySelector('#btnCancelGrpDetail')?.addEventListener('click', () => overlay.classList.add('hidden'));
    overlay.querySelector('#btnRunGrpDetail')?.addEventListener('click', () => {
      overlay.classList.add('hidden');
      if (state.runningGroupId === grp.id) stopActionGroup();
      else runActionGroup(grp);
    });
    overlay.querySelectorAll('.grp-detail-send').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cmd = btn.dataset.stepCmd;
        if (cmd) sendCommand(cmd);
      });
    });

    overlay.classList.remove('hidden');
  }

  /* ==================== 动作指令库 & 动作指令组 ==================== */
  function renderQuickActions() {
    // 1. 主区：触屏「动作组模块」大卡片（2x2，手点屏幕一键执行 / 再点停止）
    const grpWrap = document.getElementById('quickGroupBtns');
    if (grpWrap) {
      grpWrap.innerHTML = '';
      if (!state.groups || state.groups.length === 0) {
        grpWrap.innerHTML = '<div class="hint-text" style="grid-column:1/-1;">可在「动作组」页新建组合动作</div>';
      } else {
        const showGroups = state.groups.slice(0, 6);
        grpWrap.classList.toggle('cols-3', showGroups.length > 4);
        showGroups.forEach((grp) => {
          const isRunning = state.runningGroupId === grp.id;
          const card = document.createElement('button');
          card.type = 'button';
          card.className = `touch-grp-card${isRunning ? ' running' : ''}`;
          card.dataset.touchGrpId = grp.id;
          const stepsCount = Array.isArray(grp.steps) ? grp.steps.length : 0;
          const descHtml = (grp.desc && showGroups.length <= 4)
            ? `<div class="touch-grp-desc">${escapeHtml(grp.desc)}</div>`
            : '';
          card.innerHTML = `
            <div class="touch-grp-top">
              <span class="touch-grp-name">${escapeHtml(grp.name)}</span>
              <span class="touch-grp-tag">${isRunning ? '⏹' : `▶${stepsCount}`}</span>
            </div>
            ${descHtml}
          `;
          let lpTimer = null;
          let lpTriggered = false;
          let lpStartX = 0;
          let lpStartY = 0;
          const clearLp = () => {
            if (lpTimer) { clearTimeout(lpTimer); lpTimer = null; }
          };
          card.addEventListener('pointerdown', (e) => {
            if (e.button === 2) return;
            lpTriggered = false;
            lpStartX = e.clientX;
            lpStartY = e.clientY;
            clearLp();
            lpTimer = setTimeout(() => {
              lpTriggered = true;
              lpTimer = null;
              if (navigator.vibrate) navigator.vibrate(18);
              openGroupDetailModal(grp);
            }, 450);
          });
          card.addEventListener('pointermove', (e) => {
            if (!lpTimer) return;
            if (Math.hypot(e.clientX - lpStartX, e.clientY - lpStartY) > 10) clearLp();
          });
          card.addEventListener('pointerup', clearLp);
          card.addEventListener('pointercancel', clearLp);
          card.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            clearLp();
            lpTriggered = true;
            openGroupDetailModal(grp);
          });
          card.addEventListener('click', (e) => {
            if (lpTriggered) {
              lpTriggered = false;
              e.preventDefault();
              return;
            }
            if (state.runningGroupId === grp.id) stopActionGroup();
            else runActionGroup(grp);
          });
          grpWrap.appendChild(card);
        });
      }
    }

    // 2. 底部圆形微调键排：前 6 个带 A/B/X/Y/RB/RT 实体键角标（风格与解锁/急停小圆钮统一）
    dom.quickActionBtns.innerHTML = '';
    const quicks = state.singleActions.filter(a => a.quick);
    const rest = state.singleActions.filter(a => !a.quick);
    const list = [...quicks, ...rest].slice(0, 6);
    const keyHints = ['A', 'B', 'X', 'Y', 'RB', 'RT'];
    const keyCls = ['k-a', 'k-b', 'k-x', 'k-y', 'k-rb', 'k-rt'];

    if (list.length === 0) {
      dom.quickActionBtns.innerHTML = '<div class="hint-text">可在「动作组」页添加动作</div>';
    } else {
      list.forEach((act, idx) => {
        const wrap = document.createElement('div');
        wrap.className = 'round-act-item';

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn-3d btn-cream btn-round-act';
        btn.title = `${act.name} (${act.cmd})`;
        if (idx < 6) btn.dataset.padSlot = String(idx);
        const kBadge = idx < 6 ? `<kbd class="round-k ${keyCls[idx]}">${keyHints[idx]}</kbd>` : '';
        btn.innerHTML = `<span class="btn-ico">${act.icon || '✨'}</span>${kBadge}`;

        const cap = document.createElement('span');
        cap.className = 'round-act-cap';
        cap.textContent = act.name;

        if (act.repeat) {
          let tmr = null;
          btn.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            btn.setPointerCapture?.(e.pointerId);
            btn.classList.add('pad-pressed');
            triggerSingleAction(act);
            clearInterval(tmr);
            tmr = setInterval(() => triggerSingleAction(act), 220);
          });
          const stop = () => {
            btn.classList.remove('pad-pressed');
            clearInterval(tmr);
            tmr = null;
          };
          btn.addEventListener('pointerup', stop);
          btn.addEventListener('pointercancel', stop);
          btn.addEventListener('lostpointercapture', stop);
        } else {
          btn.addEventListener('click', () => triggerSingleAction(act));
        }

        wrap.appendChild(btn);
        wrap.appendChild(cap);
        dom.quickActionBtns.appendChild(wrap);
      });
    }
  }

  function renderSingleActions() {
    dom.singleActionsGrid.innerHTML = '';
    state.singleActions.forEach(act => {
      const tile = document.createElement('div');
      tile.className = 'action-tile';
      tile.innerHTML = `
        <div class="action-tile-top">
          <span class="action-emoji">${act.icon || '✨'}</span>
          <div class="tile-mini-ops">
            <button class="icon-btn" title="编辑" data-edit="${act.id}">✏️</button>
            <button class="icon-btn" title="删除" data-del="${act.id}">🗑️</button>
          </div>
        </div>
        <div class="action-name">${escapeHtml(act.name)}</div>
        <div class="action-cmd" title="${escapeHtml(act.cmd)}">${escapeHtml(act.cmd)}</div>
        <button class="btn-3d btn-yellow btn-sm" data-run="${act.id}">立即执行</button>
      `;
      tile.querySelector(`[data-run="${act.id}"]`).addEventListener('click', () => triggerSingleAction(act));
      tile.querySelector(`[data-edit="${act.id}"]`).addEventListener('click', () => openSingleActionModal(act));
      tile.querySelector(`[data-del="${act.id}"]`).addEventListener('click', () => {
        state.singleActions = state.singleActions.filter(x => x.id !== act.id);
        saveJson(STORAGE_KEYS.actions, state.singleActions);
        renderSingleActions();
        renderQuickActions();
        showToast('已删除单步动作');
      });
      dom.singleActionsGrid.appendChild(tile);
    });
  }

  async function triggerSingleAction(act) {
    if (typeof isBrManualLocked === 'function' && isBrManualLocked()) {
      showToast('🔒 比赛全自动运行中，手动按键已锁定（仅急停/松爪可用）');
      return;
    }
    const ok = await sendCommand(act.cmd);
    if (ok) {
      triggerTempMood(act.mood || 'wink', `执行「${act.name}」成功！`, 1800);
      showToast(`${act.icon} 已发送：${act.name}`);
    }
  }

  function renderGroups() {
    dom.groupsList.innerHTML = '';
    state.groups.forEach(grp => {
      const isRunning = state.runningGroupId === grp.id;
      const card = document.createElement('div');
      card.className = `group-card ${isRunning ? 'running' : ''}`;

      const pillsHtml = grp.steps.map((s, idx) => {
        const activeCls = (isRunning && state.runningStepIdx === idx) ? 'active-step' : '';
        return `<span class="step-pill ${activeCls}">${idx + 1}. ${escapeHtml(s.label || s.cmd)} <span class="step-delay">${s.delay}ms</span></span>`;
      }).join('');

      card.innerHTML = `
        <div class="group-card-head">
          <div>
            <div class="group-name">${escapeHtml(grp.name)}</div>
            <div class="group-desc">${escapeHtml(grp.desc || `共 ${grp.steps.length} 个步骤`)}</div>
          </div>
          <div class="tile-mini-ops">
            <button class="icon-btn" title="编辑动作组" data-edit="${grp.id}">✏️</button>
            <button class="icon-btn" title="删除动作组" data-del="${grp.id}">🗑️</button>
          </div>
        </div>
        <div class="group-steps-pills">${pillsHtml}</div>
        <div class="group-card-foot">
          <span class="hint-text">总步骤：${grp.steps.length} 步</span>
          <button class="btn-3d ${isRunning ? 'btn-berry' : 'btn-mint'} btn-sm" data-play="${grp.id}">
            ${isRunning ? '⏹ 停止' : '▶ 一键执行'}
          </button>
        </div>
      `;

      card.querySelector(`[data-play="${grp.id}"]`).addEventListener('click', () => {
        if (state.runningGroupId === grp.id) {
          stopActionGroup();
        } else {
          runActionGroup(grp);
        }
      });
      card.querySelector(`[data-edit="${grp.id}"]`).addEventListener('click', () => openGroupModal(grp));
      card.querySelector(`[data-del="${grp.id}"]`).addEventListener('click', () => {
        if (state.runningGroupId === grp.id) stopActionGroup();
        state.groups = state.groups.filter(x => x.id !== grp.id);
        saveJson(STORAGE_KEYS.groups, state.groups);
        renderGroups();
        showToast('已删除动作组');
      });
      dom.groupsList.appendChild(card);
    });
    renderQuickActions();
  }

  async function runActionGroup(grp) {
    if (!isConnected()) {
      showToast('请先连接蓝牙或开启「模拟模式」再执行动作组~');
      return;
    }
    if (!grp.steps.length) {
      showToast('这个动作组还没有步骤哦');
      return;
    }
    stopActionGroup();

    const ctrl = new AbortController();
    state.groupAbortController = ctrl;
    state.runningGroupId = grp.id;
    state.runningStepIdx = 0;

    dom.btnStopGroup.disabled = false;
    dom.groupRunnerBanner.classList.remove('hidden');
    dom.runnerTitle.textContent = `正在执行：${grp.name}`;
    addLog('sys', `开始执行动作组 [${grp.name}] (${grp.steps.length} 步)`);
    updateMascotUI();

    try {
      for (let i = 0; i < grp.steps.length; i++) {
        if (ctrl.signal.aborted) break;
        const step = grp.steps[i];
        state.runningStepIdx = i;
        dom.runnerStep.textContent = `步骤 ${i + 1}/${grp.steps.length}：${step.label || step.cmd} (${step.cmd})`;
        dom.runnerProgressBar.style.width = `${Math.round(((i + 1) / grp.steps.length) * 100)}%`;
        renderGroups();

        await sendCommand(step.cmd);
        await sleepAbortable(Math.max(50, Number(step.delay) || 300), ctrl.signal);
      }

      if (!ctrl.signal.aborted) {
        addLog('sys', `动作组 [${grp.name}] 执行完成！`);
        triggerTempMood('peace', `「${grp.name}」完美收官！比个大耶 ✌️`, 2500);
        showToast(`🎉 动作组「${grp.name}」执行完成`);
      }
    } catch (e) {
      if (e.name === 'AbortError') {
        addLog('sys', `动作组 [${grp.name}] 已手动中止`);
      }
    } finally {
      state.runningGroupId = null;
      state.runningStepIdx = -1;
      state.groupAbortController = null;
      dom.btnStopGroup.disabled = true;
      dom.groupRunnerBanner.classList.add('hidden');
      dom.runnerProgressBar.style.width = '0%';
      renderGroups();
      updateMascotUI();
    }
  }

  function stopActionGroup() {
    if (state.groupAbortController) {
      state.groupAbortController.abort();
    }
  }

  function sleepAbortable(ms, signal) {
    return new Promise((resolve, reject) => {
      const t = setTimeout(resolve, ms);
      signal.addEventListener('abort', () => {
        clearTimeout(t);
        reject(new DOMException('Aborted', 'AbortError'));
      }, { once: true });
    });
  }

  /* ==================== 弹窗编辑逻辑 ==================== */
  function openSingleActionModal(act = null) {
    dom.singleModalTitle.textContent = act ? '编辑单步动作' : '新增单步动作';
    dom.saId.value = act ? act.id : '';
    dom.saName.value = act ? act.name : '';
    dom.saCmd.value = act ? act.cmd : '!ACT:NEW#';
    dom.saIcon.value = act ? act.icon : '✨';
    dom.saMood.value = act ? (act.mood || 'wink') : 'wink';
    dom.saQuick.checked = act ? !!act.quick : false;
    dom.singleActionModal.classList.remove('hidden');
  }

  function openGroupModal(grp = null) {
    dom.groupModalTitle.textContent = grp ? '编辑动作指令组' : '新建动作指令组';
    dom.grpId.value = grp ? grp.id : '';
    dom.grpName.value = grp ? grp.name : '';
    dom.grpDesc.value = grp ? (grp.desc || '') : '';
    dom.stepsEditorList.innerHTML = '';

    const steps = grp && grp.steps.length ? grp.steps : [
      { label: '挥手打招呼', cmd: '!ACT:WAVE#', delay: 600 },
      { label: '比耶庆祝', cmd: '!ACT:CHEER#', delay: 500 },
    ];
    steps.forEach(addStepEditorRow);
    dom.groupModal.classList.remove('hidden');
  }

  function addStepEditorRow(step = { label: '', cmd: '', delay: 500 }) {
    const row = document.createElement('div');
    row.className = 'step-edit-row';
    row.innerHTML = `
      <input class="cute-input st-label" placeholder="步骤名" value="${escapeHtml(step.label || '')}" required />
      <input class="cute-input st-cmd" placeholder="蓝牙指令" value="${escapeHtml(step.cmd || '')}" required />
      <input class="cute-input st-delay" type="number" min="50" max="10000" step="50" value="${Number(step.delay) || 500}" title="延时(ms)" required />
      <button type="button" class="icon-btn st-del" title="删除此步">✕</button>
    `;
    row.querySelector('.st-del').addEventListener('click', () => row.remove());
    dom.stepsEditorList.appendChild(row);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ==================== 主题切换（浅色 / 深色 / 女娲补天 / 奶龙） ==================== */
  function applyTheme(theme) {
    const valid = ['light', 'dark', 'nvwa', 'nailong'].includes(theme) ? theme : 'light';
    document.documentElement.setAttribute('data-theme', valid);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      const colors = { light: '#F1F5F9', dark: '#0B1120', nvwa: '#0E5D6B', nailong: '#FFE066' };
      meta.setAttribute('content', colors[valid] || '#F1F5F9');
    }
    document.querySelectorAll('#themeSwitcher .theme-opt').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.themeVal === valid);
    });
    const brandTitle = document.querySelector('.brand-title');
    if (brandTitle) {
      const titles = { nailong: '奶龙遥控器', nvwa: 'RC2027 · 女娲补天', light: 'BLE 遥控器', dark: 'BLE 遥控器' };
      brandTitle.textContent = titles[valid] || 'BLE 遥控器';
    }
  }

  /* ==================== 设置页与奶龙图鉴 ==================== */
  function renderSettingsUI() {
    const s = state.settings;
    applyTheme(s.theme || 'light');
    dom.selProtocol.value = s.protocol;
    dom.selBlePreset.value = s.blePreset;
    dom.inpServiceUuid.value = s.serviceUuid;
    dom.inpCharUuid.value = s.charUuid;
    dom.rngMaxMove.value = s.maxMove;
    dom.rngMaxTurn.value = s.maxTurn;
    dom.rngDeadzone.value = s.deadzone;
    dom.rngInterval.value = s.intervalMs;
    dom.chkRightHorizontalOnly.checked = s.rightHorizontalOnly;

    dom.lblMaxMove.textContent = s.maxMove;
    dom.lblMaxTurn.textContent = s.maxTurn;
    dom.lblDeadzone.textContent = `${s.deadzone}%`;
    dom.lblInterval.textContent = `${s.intervalMs} ms`;
    renderMascotGallery();
  }

  function renderMascotGallery() {
    dom.mascotGallery.innerHTML = '';
    const autoBtn = document.createElement('button');
    autoBtn.type = 'button';
    autoBtn.className = `mascot-opt ${state.settings.mascotMode === 'auto' ? 'active' : ''}`;
    autoBtn.innerHTML = `<div class="mascot-auto-icon">✨</div><span>随状态自动切换</span>`;
    autoBtn.addEventListener('click', () => {
      state.settings.mascotMode = 'auto';
      saveJson(STORAGE_KEYS.settings, state.settings);
      renderMascotGallery();
      updateMascotUI();
      showToast('已恢复奶龙自动表情切换');
    });
    dom.mascotGallery.appendChild(autoBtn);

    Object.entries(MASCOTS).forEach(([key, info]) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `mascot-opt ${state.settings.mascotMode === key ? 'active' : ''}`;
      btn.innerHTML = `<img src="${info.img}" alt="${info.name}" /><span>${info.name}</span>`;
      btn.addEventListener('click', () => {
        state.settings.mascotMode = key;
        saveJson(STORAGE_KEYS.settings, state.settings);
        renderMascotGallery();
        updateMascotUI();
        showToast(`已固定奶龙：${info.name}`);
      });
      dom.mascotGallery.appendChild(btn);
    });
  }

  /* ==================== 页面切换与事件绑定 ==================== */
  function switchPage(pageId) {
    state.currentPage = pageId;
    let activeText = '🎮 双摇杆';
    document.querySelectorAll('.nav-pill').forEach(btn => {
      const active = btn.dataset.page === pageId;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
      if (active) activeText = btn.textContent.trim();
    });
    const navDropLabel = document.getElementById('navDropLabel');
    if (navDropLabel) navDropLabel.textContent = activeText;
    const navPills = document.getElementById('navPills');
    if (navPills) navPills.classList.remove('open');
    const btnNavDropdown = document.getElementById('btnNavDropdown');
    if (btnNavDropdown) btnNavDropdown.setAttribute('aria-expanded', 'false');
    document.querySelectorAll('.page').forEach(sec => {
      sec.classList.toggle('active', sec.id === `page-${pageId}`);
    });
    // 离开驾驶页时归零摇杆保护
    if (pageId !== 'drive') {
      resetLeftJoy();
      resetRightJoy();
    }
    if (pageId === 'plotter') {
      requestAnimationFrame(() => drawPlotter());
    }
  }

  function bindEvents() {
    document.querySelectorAll('.nav-pill').forEach(btn => {
      btn.addEventListener('click', () => switchPage(btn.dataset.page));
    });

    dom.btnBleConnect.addEventListener('click', toggleBleConnection);
    dom.btnSimToggle.addEventListener('click', () => setSimMode(!state.simMode));

    if (dom.btnFullscreen) {
      const getFsEl = () => document.fullscreenElement || document.webkitFullscreenElement || null;
      const syncFsBtn = () => {
        const inFs = !!getFsEl();
        dom.btnFullscreen.textContent = inFs ? '🗗 退出' : '⛶ 全屏';
        if (!inFs && screen.orientation && screen.orientation.unlock) {
          try { screen.orientation.unlock(); } catch {}
        }
      };
      dom.btnFullscreen.addEventListener('click', async () => {
        try {
          if (!getFsEl()) {
            const el = document.documentElement;
            const req = el.requestFullscreen || el.webkitRequestFullscreen || document.body.requestFullscreen || document.body.webkitRequestFullscreen;
            if (req) {
              try {
                await req.call(el.requestFullscreen || el.webkitRequestFullscreen ? el : document.body, { navigationUI: 'hide' });
              } catch {
                await req.call(el.requestFullscreen || el.webkitRequestFullscreen ? el : document.body);
              }
            }
            if (screen.orientation && screen.orientation.lock) {
              screen.orientation.lock('landscape').catch(() => {});
            }
          } else {
            if (screen.orientation && screen.orientation.unlock) {
              try { screen.orientation.unlock(); } catch {}
            }
            const exit = document.exitFullscreen || document.webkitExitFullscreen;
            if (exit) await exit.call(document);
          }
          syncFsBtn();
        } catch {
          if (screen.orientation && screen.orientation.unlock) {
            try { screen.orientation.unlock(); } catch {}
          }
          syncFsBtn();
          showToast('已切换显示状态（若未退出可轻滑顶部状态栏）');
        }
      });
      document.addEventListener('fullscreenchange', syncFsBtn);
      document.addEventListener('webkitfullscreenchange', syncFsBtn);
      syncFsBtn();
    }

    dom.mascotCard.addEventListener('click', () => {
      const line = POKE_LINES[Math.floor(Math.random() * POKE_LINES.length)];
      const keys = Object.keys(MASCOTS);
      const randMood = keys[Math.floor(Math.random() * keys.length)];
      triggerTempMood(randMood, line, 2000);
    });

    dom.btnUnlock.addEventListener('click', async () => {
      if (!isConnected()) {
        showToast('请先连接蓝牙，或开启右上角「模拟模式」~');
        return;
      }
      if (state.unlocked) {
        stopActionGroup();
        resetLeftJoy();
        resetRightJoy();
        await sendCommand('!XX#');
        state.unlocked = false;
        triggerTempMood('sit', '已锁定待机，乖乖坐好等你~', 1800);
      } else {
        await sendCommand('!AA#');
        state.unlocked = true;
        triggerTempMood('ready', '解锁成功！双摇杆随时可以出发！', 1800);
      }
      updateStatusUI();
    });

    dom.btnEstop.addEventListener('click', async () => {
      stopActionGroup();
      resetLeftJoy();
      resetRightJoy();
      state.vx = state.vy = state.w = 0;
      state.unlocked = false;
      if (isConnected()) {
        await sendCommand('!XX#', { silent: true });
      }
      triggerTempMood('sit', '紧急停车并锁定！安全第一！', 2200);
      showToast('🛑 已发送急停锁定指令 (!XX#)');
      updateStatusUI();
    });

    const updateSpeedLabel = () => {
      const pct = Math.round(state.speedScale * 100);
      const ico = pct <= 45 ? '🐢' : (pct >= 95 ? '🚀' : '⚡');
      const lbl = document.getElementById('speedDropLabel');
      if (lbl) lbl.textContent = `${ico} ${pct}%`;
      if (dom.speedSegs) {
        dom.speedSegs.querySelectorAll('.seg-btn').forEach(b => {
          b.classList.toggle('active', Math.abs(Number(b.dataset.scale) - state.speedScale) < 0.05);
        });
      }
    };
    window._syncSpeedDropUI = updateSpeedLabel;

    const btnSpeedDropdown = document.getElementById('btnSpeedDropdown');
    if (btnSpeedDropdown && dom.speedSegs) {
      btnSpeedDropdown.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = dom.speedSegs.classList.toggle('open');
        btnSpeedDropdown.setAttribute('aria-expanded', String(isOpen));
      });
      document.addEventListener('click', (e) => {
        if (!dom.speedSegs.contains(e.target) && !btnSpeedDropdown.contains(e.target)) {
          dom.speedSegs.classList.remove('open');
          btnSpeedDropdown.setAttribute('aria-expanded', 'false');
        }
      });
    }

    dom.speedSegs.querySelectorAll('.seg-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.speedScale = Number(btn.dataset.scale);
        updateSpeedLabel();
        dom.speedSegs.classList.remove('open');
        if (btnSpeedDropdown) btnSpeedDropdown.setAttribute('aria-expanded', 'false');
        recalcVelocity();
        showToast(`速度档位：${Math.round(state.speedScale * 100)}%`);
      });
    });

    dom.chkRightHorizontalOnly.addEventListener('change', () => {
      state.settings.rightHorizontalOnly = dom.chkRightHorizontalOnly.checked;
      saveJson(STORAGE_KEYS.settings, state.settings);
      resetRightJoy();
    });

    // 动作页按钮
    dom.btnAddSingleAction.addEventListener('click', () => openSingleActionModal(null));
    dom.btnNewGroup.addEventListener('click', () => openGroupModal(null));
    dom.btnStopGroup.addEventListener('click', stopActionGroup);
    dom.btnAddStepRow.addEventListener('click', () => addStepEditorRow());

    // 弹窗关闭
    document.querySelectorAll('[data-close]').forEach(btn => {
      btn.addEventListener('click', () => $(btn.dataset.close).classList.add('hidden'));
    });

    dom.singleActionForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const id = dom.saId.value || `act_${Date.now()}`;
      const item = {
        id,
        name: dom.saName.value.trim(),
        cmd: dom.saCmd.value.trim(),
        icon: dom.saIcon.value.trim() || '✨',
        mood: dom.saMood.value,
        quick: dom.saQuick.checked,
      };
      const idx = state.singleActions.findIndex(a => a.id === id);
      if (idx >= 0) state.singleActions[idx] = item;
      else state.singleActions.push(item);
      saveJson(STORAGE_KEYS.actions, state.singleActions);
      renderSingleActions();
      renderQuickActions();
      dom.singleActionModal.classList.add('hidden');
      showToast('单步动作已保存 ✨');
    });

    dom.groupForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const rows = [...dom.stepsEditorList.querySelectorAll('.step-edit-row')];
      const steps = rows.map(r => ({
        label: r.querySelector('.st-label').value.trim(),
        cmd: r.querySelector('.st-cmd').value.trim(),
        delay: Number(r.querySelector('.st-delay').value) || 400,
      })).filter(s => s.cmd);
      if (!steps.length) {
        showToast('请至少添加一个有效步骤');
        return;
      }
      const id = dom.grpId.value || `grp_${Date.now()}`;
      const grp = {
        id,
        name: dom.grpName.value.trim(),
        desc: dom.grpDesc.value.trim(),
        steps,
      };
      const idx = state.groups.findIndex(g => g.id === id);
      if (idx >= 0) state.groups[idx] = grp;
      else state.groups.push(grp);
      saveJson(STORAGE_KEYS.groups, state.groups);
      renderGroups();
      dom.groupModal.classList.add('hidden');
      showToast('动作指令组已保存 🎉');
    });

    // 通信终端
    dom.cmdSendForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const text = dom.cmdInput.value;
      if (!text) return;
      const payload = dom.chkAppendCrlf.checked ? `${text}\r\n` : text;
      const ok = await sendCommand(payload);
      if (ok) dom.cmdInput.value = '';
    });

    dom.btnClearLog.addEventListener('click', () => {
      state.logs = [];
      dom.logConsole.innerHTML = '';
      showToast('日志已清空');
    });

    dom.btnExportLog.addEventListener('click', () => {
      const content = state.logs.map(l => `[${l.time}] [${l.dir.toUpperCase()}] ${l.msg}`).join('\n');
      downloadFile('nailong-ble-log.txt', content, 'text/plain');
    });

    // 设置页监听
    const syncSetting = () => {
      state.settings.protocol = dom.selProtocol.value;
      state.settings.blePreset = dom.selBlePreset.value;
      state.settings.serviceUuid = dom.inpServiceUuid.value.trim();
      state.settings.charUuid = dom.inpCharUuid.value.trim();
      state.settings.maxMove = Number(dom.rngMaxMove.value);
      state.settings.maxTurn = Number(dom.rngMaxTurn.value);
      state.settings.deadzone = Number(dom.rngDeadzone.value);
      state.settings.intervalMs = Number(dom.rngInterval.value);

      dom.lblMaxMove.textContent = state.settings.maxMove;
      dom.lblMaxTurn.textContent = state.settings.maxTurn;
      dom.lblDeadzone.textContent = `${state.settings.deadzone}%`;
      dom.lblInterval.textContent = `${state.settings.intervalMs} ms`;

      saveJson(STORAGE_KEYS.settings, state.settings);
      startJoyLoop();
      updateStatusUI();
    };

    dom.selBlePreset.addEventListener('change', () => {
      const p = BLE_PRESETS[dom.selBlePreset.value];
      if (p) {
        dom.inpServiceUuid.value = p.service;
        dom.inpCharUuid.value = p.char;
      }
      syncSetting();
    });

    [dom.selProtocol, dom.inpServiceUuid, dom.inpCharUuid, dom.rngMaxMove, dom.rngMaxTurn, dom.rngDeadzone, dom.rngInterval]
      .forEach(el => el.addEventListener('input', syncSetting));

    dom.btnResetSettings.addEventListener('click', () => {
      const demo = getDemoById(state.activeDemoId);
      state.settings = structuredClone(getDemoDefaultSettings(demo));
      saveJson(STORAGE_KEYS.settings, state.settings);
      renderSettingsUI();
      startJoyLoop();
      updateStatusUI();
      showToast(`已恢复「${demo.name}」默认参数`);
    });

    dom.btnExportConfig.addEventListener('click', () => {
      const data = JSON.stringify({
        singleActions: state.singleActions,
        groups: state.groups,
      }, null, 2);
      downloadFile('nailong-actions-config.json', data, 'application/json');
      showToast('已导出动作组配置 JSON');
    });

    dom.inpImportConfig.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const parsed = JSON.parse(await file.text());
        if (Array.isArray(parsed.singleActions)) {
          state.singleActions = parsed.singleActions;
          saveJson(STORAGE_KEYS.actions, state.singleActions);
        }
        if (Array.isArray(parsed.groups)) {
          state.groups = parsed.groups;
          saveJson(STORAGE_KEYS.groups, state.groups);
        }
        renderSingleActions();
        renderQuickActions();
        renderGroups();
        showToast('动作组配置导入成功 🎉');
      } catch {
        showToast('JSON 格式有误，导入失败');
      }
      e.target.value = '';
    });

    // 键盘控制 (仅在未聚焦输入框时；同时拦截方向键避免手柄十字键触发浏览器焦点乱跳)
    window.addEventListener('keydown', (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
        return;
      }
      if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyQ', 'KeyE'].includes(e.code)) {
        state.keys.add(e.code);
        recalcVelocity();
      } else if (e.code === 'Space' && state.currentPage === 'drive') {
        e.preventDefault();
        dom.btnEstop.click();
      }
    });

    window.addEventListener('keyup', (e) => {
      if (state.keys.delete(e.code)) {
        recalcVelocity();
      }
    });

    // 页面失焦安全保护
    window.addEventListener('blur', () => {
      state.keys.clear();
      resetLeftJoy();
      resetRightJoy();
    });
  }

  function downloadFile(filename, text, mime) {
    const blob = new Blob([text], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  /* ==================== 串口绘图曲线引擎 ==================== */
  function parsePlotLine(raw) {
    const s = raw.trim();
    if (!s || s.startsWith('@OK:')) return null;

    // 1. 键值对模式：vx:12.3, vy:-4.5 或 kp=1.2 err=-0.4
    const kvRegex = /([A-Za-z_\u4e00-\u9fa5][A-Za-z0-9_\u4e00-\u9fa5]*)\s*[:=]\s*([-+]?\d+(?:\.\d+)?)/g;
    const kvResult = {};
    let kvCount = 0;
    let m;
    while ((m = kvRegex.exec(s)) !== null) {
      const val = Number(m[2]);
      if (Number.isFinite(val)) {
        kvResult[m[1]] = val;
        kvCount++;
      }
    }
    if (kvCount > 0) return kvResult;

    // 2. 纯数字列表模式（VOFA+ FireWater / Arduino Plotter）：12.3, -4.5, 67
    const parts = s.split(/[,\s;]+/).filter(Boolean);
    if (parts.length > 0 && parts.every(p => /^[-+]?\d+(?:\.\d+)?$/.test(p))) {
      const res = {};
      parts.slice(0, 8).forEach((p, idx) => {
        res[`CH${idx + 1}`] = Number(p);
      });
      return res;
    }
    return null;
  }

  function pushPlotSample(sampleObj) {
    const P = state.plotter;
    if (P.paused) return;

    const keys = Object.keys(sampleObj);
    if (!keys.length) return;

    const t = nowTime();
    P.timestamps.push(t);
    const prevLen = P.timestamps.length - 1;

    // 若出现新通道，补齐前置 NaN
    keys.forEach((k) => {
      if (!P.channels[k]) {
        const color = PLOT_PALETTE[P.channelOrder.length % PLOT_PALETTE.length];
        P.channels[k] = {
          color,
          visible: true,
          data: new Array(prevLen).fill(NaN),
          last: sampleObj[k],
          min: sampleObj[k],
          max: sampleObj[k],
        };
        P.channelOrder.push(k);
        renderPlotChannelsBar();
      }
    });

    // 为所有通道追加当前帧
    P.channelOrder.forEach((k) => {
      const ch = P.channels[k];
      const v = Object.prototype.hasOwnProperty.call(sampleObj, k) ? Number(sampleObj[k]) : NaN;
      ch.data.push(v);
      if (Number.isFinite(v)) {
        ch.last = v;
        if (!Number.isFinite(ch.min) || v < ch.min) ch.min = v;
        if (!Number.isFinite(ch.max) || v > ch.max) ch.max = v;
      }
    });

    // 裁剪超出历史上限的数据
    if (P.timestamps.length > P.maxHistory) {
      P.timestamps.shift();
      P.channelOrder.forEach((k) => P.channels[k].data.shift());
    }

    updatePlotChannelReadouts();
    if (state.currentPage === 'plotter') {
      drawPlotter();
    }
  }

  function renderPlotChannelsBar() {
    const P = state.plotter;
    if (!P.channelOrder.length) {
      dom.plotChannelsBar.innerHTML = '<span class="hint-text">暂无曲线数据：连接蓝牙接收数据、开启模拟模式推摇杆，或点右上角「🧪 测试波形」~</span>';
      return;
    }
    dom.plotChannelsBar.innerHTML = '';
    P.channelOrder.forEach((name) => {
      const ch = P.channels[name];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `ch-chip ${ch.visible ? '' : 'muted'}`;
      btn.dataset.ch = name;
      btn.innerHTML = `<span class="ch-swatch" style="background:${ch.color}"></span><span>${escapeHtml(name)}</span><span class="ch-val">${formatNum(ch.last)}</span>`;
      btn.addEventListener('click', () => {
        ch.visible = !ch.visible;
        btn.classList.toggle('muted', !ch.visible);
        drawPlotter();
      });
      dom.plotChannelsBar.appendChild(btn);
    });
  }

  function updatePlotChannelReadouts() {
    const P = state.plotter;
    dom.plotRateTag.textContent = `${P.timestamps.length} pts`;
    P.channelOrder.forEach((name) => {
      const chip = dom.plotChannelsBar.querySelector(`[data-ch="${CSS.escape(name)}"] .ch-val`);
      if (chip) chip.textContent = formatNum(P.channels[name].last);
    });
  }

  function formatNum(n) {
    if (!Number.isFinite(n)) return '--';
    return Math.abs(n) >= 100 ? n.toFixed(1) : n.toFixed(2).replace(/\.00$/, '');
  }

  function drawPlotter() {
    const canvas = dom.plotCanvas;
    const wrap = dom.plotCanvasWrap;
    if (!canvas || !wrap) return;

    const rect = wrap.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.floor(rect.width);
    const h = Math.floor(rect.height);
    if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
    }

    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // 深焦糖示波器背景
    ctx.fillStyle = '#2C1E14';
    ctx.fillRect(0, 0, w, h);

    const padL = 52, padR = 16, padT = 16, padB = 26;
    const plotW = Math.max(10, w - padL - padR);
    const plotH = Math.max(10, h - padT - padB);

    const P = state.plotter;
    const total = P.timestamps.length;
    const win = P.windowSize;
    const startIdx = Math.max(0, total - win);
    const count = total - startIdx;

    // 计算 Y 轴范围
    let yMin = P.yMin;
    let yMax = P.yMax;
    if (P.autoY) {
      let lo = Infinity, hi = -Infinity;
      P.channelOrder.forEach((k) => {
        const ch = P.channels[k];
        if (!ch.visible) return;
        for (let i = startIdx; i < total; i++) {
          const v = ch.data[i];
          if (Number.isFinite(v)) {
            if (v < lo) lo = v;
            if (v > hi) hi = v;
          }
        }
      });
      if (Number.isFinite(lo) && Number.isFinite(hi)) {
        const span = Math.max(2, hi - lo);
        yMin = lo - span * 0.12;
        yMax = hi + span * 0.12;
      } else {
        yMin = -50;
        yMax = 50;
      }
    }
    if (yMax <= yMin) yMax = yMin + 1;

    const toY = (v) => padT + plotH * (1 - (v - yMin) / (yMax - yMin));
    const toX = (i) => padL + (count <= 1 ? plotW : ((i - startIdx) / Math.max(1, Math.min(win - 1, Math.max(count - 1, 1)))) * plotW);

    // 绘制网格与 Y 轴刻度
    ctx.strokeStyle = 'rgba(255, 232, 163, 0.12)';
    ctx.lineWidth = 1;
    ctx.font = '11px ui-monospace, Consolas, monospace';
    ctx.fillStyle = '#D5BC9B';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';

    const yTicks = 5;
    for (let t = 0; t <= yTicks; t++) {
      const y = padT + (plotH * t) / yTicks;
      const val = yMax - ((yMax - yMin) * t) / yTicks;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(padL + plotW, y);
      ctx.stroke();
      ctx.fillText(formatNum(val), padL - 7, y);
    }

    // 竖向网格
    const xTicks = 6;
    for (let t = 0; t <= xTicks; t++) {
      const x = padL + (plotW * t) / xTicks;
      ctx.beginPath();
      ctx.moveTo(x, padT);
      ctx.lineTo(x, padT + plotH);
      ctx.stroke();
    }

    // 零线高亮
    if (yMin < 0 && yMax > 0) {
      const zy = toY(0);
      ctx.strokeStyle = 'rgba(255, 225, 93, 0.35)';
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(padL, zy);
      ctx.lineTo(padL + plotW, zy);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    if (count === 0) {
      ctx.fillStyle = 'rgba(255, 241, 198, 0.45)';
      ctx.textAlign = 'center';
      ctx.font = '13px sans-serif';
      ctx.fillText('等待蓝牙波形数据，或点击右上角「🧪 测试波形」体验实时绘图', padL + plotW / 2, padT + plotH / 2);
      return;
    }

    // 绘制各通道曲线
    ctx.save();
    ctx.beginPath();
    ctx.rect(padL, padT, plotW, plotH);
    ctx.clip();

    P.channelOrder.forEach((k) => {
      const ch = P.channels[k];
      if (!ch.visible) return;
      ctx.strokeStyle = ch.color;
      ctx.lineWidth = 2.2;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      let started = false;
      for (let i = startIdx; i < total; i++) {
        const v = ch.data[i];
        if (!Number.isFinite(v)) {
          started = false;
          continue;
        }
        const x = toX(i);
        const y = toY(v);
        if (!started) {
          ctx.moveTo(x, y);
          started = true;
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.stroke();
    });
    ctx.restore();

    // 底部时间首尾标注
    ctx.fillStyle = '#BFA587';
    ctx.textBaseline = 'top';
    ctx.textAlign = 'left';
    ctx.fillText(P.timestamps[startIdx] || '', padL, padT + plotH + 6);
    ctx.textAlign = 'right';
    ctx.fillText(P.timestamps[total - 1] || '', padL + plotW, padT + plotH + 6);

    // 悬停十字准星与读数
    if (P.hoverIdx >= startIdx && P.hoverIdx < total) {
      const hx = toX(P.hoverIdx);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(hx, padT);
      ctx.lineTo(hx, padT + plotH);
      ctx.stroke();
      ctx.setLineDash([]);

      const rows = [`<div><strong>#${P.hoverIdx + 1}</strong> ${P.timestamps[P.hoverIdx]}</div>`];
      P.channelOrder.forEach((k) => {
        const ch = P.channels[k];
        if (!ch.visible) return;
        const v = ch.data[P.hoverIdx];
        if (Number.isFinite(v)) {
          const hy = toY(v);
          ctx.fillStyle = ch.color;
          ctx.beginPath();
          ctx.arc(hx, hy, 4, 0, Math.PI * 2);
          ctx.fill();
        }
        rows.push(`<div style="color:${ch.color}">${escapeHtml(k)}: ${formatNum(v)}</div>`);
      });
      dom.plotTooltip.innerHTML = rows.join('');
      dom.plotTooltip.classList.remove('hidden');
    } else {
      dom.plotTooltip.classList.add('hidden');
    }
  }

  function clearPlotter() {
    const P = state.plotter;
    P.channels = {};
    P.channelOrder = [];
    P.timestamps = [];
    P.hoverIdx = -1;
    renderPlotChannelsBar();
    updatePlotChannelReadouts();
    drawPlotter();
  }

  function togglePlotDemo() {
    const P = state.plotter;
    if (P.demoRunning) {
      clearInterval(P.demoTimer);
      P.demoTimer = null;
      P.demoRunning = false;
      dom.btnPlotDemo.textContent = '🧪 测试波形';
      showToast('已停止测试波形');
      return;
    }
    P.demoRunning = true;
    P.demoPhase = 0;
    dom.btnPlotDemo.textContent = '⏹ 停止测试';
    showToast('正在生成模拟 PID 响应曲线 📈');
    P.demoTimer = setInterval(() => {
      P.demoPhase += 0.14;
      const target = Math.sin(P.demoPhase * 0.35) > 0 ? 60 : -60;
      const damp = Math.exp(-((P.demoPhase % 9) * 0.45));
      const actual = target - target * damp * Math.cos((P.demoPhase % 9) * 2.2) + (Math.random() - 0.5) * 2.5;
      const err = target - actual;
      const pwm = clamp(err * 1.4 + Math.sin(P.demoPhase) * 8, -100, 100);
      pushPlotSample({
        Target: Number(target.toFixed(1)),
        Actual: Number(actual.toFixed(2)),
        PID_Out: Number(pwm.toFixed(2)),
      });
    }, 60);
  }

  function bindPlotterEvents() {
    dom.btnPlotPause.addEventListener('click', () => {
      state.plotter.paused = !state.plotter.paused;
      dom.btnPlotPause.textContent = state.plotter.paused ? '▶ 继续' : '⏸ 暂停';
    });
    dom.btnPlotDemo.addEventListener('click', togglePlotDemo);
    dom.btnPlotClear.addEventListener('click', () => {
      clearPlotter();
      showToast('波形已清空');
    });
    dom.btnPlotCsv.addEventListener('click', () => {
      const P = state.plotter;
      if (!P.timestamps.length) {
        showToast('还没有波形数据可导出哦');
        return;
      }
      const header = ['Time', ...P.channelOrder].join(',');
      const lines = P.timestamps.map((t, i) => [t, ...P.channelOrder.map(k => Number.isFinite(P.channels[k].data[i]) ? P.channels[k].data[i] : '')].join(','));
      downloadFile('nailong-plot-data.csv', [header, ...lines].join('\n'), 'text/csv;charset=utf-8');
      showToast('已导出波形 CSV 📥');
    });
    dom.btnPlotPng.addEventListener('click', () => {
      const a = document.createElement('a');
      a.download = 'nailong-plot.png';
      a.href = dom.plotCanvas.toDataURL('image/png');
      a.click();
      showToast('已保存波形截图 📷');
    });

    dom.selPlotSource.addEventListener('change', () => {
      state.plotter.source = dom.selPlotSource.value;
    });
    dom.selPlotWindow.addEventListener('change', () => {
      state.plotter.windowSize = Number(dom.selPlotWindow.value);
      drawPlotter();
    });
    const syncYRange = () => {
      state.plotter.autoY = dom.chkPlotAutoY.checked;
      dom.plotYRangeBox.classList.toggle('disabled', state.plotter.autoY);
      state.plotter.yMin = Number(dom.inpPlotYMin.value);
      state.plotter.yMax = Number(dom.inpPlotYMax.value);
      drawPlotter();
    };
    dom.chkPlotAutoY.addEventListener('change', syncYRange);
    dom.inpPlotYMin.addEventListener('input', syncYRange);
    dom.inpPlotYMax.addEventListener('input', syncYRange);
    syncYRange();

    const updateHover = (clientX) => {
      const P = state.plotter;
      const total = P.timestamps.length;
      if (!total) return;
      const rect = dom.plotCanvasWrap.getBoundingClientRect();
      const padL = 52, padR = 16;
      const plotW = Math.max(10, rect.width - padL - padR);
      const ratio = clamp((clientX - rect.left - padL) / plotW, 0, 1);
      const startIdx = Math.max(0, total - P.windowSize);
      const count = total - startIdx;
      P.hoverIdx = startIdx + Math.round(ratio * Math.max(0, count - 1));
      drawPlotter();
    };

    dom.plotCanvasWrap.addEventListener('pointermove', (e) => updateHover(e.clientX));
    dom.plotCanvasWrap.addEventListener('pointerdown', (e) => updateHover(e.clientX));
    dom.plotCanvasWrap.addEventListener('pointerleave', () => {
      state.plotter.hoverIdx = -1;
      drawPlotter();
    });
    window.addEventListener('resize', () => {
      if (state.currentPage === 'plotter') drawPlotter();
    });
  }

  /* ==================== PWA 离线安装与实体手柄直连 (Gamepad API) ==================== */
  function initPwaSupport() {
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
    let deferredPrompt = null;
    const btnInstall = document.getElementById('btnPwaInstall');
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredPrompt = e;
      if (btnInstall) btnInstall.classList.remove('hidden');
    });
    if (btnInstall) {
      btnInstall.addEventListener('click', async () => {
        if (!deferredPrompt) return;
        deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice && choice.outcome === 'accepted') {
          showToast('已添加到桌面！下次从桌面图标打开即可全屏离线操控 🐉');
        }
        deferredPrompt = null;
        btnInstall.classList.add('hidden');
      });
    }
  }

  function initHardwareGamepad() {
    const badge = document.getElementById('gamepadBadge');
    const prevButtons = new Map();
    let hadActiveStick = false;
    let lastPointerTouchMs = 0;
    let smoothLx = 0, smoothLy = 0, smoothRx = 0, smoothRy = 0;
    let preferredPadIdx = -1;
    let lastDiagUpdateMs = 0;
    let bridgeConnected = false;
    let bridgeLastMsgMs = 0;
    let bridgePrevKeys = new Set();

    // ==================== 本机 PadControl Root 直连桥 (ws://127.0.0.1:18765) ====================
    // 彻底绕开 Android 12 Edge 浏览器读不到模拟摇杆轴的系统限制，60Hz 零延迟直收双摇杆与全按键！
    const handleBridgeFrame = (msg) => {
      bridgeLastMsgMs = performance.now();
      const dz = Math.max(0.01, state.settings.deadzone / 100);
      const remap = (x, y) => {
        const r = Math.hypot(x, y);
        if (r <= dz) return [0, 0];
        const nr = Math.min(1, (r - dz) / Math.max(0.01, 1 - dz));
        return [(x / r) * nr, (y / r) * nr];
      };

      let [lx, ly] = remap(Number(msg.lx) || 0, -(Number(msg.ly) || 0));
      let [rx, ry] = remap(Number(msg.rx) || 0, -(Number(msg.ry) || 0));

      const alpha = 0.78;
      smoothLx = lx === 0 ? 0 : smoothLx + (lx - smoothLx) * alpha;
      smoothLy = ly === 0 ? 0 : smoothLy + (ly - smoothLy) * alpha;
      smoothRx = rx === 0 ? 0 : smoothRx + (rx - smoothRx) * alpha;
      smoothRy = ry === 0 ? 0 : smoothRy + (ry - smoothRy) * alpha;

      if (badge) {
        badge.classList.remove('hidden');
        badge.textContent = (smoothLx !== 0 || smoothLy !== 0 || smoothRx !== 0)
          ? `⚡ ${smoothLx.toFixed(1)},${smoothLy.toFixed(1)}|${smoothRx.toFixed(1)}`
          : '⚡ 桥接直连';
      }

      const gpStatusEl = document.getElementById('gpConfigStatus');
      if (gpStatusEl && performance.now() - lastDiagUpdateMs > 180) {
        lastDiagUpdateMs = performance.now();
        gpStatusEl.textContent = `已通过 PadControl 本机直连桥接 (127.0.0.1:18765) · L(${lx.toFixed(2)},${ly.toFixed(2)}) R(${rx.toFixed(2)},${ry.toFixed(2)})`;
      }

      const pointerBusy = state.leftJoy.active || state.rightJoy.active || (performance.now() - lastPointerTouchMs < 350);
      if (!pointerBusy) {
        const stickMoved = smoothLx !== 0 || smoothLy !== 0 || smoothRx !== 0 || smoothRy !== 0;
        if (stickMoved || hadActiveStick) {
          state.leftJoy.x = clamp(smoothLx, -1, 1);
          state.leftJoy.y = clamp(smoothLy, -1, 1);
          if (dom.leftJoyBase) dom.leftJoyBase.classList.toggle('active', smoothLx !== 0 || smoothLy !== 0);
          applyKnobVisual(dom.leftJoyBase, dom.leftJoyKnob, state.leftJoy.x, state.leftJoy.y, false);

          state.rightJoy.x = clamp(smoothRx, -1, 1);
          state.rightJoy.y = state.settings.rightHorizontalOnly ? 0 : clamp(smoothRy, -1, 1);
          if (dom.rightJoyBase) dom.rightJoyBase.classList.toggle('active', smoothRx !== 0 || smoothRy !== 0);
          applyKnobVisual(dom.rightJoyBase, dom.rightJoyKnob, state.rightJoy.x, state.rightJoy.y, true);

          hadActiveStick = stickMoved;
          recalcVelocity();
        }
      }

      // 按键处理（Android KeyCode: 96=A, 97=B, 99=X, 100=Y, 102=LB, 103=RB, 108=Menu, 109=View, 19/20/21/22=十字键）
      const curKeys = new Set(Array.isArray(msg.k) ? msg.k : []);
      if ((Number(msg.hy) || 0) < -0.5) curKeys.add(19);
      if ((Number(msg.hy) || 0) > 0.5) curKeys.add(20);
      if ((Number(msg.hx) || 0) < -0.5) curKeys.add(21);
      if ((Number(msg.hx) || 0) > 0.5) curKeys.add(22);

      const onKeyEdge = (kc, fn) => {
        if (curKeys.has(kc) && !bridgePrevKeys.has(kc)) fn();
      };

      // LT 按住临时精细 40%（RT 已分配给托盘角度微调）
      const ltDown = (Number(msg.lt) || 0) > 0.45 || curKeys.has(104);
      const rtDown = (Number(msg.rt) || 0) > 0.45 || curKeys.has(105);
      if (ltDown !== (prevButtons.get('bLt') || false)) {
        if (!(prevButtons.get('bLt') || false) && ltDown) {
          prevButtons.set('bSavedSpeed', state.speedScale);
        }
        prevButtons.set('bLt', ltDown);
        state.speedScale = ltDown ? 0.4 : (prevButtons.get('bSavedSpeed') || 0.7);
        if (window._syncSpeedDropUI) window._syncSpeedDropUI();
        else document.querySelectorAll('.seg-btn').forEach((b) => {
          b.classList.toggle('active', Math.abs(Number(b.dataset.scale) - state.speedScale) < 0.05);
        });
        recalcVelocity();
      }

      // LB(102) 循环切换速度档位（40% → 70% → 100% → 40%）
      const gears = [0.4, 0.7, 1.0];
      const cycleGear = () => {
        let idx = gears.findIndex((g) => Math.abs(g - state.speedScale) < 0.05);
        if (idx < 0) idx = 1;
        idx = (idx + 1) % gears.length;
        state.speedScale = gears[idx];
        prevButtons.set('bSavedSpeed', state.speedScale);
        if (window._syncSpeedDropUI) window._syncSpeedDropUI();
        else document.querySelectorAll('.seg-btn').forEach((b) => {
          b.classList.toggle('active', Math.abs(Number(b.dataset.scale) - state.speedScale) < 0.05);
        });
        recalcVelocity();
        showToast(`速度档位：${Math.round(state.speedScale * 100)}%`);
      };
      onKeyEdge(102, cycleGear);

      // A/B/X/Y/RB/RT (96/97/99/100/103/105+rt) -> 实体微调按键（支持按住连发 + 圆形按钮同步高亮）
      if (rtDown) curKeys.add(105);
      const quickList = state.singleActions.filter((a) => a.quick);
      const restList = state.singleActions.filter((a) => !a.quick);
      const actionPool = [...quickList, ...restList];
      if (!window._abxyBridgeTimers) window._abxyBridgeTimers = {};
      [96, 97, 99, 100, 103, 105].forEach((kc, slot) => {
        const cur = curKeys.has(kc);
        const was = bridgePrevKeys.has(kc);
        const uiBtn = document.querySelector(`#quickActionBtns [data-pad-slot="${slot}"]`);
        if (uiBtn) uiBtn.classList.toggle('pad-pressed', cur);
        if (cur && !was) {
          const act = actionPool[slot];
          if (act) {
            triggerSingleAction(act);
            if (act.repeat) {
              clearInterval(window._abxyBridgeTimers[slot]);
              window._abxyBridgeTimers[slot] = setInterval(() => triggerSingleAction(act), 220);
            }
          }
        } else if (!cur && was) {
          clearInterval(window._abxyBridgeTimers[slot]);
          delete window._abxyBridgeTimers[slot];
        }
      });

      // 十字键 ↑↓←→ (19/20/21/22) -> 统一走自定义十字键微调引擎（升降/伸缩/按住连发 + 可视化高亮）
      const bridgeDpadMap = [
        [19, 'up'],
        [20, 'down'],
        [21, 'left'],
        [22, 'right'],
      ];
      bridgeDpadMap.forEach(([kc, dir]) => {
        const cur = curKeys.has(kc);
        const was = bridgePrevKeys.has(kc);
        if (cur && !was) handleDpadPress(dir, 'bridge');
        else if (!cur && was) handleDpadRelease(dir, 'bridge');
      });
      onKeyEdge(108, () => { const b = document.getElementById('btnUnlock'); if (b) b.click(); });
      onKeyEdge(109, () => { const b = document.getElementById('btnEstop'); if (b) b.click(); });

      bridgePrevKeys = curKeys;
    };

    const connectLocalBridge = () => {
      try {
        const ws = new WebSocket('ws://127.0.0.1:18765');
        ws.onopen = () => {
          bridgeConnected = true;
          if (badge) {
            badge.classList.remove('hidden');
            badge.textContent = '⚡ 桥接直连';
          }
          addLog('sys', '已连接 PadControl 本机直连桥 (ws://127.0.0.1:18765) ⚡');
        };
        ws.onmessage = (ev) => {
          try { handleBridgeFrame(JSON.parse(ev.data)); } catch {}
        };
        ws.onclose = () => {
          bridgeConnected = false;
          setTimeout(connectLocalBridge, 2000);
        };
        ws.onerror = () => {
          try { ws.close(); } catch {}
        };
      } catch {
        setTimeout(connectLocalBridge, 3000);
      }
    };
    connectLocalBridge();

    // 监听触摸事件：若用户正在用手指或 PadControl 触控模式拖动摇杆，短时屏蔽 Gamepad API 避免双源抢占跳变
    const markPointerTouch = () => { lastPointerTouchMs = performance.now(); };
    if (dom.leftJoyBase) {
      dom.leftJoyBase.addEventListener('pointerdown', markPointerTouch, { passive: true });
      dom.leftJoyBase.addEventListener('pointermove', markPointerTouch, { passive: true });
    }
    if (dom.rightJoyBase) {
      dom.rightJoyBase.addEventListener('pointerdown', markPointerTouch, { passive: true });
      dom.rightJoyBase.addEventListener('pointermove', markPointerTouch, { passive: true });
    }

    const pickBestGamepad = () => {
      const pads = navigator.getGamepads ? Array.from(navigator.getGamepads()) : [];
      const valid = pads.filter((p) => p && p.connected && ((p.axes && p.axes.length >= 2) || (p.buttons && p.buttons.length >= 4)));
      if (!valid.length) return null;
      const byName = valid.find((p) => /gamesir|x5|xbox|gamepad|controller|joystick/i.test(p.id || ''));
      if (byName) return byName;
      if (preferredPadIdx >= 0) {
        const byIdx = valid.find((p) => p.index === preferredPadIdx);
        if (byIdx) return byIdx;
      }
      return valid.sort((a, b) => (b.axes?.length || 0) - (a.axes?.length || 0))[0];
    };

    const applyKnobVisual = (baseEl, knobEl, nx, ny, isRight) => {
      if (!baseEl || !knobEl) return;
      const rect = baseEl.getBoundingClientRect();
      const knobW = knobEl.getBoundingClientRect().width || 72;
      const maxR = Math.max(24, rect.width / 2 - knobW / 2 - 4);
      let vx = clamp(nx, -1, 1);
      let vy = (isRight && state.settings.rightHorizontalOnly) ? 0 : clamp(ny, -1, 1);
      const mag = Math.hypot(vx, vy);
      if (mag > 1) { vx /= mag; vy /= mag; }
      const dx = vx * maxR;
      const dy = -vy * maxR;
      knobEl.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
    };

    window.addEventListener('gamepadconnected', (e) => {
      preferredPadIdx = e.gamepad.index;
      if (badge) {
        badge.classList.remove('hidden');
        badge.textContent = '🎮 手柄直连';
        badge.title = `已直连：${e.gamepad.id}`;
      }
      addLog('sys', `已直连实体手柄：${e.gamepad.id} (mapping=${e.gamepad.mapping}, axes=${e.gamepad.axes.length})`);
      showToast('检测到实体手柄！可直接推双摇杆控车 🎮');
    });

    window.addEventListener('gamepaddisconnected', () => {
      const gp = pickBestGamepad();
      if (!gp && badge) badge.classList.add('hidden');
      if (hadActiveStick) {
        hadActiveStick = false;
        smoothLx = smoothLy = smoothRx = smoothRy = 0;
        if (!state.leftJoy.active) { state.leftJoy.x = 0; state.leftJoy.y = 0; applyKnobVisual(dom.leftJoyBase, dom.leftJoyKnob, 0, 0, false); }
        if (!state.rightJoy.active) { state.rightJoy.x = 0; state.rightJoy.y = 0; applyKnobVisual(dom.rightJoyBase, dom.rightJoyKnob, 0, 0, true); }
        recalcVelocity();
      }
    });

    const poll = () => {
      // 若 PadControl 本机 WebSocket 桥已连上，优先由桥接驱动，避免与浏览器 Gamepad API 冲突
      if (bridgeConnected) {
        requestAnimationFrame(poll);
        return;
      }
      const gp = pickBestGamepad();
      if (gp) {
        if (badge && badge.classList.contains('hidden')) badge.classList.remove('hidden');
        const nowPerf = performance.now();
        const gpStatusEl = document.getElementById('gpConfigStatus');
        if (gpStatusEl && nowPerf - lastDiagUpdateMs > 180) {
          lastDiagUpdateMs = nowPerf;
          const axStr = Array.from(gp.axes || []).slice(0, 6).map((v) => v.toFixed(2)).join(', ');
          gpStatusEl.textContent = `已直连：${gp.id} [${gp.mapping || 'raw'}] 轴=[${axStr}]`;
        }
        // 若 350ms 内有手指或 PadControl 模拟触屏拖动，避免双源互相覆盖跳变
        const pointerBusy = state.leftJoy.active || state.rightJoy.active || (nowPerf - lastPointerTouchMs < 350);
        if (!pointerBusy) {
          // 桥接模式下 PadControl 已做精确零点与径向死区，网页不再强加 10% 二次死区吃行程
          const dz = bridgeActive
            ? Math.max(0.01, state.settings.deadzone / 100)
            : Math.max(0.08, state.settings.deadzone / 100);
          const ax = (i) => (gp.axes && gp.axes.length > i ? gp.axes[i] : 0);

          let lx = ax(0);
          let ly = -ax(1);
          let rx = ax(2);
          let ry = (gp.mapping !== 'standard' && gp.axes.length >= 6 && Math.abs(ax(3)) < 0.02 && Math.abs(ax(5)) > 0.05)
            ? -ax(5)
            : -ax(3);

          // 径向死区重映射 + 圆形限幅，消除中心抖动和拉到底溢出跳变
          const remap = (x, y) => {
            const r = Math.hypot(x, y);
            if (r <= dz) return [0, 0];
            const nr = Math.min(1, (r - dz) / Math.max(0.01, 1 - dz));
            return [(x / r) * nr, (y / r) * nr];
          };
          [lx, ly] = remap(lx, ly);
          [rx, ry] = remap(rx, ry);

          // 高响应轻滤波（alpha=0.78，大幅降低延迟，松手瞬间直接归零）
          const alpha = 0.78;
          smoothLx = lx === 0 ? 0 : smoothLx + (lx - smoothLx) * alpha;
          smoothLy = ly === 0 ? 0 : smoothLy + (ly - smoothLy) * alpha;
          smoothRx = rx === 0 ? 0 : smoothRx + (rx - smoothRx) * alpha;
          smoothRy = ry === 0 ? 0 : smoothRy + (ry - smoothRy) * alpha;

          if (badge) {
            badge.textContent = (smoothLx !== 0 || smoothLy !== 0 || smoothRx !== 0)
              ? `🎮 ${smoothLx.toFixed(1)},${smoothLy.toFixed(1)}|${smoothRx.toFixed(1)}`
              : `🎮 直连(${gp.axes.length}轴)`;
          }

          const stickMoved = smoothLx !== 0 || smoothLy !== 0 || smoothRx !== 0 || smoothRy !== 0;
          if (stickMoved || hadActiveStick) {
            state.leftJoy.x = clamp(smoothLx, -1, 1);
            state.leftJoy.y = clamp(smoothLy, -1, 1);
            if (dom.leftJoyBase) dom.leftJoyBase.classList.toggle('active', smoothLx !== 0 || smoothLy !== 0);
            applyKnobVisual(dom.leftJoyBase, dom.leftJoyKnob, state.leftJoy.x, state.leftJoy.y, false);

            state.rightJoy.x = clamp(smoothRx, -1, 1);
            state.rightJoy.y = state.settings.rightHorizontalOnly ? 0 : clamp(smoothRy, -1, 1);
            if (dom.rightJoyBase) dom.rightJoyBase.classList.toggle('active', smoothRx !== 0 || smoothRy !== 0);
            applyKnobVisual(dom.rightJoyBase, dom.rightJoyKnob, state.rightJoy.x, state.rightJoy.y, true);

            hadActiveStick = stickMoved;
            recalcVelocity();
          }
        }

        // 实体按键边缘触发（完整 GameSir X5 Lite 原生配置）：
        // A/B/X/Y -> 快捷动作 1~4；LB/RB -> 速度降/升档；LT/RT -> 按住临时精细/冲刺；
        // Menu(9) -> 解锁/锁定；View(8) -> 急停；十字键 ↑↓←→ (12~15) -> 动作连招组 1~4
        const pressed = (idx) => !!(gp.buttons && gp.buttons[idx] && (gp.buttons[idx].pressed || gp.buttons[idx].value > 0.45));
        const onEdge = (idx, fn) => {
          const cur = pressed(idx);
          const was = prevButtons.get(idx) || false;
          prevButtons.set(idx, cur);
          if (cur && !was) fn();
        };

        // LT(6) 按住临时 40% 精细，松开自动恢复（RB/RT 分配给托盘角度微调）
        const ltDown = pressed(6);
        if (ltDown !== (prevButtons.get('ltHeld') || false)) {
          if (!(prevButtons.get('ltHeld') || false) && ltDown) {
            prevButtons.set('savedSpeed', state.speedScale);
          }
          prevButtons.set('ltHeld', ltDown);
          state.speedScale = ltDown ? 0.4 : (prevButtons.get('savedSpeed') || 0.7);
          if (window._syncSpeedDropUI) window._syncSpeedDropUI();
          else document.querySelectorAll('.seg-btn').forEach((b) => {
            b.classList.toggle('active', Math.abs(Number(b.dataset.speed) - state.speedScale) < 0.05);
          });
          recalcVelocity();
        }

        // LB(4) 循环切档（40% → 70% → 100% → 40%）
        const gears = [0.4, 0.7, 1.0];
        const cycleGear = () => {
          let idx = gears.findIndex((g) => Math.abs(g - state.speedScale) < 0.05);
          if (idx < 0) idx = 1;
          idx = (idx + 1) % gears.length;
          state.speedScale = gears[idx];
          prevButtons.set('savedSpeed', state.speedScale);
          if (window._syncSpeedDropUI) window._syncSpeedDropUI();
          else document.querySelectorAll('.seg-btn').forEach((b) => {
            b.classList.toggle('active', Math.abs(Number(b.dataset.speed) - state.speedScale) < 0.05);
          });
          recalcVelocity();
          showToast(`速度档位：${Math.round(state.speedScale * 100)}%`);
        };
        onEdge(4, cycleGear);

        // A(0), B(1), X(2), Y(3), RB(5), RT(7) -> 实体微调按键（支持按住连发微调 + 屏幕按键高亮）
        const quickList = state.singleActions.filter((a) => a.quick);
        const restList = state.singleActions.filter((a) => !a.quick);
        const actionPool = [...quickList, ...restList];
        if (!window._abxyTimers) window._abxyTimers = {};
        [0, 1, 2, 3, 5, 7].forEach((btnIdx, slot) => {
          const cur = pressed(btnIdx);
          const was = prevButtons.get(btnIdx) || false;
          prevButtons.set(btnIdx, cur);
          const uiBtn = document.querySelector(`#quickActionBtns [data-pad-slot="${slot}"]`);
          if (uiBtn) uiBtn.classList.toggle('pad-pressed', cur);
          if (cur && !was) {
            const act = actionPool[slot];
            if (act) {
              triggerSingleAction(act);
              if (act.repeat) {
                clearInterval(window._abxyTimers[slot]);
                window._abxyTimers[slot] = setInterval(() => triggerSingleAction(act), 220);
              }
            }
          } else if (!cur && was) {
            clearInterval(window._abxyTimers[slot]);
            delete window._abxyTimers[slot];
          }
        });

        // 十字键 上(12) 下(13) 左(14) 右(15) -> 接入可自定义十字键引擎（支持按住连发微调 / 单步动作 / 动作组 / 底盘微调）
        const dpadMap = [
          [12, 'up'],
          [13, 'down'],
          [14, 'left'],
          [15, 'right'],
        ];
        dpadMap.forEach(([btnIdx, dir]) => {
          const cur = pressed(btnIdx);
          const was = prevButtons.get(btnIdx) || false;
          prevButtons.set(btnIdx, cur);
          if (cur && !was) handleDpadPress(dir, 'gamepad');
          else if (!cur && was) handleDpadRelease(dir, 'gamepad');
        });

        // Menu(9) 解锁/锁定，View(8) 急停
        onEdge(9, () => {
          const btnUnlock = document.getElementById('btnUnlock');
          if (btnUnlock) btnUnlock.click();
        });
        onEdge(8, () => {
          const btnEstop = document.getElementById('btnEstop');
          if (btnEstop) btnEstop.click();
        });
      }
      requestAnimationFrame(poll);
    };
    requestAnimationFrame(poll);
  }

  /* ==================== 多项目 Demo 切换与管理 ==================== */
  const DEFAULT_RIGHT_METRICS = [
    { label: '夹爪', keys: ['C', 'CLAW', 'CA'], unit: '°' },
    { label: '云台', keys: ['G', 'GIM', 'GIMBAL'], unit: '°' },
    { label: '升降', keys: ['L', 'LIFT'], unit: 'mm' },
    { label: '伸缩', keys: ['T', 'TELE', 'TELESCOPE'], unit: 'mm' },
  ];

  function updateRightTelemetryUI() {
    const demo = getDemoById(state.activeDemoId);
    const metrics = (demo && Array.isArray(demo.rightMetrics) && demo.rightMetrics.length >= 4)
      ? demo.rightMetrics.slice(0, 5)
      : DEFAULT_RIGHT_METRICS;
    const gridEl = document.getElementById('rightTelemetryGrid');
    if (gridEl) gridEl.classList.toggle('mech-grid-5', metrics.length === 5);

    for (let i = 0; i < 5; i++) {
      const boxEl = document.getElementById(`mechKv${i}`);
      const m = metrics[i];
      if (!m) {
        if (boxEl) boxEl.classList.add('hidden');
        continue;
      }
      if (boxEl) boxEl.classList.remove('hidden');
      const lblEl = document.getElementById(`rtLbl${i}`);
      const valEl = document.getElementById(`rtVal${i}`);
      if (lblEl) lblEl.textContent = m.label;
      if (valEl) {
        let found = null;
        for (const k of (m.keys || [])) {
          const uk = String(k).toUpperCase();
          if (Object.prototype.hasOwnProperty.call(state.mechTelemetry, uk)) {
            found = state.mechTelemetry[uk];
            break;
          }
        }
        const unit = m.unit || '';
        valEl.textContent = found !== null ? `${Number(found).toFixed(1)}${unit}` : `--${unit}`;
      }
    }
  }

  function applyDemoTelemetryLabels(demo) {
    state.mechTelemetry = {};
    const labels = (demo && Array.isArray(demo.telemetryLabels) && demo.telemetryLabels.length === 4)
      ? demo.telemetryLabels
      : ['CH1', 'CH2', 'CH3', 'CH4'];
    for (let i = 0; i < 4; i++) {
      const kEl = document.getElementById(`mcuK${i}`);
      const vEl = document.getElementById(`mcuV${i}`);
      if (kEl) kEl.textContent = labels[i];
      if (vEl) vEl.textContent = '--';
    }
    updateRightTelemetryUI();
  }

  function renderDemoUI() {
    const active = getDemoById(state.activeDemoId);
    const lbl = document.getElementById('demoDropLabel');
    if (lbl) lbl.textContent = `${active.icon || '📦'} ${active.name}`;

    // 1. 顶部下拉菜单
    const menu = document.getElementById('demoDropdownMenu');
    if (menu) {
      menu.innerHTML = DEMO_CATALOG.map((d) => {
        const isAct = d.id === active.id;
        return `
          <button type="button" class="demo-menu-item${isAct ? ' active' : ''}" data-demo-id="${d.id}" role="menuitem">
            <span class="demo-menu-ico">${d.icon || '📦'}</span>
            <span class="demo-menu-info">
              <span class="demo-menu-name">${escapeHtml(d.name)}</span>
              <span class="demo-menu-sub">${escapeHtml(d.desc || '')}</span>
            </span>
            ${isAct ? '<span class="demo-menu-check">✓</span>' : ''}
          </button>`;
      }).join('');
      menu.querySelectorAll('[data-demo-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const nextId = btn.dataset.demoId;
          menu.classList.remove('open');
          const dropBtn = document.getElementById('btnDemoDropdown');
          if (dropBtn) dropBtn.setAttribute('aria-expanded', 'false');
          if (nextId && nextId !== state.activeDemoId) switchDemo(nextId, false);
        });
      });
    }

    // 2. 设置页 Demo 卡片网格
    const grid = document.getElementById('demoCardsGrid');
    if (grid) {
      grid.innerHTML = DEMO_CATALOG.map((d) => {
        const isAct = d.id === active.id;
        const actCount = (d.singleActions || []).length;
        const grpCount = (d.groups || []).length;
        const tLabels = (d.telemetryLabels || ['CH1', 'CH2', 'CH3', 'CH4']).join(' / ');
        return `
          <div class="demo-card${isAct ? ' active' : ''}" data-demo-card="${d.id}">
            <div class="demo-card-top">
              <span class="demo-card-ico">${d.icon || '📦'}</span>
              <span class="demo-card-name">${escapeHtml(d.name)}</span>
              ${isAct ? '<span class="demo-card-badge">当前</span>' : ''}
            </div>
            <div class="demo-card-desc">${escapeHtml(d.desc || '')}</div>
            <div class="demo-card-meta">
              <span>⚡ ${actCount} 动作</span>
              <span>✨ ${grpCount} 动作组</span>
              <span>📊 ${escapeHtml(tLabels)}</span>
            </div>
          </div>`;
      }).join('');
      grid.querySelectorAll('[data-demo-card]').forEach((card) => {
        card.addEventListener('click', () => {
          const nextId = card.dataset.demoCard;
          if (nextId && nextId !== state.activeDemoId) switchDemo(nextId, false);
        });
      });
    }
  }

  function switchDemo(demoId, silent = false) {
    const demo = getDemoById(demoId);
    state.activeDemoId = demo.id;
    try { localStorage.setItem(STORAGE_KEYS.activeDemo, demo.id); } catch {}

    state.settings = loadJson(STORAGE_KEYS.settings, getDemoDefaultSettings(demo));
    state.singleActions = loadJson(STORAGE_KEYS.actions, demo.singleActions || DEFAULT_SINGLE_ACTIONS);
    state.groups = loadJson(STORAGE_KEYS.groups, demo.groups || DEFAULT_GROUPS);
    state.dpad = loadJson(STORAGE_KEYS.dpad, getDemoDefaultDpad(demo));

    applyDemoTelemetryLabels(demo);
    syncBrLayout(demo);
    renderSettingsUI();
    renderSingleActions();
    renderQuickActions();
    renderGroups();
    renderDpadWidget();
    renderDemoUI();
    startJoyLoop();
    updateStatusUI();

    if (!silent) {
      addLog('sys', `已切换调试项目：${demo.icon || ''} ${demo.name} (${demo.id})`);
      showToast(`已切换项目：${demo.icon || ''} ${demo.name}`);
    }
  }

  function resetCurrentDemoToProjectDefault() {
    const demo = getDemoById(state.activeDemoId);
    try {
      localStorage.removeItem(STORAGE_KEYS.settings);
      localStorage.removeItem(STORAGE_KEYS.actions);
      localStorage.removeItem(STORAGE_KEYS.groups);
      localStorage.removeItem(STORAGE_KEYS.dpad);
    } catch {}
    switchDemo(demo.id, true);
    showToast(`已将「${demo.name}」同步为 demos.js 工程默认配置`);
  }

  function exportCurrentDemoAsCode() {
    const demo = getDemoById(state.activeDemoId);
    const exportObj = {
      id: demo.id,
      name: demo.name,
      icon: demo.icon || '📦',
      desc: demo.desc || '',
      telemetryLabels: demo.telemetryLabels || ['CH1', 'CH2', 'CH3', 'CH4'],
      dpad: state.dpad,
      settings: state.settings,
      singleActions: state.singleActions,
      groups: state.groups,
    };
    const snippet = `// 可直接复制到 tools/nailong-remote/demos.js 的 window.NAILONG_DEMOS 数组中\n${JSON.stringify(exportObj, null, 2)},\n`;
    downloadFile(`demo_${demo.id}.js`, snippet, 'text/javascript');
    showToast(`已导出 ${demo.name} 的 demos.js 配置片段`);
  }

  /* ==================== 可视化十字键与自定义绑定引擎 ==================== */
  const DPAD_DIRS = [
    { key: 'up',    title: '▲ 上 (↑)', lblId: 'dpadLblUp' },
    { key: 'down',  title: '▼ 下 (↓)', lblId: 'dpadLblDown' },
    { key: 'left',  title: '◀ 左 (←)', lblId: 'dpadLblLeft' },
    { key: 'right', title: '▶ 右 (→)', lblId: 'dpadLblRight' },
  ];
  const dpadRepeatTimers = {};
  const dpadActiveSources = { up: new Set(), down: new Set(), left: new Set(), right: new Set() };

  function fireDpadOnce(dir) {
    if (typeof isBrManualLocked === 'function' && isBrManualLocked()) {
      showToast('🔒 比赛全自动运行中，十字键微调已锁定');
      return;
    }
    const cfg = (state.dpad && state.dpad[dir]) ? state.dpad[dir] : null;
    if (!cfg) return;
    if (cfg.type === 'action') {
      const act = state.singleActions.find((a) => a.id === cfg.targetId) || state.singleActions[0];
      if (act) triggerSingleAction(act);
    } else if (cfg.type === 'group') {
      const grp = state.groups.find((g) => g.id === cfg.targetId) || state.groups[0];
      if (grp) runActionGroup(grp);
    } else {
      const cmd = (cfg.cmd || '').trim();
      if (!cmd) return;
      if (!isConnected()) {
        showToast('请先连接蓝牙或开启模拟模式');
        return;
      }
      sendCommand(cmd);
    }
  }

  function handleDpadPress(dir, source = 'touch') {
    const set = dpadActiveSources[dir];
    if (!set) return;
    const wasHeld = set.size > 0;
    set.add(source);
    const btnEl = document.querySelector(`#dpadWidget [data-dpad="${dir}"]`);
    if (btnEl) btnEl.classList.add('pressed');
    if (wasHeld) return;

    fireDpadOnce(dir);
    const cfg = (state.dpad && state.dpad[dir]) ? state.dpad[dir] : null;
    if (cfg && cfg.repeat && (cfg.type === 'cmd' || cfg.type === 'jog' || cfg.type === 'action')) {
      clearInterval(dpadRepeatTimers[dir]);
      dpadRepeatTimers[dir] = setInterval(() => {
        if (dpadActiveSources[dir].size === 0) {
          clearInterval(dpadRepeatTimers[dir]);
          return;
        }
        fireDpadOnce(dir);
      }, 220);
    }
  }

  function handleDpadRelease(dir, source = 'touch') {
    const set = dpadActiveSources[dir];
    if (!set) return;
    set.delete(source);
    if (set.size > 0) return;

    const btnEl = document.querySelector(`#dpadWidget [data-dpad="${dir}"]`);
    if (btnEl) btnEl.classList.remove('pressed');
    if (dpadRepeatTimers[dir]) {
      clearInterval(dpadRepeatTimers[dir]);
      delete dpadRepeatTimers[dir];
    }
    const cfg = (state.dpad && state.dpad[dir]) ? state.dpad[dir] : null;
    if (cfg && cfg.type === 'jog' && isConnected()) {
      sendCommand('!SS#');
    }
  }

  function renderDpadWidget() {
    DPAD_DIRS.forEach(({ key, lblId }) => {
      const cfg = (state.dpad && state.dpad[key]) ? state.dpad[key] : DEFAULT_DPAD[key];
      const lblEl = document.getElementById(lblId);
      if (lblEl) lblEl.textContent = (cfg && cfg.label) ? cfg.label : key.toUpperCase();
    });
  }

  function renderDpadModalForm(draft) {
    const grid = document.getElementById('dpadConfigGrid');
    if (!grid) return;
    const actionOpts = state.singleActions.map((a) => `<option value="${a.id}">${escapeHtml(a.icon || '')} ${escapeHtml(a.name)}</option>`).join('');
    const groupOpts = state.groups.map((g) => `<option value="${g.id}">✨ ${escapeHtml(g.name)}</option>`).join('');

    grid.innerHTML = DPAD_DIRS.map(({ key, title }) => {
      const c = draft[key] || DEFAULT_DPAD[key];
      const isTarget = c.type === 'action' || c.type === 'group';
      return `
        <div class="dpad-cfg-card" data-cfg-dir="${key}">
          <div class="dpad-cfg-head">
            <span>${title}</span>
            <label class="mini-toggle" style="font-size:11px;font-weight:600;">
              <input type="checkbox" class="dpad-inp-repeat" ${c.repeat ? 'checked' : ''} />
              <span>按住连发</span>
            </label>
          </div>
          <div class="dpad-cfg-row">
            <select class="cute-input dpad-inp-type">
              <option value="cmd" ${c.type === 'cmd' ? 'selected' : ''}>机构微调/指令</option>
              <option value="jog" ${c.type === 'jog' ? 'selected' : ''}>底盘微调(松手停)</option>
              <option value="action" ${c.type === 'action' ? 'selected' : ''}>绑定单步动作</option>
              <option value="group" ${c.type === 'group' ? 'selected' : ''}>绑定动作连招组</option>
            </select>
            <input type="text" class="cute-input dpad-inp-label" value="${escapeHtml(c.label || '')}" maxlength="6" placeholder="按钮短名" />
          </div>
          <input type="text" class="cute-input dpad-inp-cmd${isTarget ? ' hidden' : ''}" value="${escapeHtml(c.cmd || '')}" placeholder="如 !ACT:UP# 或 !FF#" />
          <select class="cute-input dpad-inp-action${c.type === 'action' ? '' : ' hidden'}">${actionOpts}</select>
          <select class="cute-input dpad-inp-group${c.type === 'group' ? '' : ' hidden'}">${groupOpts}</select>
        </div>`;
    }).join('');

    grid.querySelectorAll('.dpad-cfg-card').forEach((card) => {
      const dir = card.dataset.cfgDir;
      const c = draft[dir] || DEFAULT_DPAD[dir];
      const selType = card.querySelector('.dpad-inp-type');
      const inpCmd = card.querySelector('.dpad-inp-cmd');
      const selAct = card.querySelector('.dpad-inp-action');
      const selGrp = card.querySelector('.dpad-inp-group');
      const inpLbl = card.querySelector('.dpad-inp-label');
      if (c.targetId && c.type === 'action' && selAct) selAct.value = c.targetId;
      if (c.targetId && c.type === 'group' && selGrp) selGrp.value = c.targetId;

      selType.addEventListener('change', () => {
        const t = selType.value;
        inpCmd.classList.toggle('hidden', t === 'action' || t === 'group');
        selAct.classList.toggle('hidden', t !== 'action');
        selGrp.classList.toggle('hidden', t !== 'group');
        if (t === 'action' && selAct.selectedOptions[0]) {
          inpLbl.value = selAct.selectedOptions[0].textContent.replace(/^[^\u4e00-\u9fa5A-Za-z0-9]+/, '').slice(0, 4);
        } else if (t === 'group' && selGrp.selectedOptions[0]) {
          inpLbl.value = selGrp.selectedOptions[0].textContent.replace(/^✨\s*/, '').slice(0, 4);
        }
      });
    });
  }

  function bindDpadEvents() {
    document.querySelectorAll('#dpadWidget [data-dpad]').forEach((btn) => {
      const dir = btn.dataset.dpad;
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        btn.setPointerCapture?.(e.pointerId);
        handleDpadPress(dir, 'touch');
      });
      const release = () => handleDpadRelease(dir, 'touch');
      btn.addEventListener('pointerup', release);
      btn.addEventListener('pointercancel', release);
      btn.addEventListener('lostpointercapture', release);
    });

    const btnOpen = document.getElementById('btnOpenDpadModal');
    const modal = document.getElementById('dpadModal');
    const form = document.getElementById('dpadForm');
    if (btnOpen && modal) {
      btnOpen.addEventListener('click', () => {
        renderDpadModalForm(structuredClone(state.dpad || DEFAULT_DPAD));
        modal.classList.remove('hidden');
      });
    }

    document.querySelectorAll('[data-dpad-preset]').forEach((pBtn) => {
      pBtn.addEventListener('click', () => {
        const preset = pBtn.dataset.dpadPreset;
        let next = null;
        if (preset === 'tower_lt') {
          next = {
            up:    { type: 'cmd', label: '升降+', cmd: '!ACT:UP#',   repeat: true },
            down:  { type: 'cmd', label: '升降-', cmd: '!ACT:DOWN#', repeat: true },
            left:  { type: 'cmd', label: '伸缩-', cmd: '!ACT:IN#',   repeat: true },
            right: { type: 'cmd', label: '伸缩+', cmd: '!ACT:OUT#',  repeat: true },
          };
        } else if (preset === 'tower_gc') {
          next = {
            up:    { type: 'cmd', label: '夹紧',  cmd: '!ACT:GRAB#', repeat: false },
            down:  { type: 'cmd', label: '张爪',  cmd: '!ACT:DROP#', repeat: false },
            left:  { type: 'cmd', label: '云台L', cmd: '!ACT:GIML#', repeat: true },
            right: { type: 'cmd', label: '云台R', cmd: '!ACT:GIMR#', repeat: true },
          };
        } else if (preset === 'jog') {
          next = {
            up:    { type: 'jog', label: '微进', cmd: '!FF#', repeat: true },
            down:  { type: 'jog', label: '微退', cmd: '!BB#', repeat: true },
            left:  { type: 'jog', label: '微左', cmd: '!LL#', repeat: true },
            right: { type: 'jog', label: '微右', cmd: '!RR#', repeat: true },
          };
        } else if (preset === 'groups') {
          const g = state.groups;
          next = {
            up:    { type: 'group', label: (g[0]?.name || '组1').slice(0, 4), targetId: g[0]?.id || '', repeat: false },
            down:  { type: 'group', label: (g[1]?.name || '组2').slice(0, 4), targetId: g[1]?.id || '', repeat: false },
            left:  { type: 'group', label: (g[2]?.name || '组3').slice(0, 4), targetId: g[2]?.id || '', repeat: false },
            right: { type: 'group', label: (g[3]?.name || '组4').slice(0, 4), targetId: g[3]?.id || '', repeat: false },
          };
        }
        if (next) renderDpadModalForm(next);
      });
    });

    if (form && modal) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const nextDpad = {};
        document.querySelectorAll('#dpadConfigGrid .dpad-cfg-card').forEach((card) => {
          const dir = card.dataset.cfgDir;
          const type = card.querySelector('.dpad-inp-type').value;
          const label = card.querySelector('.dpad-inp-label').value.trim() || dir.toUpperCase();
          const repeat = card.querySelector('.dpad-inp-repeat').checked;
          const cmd = card.querySelector('.dpad-inp-cmd').value.trim();
          const targetId = type === 'action'
            ? card.querySelector('.dpad-inp-action').value
            : (type === 'group' ? card.querySelector('.dpad-inp-group').value : '');
          nextDpad[dir] = { type, label, cmd, targetId, repeat };
        });
        state.dpad = nextDpad;
        saveJson(STORAGE_KEYS.dpad, state.dpad);
        renderDpadWidget();
        modal.classList.add('hidden');
        showToast('十字键绑定已保存并生效 ✚');
      });
    }
  }

  /* ==================== 初始化 ==================== */
  function init() {
    applyDemoTelemetryLabels(getDemoById(state.activeDemoId));
    renderSettingsUI();
    renderSingleActions();
    renderQuickActions();
    renderGroups();
    renderDpadWidget();
    renderDemoUI();
    bindEvents();
    bindDpadEvents();

    // 顶部多项目 Demo 下拉切换器
    const btnDemoDropdown = document.getElementById('btnDemoDropdown');
    const demoDropdownMenu = document.getElementById('demoDropdownMenu');
    if (btnDemoDropdown && demoDropdownMenu) {
      btnDemoDropdown.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = demoDropdownMenu.classList.toggle('open');
        btnDemoDropdown.setAttribute('aria-expanded', String(isOpen));
      });
      document.addEventListener('click', (e) => {
        if (!demoDropdownMenu.contains(e.target) && !btnDemoDropdown.contains(e.target)) {
          demoDropdownMenu.classList.remove('open');
          btnDemoDropdown.setAttribute('aria-expanded', 'false');
        }
      });
    }

    const btnDemoSyncDefault = document.getElementById('btnDemoSyncDefault');
    if (btnDemoSyncDefault) {
      btnDemoSyncDefault.addEventListener('click', resetCurrentDemoToProjectDefault);
    }
    const btnDemoExportCode = document.getElementById('btnDemoExportCode');
    if (btnDemoExportCode) {
      btnDemoExportCode.addEventListener('click', exportCurrentDemoAsCode);
    }
    document.querySelectorAll('#themeSwitcher .theme-opt').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextTheme = btn.dataset.themeVal || 'light';
        state.settings.theme = nextTheme;
        saveJson(STORAGE_KEYS.settings, state.settings);
        applyTheme(nextTheme);
        const names = { light: '默认浅色', dark: '默认深色', nvwa: 'ROBOCON 2027 · 女娲补天 🏛️', nailong: '奶龙限定主题 🐉' };
        showToast(`已切换为：${names[nextTheme] || nextTheme}`);
      });
    });

    // 左侧功能页下拉列表（横屏下将 5 个页面收进一个下拉菜单）
    const btnNavDropdown = document.getElementById('btnNavDropdown');
    const navPillsEl = document.getElementById('navPills');
    if (btnNavDropdown && navPillsEl) {
      btnNavDropdown.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = navPillsEl.classList.toggle('open');
        btnNavDropdown.setAttribute('aria-expanded', String(isOpen));
      });
      document.addEventListener('click', (e) => {
        if (!navPillsEl.contains(e.target) && !btnNavDropdown.contains(e.target)) {
          navPillsEl.classList.remove('open');
          btnNavDropdown.setAttribute('aria-expanded', 'false');
        }
      });
    }

    // 顶部「☰ 更多」折叠菜单交互 + 快捷切主题
    const btnTopMenu = document.getElementById('btnTopMenu');
    const topMenuDropdown = document.getElementById('topMenuDropdown');
    if (btnTopMenu && topMenuDropdown) {
      btnTopMenu.addEventListener('click', (e) => {
        e.stopPropagation();
        topMenuDropdown.classList.toggle('hidden');
      });
      document.addEventListener('click', (e) => {
        if (!topMenuDropdown.contains(e.target) && e.target !== btnTopMenu) {
          topMenuDropdown.classList.add('hidden');
        }
      });
      topMenuDropdown.querySelectorAll('.menu-item').forEach((item) => {
        item.addEventListener('click', () => topMenuDropdown.classList.add('hidden'));
      });
      topMenuDropdown.querySelectorAll('[data-quick-theme]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const t = btn.dataset.quickTheme || 'light';
          state.settings.theme = t;
          saveJson(STORAGE_KEYS.settings, state.settings);
          applyTheme(t);
          topMenuDropdown.classList.add('hidden');
          const names = { light: '默认浅色', dark: '默认深色', nvwa: 'ROBOCON 2027 · 女娲补天 🏛️', nailong: '奶龙主题 🐉' };
          showToast(`已切换为：${names[t] || t}`);
        });
      });
    }

    bindPlotterEvents();
    initBrCockpit();
    initEtMapCockpit();
    syncBrLayout(getDemoById(state.activeDemoId));
    initPwaSupport();
    initHardwareGamepad();
    startJoyLoop();
    setInterval(updateBleLinkPill, 1000);
    addLog('sys', '奶龙蓝牙遥控器已就绪！支持 BLE 蓝牙、PWA 桌面全屏安装与盖世小鸡手柄直连。');
    updateStatusUI();
  }

  /* ==================== RC2027 女娲补天 · BR 建筑机器人专属驾驶舱引擎 (v39) ==================== */
  const BR_SPOTS_DEF = [
    { id: 'O_N',   name: 'L1专北', kind: 'l1_own', row: 1, col: 1 },
    { id: 'P_N',   name: 'L1公北', kind: 'l1_pub', row: 1, col: 2 },
    { id: 'L2_NW', name: 'L2西北', kind: 'l2',     row: 1, col: 3 },
    { id: 'L2_NE', name: 'L2东北', kind: 'l2',     row: 1, col: 4 },
    { id: 'TF',    name: '📦传递区', kind: 'aux',  row: 2, col: 1 },
    { id: 'PED',   name: '★中央基座', kind: 'ped', row: 2, col: 2, span: 2 },
    { id: 'R1',    name: '🔄L1重试', kind: 'aux',  row: 2, col: 4 },
    { id: 'O_S',   name: 'L1专南', kind: 'l1_own', row: 3, col: 1 },
    { id: 'P_S',   name: 'L1公南', kind: 'l1_pub', row: 3, col: 2 },
    { id: 'L2_SW', name: 'L2西南', kind: 'l2',     row: 3, col: 3 },
    { id: 'L2_SE', name: 'L2东南', kind: 'l2',     row: 3, col: 4 },
  ];
  // 建塔处状态: 0=空, 1=基, 2=基+中, 3=我方全塔, 4=对方全塔; 中央基座: 0=空, 1=五色石已放
  const TOWER_ST_LABELS = ['空', '1层·基', '2层·半塔', '★我方全塔', '⚠对方全塔'];

  state.br = {
    side: 'red',            // 'red' | 'blue'
    mode: 'debug',          // 'debug' (调车全控) | 'match' (比赛全自动监督)
    autoRunning: false,     // 比赛态下是否已发车运行
    origin: 'G1',           // 'G1' | 'G2' | 'L1R'
    onL2: false,
    selectedSpot: 'P_N',
    slots: 0,               // 0..2 随车方块数（规则 3.4.4 上限 2）
    holdingStone: false,    // 规则 3.6.4 持有五色石独占锁
    lawPermanentlyMet: false, // 规则 3.6.2 一旦满足保护法则永久保留
    spotStates: {},         // spotId -> 0..4
    queue: [],              // 战术队列 spotId[]
    timerSec: 180,
    timerRunning: false,
    timerHandle: null,
    penaltySec: 0,
    penaltyHandle: null,
  };

  function isBrManualLocked() {
    const demo = getDemoById(state.activeDemoId);
    return !!(demo && demo.layout === 'rc2027_br' && state.br.mode === 'match' && state.br.autoRunning);
  }

  function syncBrLayout(demo) {
    const layout = (demo && demo.layout) ? demo.layout : '';
    if (layout) document.body.setAttribute('data-demo-layout', layout);
    else document.body.removeAttribute('data-demo-layout');
    if (layout === 'rc2027_br') {
      renderBrAll();
    }
    const etOverlay = document.getElementById('etMapOverlay');
    if (layout !== 'gcxl_et_cart' && etOverlay) {
      etOverlay.classList.add('hidden');
      const tBtn = document.getElementById('etBtnToggleMap');
      if (tBtn) tBtn.classList.remove('active');
    } else if (layout === 'gcxl_et_cart' && typeof renderEtAll === 'function') {
      renderEtAll();
    }
  }

  function calcBrLawAndScore() {
    let totalOurFull = 0;
    let pubOurFull = 0;
    let score = 0;
    BR_SPOTS_DEF.forEach((sp) => {
      const st = state.br.spotStates[sp.id] || 0;
      if (sp.kind === 'ped') {
        if (st === 1) score += 255; // 附录2第10项：五色石放中央基座 255 分
        return;
      }
      if (sp.kind === 'aux') return;
      const isL2 = sp.kind === 'l2';
      // 附录2记分表：L1 基15 + 中25 + 顶40 = 80；L2 基25 + 中45 + 顶80 = 150
      if (st >= 1) score += isL2 ? 25 : 15;
      if (st >= 2) score += isL2 ? 45 : 25;
      if (st === 3) {
        score += isL2 ? 80 : 40;
        totalOurFull++;
        if (sp.kind === 'l1_pub' || sp.kind === 'l2') pubOurFull++;
      }
    });
    if (totalOurFull >= 2 && pubOurFull >= 1) {
      state.br.lawPermanentlyMet = true;
    }
    const lawUnlocked = state.br.lawPermanentlyMet || (totalOurFull >= 2 && pubOurFull >= 1);
    return { totalOurFull, pubOurFull, lawUnlocked, score };
  }

  function renderBrTopBar() {
    const sideBtn = document.getElementById('brSideBtn');
    if (sideBtn) {
      const isRed = state.br.side === 'red';
      sideBtn.textContent = isRed ? '🔴 红方' : '🔵 蓝方';
      sideBtn.className = `br-pill ${isRed ? 'br-side-red' : 'br-side-blue'}`;
    }

    const modeBtn = document.getElementById('brModeBtn');
    if (modeBtn) {
      const isMatch = state.br.mode === 'match';
      modeBtn.textContent = isMatch ? '🏆 比赛监督' : '🛠️ 调车全控';
      modeBtn.className = `br-pill ${isMatch ? 'br-mode-match' : 'br-mode-debug'}`;
    }

    const timerBtn = document.getElementById('brTimerBtn');
    if (timerBtn) {
      const m = String(Math.floor(state.br.timerSec / 60)).padStart(2, '0');
      const s = String(state.br.timerSec % 60).padStart(2, '0');
      timerBtn.textContent = state.br.timerSec <= 5 && state.br.timerSec > 0
        ? `🚨 ${s}s 快脱爪!`
        : `⏱ ${m}:${s}`;
      timerBtn.classList.toggle('br-timer-warn', state.br.timerSec <= 15 && state.br.timerSec > 5);
      timerBtn.classList.toggle('br-timer-danger', state.br.timerSec <= 5 && state.br.timerSec > 0);
    }

    const penBtn = document.getElementById('brPenaltyBtn');
    if (penBtn) {
      penBtn.textContent = state.br.penaltySec > 0 ? `⏳ 罚时 ${state.br.penaltySec}s` : '⏳ 15s罚时';
      penBtn.classList.toggle('br-timer-warn', state.br.penaltySec > 0);
    }

    const { totalOurFull, lawUnlocked, score } = calcBrLawAndScore();
    const lawPill = document.getElementById('brLawPill');
    if (lawPill) {
      lawPill.textContent = lawUnlocked
        ? `🛡️ 保护法则已满足 · ★五色石解锁`
        : `🛡️ 保护法则 ${totalOurFull}/2塔 · 🔒五色石`;
      lawPill.classList.toggle('br-law-unlocked', lawUnlocked);
    }

    const cargoPill = document.getElementById('brCargoPill');
    if (cargoPill) {
      cargoPill.textContent = state.br.holdingStone
        ? '🔮 五色石独占中'
        : `📦 载荷 ${state.br.slots}/2`;
      cargoPill.classList.toggle('br-cargo-stone', state.br.holdingStone);
    }

    const scorePill = document.getElementById('brScorePill');
    if (scorePill) scorePill.textContent = `🏆 ${score}分`;

    const autoBtn = document.getElementById('brAutoStartBtn');
    if (autoBtn) {
      autoBtn.textContent = state.br.autoRunning ? '⏹ 退出自动' : '🚀 自动发车';
      autoBtn.classList.toggle('running', state.br.autoRunning);
    }

    const lockHint = document.getElementById('brAutoLockHint');
    if (lockHint) lockHint.classList.toggle('hidden', !isBrManualLocked());

    // 更新左栏随车状态回显
    const v0 = document.getElementById('mcuV0');
    const v1 = document.getElementById('mcuV1');
    if (v0 && getDemoById(state.activeDemoId)?.layout === 'rc2027_br') {
      v0.textContent = state.br.holdingStone ? '五色石' : `${state.br.slots}/2`;
    }
    if (v1 && getDemoById(state.activeDemoId)?.layout === 'rc2027_br') {
      v1.textContent = state.br.onL2 ? 'L2层' : 'L1层';
    }
  }

  function renderBrMatrix() {
    const grid = document.getElementById('brMatrixGrid');
    if (!grid) return;
    const demo = getDemoById(state.activeDemoId);
    const items = (demo && Array.isArray(demo.brMatrix)) ? demo.brMatrix : [];
    const locked = isBrManualLocked();
    const { lawUnlocked } = calcBrLawAndScore();

    const spObj = BR_SPOTS_DEF.find((x) => x.id === state.br.selectedSpot);
    const targetTag = document.getElementById('brCurrentTargetTag');
    if (targetTag) {
      targetTag.textContent = `📍 目标：${spObj ? spObj.name : state.br.selectedSpot}${state.br.onL2 ? ' · 车在L2' : ''}`;
    }

    grid.innerHTML = items.map((item) => {
      // 比赛自动运行态下仅放行「松爪全收 (safe)」动作（配合终场防 4.6.3 违规）
      const itemLocked = locked && item.cat !== 'safe';
      // 规则 3.6.4：持有五色石期间，除放中央基座与松爪全收外其余建塔/接料灰显防呆
      const stoneBlocked = state.br.holdingStone && !item.placeStone && !item.clearHold;
      const cls = [
        'br-m-btn',
        `cat-${item.cat || 'norm'}`,
        (itemLocked || stoneBlocked) ? 'locked-disabled' : '',
      ].filter(Boolean).join(' ');
      return `
        <button type="button" class="${cls}" data-brm-id="${item.id}" title="${escapeHtml(item.cmd)}">
          <span class="bm-top"><span>${item.icon || '✨'}</span><span>${escapeHtml(item.name)}</span></span>
          <span class="bm-sub">${escapeHtml(item.sub || '')}</span>
        </button>`;
    }).join('');

    grid.querySelectorAll('[data-brm-id]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const item = items.find((x) => x.id === btn.dataset.brmId);
        if (!item) return;

        // 规则防呆校验
        if (item.holdStone) {
          if (state.br.slots > 0) {
            showToast('⚠️ 规则 3.4.4：携带塔件时严禁同时拿五色石！请先放完或松爪');
            return;
          }
          if (!lawUnlocked) {
            showToast('⚠️ 规则 3.6.1 提醒：当前尚未满 2 座全塔(含公共塔)保护法则！');
          }
        }
        if (item.needL2Check) {
          const curSp = BR_SPOTS_DEF.find((x) => x.id === state.br.selectedSpot);
          if (curSp && curSp.kind === 'l2' && !state.br.onL2) {
            showToast('⚠️ 规则 3.5.4：放 L2 塔顶前 BR 必须完全上到 L2 区（请先点左栏「上L2」）');
          }
        }
        if (item.slotDelta && item.slotDelta > 0 && state.br.slots >= 2) {
          showToast('⚠️ 规则 3.4.4：BR 最多只能同时携带 2 块塔件！');
        }

        const cmdWithTarget = item.cat === 'build' || item.stealTop
          ? `${item.cmd.replace(/#$/, '')}:${state.br.selectedSpot}#`
          : item.cmd;
        await sendCommand(cmdWithTarget);
        showToast(`${item.icon} ${item.name} → ${spObj ? spObj.name : ''}`);

        // 同步更新本地状态机与建塔层数预览
        if (item.holdStone) state.br.holdingStone = true;
        if (item.clearHold) { state.br.holdingStone = false; state.br.slots = 0; }
        if (item.placeStone) {
          state.br.holdingStone = false;
          state.br.spotStates.PED = 1;
        }
        if (item.slotDelta) {
          state.br.slots = clamp(state.br.slots + item.slotDelta, 0, 2);
        }
        if (item.towerStep && spObj && spObj.kind !== 'aux' && spObj.kind !== 'ped') {
          state.br.spotStates[spObj.id] = Math.max(state.br.spotStates[spObj.id] || 0, item.towerStep);
        }
        if (item.stealTop && spObj && spObj.kind !== 'aux' && spObj.kind !== 'ped') {
          state.br.spotStates[spObj.id] = 3; // 规则 3.5.8 翻顶夺取全塔
        }
        renderBrAll();
      });
    });

    // 同步左栏跨层按钮锁状态
    document.querySelectorAll('#brLeftRoutes .br-mini-btn').forEach((b) => {
      b.classList.toggle('locked-disabled', locked);
    });
  }

  function renderBrMap() {
    const board = document.getElementById('brMapBoard');
    if (!board) return;
    const isBlue = state.br.side === 'blue';

    // 蓝方自动水平镜像列序 (1..4 -> 4..1)，贴合图 4 红左蓝右真实站位视角
    board.innerHTML = BR_SPOTS_DEF.map((sp) => {
      const st = state.br.spotStates[sp.id] || 0;
      const isSel = state.br.selectedSpot === sp.id;
      const qIdx = state.br.queue.indexOf(sp.id);
      const colStart = isBlue
        ? (sp.span === 2 ? 2 : (5 - sp.col))
        : sp.col;
      const colStyle = sp.span ? `grid-column: ${colStart} / span ${sp.span};` : `grid-column: ${colStart};`;
      const rowStyle = `grid-row: ${sp.row};`;

      let stTxt = '';
      if (sp.kind === 'ped') stTxt = st === 1 ? '★五色石+255' : '800mm基座';
      else if (sp.kind === 'aux') stTxt = sp.id === 'TF' ? '接料区' : '700²重试';
      else stTxt = TOWER_ST_LABELS[st] || '空';

      const cls = [
        'br-cell',
        sp.kind === 'l2' ? 'is-l2' : '',
        sp.kind === 'ped' ? 'is-pedestal' : '',
        isSel ? 'selected' : '',
      ].filter(Boolean).join(' ');

      return `
        <button type="button" class="${cls}" style="${colStyle}${rowStyle}" data-br-cell="${sp.id}">
          <span class="bc-name">${escapeHtml(sp.name)}</span>
          <span class="bc-st">${escapeHtml(stTxt)}</span>
          ${qIdx !== -1 ? `<span class="bc-q">${qIdx + 1}</span>` : ''}
        </button>`;
    }).join('');

    board.querySelectorAll('[data-br-cell]').forEach((cell) => {
      cell.addEventListener('click', () => {
        const spId = cell.dataset.brCell;
        state.br.selectedSpot = spId;
        if (state.br.mode === 'match' && !state.br.autoRunning) {
          // 赛前设置态：点击加入/移除自动战术队列
          const idx = state.br.queue.indexOf(spId);
          if (idx === -1) state.br.queue.push(spId);
          else state.br.queue.splice(idx, 1);
        } else if (!isBrManualLocked()) {
          // 调车态：点哪去哪
          sendCommand(`!BR:GOTO:${spId}#`);
          const sp = BR_SPOTS_DEF.find((x) => x.id === spId);
          showToast(`📍 导航目标 → ${sp ? sp.name : spId}`);
        }
        renderBrAll();
      });
    });

    document.querySelectorAll('.br-spot-aux').forEach((aux) => {
      aux.classList.toggle('selected', aux.dataset.brSpot === state.br.selectedSpot);
    });

    const qBar = document.getElementById('brQueueBar');
    if (qBar) {
      if (state.br.queue.length === 0) {
        qBar.textContent = state.br.mode === 'match'
          ? '赛前编排：依次点上方建塔处生成自动队列'
          : '调车选点：点建塔处即时发送 !BR:GOTO# 定位';
      } else {
        const names = state.br.queue.map((id, i) => {
          const s = BR_SPOTS_DEF.find((x) => x.id === id);
          return `${i + 1}.${s ? s.name : id}`;
        }).join(' → ');
        qBar.textContent = `战术队列：${names}`;
      }
    }
  }

  function renderBrAll() {
    renderBrTopBar();
    renderBrMatrix();
    renderBrMap();
  }

  function toggleBrMatchTimer(reset = false) {
    if (reset) {
      clearInterval(state.br.timerHandle);
      state.br.timerRunning = false;
      state.br.timerSec = 180;
      renderBrTopBar();
      showToast('⏱ 比赛 3:00 计时器已重置');
      return;
    }
    if (state.br.timerRunning) {
      clearInterval(state.br.timerHandle);
      state.br.timerRunning = false;
      renderBrTopBar();
      return;
    }
    if (state.br.timerSec <= 0) state.br.timerSec = 180;
    state.br.timerRunning = true;
    state.br.timerHandle = setInterval(() => {
      state.br.timerSec = Math.max(0, state.br.timerSec - 1);
      if (state.br.timerSec === 5) {
        showToast('🚨 剩余 5 秒！请确保 BR 在蜂鸣前松爪脱开物品（防规则 4.6.3 不计分）');
      } else if (state.br.timerSec === 0) {
        clearInterval(state.br.timerHandle);
        state.br.timerRunning = false;
        state.br.autoRunning = false;
        showToast('🛑 3 分钟比赛时间到！所有机器人立即停止');
        renderBrAll();
        return;
      }
      renderBrTopBar();
    }, 1000);
    renderBrTopBar();
  }

  function startBrPenalty15s() {
    clearInterval(state.br.penaltyHandle);
    state.br.penaltySec = 15;
    state.br.autoRunning = false;
    renderBrAll();
    showToast('⏳ 强制重试 15 秒罚时开始（规则 5.3.3）');
    state.br.penaltyHandle = setInterval(() => {
      state.br.penaltySec = Math.max(0, state.br.penaltySec - 1);
      if (state.br.penaltySec === 0) {
        clearInterval(state.br.penaltyHandle);
        showToast('✅ 15 秒罚时结束，获裁判允许后可重新发车！');
      }
      renderBrTopBar();
    }, 1000);
  }

  function initBrCockpit() {
    const sideBtn = document.getElementById('brSideBtn');
    if (sideBtn) {
      sideBtn.addEventListener('click', () => {
        if (isBrManualLocked()) return;
        state.br.side = state.br.side === 'red' ? 'blue' : 'red';
        sendCommand(`!BR:SIDE:${state.br.side.toUpperCase()}#`);
        renderBrAll();
        showToast(`已切换半场：${state.br.side === 'red' ? '🔴 红方（目标塔顶红面朝上）' : '🔵 蓝方（目标塔顶蓝面朝上）'}`);
      });
    }

    const modeBtn = document.getElementById('brModeBtn');
    if (modeBtn) {
      modeBtn.addEventListener('click', () => {
        state.br.mode = state.br.mode === 'debug' ? 'match' : 'debug';
        if (state.br.mode === 'debug') state.br.autoRunning = false;
        renderBrAll();
        showToast(state.br.mode === 'match'
          ? '🏆 已进入「比赛监督态」：可编排队列并发车，运行中锁定手动防违规'
          : '🛠️ 已进入「调车全控态」：全部摇杆、微调与单步矩阵已解锁');
      });
    }

    const timerBtn = document.getElementById('brTimerBtn');
    if (timerBtn) {
      let lastTap = 0;
      timerBtn.addEventListener('click', () => {
        const now = Date.now();
        if (now - lastTap < 350) {
          toggleBrMatchTimer(true);
          lastTap = 0;
        } else {
          toggleBrMatchTimer(false);
          lastTap = now;
        }
      });
    }

    const penBtn = document.getElementById('brPenaltyBtn');
    if (penBtn) penBtn.addEventListener('click', startBrPenalty15s);

    const cargoPill = document.getElementById('brCargoPill');
    if (cargoPill) {
      cargoPill.addEventListener('click', () => {
        if (state.br.holdingStone) {
          state.br.holdingStone = false;
          state.br.slots = 0;
        } else if (state.br.slots < 2) {
          state.br.slots++;
        } else {
          state.br.slots = 0;
          state.br.holdingStone = true;
        }
        renderBrAll();
      });
    }

    const autoBtn = document.getElementById('brAutoStartBtn');
    if (autoBtn) {
      autoBtn.addEventListener('click', async () => {
        if (state.br.autoRunning) {
          state.br.autoRunning = false;
          await sendCommand('!SS#');
          renderBrAll();
          showToast('⏹ 已退出全自动运行状态');
          return;
        }
        if (state.br.penaltySec > 0) {
          showToast(`⚠️ 强制重试罚时还剩 ${state.br.penaltySec}s，暂不可发车！`);
          return;
        }
        const planStr = state.br.queue.length ? state.br.queue.join(',') : 'DEFAULT';
        await sendCommand(`!BR:PLAN:${state.br.side.toUpperCase()}:${state.br.origin}:${planStr}#`);
        await sendCommand('!BR:AUTO_START#');
        state.br.autoRunning = true;
        if (state.br.mode === 'match' && !state.br.timerRunning && state.br.timerSec === 180) {
          toggleBrMatchTimer(false);
        }
        renderBrAll();
        showToast('🚀 BR 全自动状态机已发车！');
      });
    }

    // 急停时自动解除全自动运行锁
    if (dom.btnEstop) {
      dom.btnEstop.addEventListener('click', () => {
        if (state.br.autoRunning) {
          state.br.autoRunning = false;
          renderBrAll();
        }
      });
    }

    // 左栏起点与跨层按钮
    document.querySelectorAll('[data-br-origin]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (isBrManualLocked()) return;
        const org = btn.dataset.brOrigin;
        state.br.origin = org;
        if (org === 'L1R') state.br.onL2 = false;
        if (org === 'G1' || org === 'G2') {
          state.br.onL2 = false;
          if (state.br.slots > 0 || state.br.holdingStone) {
            state.br.slots = 0;
            state.br.holdingStone = false;
            showToast('ℹ️ 规则 3.4.4：地面启动区不得携带任何物品，载荷已清零');
          }
        }
        document.querySelectorAll('[data-br-origin]').forEach((b) => b.classList.toggle('active', b === btn));
        sendCommand(`!BR:ORIGIN:${org}#`);
        renderBrAll();
        showToast(`📍 已设置起点/重试区：${btn.textContent}`);
      });
    });

    document.querySelectorAll('[data-br-climb]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (isBrManualLocked()) return;
        const cmd = btn.dataset.brClimb;
        if (cmd.includes(':L2#')) state.br.onL2 = true;
        if (cmd.includes('BACK_L1') || cmd.includes('RAMP') || cmd.includes('STAIR1')) state.br.onL2 = false;
        sendCommand(cmd);
        renderBrAll();
        showToast(`🧗 执行跨层动作：${btn.textContent}`);
      });
    });

    // 右栏顶部辅助选点与队列操作
    document.querySelectorAll('.br-spot-aux').forEach((btn) => {
      btn.addEventListener('click', () => {
        const spId = btn.dataset.brSpot;
        state.br.selectedSpot = spId;
        if (!isBrManualLocked()) sendCommand(`!BR:GOTO:${spId}#`);
        renderBrAll();
      });
    });

    const cycleBtn = document.getElementById('brCycleSpotStateBtn');
    if (cycleBtn) {
      cycleBtn.addEventListener('click', () => {
        const id = state.br.selectedSpot;
        const sp = BR_SPOTS_DEF.find((x) => x.id === id);
        if (!sp || sp.kind === 'aux') return;
        const maxMod = sp.kind === 'ped' ? 2 : 5;
        state.br.spotStates[id] = ((state.br.spotStates[id] || 0) + 1) % maxMod;
        renderBrAll();
      });
    }

    const clrBtn = document.getElementById('brClearQueueBtn');
    if (clrBtn) {
      clrBtn.addEventListener('click', () => {
        state.br.queue = [];
        renderBrAll();
        showToast('已清空建塔战术队列');
      });
    }
  }

  /* ==================== 2027 工创智能搬运 · 可缩放 2400×2400 赛道沙盘引擎 (v40) ==================== */
  const ET_COLOR_MAP = {
    '1': { name: '红1', bg: '#ef4444', fg: '#ffffff' },
    '2': { name: '黄2', bg: '#facc15', fg: '#0f172a' },
    '3': { name: '蓝3', bg: '#2563eb', fg: '#ffffff' },
    '4': { name: '绿4', bg: '#16a34a', fg: '#ffffff' },
    '5': { name: '黑5', bg: '#1e293b', fg: '#ffffff' },
    '6': { name: '浅蓝6', bg: '#38bdf8', fg: '#0f172a' },
  };

  // 4块淡黄色 450×450 禁区（单位 mm，坐标系左上角 0,0 -> 右下角 2400,2400）
  // 2400×2400 官方 CAD 图纸四块对称 450×450 淡黄禁区（关于 (1200,1200) 严格对称，中央十字大道宽 400mm）
  const ET_YELLOW_ISLANDS = [
    { x: 550,  y: 550,  w: 450, h: 450 },
    { x: 1400, y: 550,  w: 450, h: 450 },
    { x: 550,  y: 1400, w: 450, h: 450 },
    { x: 1400, y: 1400, w: 450, h: 450 },
  ];

  // 官方 CAD 画布视口参数（上方留 240mm 完整显示伸出顶边的 Ø300 原料转盘，左右各留 140mm）
  const ET_VIEW_OX = 140;
  const ET_VIEW_OY = 240;
  const ET_VIEW_SPAN = 2680;

  // 关键工位世界坐标（严格对齐官方 CAD 2400×2400 与 ET_Cart/Main_task.c 实车坐标）
  // 启停区2 贴紧右下角 [2100..2400, 2100..2400] 中心(2250,2250) 为默认 OPS 原点 (0,0)
  // 启停区1 贴紧右上角 [2100..2400, 0..300]    中心(2250,150)  相对 SZ2 偏移 ΔY=+2100mm
  const ET_WAYPOINTS = {
    SZ1:   { name: '启停区1', wx: 2250, wy: 150,  ops2: [0, 2100, 0] },
    SZ2:   { name: '启停区2', wx: 2250, wy: 2250, ops2: [0, 0, 0] },
    QR:    { name: '二维码板', wx: 2150, wy: 1350, ops2: [-100, 900, 0] },
    RAW:   { name: '原料转盘', wx: 1200, wy: 350,  ops2: [-1050, 1900, 90] },
    ROUGH: { name: '粗加工区', wx: 1200, wy: 2050, ops2: [-1050, 200, -90] },
    STORE: { name: '暂存码垛', wx: 350,  wy: 1185, ops2: [-1900, 1065, 180] },
  };

  state.et = {
    mapVisible: false,
    mapMode: 'mini',          // 'mini' | 'full'
    startZone: 'SZ2',         // 'SZ2' (右下角, Main_task.c 默认原点) | 'SZ1' (右上角)
    qrCode: '452+321+254+312',
    grabCnt: 0,
    placeCnt: 0,
    trail: [],                // [{wx, wy}]
    lastMoveAtMs: performance.now(),
    lastOpsSnap: { x: 0, y: 0 },
    stallSec: 0,
    timerSec: 180,
    timerRunning: false,
    timerHandle: null,
    selectedWp: '',
    runMode: 'debug',         // 'debug' | 'race'
    raceRunning: false,
  };

  function opsToEtWorld(opsX, opsY) {
    // 严格对齐官方 CAD：启停区2中心(2250,2250)为(0,0)，启停区1中心(2250,150)为(0,0)
    const baseWy = state.et.startZone === 'SZ1' ? 150 : 2250;
    const wx = clamp(2250 + (Number(opsX) || 0), 30, 2370);
    const wy = clamp(baseWy - (Number(opsY) || 0), 30, 2370);
    return { wx, wy };
  }

  function checkEtLaneViolation(wx, wy) {
    // 在启停区1 [2100..2400, 0..300] 或启停区2 [2100..2400, 2100..2400] 内不判越界
    const inSz1 = wx >= 2100 && wx <= 2400 && wy >= 0 && wy <= 300;
    const inSz2 = wx >= 2100 && wx <= 2400 && wy >= 2100 && wy <= 2400;
    if (inSz1 || inSz2) return { out: false, reason: '启停区内' };

    // 300×300mm 车体半宽（按 135mm 安全裕量检测铅垂投影越界与碰撞）
    const half = 135;
    if (wx - half < 0 || wx + half > 2400 || wy - half < 0 || wy + half > 2400) {
      return { out: true, reason: '⚠️ 车体投影越出 2400×2400 场地边界！' };
    }
    // 1. 四块对称淡黄禁区
    for (const isl of ET_YELLOW_ISLANDS) {
      const overlapX = (wx + half > isl.x) && (wx - half < isl.x + isl.w);
      const overlapY = (wy + half > isl.y) && (wy - half < isl.y + isl.h);
      if (overlapX && overlapY) {
        return { out: true, reason: '⚠️ 车体投影压入淡黄禁区！' };
      }
    }
    // 2. 地图内嵌暂存区(左 0..150, 910..1490) 与 粗加工区(底 910..1490, 2250..2400)
    if (wx - half < 150 && wy + half > 910 && wy - half < 1490) {
      return { out: true, reason: '⚠️ 车体压入暂存区靶环区！' };
    }
    if (wy + half > 2250 && wx + half > 910 && wx - half < 1490) {
      return { out: true, reason: '⚠️ 车体压入粗加工区靶环区！' };
    }
    // 3. 顶部伸入地图 80mm 的原料区转盘（圆心 1200,-70 半径 150mm）
    if (Math.hypot(wx - 1200, wy - (-70)) < (150 + half)) {
      return { out: true, reason: '⚠️ 车体碰撞顶部原料转盘！' };
    }
    return { out: false, reason: '灰色行车道安全' };
  }

  function setEtQrCode(code, silent = false) {
    const clean = String(code || '').trim();
    if (!/^[1-6]{3}\+[1-6]{3}\+[1-6]{3}\+[1-6]{3}$/.test(clean)) {
      if (!silent) showToast('格式需为 4 组 1~6 的三位数，如 452+321+254+312');
      return false;
    }
    if (state.et.qrCode === clean && silent) return true;
    state.et.qrCode = clean;
    renderEtAll();
    if (!silent) showToast(`📋 已更新任务码：${clean}`);
    return true;
  }

  function onEtOpsUpdated() {
    if (!state.et) return;
    const dx = Math.abs((state.ops.x || 0) - state.et.lastOpsSnap.x);
    const dy = Math.abs((state.ops.y || 0) - state.et.lastOpsSnap.y);
    if (dx >= 3 || dy >= 3 || Math.abs(state.vx) > 0 || Math.abs(state.vy) > 0 || Math.abs(state.w) > 0) {
      state.et.lastOpsSnap = { x: state.ops.x || 0, y: state.ops.y || 0 };
      state.et.lastMoveAtMs = performance.now();
      state.et.stallSec = 0;
      const pt = opsToEtWorld(state.ops.x, state.ops.y);
      const last = state.et.trail[state.et.trail.length - 1];
      if (!last || Math.hypot(pt.wx - last.wx, pt.wy - last.wy) >= 18) {
        state.et.trail.push(pt);
        if (state.et.trail.length > 180) state.et.trail.shift();
      }
    }
    if (getDemoById(state.activeDemoId)?.layout === 'gcxl_et_cart') {
      renderEtTopStrip();
      if (state.et.mapVisible) drawEtTrackCanvas();
    }
  }

  function renderEtTopStrip() {
    const modeBtn = document.getElementById('etBtnRunMode');
    if (modeBtn) {
      const isRace = state.et.runMode === 'race';
      modeBtn.textContent = isRace ? '🏁 比赛模式' : '🔧 调试模式';
      modeBtn.classList.toggle('br-mode-auto', isRace);
      modeBtn.classList.toggle('br-mode-debug', !isRace);
    }
    const startBtn = document.getElementById('etBtnRaceStart');
    if (startBtn) {
      const isRace = state.et.runMode === 'race';
      startBtn.classList.toggle('hidden', !isRace);
      startBtn.textContent = state.et.raceRunning ? '⏹ 中止比赛' : '🚀 一键发车';
    }
    const mapBtn = document.getElementById('etBtnToggleMap');
    if (mapBtn) {
      mapBtn.classList.toggle('active', state.et.mapVisible);
      mapBtn.textContent = !state.et.mapVisible
        ? '🗺️ 赛道地图'
        : (state.et.mapMode === 'mini' ? '🗺️ 小地图(开)' : '🗺️ 全图(开)');
    }
    const szBtn = document.getElementById('etBtnStartZone');
    if (szBtn) {
      szBtn.textContent = state.et.startZone === 'SZ2' ? '🟦 启停区2出发' : '🟦 启停区1出发';
    }
    const qrBtn = document.getElementById('etBtnQrCode');
    if (qrBtn) {
      qrBtn.textContent = `📋 任务码: ${state.et.qrCode}`;
    }
    const cntPill = document.getElementById('etGrabPlacePill');
    if (cntPill) {
      cntPill.textContent = `📦 抓${state.et.grabCnt} · 放${state.et.placeCnt}`;
    }
    const stallPill = document.getElementById('etStallPill');
    if (stallPill) {
      const s = state.et.stallSec;
      stallPill.classList.toggle('warn', s >= 8 && s < 13);
      stallPill.classList.toggle('danger', s >= 13);
      stallPill.textContent = s >= 13
        ? `🚨 静止 ${s}s (15s判停!)`
        : (s >= 5 ? `⏳ 静止 ${s}s` : '🟢 运动正常');
    }
    const tBtn = document.getElementById('etTimerBtn');
    if (tBtn) {
      const m = String(Math.floor(state.et.timerSec / 60)).padStart(2, '0');
      const s = String(state.et.timerSec % 60).padStart(2, '0');
      tBtn.textContent = `⏱ ${m}:${s}`;
    }
  }

  function renderEtBatchSide() {
    const parts = state.et.qrCode.split('+');
    if (parts.length !== 4) return;
    const lcd = document.getElementById('etLcdPreview');
    if (lcd) {
      lcd.innerHTML = `<div>${parts[0]}+${parts[1]}+</div><div>${parts[2]}+${parts[3]}</div>`;
    }
    const vis = document.getElementById('etBatchVisual');
    if (vis) {
      const renderBatch = (title, cStr, pStr, isStack) => {
        const chips = [0, 1, 2].map((i) => {
          const cInfo = ET_COLOR_MAP[cStr[i]] || { name: cStr[i], bg: '#64748b', fg: '#fff' };
          const ringNo = pStr[i] || '?';
          return `<span class="et-clr-chip" style="background:${cInfo.bg};color:${cInfo.fg};">${cInfo.name}→${ringNo}环</span>`;
        }).join('');
        return `<div class="et-batch-line"><span>${title}${isStack ? '(码垛)' : ''}：</span>${chips}</div>`;
      };
      vis.innerHTML = renderBatch('第1批', parts[0], parts[1], false) + renderBatch('第2批', parts[2], parts[3], true);
    }
  }

  function drawEtTrackCanvas() {
    const cvs = document.getElementById('etTrackCanvas');
    if (!cvs) return;
    const ctx = cvs.getContext('2d');
    const W = cvs.width;
    const S = W / ET_VIEW_SPAN; // mm -> px 统一比例系数
    const px = (wx) => (wx + ET_VIEW_OX) * S;
    const py = (wy) => (wy + ET_VIEW_OY) * S;
    const isMini = state.et.mapMode === 'mini';

    ctx.clearRect(0, 0, W, W);

    // 0. 外部白底（供顶部原料转盘上半圆与右侧标注显示）
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, W);

    // 1. 官方 2400×2400 完整灰色赛场区域 + 黑色外框
    ctx.fillStyle = '#dfe3e8';
    ctx.fillRect(px(0), py(0), 2400 * S, 2400 * S);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = isMini ? 1.2 : 1.8;
    ctx.strokeRect(px(0), py(0), 2400 * S, 2400 * S);

    // 2. 四块严格对称的 450×450 淡黄色禁区（距中心十字线各 200mm，中央通道宽 400mm）
    ET_YELLOW_ISLANDS.forEach((isl) => {
      ctx.fillStyle = '#fefce8';
      ctx.fillRect(px(isl.x), py(isl.y), isl.w * S, isl.h * S);
      ctx.strokeStyle = '#e5d98a';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(px(isl.x), py(isl.y), isl.w * S, isl.h * S);
    });

    // 3. 严格居中的十字点划线 (wx=1200, wy=1200)
    ctx.save();
    ctx.setLineDash([8, 4, 2, 4]);
    ctx.strokeStyle = 'rgba(30, 41, 59, 0.55)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(px(1200), py(-220)); ctx.lineTo(px(1200), py(2400));
    ctx.moveTo(px(0), py(1200));    ctx.lineTo(px(2400), py(1200));
    ctx.stroke();
    ctx.restore();

    // 4. 蓝色启停区1 (贴紧右上角 2100..2400, 0..300) 与 启停区2 (贴紧右下角 2100..2400, 2100..2400)
    const drawStartZone = (x, y, label, active) => {
      ctx.fillStyle = active ? '#1d4ed8' : '#0000ff';
      ctx.fillRect(px(x), py(y), 300 * S, 300 * S);
      if (active) {
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 2.6;
        ctx.strokeRect(px(x), py(y), 300 * S, 300 * S);
      }
      if (!isMini) {
        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        const labelY = y === 0 ? py(360) : py(2050);
        ctx.fillText(label, px(x + 150), labelY);
      }
    };
    drawStartZone(2100, 0,    '启停区1', state.et.startZone === 'SZ1');
    drawStartZone(2100, 2100, '启停区2', state.et.startZone === 'SZ2');

    // 5. 右侧外沿居中 二维码板（x=2400, y=1060..1340）
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(px(2390), py(1060), 22 * S, 280 * S);
    if (!isMini) {
      ctx.save();
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('二维码', px(2420), py(1180));
      ctx.fillText('板',     px(2435), py(1275));
      ctx.restore();
    }

    // 6. 顶部原料区 Ø300 圆形转盘（圆心 1200,-70，半径 150mm，伸入地图顶边内侧 80mm）
    const parts = state.et.qrCode.split('+');
    const isBatch2 = (state.et.grabCnt > 3 || state.et.placeCnt >= 6);
    const activeColStr = (isBatch2 ? parts[2] : parts[0]) || '452';
    const activeOrdStr = (isBatch2 ? parts[3] : parts[1]) || '321';
    const b1Colors = activeColStr.split('');
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(px(1200), py(-70), 150 * S, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    // 3 个 120° 物料位（最下孔位于 wy≈35，正好在顶边内侧 75~85mm 处）
    [90, 210, 330].forEach((deg, idx) => {
      const rad = (deg * Math.PI) / 180;
      const mx = px(1200 + 100 * Math.cos(rad));
      const my = py(-70 + 100 * Math.sin(rad));
      const cInfo = ET_COLOR_MAP[b1Colors[idx]] || { bg: '#ffffff' };
      ctx.fillStyle = cInfo.bg;
      ctx.beginPath();
      ctx.arc(mx, my, 26 * S, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1;
      ctx.stroke();
    });
    if (!isMini) {
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('原料区', px(1025), py(-40));
    }

    // 解析任务码圆环对应颜色
    const ringColorAt = (posStr, colStr, ringDigit) => {
      const idx = (posStr || '').indexOf(String(ringDigit));
      return idx !== -1 ? (ET_COLOR_MAP[colStr[idx]]?.bg || null) : null;
    };

    // 7. 底部内嵌粗加工区（x=910..1490 宽580，y=2250..2400 高150；左3、中2、右1，总跨度300mm）
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(px(910), py(2250), 580 * S, 150 * S);
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(px(910), py(2250), 580 * S, 150 * S);
    [3, 2, 1].forEach((num, i) => {
      const cx = px(1050 + i * 150);
      const cy = py(2325);
      const col = ringColorAt(activeOrdStr, activeColStr, num);
      [52, 36, 20].forEach((rMm) => {
        ctx.beginPath();
        ctx.arc(cx, cy, rMm * S, 0, Math.PI * 2);
        ctx.strokeStyle = col || '#0f172a';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      });
      if (col) {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(cx, cy, 17 * S, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!isMini) {
        ctx.fillStyle = col ? '#ffffff' : '#0f172a';
        ctx.font = 'bold 9.5px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(String(num), cx, cy + 3.2);
      }
    });
    if (!isMini) {
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('粗加工区', px(1235), py(2205));
    }

    // 8. 左侧内嵌暂存区（x=0..150 宽150，y=910..1490 高580；上3、中2、下1，总跨度300mm）
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(px(0), py(910), 150 * S, 580 * S);
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(px(0), py(910), 150 * S, 580 * S);
    [3, 2, 1].forEach((num, i) => {
      const cx = px(75);
      const cy = py(1050 + i * 150);
      const col = ringColorAt(activeOrdStr, activeColStr, num);
      [52, 36, 20].forEach((rMm) => {
        ctx.beginPath();
        ctx.arc(cx, cy, rMm * S, 0, Math.PI * 2);
        ctx.strokeStyle = col || '#0f172a';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      });
      if (col) {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(cx, cy, 17 * S, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!isMini) {
        ctx.fillStyle = col ? '#ffffff' : '#0f172a';
        ctx.font = 'bold 9.5px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(String(num), cx, cy + 3.2);
      }
    });
    if (!isMini) {
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('暂存区', px(170), py(1475));
    }

    // 9. 绘制历史行驶轨迹
    if (state.et.trail.length > 1) {
      ctx.strokeStyle = 'rgba(37, 99, 235, 0.72)';
      ctx.lineWidth = isMini ? 2 : 2.5;
      ctx.beginPath();
      state.et.trail.forEach((p, i) => {
        if (i === 0) ctx.moveTo(px(p.wx), py(p.wy));
        else ctx.lineTo(px(p.wx), py(p.wy));
      });
      ctx.stroke();
    }

    // 10. 绘制小车实时 300×300mm 铅垂投影包络与朝向箭头
    const { wx, wy } = opsToEtWorld(state.ops.x, state.ops.y);
    const laneCheck = checkEtLaneViolation(wx, wy);
    const yawRad = ((-Number(state.ops.heading || 0)) * Math.PI) / 180;

    ctx.save();
    ctx.translate(px(wx), py(wy));
    ctx.rotate(yawRad);
    const boxPx = 300 * S;
    ctx.fillStyle = laneCheck.out ? 'rgba(239, 68, 68, 0.36)' : 'rgba(16, 185, 129, 0.32)';
    ctx.strokeStyle = laneCheck.out ? '#dc2626' : '#059669';
    ctx.lineWidth = isMini ? 2 : 2.5;
    ctx.fillRect(-boxPx / 2, -boxPx / 2, boxPx, boxPx);
    ctx.strokeRect(-boxPx / 2, -boxPx / 2, boxPx, boxPx);

    // 车头朝向三角箭头
    ctx.fillStyle = laneCheck.out ? '#dc2626' : '#047857';
    ctx.beginPath();
    ctx.moveTo(0, -boxPx * 0.42);
    ctx.lineTo(boxPx * 0.28, boxPx * 0.22);
    ctx.lineTo(-boxPx * 0.28, boxPx * 0.22);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    const poseEl = document.getElementById('etPoseReadout');
    if (poseEl) {
      poseEl.textContent = `OPS(${state.ops.x}, ${state.ops.y}, ${(state.ops.heading || 0).toFixed(1)}°) · ${laneCheck.reason}`;
      poseEl.classList.toggle('out-warn', laneCheck.out);
    }
  }

  function renderEtAll() {
    renderEtTopStrip();
    renderEtBatchSide();
    const overlay = document.getElementById('etMapOverlay');
    if (overlay) {
      overlay.classList.toggle('hidden', !state.et.mapVisible);
      overlay.setAttribute('data-map-mode', state.et.mapMode);
    }
    const resizeBtn = document.getElementById('etBtnResizeMap');
    if (resizeBtn) {
      resizeBtn.textContent = state.et.mapMode === 'mini' ? '⤢ 放大' : '⤡ 缩小';
    }
    if (state.et.mapVisible) {
      drawEtTrackCanvas();
    }
  }

  function initEtMapCockpit() {
    const modeBtn = document.getElementById('etBtnRunMode');
    if (modeBtn) {
      modeBtn.addEventListener('click', () => {
        const nextRace = state.et.runMode !== 'race';
        state.et.runMode = nextRace ? 'race' : 'debug';
        if (!nextRace) state.et.raceRunning = false;
        if (state.bleConnected) {
          sendCommand(nextRace ? '!ACT:MODE:RACE#' : '!ACT:MODE:DEBUG#');
        }
        renderEtAll();
        showToast(nextRace ? '🏁 已切换为「比赛模式」，点击「🚀 一键发车」启动全自动赛程' : '🔧 已切回「调试模式」');
      });
    }

    const raceStartBtn = document.getElementById('etBtnRaceStart');
    if (raceStartBtn) {
      raceStartBtn.addEventListener('click', () => {
        if (state.et.raceRunning) {
          state.et.raceRunning = false;
          if (state.bleConnected) {
            sendCommand('!ACT:RACE:STOP#');
            setTimeout(() => sendCommand('!XX#'), 50);
          }
          renderEtAll();
          showToast('⏹ 已发送中止比赛与急停指令');
          return;
        }
        if (!isConnected()) {
          showToast('请先连接蓝牙（或开启模拟模式）后再发车');
          return;
        }
        let overlay = document.getElementById('grpDetailOverlay');
        if (!overlay) {
          overlay = document.createElement('div');
          overlay.id = 'grpDetailOverlay';
          overlay.className = 'grp-detail-overlay hidden';
          overlay.addEventListener('click', (e) => {
            if (e.target === overlay) overlay.classList.add('hidden');
          });
          document.body.appendChild(overlay);
        }
        const sz = state.et.startZone || 'SZ2';
        const szLabel = sz === 'SZ1' ? '启停区1（右上角）' : '启停区2（右下角）';
        overlay.innerHTML = `
          <div class="grp-detail-sheet">
            <div class="grp-detail-head">
              <div>
                <div class="grp-detail-title">🏁 确认一键启动比赛全流程</div>
                <div class="grp-detail-sub">当前出发基准：${szLabel} · 两轮自动搬运 + 码垛 + 返航</div>
              </div>
              <button type="button" class="grp-detail-close" id="btnCloseRaceConfirm">✕</button>
            </div>
            <div class="grp-detail-sub">将下发 !ACT:RACE:START# 由下位机按 Main_task 赛程全自动执行，全程保持蓝牙地图/机构数据实时回传；如需中止可随时点「⏹ 中止比赛」或急停。</div>
            <div class="grp-detail-foot">
              <button type="button" class="btn-3d btn-cream btn-sm" id="btnCancelRaceConfirm">取消</button>
              <button type="button" class="btn-3d btn-yellow btn-sm" id="btnConfirmRaceStart">🚀 确认发车</button>
            </div>
          </div>
        `;
        overlay.querySelector('#btnCloseRaceConfirm')?.addEventListener('click', () => overlay.classList.add('hidden'));
        overlay.querySelector('#btnCancelRaceConfirm')?.addEventListener('click', () => overlay.classList.add('hidden'));
        overlay.querySelector('#btnConfirmRaceStart')?.addEventListener('click', async () => {
          overlay.classList.add('hidden');
          state.et.raceRunning = true;
          if (!state.et.mapVisible) {
            state.et.mapVisible = true;
            state.et.mapMode = 'mini';
          }
          if (!state.et.timerRunning) {
            document.getElementById('etTimerBtn')?.click();
          }
          renderEtAll();
          await sendCommand(`!ACT:START:${sz}#`);
          setTimeout(() => {
            sendCommand('!ACT:RACE:START#');
            showToast('🚀 已启动比赛全自动流程！');
          }, 80);
        });
        overlay.classList.remove('hidden');
      });
    }

    const toggleBtn = document.getElementById('etBtnToggleMap');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        // 三态顺滑切换：关 -> 迷你小地图 -> 全屏大地图 -> 关（也可以直接用右上角放大/缩小/关闭按钮）
        if (!state.et.mapVisible) {
          state.et.mapVisible = true;
          state.et.mapMode = 'mini';
        } else if (state.et.mapMode === 'mini') {
          state.et.mapMode = 'full';
        } else {
          state.et.mapVisible = false;
        }
        renderEtAll();
      });
    }

    const resizeBtn = document.getElementById('etBtnResizeMap');
    if (resizeBtn) {
      resizeBtn.addEventListener('click', () => {
        state.et.mapMode = state.et.mapMode === 'mini' ? 'full' : 'mini';
        renderEtAll();
      });
    }

    const closeBtn = document.getElementById('etBtnCloseMap');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        state.et.mapVisible = false;
        renderEtAll();
      });
    }

    const clrTrailBtn = document.getElementById('etBtnClearTrail');
    if (clrTrailBtn) {
      clrTrailBtn.addEventListener('click', () => {
        state.et.trail = [];
        drawEtTrackCanvas();
        showToast('已清空赛道行驶轨迹');
      });
    }

    const szBtn = document.getElementById('etBtnStartZone');
    if (szBtn) {
      szBtn.addEventListener('click', () => {
        state.et.startZone = state.et.startZone === 'SZ2' ? 'SZ1' : 'SZ2';
        state.et.trail = [];
        renderEtAll();
        if (state.bleConnected) {
          sendCommand(`!ACT:START:${state.et.startZone}#`);
        }
        showToast(`🟦 已切换并同步出发区：${state.et.startZone === 'SZ2' ? '启停区2（右下角）' : '启停区1（右上角）'}`);
      });
    }

    const promptEditQr = () => {
      const next = window.prompt('输入 4 组三位数抽签任务码（1红 2黄 3蓝 4绿 5黑 6浅蓝）：', state.et.qrCode);
      if (next !== null) setEtQrCode(next, false);
    };
    const qrBtn = document.getElementById('etBtnQrCode');
    if (qrBtn) qrBtn.addEventListener('click', promptEditQr);
    const editQrBtn = document.getElementById('etBtnEditQr');
    if (editQrBtn) editQrBtn.addEventListener('click', promptEditQr);

    // 点击小地图时直接展开为高清全图；在全图下点击工位显示/发送定位
    const cvs = document.getElementById('etTrackCanvas');
    if (cvs) {
      cvs.addEventListener('click', (e) => {
        if (state.et.mapMode === 'mini') {
          state.et.mapMode = 'full';
          renderEtAll();
          return;
        }
        const rect = cvs.getBoundingClientRect();
        const wx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * ET_VIEW_SPAN - ET_VIEW_OX;
        const wy = ((e.clientY - rect.top) / Math.max(1, rect.height)) * ET_VIEW_SPAN - ET_VIEW_OY;
        let bestKey = null;
        let bestDist = 420;
        Object.entries(ET_WAYPOINTS).forEach(([k, wp]) => {
          const d = Math.hypot(wx - wp.wx, wy - wp.wy);
          if (d < bestDist) { bestDist = d; bestKey = k; }
        });
        if (bestKey) {
          promptGotoWaypoint(bestKey);
        }
      });
    }

    const promptGotoWaypoint = (key) => {
      const wp = ET_WAYPOINTS[key];
      if (!wp) return;
      const sz = state.et.startZone || 'SZ2';
      const opsX = wp.ops2[0];
      const opsY = sz === 'SZ1' ? (wp.ops2[1] - 2100) : wp.ops2[1];
      const opsYaw = wp.ops2[2];

      if (state.simMode) {
        state.ops.x = opsX;
        state.ops.y = opsY;
        state.ops.heading = opsYaw;
        updateStatusUI();
        showToast(`📍 [模拟] ${wp.name} · OPS(${opsX}, ${opsY}, ${opsYaw}°)`);
        return;
      }

      if (!state.bleConnected) {
        showToast(`📍 ${wp.name} · 参考OPS(${opsX}, ${opsY}, ${opsYaw}°)（连蓝牙后可自动导航）`);
        return;
      }

      let overlay = document.getElementById('grpDetailOverlay');
      if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'grpDetailOverlay';
        overlay.className = 'grp-detail-overlay hidden';
        overlay.addEventListener('click', (e) => {
          if (e.target === overlay) overlay.classList.add('hidden');
        });
        document.body.appendChild(overlay);
      }

      const szLabel = sz === 'SZ1' ? '启停区1（右上角）' : '启停区2（右下角）';
      const warnLock = !state.unlocked
        ? '<div class="grp-detail-sub" style="color:#f59e0b;margin-top:6px;">⚠️ 底盘当前未解锁，请先点「解锁」再自动前往。</div>'
        : '';

      overlay.innerHTML = `
        <div class="grp-detail-sheet">
          <div class="grp-detail-head">
            <div>
              <div class="grp-detail-title">🚀 自动规划路径 → ${escapeHtml(wp.name)}</div>
              <div class="grp-detail-sub">出发基准：${szLabel} · 目标 OPS(${opsX}, ${opsY}, ${opsYaw}°)</div>
            </div>
            <button type="button" class="grp-detail-close" id="btnCloseNavConfirm">✕</button>
          </div>
          <div class="grp-detail-sub">下位机将沿「田」字灰色行车道（含中央十字大道）自动规划最短安全路径避障前往；行驶中随时可按「急停」或推摇杆立即打断。</div>
          ${warnLock}
          <div class="grp-detail-foot">
            <button type="button" class="btn-3d btn-cream btn-sm" id="btnCancelNavConfirm">取消</button>
            <button type="button" class="btn-3d btn-yellow btn-sm" id="btnStartNavConfirm">🚀 确认自动前往</button>
          </div>
        </div>
      `;

      overlay.querySelector('#btnCloseNavConfirm')?.addEventListener('click', () => overlay.classList.add('hidden'));
      overlay.querySelector('#btnCancelNavConfirm')?.addEventListener('click', () => overlay.classList.add('hidden'));
      overlay.querySelector('#btnStartNavConfirm')?.addEventListener('click', async () => {
        overlay.classList.add('hidden');
        if (!state.unlocked) {
          showToast('请先解锁底盘后再启动自动导航');
          return;
        }
        await sendCommand(`!ACT:START:${sz}#`);
        setTimeout(() => {
          sendCommand(`!ACT:GOTO:${key}#`);
          showToast(`🚀 已下发自动导航：${szLabel} → ${wp.name}`);
        }, 80);
      });
      overlay.classList.remove('hidden');
    };

    document.querySelectorAll('[data-et-wp]').forEach((btn) => {
      btn.addEventListener('click', () => {
        promptGotoWaypoint(btn.dataset.etWp);
      });
    });

    // 3:00 计时器与 15s 静止判停监控
    const tBtn = document.getElementById('etTimerBtn');
    if (tBtn) {
      let lastTap = 0;
      tBtn.addEventListener('click', () => {
        const now = Date.now();
        if (now - lastTap < 350) {
          clearInterval(state.et.timerHandle);
          state.et.timerRunning = false;
          state.et.timerSec = 180;
          state.et.stallSec = 0;
          renderEtTopStrip();
          showToast('⏱ 3:00 计时已重置');
          lastTap = 0;
        } else {
          lastTap = now;
          if (state.et.timerRunning) {
            clearInterval(state.et.timerHandle);
            state.et.timerRunning = false;
          } else {
            if (state.et.timerSec <= 0) state.et.timerSec = 180;
            state.et.timerRunning = true;
            state.et.lastMoveAtMs = performance.now();
            state.et.timerHandle = setInterval(() => {
              state.et.timerSec = Math.max(0, state.et.timerSec - 1);
              state.et.stallSec = Math.floor((performance.now() - state.et.lastMoveAtMs) / 1000);
              if (state.et.stallSec === 13) {
                showToast('🚨 警告：小车已静止 13s（满 15s 裁判将判本轮比赛结束！）');
              }
              if (state.et.timerSec === 0) {
                clearInterval(state.et.timerHandle);
                state.et.timerRunning = false;
                showToast('⏱ 3:00 时间到！');
              }
              renderEtTopStrip();
            }, 1000);
          }
          renderEtTopStrip();
        }
      });
    }
  }

  init();
})();
