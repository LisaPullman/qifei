// 知识点小课堂（教育功能）—— 悬浮小灯泡 + 展开知识点 + TTS 语音播报
// 数据源：src/knowledge.json（与 gen_knowledge_audio.py 共用，语音由 TTS skill 预生成）
//
// 优化点（相对于初版）：
//  1. DOM 容器（#kpRoot）由本模块自行创建并 append 到 body，避免外部遗漏
//  2. 全局 click 代理改为仅在 panel/fab 容器内部委托，避免污染其他组件的事件
//  3. 切语言时若面板关闭则跳过重 build；若音频正在播则按当前 currentId 无缝切语言
//  4. 关闭面板时同时重置 audio.currentTime=0 并清空 src，避免下次播放错乱
//  5. innerHTML 中转义 title/text 防 XSS（即便当前文案纯文本也保留防御）
//  6. 提供 bindPartToKnowledge(partId)，让 picking.js 的双击部件聚焦可联动到对应知识点

import KNOWLEDGE from './knowledge.json';
import { S, on } from './state.js';
import { i18n, I18N } from './i18n.js';
import { sound } from './sound.js';

const POINTS = KNOWLEDGE.points;
const AUDIO_BASE = 'audio/'; // public/audio（vite public 目录，随构建拷贝）

// —— 单例播放器（同一时刻只播一条） ——
const audio = new Audio();
audio.preload = 'metadata';
let currentId = null;   // 当前展开（并绑定播放器）的知识点
let loadFailed = false;
let inited = false;     // 防止重复初始化（HMR / 多次 import）
let _audioSrc = '';     // 自管当前 src 标记，避开 WebKit 上 removeAttribute('src') 后 audio.src 仍报旧的坑
let _playToken = 0;     // 单调递增的播放令牌：playCurrent 时取号；resolve 时仅当令牌仍是自身才刷新 UI，防快速点击 race

// —— 知识点播报语言：面板内中/EN 按钮可独立于全局切换 ——
const kLang = () => S.kpLang || S.lang;
const kt = (key) => (I18N[kLang()] || I18N.zh)[key];

// —— localStorage 安全读写（隐私模式可能抛异常） ——
const lsGet = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch { /* ignore */ } };

// —— 持久化键名集中管理 ——
const LS_KP_LANG = 'kpLang';        // 'zh' | 'en' | null
const LS_FAB_POS = 'kpFabPos';      // { left, top } JSON
const LS_TAPME_OFF = 'kpTapMeOff';  // '1' = 已不再显示

// 部件 → 知识点（双击部件时联动）
export const PART_KP = {
  wingL: 'lift', wingR: 'lift',
  foldL: 'carrier', foldR: 'carrier',
  hook: 'carrier', launchBar: 'carrier',
  stabL: 'aoa', stabR: 'aoa',
  vtailL: 'stall', vtailR: 'stall',
  nozzleL: 'mach', nozzleR: 'mach',
  fuselage: 'stealth', spine: 'stealth',
  canopy: 'why_windtunnel',
  nose: 'why_windtunnel',
  inletL: 'tunnel_parts', inletR: 'tunnel_parts',
};

const fmtTime = (s) => {
  if (!isFinite(s) || s < 0) return '–:––';
  const m = Math.floor(s / 60), ss = Math.floor(s % 60);
  return `${m}:${ss < 10 ? '0' : ''}${ss}`;
};

const esc = (s) => String(s)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

function setDuck(on) {
  try { sound.duck(on); } catch { /* 音效未初始化时忽略 */ }
}

function stopAudio(keepDucked = false) {
  if (!audio.paused) audio.pause();
  if (!keepDucked) setDuck(false);
}

// —— DOM ——
export function initKnowledge() {
  if (inited) return;
  inited = true;

  // 避免重复挂载（vite HMR / 多脚本场景）
  if (document.getElementById('kpRoot')) {
    bindGlobalEvents();
    applyTexts();
    return;
  }

  // —— 启动恢复：用户上次显式选择的播报语言 ——
  const savedKpLang = lsGet(LS_KP_LANG);
  if (savedKpLang === 'zh' || savedKpLang === 'en') {
    S.kpLang = savedKpLang;
  } else {
    S.kpLang = null; // 跟随全局
  }

  const root = document.createElement('div');
  root.id = 'kpRoot';
  if (lsGet(LS_TAPME_OFF) === '1') root.classList.add('tapme-off');
  root.innerHTML = `
    <div id="kpPanel" class="glass" role="dialog" aria-label="knowledge classroom">
      <div class="kp-head">
        <span class="kp-head-title">💡 <b data-kp="title"></b></span>
        <button class="kp-lang" aria-label="knowledge language">EN</button>
        <button class="kp-close" aria-label="close">✕</button>
      </div>
      <p class="kp-hint" data-kp="hint"></p>
      <div id="kpList"></div>
    </div>
    <button id="kpFab" aria-label="knowledge" title="">💡<span class="kp-tapme"><i class="kp-hand">👆</i><b class="kp-tapme-txt" data-kp="tapme"></b></span></button>`;
  document.body.appendChild(root);

  const fab = root.querySelector('#kpFab');
  const panel = root.querySelector('#kpPanel');

  // FAB 的 click 监听在 makeFabDraggable 中绑定（统一处理 drag-vs-click）
  root.querySelector('.kp-close').addEventListener('click', () => togglePanel(false));
  root.querySelector('.kp-lang').addEventListener('click', toggleKnowledgeLang);

  audio.addEventListener('timeupdate', onTimeUpdate);
  audio.addEventListener('loadedmetadata', onTimeUpdate);
  audio.addEventListener('ended', onEnded);
  audio.addEventListener('error', onAudioError);

  bindGlobalEvents();
  makeFabDraggable(fab);
  buildList();
  applyTexts();

  // 全局语言切换：知识点若未被用户显式锁定语言，则跟随切换
  on('lang', () => {
    if (S.kpLang) { applyTexts(); return; } // 显式选择过 → 仅刷新标题文案
    const wasPlaying = !audio.paused && !loadFailed && !!currentId;
    stopAudio(true);
    if (root.classList.contains('open')) {
      // 面板开 → 重建（保持当前展开项）
      buildList(currentId);
    }
    applyTexts();
    if (wasPlaying && currentId) playCurrent();
  });
}

// —— 面板内中/EN 切换（独立于全局语言） ——
function toggleKnowledgeLang() {
  // 显式切换：用户锁定到另一种语言（不再是"跟随全局"）
  const next = kLang() === 'zh' ? 'en' : 'zh';
  // 如果 next 恰好等于全局 lang，清除显式选择（恢复跟随）；否则锁定
  S.kpLang = (next === S.lang) ? null : next;
  lsSet(LS_KP_LANG, S.kpLang ?? ''); // 空字符串表示"跟随"
  const root = document.getElementById('kpRoot');
  const wasPlaying = !audio.paused && !loadFailed && !!currentId;
  stopAudio(true);
  if (root?.classList.contains('open')) buildList(currentId);
  applyTexts();
  if (wasPlaying && currentId) playCurrent();
}

function refreshLangBtn() {
  const btn = document.querySelector('.kp-lang');
  if (btn) {
    const next = kLang() === 'zh' ? 'EN' : '中';
    btn.textContent = next;
    btn.title = next === 'EN' ? 'Switch to English narration' : '切换为中文播报';
  }
}

// 仅把全局事件限制在 #kpRoot 内部 + 一次注册
function bindGlobalEvents() {
  if (bindGlobalEvents._done) return;
  bindGlobalEvents._done = true;

  document.addEventListener('click', (e) => {
    const root = document.getElementById('kpRoot');
    if (!root || !root.contains(e.target)) return;
    const playBtn = e.target.closest('.kp-play');
    if (playBtn && !playBtn.disabled) {
      if (audio.paused) playCurrent();
      else { audio.pause(); setDuck(false); }
      refreshAudioRow();
      return;
    }
    const prog = e.target.closest('.kp-progress');
    if (prog && currentId && isFinite(audio.duration) && audio.duration > 0) {
      const r = prog.getBoundingClientRect();
      audio.currentTime = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * audio.duration;
      refreshAudioRow();
    }
  });

  // Esc 关闭面板
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const root = document.getElementById('kpRoot');
      if (root && root.classList.contains('open')) togglePanel(false);
    }
  });

  // 视口变化时约束灯泡位置 / 跟随重排面板
  window.addEventListener('resize', () => {
    const fab = document.getElementById('kpFab');
    if (fab) clampFab(fab);
    const root = document.getElementById('kpRoot');
    if (root?.classList.contains('open')) positionPanel();
  });
}

// —— 灯泡拖拽（拖动=移动，原地点击=开合面板） ——
// 用 transform: translate3d(...) 而非 left/top：compositor 层，不触发 layout/paint。
// 在桌面 60fps 拖动时性能差异显著（每次 move 直接合成层位置更新）。
let fabDragMoved = false;     // 当前手势是否产生了拖动
let fabSuppressClick = false; // pointerup 后临时屏蔽下一次 click；浏览器事件序：pointerup → click

// 灯泡尺寸 + 边距常量
const FAB_W = 48, FAB_H = 48, FAB_PAD = 6;

function setFabPos(fab, x, y) {
  const left = Math.max(FAB_PAD, Math.min(window.innerWidth - FAB_W - FAB_PAD, x));
  const top = Math.max(FAB_PAD, Math.min(window.innerHeight - FAB_H - FAB_PAD, y));
  // 用 transform 而不是 left/top：compositor-only，不触发 layout
  fab.style.transform = `translate3d(${left}px, ${top}px, 0)`;
  // 保留 left/top 作为「兜底」（万一 transform 在某些内嵌 webview 不被支持）
  fab.style.left = left + 'px';
  fab.style.top = top + 'px';
  fab.style.right = 'auto';
  fab.style.bottom = 'auto';
  return { left, top };
}

function clampFab(fab) {
  const r = fab.getBoundingClientRect();
  setFabPos(fab, r.left, r.top);
}

function makeFabDraggable(fab) {
  // 恢复上次位置
  const saved = lsGet(LS_FAB_POS);
  if (saved) {
    try { const p = JSON.parse(saved); setFabPos(fab, p.left, p.top); } catch { /* ignore */ }
  }
  let sx = 0, sy = 0, ox = 0, oy = 0, down = false, moved = false;
  fab.addEventListener('pointerdown', (e) => {
    down = true; moved = false; fabSuppressClick = false;
    sx = e.clientX; sy = e.clientY;
    // 用 transform 后的位置：getBoundingClientRect 已包含 transform 偏移
    const r = fab.getBoundingClientRect();
    ox = r.left; oy = r.top;
    try { fab.setPointerCapture(e.pointerId); } catch { /* 旧浏览器忽略 */ }
  });
  fab.addEventListener('pointermove', (e) => {
    if (!down) return;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (!moved && Math.hypot(dx, dy) > 6) {
      moved = true;
      fabDragMoved = true;
      fab.classList.add('dragging');
      dismissTapMe();
    }
    if (moved) {
      const pos = setFabPos(fab, ox + dx, oy + dy);
      const root = document.getElementById('kpRoot');
      if (root?.classList.contains('open')) positionPanel();
      // 节流：rAF 合并多次 move，避免每帧都写 localStorage（localStorage 是同步 IO）
      scheduleFabPersist(pos);
    }
  });
  const up = () => {
    down = false;
    fab.classList.remove('dragging');
    if (fabDragMoved) fabSuppressClick = true;
  };
  fab.addEventListener('pointerup', up);
  fab.addEventListener('pointercancel', up);

  // 监听 click 但仅在「非拖动」时执行
  fab.addEventListener('click', (e) => {
    if (fabSuppressClick || fabDragMoved) {
      e.stopImmediatePropagation();
      e.preventDefault();
      fabSuppressClick = false;
      fabDragMoved = false;
      return;
    }
    togglePanel();
  });
}

// —— FAB 位置持久化：debounce 到 200ms，60fps 拖动期间也只写一次 localStorage ——
// localStorage.setItem 是同步 IO，每帧调用会掉帧
let _fabPersistTimer = null;
let _fabLastPos = null;
function scheduleFabPersist(pos) {
  _fabLastPos = pos;
  if (_fabPersistTimer) return;
  _fabPersistTimer = setTimeout(() => {
    _fabPersistTimer = null;
    if (_fabLastPos) lsSet(LS_FAB_POS, JSON.stringify(_fabLastPos));
  }, 200);
}

// 「请点点我」气泡：首次打开面板或拖动后不再出现
function dismissTapMe() {
  const root = document.getElementById('kpRoot');
  if (!root || root.classList.contains('tapme-off')) return;
  root.classList.add('tapme-off');
  lsSet(LS_TAPME_OFF, '1');
}

// 面板锚定在灯泡上方（水平居中于灯泡，越界时贴边）
function positionPanel() {
  const root = document.getElementById('kpRoot');
  const panel = root?.querySelector('#kpPanel');
  const fab = root?.querySelector('#kpFab');
  if (!panel || !fab) return;
  const r = fab.getBoundingClientRect();
  const vw = window.innerWidth, vh = window.innerHeight;
  const w = Math.min(330, vw - 20);
  let left = r.left + r.width / 2 - w / 2;
  left = Math.max(10, Math.min(vw - w - 10, left));
  panel.style.width = w + 'px';
  panel.style.left = left + 'px';
  panel.style.right = 'auto';
  const bottom = vh - r.top + 14;           // 面板底边距视口底
  panel.style.bottom = Math.min(bottom, vh - 60) + 'px'; // 不越过顶部栏
}

// —— 面板开合 ——
function togglePanel(force) {
  const root = document.getElementById('kpRoot');
  if (!root) return;
  const fab = root.querySelector('#kpFab');
  const open = force !== undefined ? force : !root.classList.contains('open');
  root.classList.toggle('open', open);
  if (fab) fab.title = i18n.t('kpTitle');
  if (open) {
    dismissTapMe();
    positionPanel();
  } else {
    stopAudio();
    currentId = null;
    _audioSrc = '';
    try { audio.removeAttribute('src'); audio.load(); } catch { /* ignore */ }
    buildList();
  }
}

// —— 列表构建（accordion，单开） ——
function buildList(expandId = null) {
  const list = document.getElementById('kpList');
  if (!list) return;
  const prevScroll = list.scrollTop; // 重建时保持滚动位置，避免点下方条目时跳回顶部
  currentId = expandId;
  list.innerHTML = '';
  // 当前语言的 audio 缓存（用于 hover 预加载去重）
  const cache = _preloadCache[kLang()] || (_preloadCache[kLang()] = new Set());
  POINTS.forEach((p, i) => {
    const item = document.createElement('div');
    item.className = 'kp-item' + (p.id === expandId ? ' expanded' : '');
    item.dataset.id = p.id;
    item.innerHTML = `
      <button class="kp-item-head" aria-expanded="${p.id === expandId}">
        <i class="kp-icon">${esc(p.icon)}</i>
        <span class="kp-title">${i + 1}. ${esc(p.title[kLang()])}</span>
        <i class="kp-caret">▸</i>
      </button>
      <div class="kp-item-body">
        <p class="kp-text">${esc(p.text[kLang()])}</p>
        <div class="kp-audio">
          <button class="kp-play" aria-label="play/pause">▶</button>
          <div class="kp-progress" role="slider" aria-label="seek"><i class="kp-bar"></i></div>
          <span class="kp-time">–:–– / –:––</span>
        </div>
      </div>`;
    const head = item.querySelector('.kp-item-head');
    head.addEventListener('click', () => {
      if (currentId === p.id) { // 再点一次=折叠该条并停止播报
        stopAudio();
        buildList();
        return;
      }
      // 先停掉旧音频，防止快速切换不同条目时两个播放 promise 同时 resolve 互相覆盖 UI
      stopAudio(true);
      buildList(p.id);
      bindAudio(p);
      playCurrent();
    });
    // hover 预加载：用户移上条目就开始下载音频，下次点击无需等待
    // 用 rAF 节流避免 mouse 飞快划过时连续触发
    let hoverScheduled = false;
    head.addEventListener('pointerenter', () => {
      if (hoverScheduled) return;
      hoverScheduled = true;
      requestAnimationFrame(() => {
        hoverScheduled = false;
        preloadAudio(p.audio[kLang()]);
      });
    }, { passive: true });
    list.appendChild(item);
  });
  if (expandId) {
    const p = POINTS.find((q) => q.id === expandId);
    if (p) {
      bindAudio(p, { silent: true });
      preloadAudio(p.audio[kLang()]); // 展开项立即预热
    }
    refreshAudioRow();
    // 滚到展开项，但仅当它不在视口内才滚动（避免无意义的抖动）
    const el = list.querySelector(`.kp-item[data-id="${expandId}"]`);
    if (el) {
      const r = el.getBoundingClientRect();
      const lr = list.getBoundingClientRect();
      if (r.top < lr.top || r.bottom > lr.bottom) {
        el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    }
  } else {
    list.scrollTop = prevScroll; // 无 expandId 时保持原滚动位置
  }
}

// —— 预加载缓存：每个语言维护一个 Set，避免对同一音频重复 <link rel="preload"> ——
// 用 Image 风格的 prefetch trick：fetch + .catch 忽略失败，让浏览器后台下载
const _preloadCache = { zh: new Set(), en: new Set() };
function preloadAudio(name) {
  if (!name) return;
  const cache = _preloadCache[kLang()];
  if (cache.has(name)) return;
  cache.add(name);
  // 用 fetch 拉取并放入 HTTP 缓存（Vary 头部由浏览器管理）；
  // 不读取 response.body，避免占用内存 —— 浏览器后续 audio 标签会命中缓存
  fetch(AUDIO_BASE + name, { credentials: 'omit', cache: 'force-cache' })
    .then((r) => { if (!r.ok) cache.delete(name); /* 让下次再尝试 */ })
    .catch(() => { cache.delete(name); });
}

// —— 播放器绑定 ——
// 关键不变量：bindAudio 是唯一允许修改 audio.src 的入口；其它切换路径必须先 stopAudio 再 bindAudio，
// 避免在加载中再次切 src 触发竞态（IE/旧 Safari 上旧 src 的 loadedmetadata 仍可能后到）。
function bindAudio(p, { silent = false } = {}) {
  // 1) 先抢占 _playToken，让上一次 play() 的回调即便 resolve 也不再刷新 UI（race 防护）
  _playToken++;
  // 2) 重置失败标记 + UI 状态（即使上一条目是失败状态）
  loadFailed = false;
  const nextName = p.audio[kLang()];
  // 3) 真正换 src：仅当文件名不同才赋值；避免相同 src 触发重新加载导致卡顿
  if (_audioSrc !== nextName) {
    _audioSrc = nextName;
    audio.src = AUDIO_BASE + nextName;
  }
  try { audio.load(); } catch { /* 某些浏览器在没 src 时 load 会抛，已在上面保证 src 非空 */ }
  if (!silent) refreshAudioRow();
}

function playCurrent() {
  setDuck(true);
  const myToken = ++_playToken;
  audio.play().then(() => {
    // 若期间发生了新的切换（myToken !== _playToken），放弃 UI 刷新，避免错乱
    if (myToken === _playToken) refreshAudioRow();
  }).catch((err) => {
    // 仅当仍是当前播放请求、且 src 仍指向我们刚才设置的条目时，才视为「真失败」
    if (myToken !== _playToken) return;
    // audio.play() reject 多为 autoplay 策略或解码问题；区分对待：
    //   - NotAllowedError：浏览器静音策略，无需标记 loadFailed（用户点过 FAB 已有手势）
    //   - 其他：标记失败 + 提示
    if (err && err.name !== 'NotAllowedError') {
      loadFailed = true;
    }
    setDuck(false);
    refreshAudioRow();
  });
}

// 错误处理：audio element 的 'error' 事件可能在切条目之后才触发（晚到的旧 src 错误）
// 只有当 audio.src 仍指向 _audioSrc 时，才把当前条目视为失败
function onAudioError() {
  // audio.src 可能是完整 URL，用 endsWith 比对（_audioSrc 仅是 basename）
  const src = audio.getAttribute('src') || audio.src || '';
  if (src && _audioSrc && !src.endsWith(_audioSrc)) return; // 过期错误
  loadFailed = true;
  refreshAudioRow();
}

function refreshAudioRow() {
  const item = document.querySelector(`.kp-item[data-id="${currentId}"]`);
  if (!item) return;
  const btn = item.querySelector('.kp-play');
  const time = item.querySelector('.kp-time');
  const bar = item.querySelector('.kp-bar');
  if (loadFailed) {
    btn.textContent = '▶';
    btn.disabled = true;
    time.textContent = kt('kpFail');
    bar.style.width = '0%';
    return;
  }
  btn.disabled = false;
  // 防御性：即便 loadFailed 在 play() 期间被标 true，这里也按失败态显示
  // (不再依赖 audio.paused/ended 的「恰好碰巧为 false」状态)
  const playing = !loadFailed && !audio.paused && !audio.ended && audio.readyState >= 2;
  btn.textContent = playing ? '⏸' : '▶';
  const cur = fmtTime(audio.currentTime);
  const dur = fmtTime(audio.duration);
  time.textContent = `${cur} / ${dur}`;
  bar.style.width = (audio.duration ? (audio.currentTime / audio.duration) * 100 : 0) + '%';
}

function onTimeUpdate() { refreshAudioRow(); }

function onEnded() {
  setDuck(false);
  refreshAudioRow();
}

// —— i18n 文案（面板级，跟随知识点语言 kLang） ——
function applyTexts() {
  const tEl = document.querySelector('[data-kp="title"]');
  const h = document.querySelector('[data-kp="hint"]');
  const tap = document.querySelector('[data-kp="tapme"]');
  const fab = document.getElementById('kpFab');
  if (tEl) tEl.textContent = kt('kpTitle');
  if (h) h.textContent = kt('kpHint');
  if (tap) tap.textContent = kt('kpTapMe');
  if (fab) fab.title = i18n.t('kpTitle');
  refreshLangBtn();
}

/**
 * 与 picking.js 联动：双击某部件时弹出对应知识点。
 * @returns {boolean} 是否有匹配知识点
 */
export function bindPartToKnowledge(partId) {
  const kpId = PART_KP[partId];
  if (!kpId) return false;
  const root = document.getElementById('kpRoot');
  if (!root) return false;
  if (!root.classList.contains('open')) togglePanel(true);
  buildList(kpId);
  bindAudio(POINTS.find((p) => p.id === kpId));
  playCurrent();
  return true;
}

/** 暴露部件映射，便于 picking.js 显示 tooltip 提示 */
export function getPartKnowledgeMap() {
  return PART_KP;
}

/** 关闭面板（供 ui.js 的隐藏面板快捷键 H 联动，避免遮挡） */
export function collapseForFullscreenView() {
  const root = document.getElementById('kpRoot');
  if (root && root.classList.contains('open')) togglePanel(false);
}
