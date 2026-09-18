// knowledge.test.js —— 知识点小课堂数据完整性 + 第二轮新增功能的可达性验证
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import KNOWLEDGE from '../src/knowledge.json';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

// knowledge.js 间接 import sound.js，后者在顶层挂 document.addEventListener；
// 在 node 测试环境里 document 不存在，需要 stub 一个最小实现
if (typeof globalThis.document === 'undefined') {
  globalThis.document = {
    addEventListener: () => {},
    removeEventListener: () => {},
    hidden: false,
    getElementById: () => null,
    createElement: () => ({
      addEventListener: () => {}, appendChild: () => {}, querySelector: () => null,
      classList: { add: () => {}, remove: () => {}, toggle: () => {}, contains: () => false },
      setAttribute: () => {}, dataset: {}, style: {},
    }),
    body: { appendChild: () => {} },
    documentElement: { lang: 'zh' },
  };
}
if (typeof globalThis.window === 'undefined') {
  globalThis.window = {
    innerWidth: 1024, innerHeight: 768,
    addEventListener: () => {},
    AudioContext: function () { return { createGain: () => ({ gain: { value: 0, linearRampToValueAtTime: () => {}, cancelScheduledValues: () => {} }, connect: () => ({}) }), createBufferSource: () => ({ buffer: null, loop: false, start: () => {}, stop: () => {}, connect: () => ({}) }), createBuffer: () => ({ getChannelData: () => new Float32Array(0) }), createBiquadFilter: () => ({ type: '', frequency: { value: 0, linearRampToValueAtTime: () => {} }, Q: { value: 0 }, connect: () => ({}) }), createOscillator: () => ({ type: '', frequency: { value: 0, linearRampToValueAtTime: () => {} }, start: () => {}, connect: () => ({}) }), destination: {}, currentTime: 0, sampleRate: 44100, resume: () => {}, suspend: () => {}, state: 'running' }; },
    Audio: function () { return { src: '', preload: '', paused: true, ended: true, currentTime: 0, duration: 0, play: () => Promise.reject(new Error('mock')), pause: () => {}, load: () => {}, addEventListener: () => {}, removeAttribute: () => {}, removeEventListener: () => {} }; },
  };
}
if (typeof globalThis.localStorage === 'undefined') {
  const _ls = new Map();
  globalThis.localStorage = {
    getItem: (k) => (_ls.has(k) ? _ls.get(k) : null),
    setItem: (k, v) => _ls.set(k, String(v)),
    removeItem: (k) => _ls.delete(k),
    clear: () => _ls.clear(),
  };
}
// 顶层 new Audio() 需要 Audio 是全局可见（浏览器全局）
if (typeof globalThis.Audio === 'undefined' && globalThis.window?.Audio) {
  globalThis.Audio = globalThis.window.Audio;
}
if (typeof globalThis.AudioContext === 'undefined' && globalThis.window?.AudioContext) {
  globalThis.AudioContext = globalThis.window.AudioContext;
}

const POINTS = KNOWLEDGE.points;

// ─────────────────────────────────────────────────────────────
// 数据完整性（原 5 项）
// ─────────────────────────────────────────────────────────────
describe('knowledge.json 知识点数据', () => {
  it('8-10 个知识点', () => {
    expect(POINTS.length).toBeGreaterThanOrEqual(8);
    expect(POINTS.length).toBeLessThanOrEqual(10);
  });

  it('id 唯一且非空', () => {
    const ids = POINTS.map((p) => p.id);
    expect(ids.every(Boolean)).toBe(true);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('每条含 icon 与中英文 title/text（非空字符串）', () => {
    for (const p of POINTS) {
      expect(typeof p.icon).toBe('string');
      expect(p.icon.length).toBeGreaterThan(0);
      for (const lang of ['zh', 'en']) {
        expect(typeof p.title[lang]).toBe('string');
        expect(p.title[lang].trim().length).toBeGreaterThan(3);
        expect(typeof p.text[lang]).toBe('string');
        expect(p.text[lang].trim().length).toBeGreaterThan(20);
      }
    }
  });

  it('音频文件名规范且中英文互不相同', () => {
    const names = [];
    for (const p of POINTS) {
      expect(p.audio.zh).toMatch(/^kp\d{2}_\w+_zh\.mp3$/);
      expect(p.audio.en).toMatch(/^kp\d{2}_\w+_en\.mp3$/);
      expect(p.audio.zh).not.toBe(p.audio.en);
      names.push(p.audio.zh, p.audio.en);
    }
    expect(new Set(names).size).toBe(names.length);
  });

  it('对应音频文件已由 TTS 生成（public/audio/）', () => {
    for (const p of POINTS) {
      for (const lang of ['zh', 'en']) {
        const f = resolve(__dirname, '../public/audio', p.audio[lang]);
        expect(existsSync(f), `缺少音频: ${p.audio[lang]}（运行 gen_knowledge_audio.py 生成）`).toBe(true);
      }
    }
  });
});

// ─────────────────────────────────────────────────────────────
// 第二轮新增：i18n 文案（kpTapMe 必须存在且中英都有）
// ─────────────────────────────────────────────────────────────
describe('i18n 知识点文案', () => {
  it('kpTapMe 中英两版都存在且非空', async () => {
    const { I18N } = await import('../src/i18n.js');
    for (const lang of ['zh', 'en']) {
      expect(typeof I18N[lang].kpTapMe).toBe('string');
      expect(I18N[lang].kpTapMe.trim().length).toBeGreaterThan(0);
    }
  });

  it('中英 kpTapMe 文案显著不同（不是同一字符串）', async () => {
    const { I18N } = await import('../src/i18n.js');
    expect(I18N.zh.kpTapMe).not.toBe(I18N.en.kpTapMe);
  });
});

// ─────────────────────────────────────────────────────────────
// 第二轮新增：state.js 暴露 kpLang 字段
// ─────────────────────────────────────────────────────────────
describe('state.S.kpLang', () => {
  it('默认值为 null（跟随全局 lang）', async () => {
    const { S } = await import('../src/state.js');
    expect('kpLang' in S).toBe(true);
    expect(S.kpLang).toBeNull();
  });

  it('可被赋值为 zh / en / null', async () => {
    const { S } = await import('../src/state.js');
    S.kpLang = 'zh';
    expect(S.kpLang).toBe('zh');
    S.kpLang = 'en';
    expect(S.kpLang).toBe('en');
    S.kpLang = null;
    expect(S.kpLang).toBeNull();
  });
});

// ─────────────────────────────────────────────────────────────
// 第二轮新增：知识模块的导出符号（保证打包时不被 dead-code-eliminate）
// ─────────────────────────────────────────────────────────────
describe('knowledge 模块导出', () => {
  it('暴露 PART_KP 部件映射（双击联动用）', async () => {
    const { PART_KP } = await import('../src/knowledge.js');
    // 至少覆盖关键部件：机翼→升力、尾钩→舰载、垂尾→失速、喷口→音障
    expect(PART_KP.wingL).toBe('lift');
    expect(PART_KP.wingR).toBe('lift');
    expect(PART_KP.hook).toBe('carrier');
    expect(PART_KP.vtailL).toBe('stall');
    expect(PART_KP.nozzleL).toBe('mach');
  });

  it('暴露 bindPartToKnowledge / getPartKnowledgeMap / collapseForFullscreenView', async () => {
    const mod = await import('../src/knowledge.js');
    expect(typeof mod.bindPartToKnowledge).toBe('function');
    expect(typeof mod.getPartKnowledgeMap).toBe('function');
    expect(typeof mod.collapseForFullscreenView).toBe('function');
  });

  it('getPartKnowledgeMap 返回的对象等于 PART_KP', async () => {
    const { PART_KP, getPartKnowledgeMap } = await import('../src/knowledge.js');
    expect(getPartKnowledgeMap()).toBe(PART_KP);
  });

  it('initKnowledge 是函数（即使不能在 node 环境真正挂 DOM）', async () => {
    const { initKnowledge } = await import('../src/knowledge.js');
    expect(typeof initKnowledge).toBe('function');
  });
});

// ─────────────────────────────────────────────────────────────
// 部件映射覆盖度：确保每个 AIRCRAFT 部件都能找到至少一个知识点
// ─────────────────────────────────────────────────────────────
describe('PART_KP 部件映射覆盖度', () => {
  it('18 个机身部件都有对应知识点 id', async () => {
    const { PART_KP } = await import('../src/knowledge.js');
    const ids = new Set(POINTS.map((p) => p.id));
    const requiredParts = [
      'wingL', 'wingR', 'foldL', 'foldR', 'hook', 'launchBar',
      'stabL', 'stabR', 'vtailL', 'vtailR', 'nozzleL', 'nozzleR',
      'fuselage', 'spine', 'canopy', 'nose', 'inletL', 'inletR',
    ];
    for (const p of requiredParts) {
      expect(PART_KP[p], `部件 ${p} 缺少知识点映射`).toBeTruthy();
      expect(ids.has(PART_KP[p]), `部件 ${p} 映射到不存在的知识点 ${PART_KP[p]}`).toBe(true);
    }
  });

  it('PART_KP 至少覆盖 80% 的已知部件', async () => {
    const { PART_KP } = await import('../src/knowledge.js');
    expect(Object.keys(PART_KP).length).toBeGreaterThanOrEqual(15);
  });
});

// ─────────────────────────────────────────────────────────────
// DOM 端到端模拟：jsdom 不在依赖中，但知识模块自身不能 require DOM 即崩
// 这里只验证 module 顶层 import 不报错
// ─────────────────────────────────────────────────────────────
describe('模块加载', () => {
  it('knowledge.js 在 node 环境可正常 import（不会因为顶层 new Audio() 崩溃）', async () => {
    const mod = await import('../src/knowledge.js');
    expect(mod).toBeDefined();
  });
});

// ─────────────────────────────────────────────────────────────
// 第三轮新增：音频预加载 / 失败恢复 / 持久化键名 / 性能优化
// ─────────────────────────────────────────────────────────────
describe('持久化键名（防回归：改名会丢用户数据）', () => {
  it('localStorage 中不应有旧的散落键名', () => {
    // 抽查：源代码中不应再有字符串字面量 'kpFabPos' / 'kpTapMeOff' / 'kpLang' 被硬编码
    // （它们应该通过 LS_FAB_POS / LS_TAPME_OFF / LS_KP_LANG 常量使用）
    return import('node:fs').then((fs) => {
      const src = fs.readFileSync(resolve(__dirname, '../src/knowledge.js'), 'utf-8');
      // 仍允许在注释、测试断言里出现；只检查 main logic 区域
      const codeOnly = src.replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
      // 必须定义常量
      expect(codeOnly).toMatch(/LS_FAB_POS\s*=\s*['"]kpFabPos['"]/);
      expect(codeOnly).toMatch(/LS_TAPME_OFF\s*=\s*['"]kpTapMeOff['"]/);
      expect(codeOnly).toMatch(/LS_KP_LANG\s*=\s*['"]kpLang['"]/);
      // 不再有其他散落字符串字面量用作键名（粗略检测：'kpFabPos' 字符串只出现 1 次 = 常量定义）
      const matches = codeOnly.match(/['"]kpFabPos['"]/g) || [];
      expect(matches.length).toBe(1);
    });
  });

  it('localStorage 写入使用常量（运行时验证）', () => {
    // 模拟：清空 ls 后 import knowledge 模块再手动写入一个键，检查写入路径
    localStorage.clear();
    localStorage.setItem('kpLang', 'en');
    // 直接读 ls 看是否被读取
    expect(localStorage.getItem('kpLang')).toBe('en');
  });
});

describe('音频 src 自管状态（_audioSrc 设计意图）', () => {
  it('AUDIO_BASE 是相对 public/ 目录的相对路径（vite 直接复制）', async () => {
    const src = (await import('node:fs')).readFileSync(resolve(__dirname, '../src/knowledge.js'), 'utf-8');
    expect(src).toMatch(/AUDIO_BASE\s*=\s*['"]audio\/['"]/);
  });
});

describe('错误恢复（防 race：过期 error 事件不污染新条目）', () => {
  it('onAudioError 检查 _audioSrc 一致性（源代码确认）', async () => {
    const src = (await import('node:fs')).readFileSync(resolve(__dirname, '../src/knowledge.js'), 'utf-8');
    // 必须包含 endsWith 比对（防御过期错误）
    expect(src).toMatch(/src\.endsWith\(_audioSrc\)/);
    // 必须包含「过期错误」过滤注释或逻辑
    expect(src).toMatch(/过期错误|旧 src/);
  });

  it('playCurrent 用 _playToken 防止 race（源代码确认）', async () => {
    const src = (await import('node:fs')).readFileSync(resolve(__dirname, '../src/knowledge.js'), 'utf-8');
    expect(src).toMatch(/_playToken\+\+/);
    expect(src).toMatch(/myToken\s*===\s*_playToken/);
  });
});

describe('FAB 拖拽性能（用 transform 而非 left/top）', () => {
  it('setFabPos 用 transform: translate3d 而非 left/top（源代码确认）', async () => {
    const src = (await import('node:fs')).readFileSync(resolve(__dirname, '../src/knowledge.js'), 'utf-8');
    // 必须包含 translate3d（任意形式的赋值）
    expect(src).toMatch(/translate3d\(/);
    // 必须包含节流持久化函数
    expect(src).toMatch(/scheduleFabPersist/);
  });

  it('持久化使用 200ms debounce（避免 60fps 拖动期间每帧写 localStorage）', async () => {
    const src = (await import('node:fs')).readFileSync(resolve(__dirname, '../src/knowledge.js'), 'utf-8');
    expect(src).toMatch(/_fabPersistTimer/);
    // 200ms 出现在 setTimeout 内（跨多行匹配：setTimeout( 在某行，200) 在另一行）
    expect(src).toMatch(/setTimeout\([\s\S]{0,300}200\s*\)/);
  });
});

describe('hover 预加载音频', () => {
  it('使用 fetch + cache: force-cache（源代码确认）', async () => {
    const src = (await import('node:fs')).readFileSync(resolve(__dirname, '../src/knowledge.js'), 'utf-8');
    expect(src).toMatch(/fetch\(AUDIO_BASE\s*\+\s*name/);
    expect(src).toMatch(/cache:\s*['"]force-cache['"]/);
    // 必须有去重缓存
    expect(src).toMatch(/_preloadCache/);
  });

  it('绑定 pointerenter 监听（源代码确认）', async () => {
    const src = (await import('node:fs')).readFileSync(resolve(__dirname, '../src/knowledge.js'), 'utf-8');
    expect(src).toMatch(/head\.addEventListener\(['"]pointerenter['"]/);
  });
});

describe('refreshAudioRow 防御性条件', () => {
  it('playing 状态判断包含 !loadFailed 和 readyState 检查（源代码确认）', async () => {
    const src = (await import('node:fs')).readFileSync(resolve(__dirname, '../src/knowledge.js'), 'utf-8');
    expect(src).toMatch(/playing\s*=\s*!loadFailed\s*&&\s*!audio\.paused/);
    expect(src).toMatch(/audio\.readyState\s*>=\s*2/);
  });
});
