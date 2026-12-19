
/* ============ 界面逻辑 ============ */
(function () {
  'use strict';
  var core = globalThis.VanityCore;
  var $ = function (id) { return document.getElementById(id); };

  var el = {
    target: $('target'), inputWrap: $('inputWrap'), hint: $('targetHint'),
    chips: $('chips'), modeSeg: $('modeSeg'), keyMode: $('keyMode'),
    fmtRow: $('fmtRow'), keyFmt: $('keyFmt'),
    diffText: $('diffText'), diffBars: $('diffBars'),
    expText: $('expText'), etaEst: $('etaEst'), speedEst: $('speedEst'), threads: $('threads'),
    cpuInfo: $('cpuInfo'), gpuInfo: $('gpuInfo'), gpuCell: $('gpuCell'), cpuCell: $('cpuCell'),
    startBtn: $('startBtn'), pauseBtn: $('pauseBtn'), stopBtn: $('stopBtn'),
    stage: $('stage'), statusText: $('statusText'), timerText: $('timerText'),
    slot: $('slot'), slotWrap: $('slotWrap'), slotSub: $('slotSub'),
    progBar: $('progBar'), progLab: $('progLab'), progPct: $('progPct'),
    sAttempts: $('sAttempts'), sSpeed: $('sSpeed'), sEta: $('sEta'),
    liveView: $('liveView'), resultView: $('resultView'),
    resAddr: $('resAddr'), resMeta: $('resMeta'),
    resMn: $('resMn'), resMnWrap: $('resMnWrap'), resKey: $('resKey'), resKeyWrap: $('resKeyWrap'),
    resKeyLabel: $('resKeyLabel'), resHeroSub: $('resHeroSub'), keyAlt: $('keyAlt'), keyAltLab: $('keyAltLab'), copyAlt: $('copyAlt'),
    copyAddr: $('copyAddr'), copyMn: $('copyMn'), copyKey: $('copyKey'),
    verifyBtn: $('verifyBtn'), saveBtn: $('saveBtn'), againBtn: $('againBtn'), verifyMsg: $('verifyMsg'),
    histList: $('histList'), histCount: $('histCount'),
    stBody: $('stBody'), stRate: $('stRate'), stream: $('stream'),
    infoPop: $('infoPop'), infoBtn: $('infoBtn'), infoClose: $('infoClose'), infoBody: $('infoBody'), disBtn: $('disBtn'),
    langSw: $('langSw'), pillCheck: $('pillCheck'), pillEngine: $('pillEngine'), pillEngineTxt: $('pillEngineTxt'),
    toast: $('toast')
  };

  var hc = Math.max(2, Math.min(16, navigator.hardwareConcurrency || 4));

  /* ================= 语言 ================= */
  var I18N = {
    zh: {
      'app.sub': 'æternity 靓号工坊',
      'app.by': 'by',
      'hero.eyebrow': 'æternity · 靓号地址工作室',
      'hero.a': '给你的 æternity 地址',
      'hero.b': '挑一个好记的尾号',
      'hero.lede': '输入 888 这样的尾号，浏览器会用本机 CPU 的全部线程并行生成密钥；命中后立刻给出 ak_ 地址，以及私钥（sk_ / HEX）或 12 词助记词。全程离线计算，不联网、不上传、不写入存储。',
      'pill.offline': '完全离线',
      'pill.checking': '自检中',
      'pill.ok': '算法自检通过',
      'pill.bad': '自检异常',
      'pill.engine': '{n} 线程',
      'pill.info': '说明 / 记录',
      'tip.offline': '不会发出任何网络请求',
      'tip.engine': '并行计算的线程数',
      'tip.check.wait': '正在用已知向量校验地址推导',
      'tip.check.ok': '助记词与私钥两条推导链均已对照 aepp-sdk 校验通过',
      'tip.check.bad': '自检未通过，请刷新页面',
      'cfg.title': '密钥类型',
      'key.secret.t': '私钥 sk_ / HEX',
      'key.secret.d': '32 字节随机种子，可导出 sk_ 或 HEX',
      'key.secret.b': '快 30×',
      'key.mn.t': '助记词 12 词',
      'key.mn.d': "BIP39 · m/44'/457'/0'/0'/0' · 兼容全部钱包",
      'key.mn.b': '兼容优先',
      'fmt.label': '私钥格式',
      'target.label': '目标尾号',
      'target.case': '区分大小写',
      'hint.ok': 'base58 共 58 个字符（不含 0 O I l）',
      'hint.bad': '地址不含 0 O I l，已自动忽略这些字符',
      'chip.random': '🎲 随机',
      'mode.suffix': '尾号匹配',
      'mode.any': '任意位置',
      'diff.label': '难度',
      'diff.short': '尾号',
      'diff.any': '任意',
      'diff.0': '—', 'diff.1': '极易', 'diff.2': '简单', 'diff.3': '中等', 'diff.4': '困难', 'diff.5': '极难',
      'diff.fmt': '{name} · {n} 位',
      'stat.exp': '期望尝试',
      'stat.eta': '预计耗时',
      'stat.speed': '本机速度',
      'stat.measuring': '测算中…',
      'stat.rate': '≈ {r}',
      'eng.threads': '线程',
      'cpu.cores': '{n} 核',
      'cpu.tip.mn': '助记词模式每次尝试都要做 2048 轮 PBKDF2，浏览器把这一步放在同一条线程上排队，再加线程也不会更快；线程数仍按你的设置开。',
      'cpu.tip.sec': '私钥模式把 ed25519 点乘分给每个逻辑核心并行，{n} 条线程同时寻号。',
      'cpu.tip.now': '当前按 {n} 线程运行。',
      'gpu.detecting': '检测中',
      'gpu.avail': '不参与',
      'gpu.none': '不参与',
      'gpu.tip': 'Ed25519 需要 256 位大整数模乘，着色器只有 32 位整数、结果还要回读，实际不如多线程 CPU，因此本工具不使用 GPU。',
      'opt.threads': '{n} 线程',
      'opt.rec': ' ★',
      'btn.start': '开始寻号',
      'btn.again': '再找一个',
      'btn.verify': '校验地址',
      'btn.save': '保存为文本',
      'foot.note': '密钥由浏览器本地密码学 API 生成，全程不联网、不上传、不写入存储。',
      'foot.short': '本地生成 · 不联网 · 不上传 · 不存储',
      'plate.addr': '地址 · address',
      'foot.a': '= Base58Check(Ed25519 公钥)',
      'foot.b': '= Base58Check(32 字节种子)，可另存为 64 位 HEX',
      'foot.c': '全程本地计算，不上传、不写入存储',
      'foot.d': '仅供学习交流 · 非官方项目',
      'stage.idle': '待机',
      'stage.secret': '生成私钥种子并计算地址…',
      'stage.mn': '生成助记词并派生地址…',
      'stage.resume': '继续计算…',
      'stage.paused': '已暂停',
      'stage.stopped': '已停止',
      'stage.found': '命中，已锁定',
      'slot.idle': '输入想要的尾号，点「开始寻号」',
      'slot.ready': '目标 «{t}» · 准备好就点「开始寻号」',
      'slot.progress': '目标 «{t}» · 已匹配 <b>{k}/{n}</b>',
      'slot.hit': '目标 <b>«{t}»</b> · {a} 次 · {when}',
      'metrics.tries': '已尝试',
      'metrics.speed': '速度',
      'metrics.eta': '预计剩余',
      'ctrl.pause': '暂停',
      'ctrl.resume': '继续',
      'ctrl.stop': '停止',
      'prog.hit': '命中 · 共尝试 {a} 次',
      'prog.run': '已尝试 {a} / 期望 {e}',
      'prog.ok': '✓ 命中',
      'eta.ready': '—',
      'eta.about': '约 {d}',
      'eta.done': '已完成',
      'eta.paused': '已暂停',
      'eta.over': '已超均值',
      'stream.title': '候选流',
      'stream.recent': '最近 {n} 条',
      'stream.live': '运行后实时滚动',
      'stream.s1': '① 随机生成 32 字节种子',
      'stream.s2': '② 推导 Ed25519 公钥',
      'stream.s3': '③ 末位比对目标尾号',
      'stream.hit': '命中',
      'stream.k': '{k}/{n}',
      'res.badge': '命中',
      'res.hero': '命中',
      'res.heroSub': '共 {a} 次尝试 · 用时 {t}',
      'res.copyAddr': '复制地址',
      'res.meta': '{mode} «{x}» · {key}',
      'key.secretSmall': '私钥',
      'key.mnSmall': '助记词',
      'key.sk': '私钥 · sk_',
      'key.hex': '私钥 · HEX（32 字节种子）',
      'key.copy': '复制私钥',
      'key.copyAlt': '复制',
      'key.hint': '同一份 32 字节种子：HEX 是原始字节，sk_ 是它的 Base58Check 编码，两者可互相转换。',
      'mn.title': '助记词 · 12 词（顺序不可打乱）',
      'mn.copy': '复制助记词',
      'verify.ok': '✅ 校验通过：可还原该地址',
      'verify.bad': '❌ 校验失败，请重新生成',
      'danger': '无论是私钥还是助记词，谁拿到谁就能转走资产：请离线抄写保存，不要截图发给任何人。',
      'info.title': '关于 Ædress',
      'info.close': '关闭',
      'info.hist': '本次命中',
      'hist.n': '{n} 个',
      'hist.none': '还没有命中的地址。',
      'hist.copy': '复制',
      'hist.view': '查看',
      'info.p1': '<b>助记词 → 地址</b>：BIP39 12 词 → PBKDF2-HMAC-SHA512（2048 轮）得 64 字节种子 → SLIP-0010 全硬化路径 <span class="mono">m/44\'/457\'/0\'/0\'/0\'</span> 得到 Ed25519 私钥；地址 = <span class="mono">ak_ + Base58(公钥 ‖ sha256d(公钥)[0:4])</span>，与官方 aepp-sdk 逐字符一致。',
      'info.p2': '<b>私钥 → 地址</b>：32 字节随机种子本身就是私钥，<span class="mono">sk_ = Base58Check(seed)</span>；HEX 就是这 32 字节的小写十六进制。两者可以互相转换，速度完全相同。',
      'info.p3': '<b>为什么私钥模式快这么多</b>：私钥模式只做一次椭圆曲线点乘，单核每秒上万次；助记词模式每次尝试都要跑 2048 轮 PBKDF2，慢 30 倍以上，换来的是任何 æternity 钱包都能导入。',
      'info.p4': '<b>隐私</b>：本页没有任何网络请求、没有统计、不写 localStorage / IndexedDB，断网、双击本地文件即可使用。作者 <b>@aeternityfox</b>。',
      'info.p5': '<b>免责声明</b>：本项目仅用于密码学与前端技术的<b>学习、研究与交流</b>，不构成钱包服务、托管服务、投资建议或任何形式的担保。请勿用于洗钱、诈骗、规避监管等任何违法用途。工具按「现状」提供，因使用、误用、设备被入侵或密钥泄露造成的资产损失，作者不承担任何责任；请在充分理解私钥与助记词机制后再使用。<br><b>非官方</b>：本项目与 æternity 基金会无隶属、赞助或授权关系，页内标识为作者自绘字标（衬线体字母 Æ + 品牌渐变），不使用其官方 logo；「æternity」仅用于说明兼容性。',
      'toast.addr': '地址已复制',
      'toast.mn': '助记词已复制',
      'toast.sk': 'sk_ 私钥已复制',
      'toast.hex': 'HEX 私钥已复制',
      'toast.saved': '已保存为文本',
      'toast.copyFail': '复制失败，请手动选择',
      'toast.workerBad': '私钥模式自检异常，建议刷新',
      'dur.sub': '不到 1 秒',
      'dur.s': '{n} 秒',
      'dur.m': '{n} 分钟',
      'dur.h': '{n} 小时',
      'dur.d': '{n} 天',
      'secs': '{n} 秒',
      'file.title': 'æternity 靓号账户',
      'file.addr': '地址',
      'file.sk': '私钥(sk_)',
      'file.hex': '私钥(HEX)',
      'file.mn': '助记词',
      'file.path': "派生路径",
      'file.cond': '条件',
      'file.cost': '耗时',
      'file.gen': '生成',
      'file.warn': '谁拿到这串内容谁就能转走资产，请离线保存。',
      'file.by': '由 Ædress 生成'
    },
    en: {
      'app.sub': 'æternity vanity address studio',
      'app.by': 'by',
      'hero.eyebrow': 'æternity · vanity address studio',
      'hero.a': 'Pick a memorable ending',
      'hero.b': 'for your æternity address',
      'hero.lede': 'Type a suffix like 888 and every CPU thread starts generating keys in parallel. On a hit you get the ak_ address plus a private key (sk_ / HEX) or a 12-word mnemonic — all computed locally, never uploaded or stored.',
      'pill.offline': 'Fully offline',
      'pill.checking': 'Self-testing',
      'pill.ok': 'Self-test passed',
      'pill.bad': 'Self-test failed',
      'pill.engine': '{n} threads',
      'pill.info': 'About / log',
      'tip.offline': 'Sends no network requests at all',
      'tip.engine': 'Number of parallel worker threads',
      'tip.check.wait': 'Verifying the derivation against known vectors',
      'tip.check.ok': 'Both mnemonic and private-key derivations match aepp-sdk',
      'tip.check.bad': 'Self-test failed — please reload',
      'cfg.title': 'Key type',
      'key.secret.t': 'Private key sk_ / HEX',
      'key.secret.d': '32 random bytes, exportable as sk_ or HEX',
      'key.secret.b': '30× faster',
      'key.mn.t': '12-word mnemonic',
      'key.mn.d': "BIP39 · m/44'/457'/0'/0'/0' · works in every wallet",
      'key.mn.b': 'Portable',
      'fmt.label': 'Key format',
      'target.label': 'Target suffix',
      'target.case': 'case-sensitive',
      'hint.ok': 'Base58 has 58 characters (no 0 O I l)',
      'hint.bad': 'Addresses never contain 0 O I l — those were ignored',
      'chip.random': '🎲 Random',
      'mode.suffix': 'Suffix',
      'mode.any': 'Anywhere',
      'diff.label': 'Difficulty',
      'diff.short': 'suffix',
      'diff.any': 'anywhere',
      'diff.0': '—', 'diff.1': 'trivial', 'diff.2': 'easy', 'diff.3': 'medium', 'diff.4': 'hard', 'diff.5': 'insane',
      'diff.fmt': '{name} · {n} chars',
      'stat.exp': 'Expected tries',
      'stat.eta': 'Est. time',
      'stat.speed': 'Local speed',
      'stat.measuring': 'measuring…',
      'stat.rate': '≈ {r}',
      'eng.threads': 'threads',
      'cpu.cores': '{n} cores',
      'cpu.tip.mn': 'Mnemonic mode runs 2048 PBKDF2 rounds per attempt, serialised per thread — extra threads will not help. Workers still follow your setting.',
      'cpu.tip.sec': 'Private-key mode spreads ed25519 scalar multiplication across every logical core: {n} workers in parallel.',
      'cpu.tip.now': 'Currently running {n} threads.',
      'gpu.detecting': 'detecting',
      'gpu.avail': 'off',
      'gpu.none': 'unused',
      'gpu.tip': 'Ed25519 needs 256-bit modular multiplication; shaders only have 32-bit integers and results must be read back, so multi-threaded CPU wins. GPU is not used.',
      'opt.threads': '{n} threads',
      'opt.rec': ' ★',
      'btn.start': 'Start searching',
      'btn.again': 'Find another',
      'btn.verify': 'Verify',
      'btn.save': 'Save as .txt',
      'foot.note': 'Keys are generated locally by the browser crypto API — no network, no upload, no storage.',
      'foot.short': 'Local only · no network · no upload · no storage',
      'plate.addr': 'address',
      'foot.a': '= Base58Check(Ed25519 pubkey)',
      'foot.b': '= Base58Check(32-byte seed), exportable as 64-char HEX',
      'foot.c': 'computed locally — no upload, no storage',
      'foot.d': 'for learning only · unofficial project',
      'stage.idle': 'Idle',
      'stage.secret': 'Creating a seed and deriving the address…',
      'stage.mn': 'Creating a mnemonic and deriving the address…',
      'stage.resume': 'Resuming…',
      'stage.paused': 'Paused',
      'stage.stopped': 'Stopped',
      'stage.found': 'Match found — locked',
      'slot.idle': 'Type the suffix you want, then hit Start',
      'slot.ready': 'Target «{t}» · ready when you are',
      'slot.progress': 'Target «{t}» · matched <b>{k}/{n}</b>',
      'slot.hit': 'Target <b>«{t}»</b> · {a} tries · {when}',
      'metrics.tries': 'Tries',
      'metrics.speed': 'Speed',
      'metrics.eta': 'ETA',
      'ctrl.pause': 'Pause',
      'ctrl.resume': 'Resume',
      'ctrl.stop': 'Stop',
      'prog.hit': 'Found · {a} tries',
      'prog.run': '{a} tried / {e} expected',
      'prog.ok': '✓ found',
      'eta.ready': '—',
      'eta.about': '~{d}',
      'eta.done': 'done',
      'eta.paused': 'paused',
      'eta.over': 'past average',
      'stream.title': 'Candidates',
      'stream.recent': 'last {n}',
      'stream.live': 'live while running',
      'stream.s1': '① 32 random bytes',
      'stream.s2': '② Ed25519 public key',
      'stream.s3': '③ compare the tail',
      'stream.hit': 'HIT',
      'stream.k': '{k}/{n}',
      'res.badge': 'match',
      'res.hero': 'Match found',
      'res.heroSub': '{a} tries · {t}',
      'res.copyAddr': 'Copy address',
      'res.meta': '{mode} «{x}» · {key}',
      'key.secretSmall': 'private key',
      'key.mnSmall': 'mnemonic',
      'key.sk': 'Private key · sk_',
      'key.hex': 'Private key · HEX (32-byte seed)',
      'key.copy': 'Copy key',
      'key.copyAlt': 'Copy',
      'key.hint': 'Same 32-byte seed: HEX is the raw bytes, sk_ is its Base58Check form. They convert into each other.',
      'mn.title': 'Mnemonic · 12 words (keep the order)',
      'mn.copy': 'Copy phrase',
      'verify.ok': '✅ Verified — it recovers this address',
      'verify.bad': '❌ Verification failed — generate again',
      'danger': 'Whoever holds this key or phrase owns the funds: write it down offline and never send a screenshot to anyone.',
      'info.title': 'About Ædress',
      'info.close': 'Close',
      'info.hist': 'This session',
      'hist.n': '{n}',
      'hist.none': 'No matches yet.',
      'hist.copy': 'Copy',
      'hist.view': 'View',
      'info.p1': '<b>Mnemonic → address</b>: BIP39 12 words → PBKDF2-HMAC-SHA512 (2048 rounds) → 64-byte seed → SLIP-0010 hardened path <span class="mono">m/44\'/457\'/0\'/0\'/0\'</span> → Ed25519 key; address = <span class="mono">ak_ + Base58(pubkey ‖ sha256d(pubkey)[0:4])</span>, character-for-character identical to aepp-sdk.',
      'info.p2': '<b>Private key → address</b>: the 32 random bytes are the key, <span class="mono">sk_ = Base58Check(seed)</span>; HEX is just those bytes. Both formats convert into each other at identical speed.',
      'info.p3': '<b>Why private-key mode is so much faster</b>: one scalar multiplication per attempt (tens of thousands per core per second). Mnemonic mode adds 2048 PBKDF2 rounds — 30×+ slower, in exchange for importing into any æternity wallet.',
      'info.p4': '<b>Privacy</b>: no network requests, no analytics, no localStorage / IndexedDB. Works offline, straight from a double-clicked file. Made by <b>@aeternityfox</b>.',
      'info.p5': '<b>Disclaimer</b>: this project is provided for <b>learning, research and discussion</b> of cryptography and front-end engineering only. It is not a wallet service, a custody service, investment advice, or any kind of warranty. Do not use it for money laundering, fraud, sanctions evasion or any other illegal purpose. The tool is provided “as is”; the author accepts no liability for any loss of funds caused by use, misuse, a compromised device or a leaked key.<br><b>Not affiliated</b> — this project has no affiliation with, sponsorship from or endorsement by the æternity Foundation. The identity here is a plain wordmark (the Latin letter Æ in a serif face, filled with the project’s own gradient), not their logo; “æternity” is used only to describe compatibility.',
      'toast.addr': 'Address copied',
      'toast.mn': 'Mnemonic copied',
      'toast.sk': 'sk_ key copied',
      'toast.hex': 'HEX key copied',
      'toast.saved': 'Saved as text file',
      'toast.copyFail': 'Copy failed — select it manually',
      'toast.workerBad': 'Private-key self-test failed — reload the page',
      'dur.sub': 'under 1s',
      'dur.s': '{n}s',
      'dur.m': '{n} min',
      'dur.h': '{n} h',
      'dur.d': '{n} d',
      'secs': '{n}s',
      'file.title': 'æternity vanity account',
      'file.addr': 'Address',
      'file.sk': 'Private key (sk_)',
      'file.hex': 'Private key (HEX)',
      'file.mn': 'Mnemonic',
      'file.path': 'Derivation path',
      'file.cond': 'Condition',
      'file.cost': 'Work',
      'file.gen': 'Generated',
      'file.warn': 'Anyone holding this content owns the funds. Keep it offline.',
      'file.by': 'Generated by Ædress — github.com/aeternityfox'
    }
  };

  var L = 'zh';
  function T(k, o) {
    var d = I18N[L] || I18N.zh;
    var s = d[k];
    if (s === undefined) s = I18N.zh[k];
    if (s === undefined) s = k;
    if (o) for (var p in o) s = s.split('{' + p + '}').join(o[p]);
    return s;
  }

  var S = {
    keyMode: 'mnemonic',
    keyFmt: 'sk',
    target: '',
    mode: 'suffix',
    expected: 0,
    speed: 0,
    threads: Math.min(hc, 12),
    conc: 0,
    running: false, paused: false, found: null,
    results: [], stats: [], workers: [], inlineJobs: [],
    baseAttempts: 0, elapsedBase: 0, startedAt: 0,
    lastCand: '', watchdog: 0,
    cands: [], candVer: 0,
    lang: 'zh'
  };
  globalThis.__vanity = S;

  /* ---------- 格式化 ---------- */
  function fmtInt(n) { return (n || 0).toLocaleString('en-US'); }
  function fmtRate(v) {
    if (!v || v < 1) return '—';
    if (v >= 1000) return (v / 1000).toFixed(v >= 10000 ? 0 : 1) + 'k/s';
    return Math.round(v) + '/s';
  }
  function fmtDur(ms) {
    var s = Math.max(0, Math.round(ms / 1000));
    var h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), ss = s % 60;
    var p = function (v) { return v < 10 ? '0' + v : '' + v; };
    return h > 0 ? h + ':' + p(m) + ':' + p(ss) : p(m) + ':' + p(ss);
  }
  function fmtShort(ms) {
    var s = ms / 1000;
    if (s < 1) return T('dur.sub');
    if (s < 60) return T('dur.s', { n: Math.round(s) });
    if (s < 3600) return T('dur.m', { n: Math.round(s / 60) });
    if (s < 86400) return T('dur.h', { n: (s / 3600).toFixed(1) });
    return T('dur.d', { n: (s / 86400).toFixed(1) });
  }

  function toast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.toast.classList.remove('show'); }, 1900);
  }

  /* ---------- 目标输入 ---------- */
  var B58 = core.ALPHABET;
  function cleanTarget() {
    return el.target.value.replace(/[^0-9A-Za-z]/g, '').replace(/[0OIl]/g, '');
  }
  function expectFor(n) {
    if (!n) return 0;
    return S.mode === 'any' ? Math.pow(58, n) / 51 : Math.pow(58, n);
  }
  function diffRank(n) {
    if (!n) return 0;
    return Math.min(5, Math.max(1, n));
  }
  function diffLabel(n) {
    if (!n) return '—';
    return T('diff.fmt', { name: T('diff.' + diffRank(n)), n: n });
  }

  function readTarget() {
    var raw = el.target.value;
    var v = cleanTarget();
    el.target.value = v;
    var bad = raw.replace(/[0OIl]/g, '') !== raw;
    el.hint.className = 'hint' + (bad ? ' bad' : '');
    el.hint.textContent = bad ? T('hint.bad') : T('hint.ok');

    S.target = v;
    S.expected = expectFor(v.length);
    el.expText.textContent = v ? '≈ ' + fmtInt(Math.round(S.expected)) : '—';
    el.diffText.textContent = diffLabel(v.length);
    var r = diffRank(v.length);
    var bars = el.diffBars.children;
    for (var i = 0; i < bars.length; i++) bars[i].className = i < r ? 'on' : '';
    el.startBtn.disabled = !v || S.running;
    updateEta();
    if (!S.running) idleSub();
  }

  function idleSub() {
    if (S.found) return;
    el.slotSub.innerHTML = S.target
      ? T('slot.ready', { t: S.target })
      : T('slot.idle');
  }

  /* ---------- 速度测算 ---------- */
  var measuring = false, remeasureTimer = 0;
  function measureLater() {
    clearTimeout(remeasureTimer);
    remeasureTimer = setTimeout(function () { if (!S.running) measureSpeed(); }, 1200);
  }
  function paintSpeed() {
    if (measuring) { el.speedEst.textContent = T('stat.measuring'); return; }
    el.speedEst.textContent = S.speed ? T('stat.rate', { r: fmtRate(S.speed) }) : '—';
  }
  async function measureSpeed() {
    if (measuring) return;
    measuring = true;
    paintSpeed();
    try {
      var per, n, i, t0, rep, best;
      if (S.keyMode === 'secret') {
        var seed = new Uint8Array(32);
        for (i = 0; i < 40; i++) { crypto.getRandomValues(seed); core.addressFromSeed(seed); }  /* 预热 JIT 与预计算表 */
        best = 1e9;
        for (rep = 0; rep < 3; rep++) {
          t0 = performance.now();
          for (i = 0; i < 120; i++) { crypto.getRandomValues(seed); core.addressFromSeed(seed); }
          best = Math.min(best, performance.now() - t0);
        }
        per = 120 / (best / 1000);
        /* 单核速率 × 线程数，再乘并发损耗系数（打满 12 核时约 0.33，留少量余量） */
        S.speed = per * S.threads * (S.threads >= hc ? 0.25 : 0.42);
      } else {
        for (i = 0; i < 8; i++) await core.deriveAsync(core.randomMnemonic(), 'auto');   /* 预热 WebCrypto */
        best = 1e9;
        for (rep = 0; rep < 3; rep++) {
          t0 = performance.now();
          for (i = 0; i < 10; i++) await core.deriveAsync(core.randomMnemonic(), 'auto');
          best = Math.min(best, performance.now() - t0);
        }
        per = 10 / (best / 1000);
        S.speed = per * 0.85;             /* 多 worker 可在浏览器密码学线程池并行，但仍受调度损耗，取保守系数 */
      }
    } catch (e) {
      S.speed = 0;
    }
    measuring = false;
    paintSpeed();
    updateEta();
  }
  function paintEngine() {
    el.cpuInfo.textContent = T('cpu.cores', { n: hc });
    el.cpuCell.title = (S.keyMode === 'mnemonic' ? T('cpu.tip.mn') : T('cpu.tip.sec', { n: S.threads }))
      + '\n' + T('cpu.tip.now', { n: S.threads });
  }

  function updateEta() {
    if (!S.expected || !S.speed) { el.etaEst.textContent = T('eta.ready'); return; }
    el.etaEst.textContent = T('eta.about', { d: fmtShort((S.expected / S.speed) * 1000) });
  }

  /* ---------- 舞台 ---------- */
  function setStage(state) {
    el.stage.classList.toggle('run', state === 'run');
    el.stage.classList.toggle('found', state === 'found');
  }

  var curStatus = 'stage.idle';
  function setStatus(k) { curStatus = k; el.statusText.textContent = T(k); }
  var pauseKey = 'ctrl.pause';
  function setPauseLabel(k) { pauseKey = k; el.pauseBtn.textContent = T(k); }

  var slotSpans = null, spinTimer = 0;
  function startSpin() {
    if (spinTimer) return;
    spinTimer = setInterval(function () {
      if (!slotSpans || !slotSpans.length) return;
      var k = Math.min(Math.max(S.target.length, 2) + 2, 8);
      for (var i = slotSpans.length - 1; i >= Math.max(0, slotSpans.length - k); i--) {
        var sp = slotSpans[i];
        if (sp.className === 'hit') continue;
        sp.textContent = B58[(Math.random() * 58) | 0];
      }
    }, 58);
  }
  function stopSpin() { if (spinTimer) { clearInterval(spinTimer); spinTimer = 0; } }

  function matchedTail(address) {
    var t = S.target, k = 0;
    for (var i = 1; i <= t.length; i++) {
      if (address[address.length - i] === t[t.length - i]) k = i; else break;
    }
    return k;
  }

  /* ---------- 候选流 ---------- */
  var stRows = [], stIdle = null;
  function buildStream() {
    if (!el.stBody) return;
    el.stBody.textContent = '';
    stRows = [];
    stIdle = document.createElement('div');
    stIdle.className = 'st-idle';
    el.stBody.appendChild(stIdle);
    for (var i = 0; i < 9; i++) {
      var row = document.createElement('div');
      row.className = 'st-row';
      var ad = document.createElement('span');
      ad.className = 'ad mono';
      var rc = document.createElement('span');
      rc.className = 'rc';
      row.appendChild(ad); row.appendChild(rc);
      el.stBody.appendChild(row);
      stRows.push({ row: row, ad: ad, rc: rc });
    }
  }

  function shortAddr(c) {
    var a = c.addr, k = Math.min(c.k || 0, a.length);
    var frag = document.createDocumentFragment();
    var head = document.createElement('span');
    head.textContent = a.slice(0, 9) + '…';
    frag.appendChild(head);
    var tail = a.slice(-9);
    var cut = tail.length - Math.min(k, tail.length);
    if (cut > 0) {
      var pre = document.createElement('span');
      pre.textContent = tail.slice(0, cut);
      frag.appendChild(pre);
    }
    if (k > 0) {
      var hi = document.createElement('span');
      hi.className = 'hit';
      hi.textContent = a.slice(-k);
      frag.appendChild(hi);
    }
    return frag;
  }

  function paintStream() {
    if (!stRows.length) return;
    var idle = !S.cands.length;
    if (stIdle) {
      stIdle.hidden = !idle;
      if (idle) {
        stIdle.innerHTML = [[T('stream.s1'), '32B'], [T('stream.s2'), 'Ed25519'], [T('stream.s3'), 'base58']]
          .map(function (p) { return '<div>' + p[0] + ' <b>' + p[1] + '</b></div>'; }).join('');
      }
    }
    for (var i = 0; i < stRows.length; i++) {
      var c = S.cands[i], r = stRows[i];
      r.row.hidden = idle;
      if (!c) {
        r.ad.textContent = '';
        r.rc.textContent = '';
        r.row.className = 'st-row';
        continue;
      }
      r.ad.textContent = '';
      r.ad.appendChild(shortAddr(c));
      r.rc.textContent = c.found ? T('stream.hit') : (c.k ? T('stream.k', { k: c.k, n: S.target.length }) : '');
      r.row.className = 'st-row' + (c.found ? ' lock' : (c.k ? ' on' : ''));
    }
    if (el.stRate) el.stRate.textContent = S.cands.length ? T('stream.recent', { n: S.cands.length }) : T('stream.live');
  }

  function paintSlot(address, state) {
    if (!address) {
      el.slot.textContent = '';
      var a = document.createElement('span'); a.textContent = 'ak_';
      var b = document.createElement('span'); b.textContent = new Array(52).join('?');
      el.slot.appendChild(a); el.slot.appendChild(b);
      slotSpans = null;
      return;
    }
    var t = S.target || '';
    var hitFrom = address.length, hitTo = address.length;

    if (state === 'found') {
      if (S.mode === 'any') {
        hitFrom = address.indexOf(t);
        if (hitFrom < 0) hitFrom = address.length;
        hitTo = hitFrom + t.length;
      } else {
        hitFrom = address.length - t.length;
      }
    } else {
      var k = matchedTail(address);
      if (S.mode === 'any') {
        var pos = t ? address.indexOf(t) : -1;
        if (pos >= 0) { hitFrom = pos; hitTo = pos + t.length; }
        else { hitFrom = address.length - k; }
      } else {
        hitFrom = address.length - k;
      }
    }

    var frag = document.createDocumentFragment();
    slotSpans = [];
    for (var j = 0; j < address.length; j++) {
      var sp = document.createElement('span');
      sp.textContent = address[j];
      if (j >= hitFrom && j < hitTo) sp.className = state === 'found' ? 'lock' : 'hit';
      slotSpans.push(sp);
      frag.appendChild(sp);
    }
    el.slot.textContent = '';
    el.slot.appendChild(frag);

    if (state === 'candidate' || state === 'found') {
      var kk = state === 'found' ? (S.target || '').length : matchedTail(address);
      if (!S.cands.length || S.cands[0].addr !== address) {
        S.cands.unshift({ addr: address, k: kk, found: state === 'found' });
        if (S.cands.length > 9) S.cands.pop();
        S.candVer++;
      }
    }
  }

  function paintSub(address, state) {
    if (!S.target) { el.slotSub.textContent = ''; return; }
    if (state === 'found') {
      var r = S.results[0];
      var secs = (r ? r.elapsed : 0) / 1000;
      var when = secs < 9.95 ? T('secs', { n: secs.toFixed(1) }) : fmtDur((r ? r.elapsed : 0));
      el.slotSub.innerHTML = T('slot.hit', { t: S.target, a: fmtInt((r ? r.attempts : 0)), when: when });
      return;
    }
    var k = address ? matchedTail(address) : 0;
    el.slotSub.innerHTML = T('slot.progress', { t: S.target, k: k, n: S.target.length });
  }

  /* ---------- 引擎 ---------- */
  var _workerUrl = null;
  function workerUrl() {
    if (_workerUrl) return _workerUrl;
    var coreSrc = $('vanity-core').textContent;
    var workerSrc = $('worker-src').textContent;
    var blob = new Blob([coreSrc, '\n;\n', workerSrc], { type: 'application/javascript' });
    _workerUrl = URL.createObjectURL(blob);
    return _workerUrl;
  }

  function totals() {
    var a = 0, sp = 0;
    for (var i = 0; i < S.stats.length; i++) { a += S.stats[i].attempts || 0; sp += S.stats[i].speed || 0; }
    return { attempts: a, speed: sp };
  }

  function bindWorker(w, idx) {
    w.onmessage = function (ev) {
      var m = ev.data || {};
      if (m.type === 'ready') {
        if (m.keyMode === 'secret' && m.mode && m.mode.secret === false) toast(T('toast.workerBad'));
      } else if (m.type === 'progress') {
        S.stats[idx].attempts = m.attempts;
        S.stats[idx].speed = m.speed;
      } else if (m.type === 'candidate') {
        if (!S.running || S.found) return;
        S.lastCand = m.address;
        paintSlot(m.address, 'candidate');
        paintSub(m.address, 'candidate');
      } else if (m.type === 'found') {
        onFound(m.result);
      } else if (m.type === 'fatal') {
        S.stats[idx].dead = true;
      }
    };
    w.onerror = function () { S.stats[idx].dead = true; };
  }

  function launchInline(n) {
    S.stats = [{ attempts: 0, speed: 0 }];
    var counts = [], speeds = [];
    for (var z = 0; z < n; z++) { counts[z] = 0; speeds[z] = 0; }
    function report() {
      var a = 0, sp = 0;
      for (var i = 0; i < n; i++) { a += counts[i]; sp += speeds[i]; }
      S.stats[0].attempts = a;
      S.stats[0].speed = sp;
    }
    for (var k = 0; k < n; k++) {
      (function (idx) {
        var job = core.createSearch({
          target: S.target, mode: S.mode, keyMode: S.keyMode, conc: 1,
          onProgress: function (p) { counts[idx] = p.attempts; speeds[idx] = p.speed; report(); },
          onCandidate: function (address) {
            if (!S.running || S.found) return;
            paintSlot(address, 'candidate');
            paintSub(address, 'candidate');
          }
        });
        S.inlineJobs.push(job);
        job.done.then(function (res) { if (res && S.running && !S.found) onFound(res); });
      })(k);
    }
  }

  function stopWorkers() {
    clearTimeout(S.watchdog);
    for (var i = 0; i < S.workers.length; i++) {
      try { S.workers[i].postMessage({ type: 'stop' }); S.workers[i].terminate(); } catch (e) {}
    }
    S.workers = [];
    for (var j = 0; j < S.inlineJobs.length; j++) { try { S.inlineJobs[j].stop(); } catch (e) {} }
    S.inlineJobs = [];
    S.stats = [];
  }

  function freeze() {
    var t = totals();
    S.baseAttempts += t.attempts;
    S.elapsedBase += S.startedAt ? Date.now() - S.startedAt : 0;
    S.startedAt = 0;
    S.running = false;
    stopWorkers();
  }

  function launch() {
    var n = S.threads;
    S.stats = []; S.workers = []; S.inlineJobs = [];
    var url = null;
    try { url = workerUrl(); } catch (e) { url = null; }
    var created = 0;
    if (url) {
      for (var i = 0; i < n; i++) {
        try {
          var w = new Worker(url);
          S.stats[i] = { attempts: 0, speed: 0 };
          bindWorker(w, i);
          w.postMessage({
            type: 'start', target: S.target, mode: S.mode, keyMode: S.keyMode,
            conc: S.conc || (S.keyMode === 'secret' ? 4 : 2), engine: 'auto'
          });
          S.workers.push(w);
          created++;
        } catch (e) {
          S.stats[i] = { attempts: 0, speed: 0, dead: true };
        }
      }
    }
    if (!created) { launchInline(n); return; }
    S.watchdog = setTimeout(function () {
      if (S.running && !S.found && totals().attempts === 0) {
        stopWorkers();
        launchInline(n);
      }
    }, 4000);
  }

  function start() {
    if (S.running) return;
    var v = cleanTarget();
    if (!v) { el.inputWrap.classList.add('invalid'); el.target.focus(); return; }
    el.inputWrap.classList.remove('invalid');

    S.target = v;
    S.expected = expectFor(v.length);
    S.baseAttempts = 0;
    S.elapsedBase = 0;
    S.startedAt = Date.now();
    S.found = null;
    S.lastCand = '';
    S.cands = [];
    S.candVer++;
    S.running = true;
    S.paused = false;

    hideResult();
    setStatus(S.keyMode === 'secret' ? 'stage.secret' : 'stage.mn');
    setPauseLabel('ctrl.pause');
    el.pauseBtn.disabled = false;
    el.stopBtn.disabled = false;
    el.startBtn.disabled = true;
    lockInputs(true);
    setStage('run');
    paintSlot('', 'idle');
    paintSub('', 'idle');
    startSpin();
    launch();
  }

  function lockInputs(lock) {
    el.target.disabled = lock;
    el.threads.disabled = lock;
    var groups = [el.keyMode, el.modeSeg, el.chips];
    for (var g = 0; g < groups.length; g++) {
      var bs = groups[g].querySelectorAll('button');
      for (var i = 0; i < bs.length; i++) bs[i].disabled = lock;
    }
  }

  function onFound(res) {
    if (!S.running) return;
    freeze();
    S.found = res;
    var rec = {
      address: res.address, secretKey: res.secretKey, secretHex: res.secretHex, mnemonic: res.mnemonic,
      keyMode: res.keyMode || S.keyMode,
      attempts: S.baseAttempts, elapsed: S.elapsedBase,
      target: S.target, mode: S.mode
    };
    S.results.unshift(rec);
    stopSpin();
    setStage('found');
    setStatus('stage.found');
    el.pauseBtn.disabled = true;
    el.stopBtn.disabled = true;
    paintSlot(res.address, 'found');
    paintSub(res.address, 'found');
    renderResult(rec);
    renderHistory();
    lockInputs(false);
    el.startBtn.disabled = false;
    celebrate();
  }

  function stopAll() {
    if (!S.running) return;
    freeze();
    S.paused = false;
    stopSpin();
    setStage('idle');
    setStatus('stage.stopped');
    setPauseLabel('ctrl.pause');
    el.pauseBtn.disabled = true;
    el.stopBtn.disabled = true;
    lockInputs(false);
    el.startBtn.disabled = !S.target;
  }

  /* ---------- 结果 ---------- */
  function spanAddr(address, from, to) {
    var frag = document.createDocumentFragment();
    for (var i = 0; i < address.length; i++) {
      var sp = document.createElement('span');
      sp.textContent = address[i];
      if (i >= from && i < to) sp.className = 'hit';
      frag.appendChild(sp);
    }
    return frag;
  }

  function paintKey(r) {
    var sk = r.secretKey || '', hex = r.secretHex || '';
    var isHex = S.keyFmt === 'hex';
    el.resKey.textContent = isHex ? hex : sk;
    el.resKeyLabel.textContent = T(isHex ? 'key.hex' : 'key.sk');
    el.keyAltLab.textContent = isHex ? 'sk_' : 'HEX';
    el.keyAlt.textContent = isHex ? sk : hex;
  }

  function renderResult(r) {
    el.liveView.hidden = true;
    el.resultView.hidden = false;
    var from = r.mode === 'any' ? r.address.indexOf(r.target) : r.address.length - r.target.length;
    if (from < 0) from = r.address.length;
    var to = r.mode === 'any' ? from + r.target.length : r.address.length;
    el.resAddr.textContent = '';
    el.resAddr.appendChild(spanAddr(r.address, from, to));

    el.resHeroSub.textContent = T('res.heroSub', { a: fmtInt(r.attempts), t: fmtDur(r.elapsed) });
    el.resMeta.textContent = T('res.meta', {
      a: fmtInt(r.attempts), t: fmtDur(r.elapsed),
      mode: T(r.mode === 'any' ? 'mode.any' : 'diff.short'), x: r.target,
      key: T(r.keyMode === 'secret' ? 'key.secretSmall' : 'key.mnSmall')
    });

    if (r.keyMode === 'secret') {
      el.resMnWrap.hidden = true;
      el.resKeyWrap.hidden = false;
      paintKey(r);
    } else {
      el.resMnWrap.hidden = false;
      el.resKeyWrap.hidden = true;
      el.resMn.textContent = '';
      (r.mnemonic || '').split(' ').forEach(function (word, i) {
        var li = document.createElement('li');
        li.style.animationDelay = (i * 26) + 'ms';
        var em = document.createElement('em');
        em.textContent = String(i + 1).padStart(2, '0');
        var tx = document.createElement('span');
        tx.textContent = word;
        li.appendChild(em); li.appendChild(tx);
        el.resMn.appendChild(li);
      });
    }

    el.verifyMsg.textContent = '';
    el.verifyMsg.className = 'verify-msg';
    el.copyAddr.classList.remove('done');
    el.copyMn.classList.remove('done');
    el.copyKey.classList.remove('done');
    el.copyAlt.classList.remove('done');
  }

  function hideResult() {
    el.resultView.hidden = true;
    el.liveView.hidden = false;
  }

  function renderHistory() {
    el.histCount.textContent = T('hist.n', { n: S.results.length });
    el.histList.textContent = '';
    if (!S.results.length) {
      var none = document.createElement('div');
      none.className = 'hist-none';
      none.textContent = T('hist.none');
      el.histList.appendChild(none);
      return;
    }
    S.results.forEach(function (r, i) {
      var row = document.createElement('div');
      row.className = 'hist-row';
      var idx = document.createElement('span');
      idx.className = 'idx';
      idx.textContent = String(i + 1).padStart(2, '0');
      var code = document.createElement('code');
      code.className = 'mono';
      var from = r.mode === 'any' ? r.address.indexOf(r.target) : r.address.length - r.target.length;
      if (from < 0) from = r.address.length;
      var to = r.mode === 'any' ? from + r.target.length : r.address.length;
      code.appendChild(spanAddr(r.address, from, to));

      var b1 = document.createElement('button');
      b1.className = 'icon-btn';
      b1.textContent = T('hist.copy');
      b1.onclick = function () { copyText(r.address, T('toast.addr')); };

      var b2 = document.createElement('button');
      b2.className = 'icon-btn';
      b2.textContent = T('hist.view');
      b2.onclick = function () { renderResult(r); };

      row.appendChild(idx); row.appendChild(code); row.appendChild(b1); row.appendChild(b2);
      el.histList.appendChild(row);
    });
  }

  /* ---------- 复制 / 校验 / 保存 ---------- */
  function copyText(text, tip) {
    var done = function () { toast(tip); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallback(text, done); });
    } else fallback(text, done);
  }
  function fallback(text, done) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); done(); } catch (e) { toast(T('toast.copyFail')); }
    document.body.removeChild(ta);
  }

  function current() { return S.results[0] || null; }

  function verify() {
    var r = current();
    if (!r) return;
    var ok = false;
    try {
      if (r.keyMode === 'secret') ok = core.verifySecret(r.secretKey, r.address) && core.verifyHex(r.secretHex, r.address);
      else ok = core.deriveSync(r.mnemonic).address === r.address;
    } catch (e) { ok = false; }
    el.verifyMsg.className = 'verify-msg' + (ok ? '' : ' bad');
    el.verifyMsg.textContent = T(ok ? 'verify.ok' : 'verify.bad');
  }

  function saveText() {
    var r = current();
    if (!r) return;
    var lines = [
      'Ædress — ' + T('file.title'),
      T('file.addr') + ': ' + r.address
    ];
    if (r.keyMode === 'secret') {
      lines.push(T('file.sk') + ': ' + (r.secretKey || ''));
      lines.push(T('file.hex') + ': ' + (r.secretHex || ''));
    } else {
      lines.push(T('file.mn') + ': ' + r.mnemonic);
      lines.push(T('file.path') + ": m/44'/457'/0'/0'/0'");
    }
    lines.push(T('file.cond') + ': ' + T(r.mode === 'any' ? 'mode.any' : 'diff.short') + ' «' + r.target + '»');
    lines.push(T('file.cost') + ': ' + fmtInt(r.attempts) + ' / ' + fmtDur(r.elapsed));
    lines.push(T('file.gen') + ': ' + new Date().toLocaleString(L === 'zh' ? 'zh-CN' : 'en-US') + ' · ' + T('file.by'));
    lines.push('');
    lines.push(T('file.warn'));
    var blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'aeternity-ak-' + r.address.slice(3, 11) + '.txt';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); if (a.parentNode) a.parentNode.removeChild(a); }, 800);
    toast(T('toast.saved'));
  }

  /* ---------- 庆祝动画（独立全屏画布，不受舞台布局影响） ---------- */
  function celebrate() {
    el.stage.classList.add('flash');
    setTimeout(function () { el.stage.classList.remove('flash'); }, 950);
    var cv = document.createElement('canvas');
    cv.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:70';
    document.body.appendChild(cv);
    var ctx = cv.getContext('2d');
    var w = cv.width = Math.round(window.innerWidth), h = cv.height = Math.round(window.innerHeight);
    var rect = el.resultView.getBoundingClientRect();
    var cx = rect.left + rect.width / 2, cy = rect.top + rect.height * 0.34;
    var ps = [];
    for (var i = 0; i < 110; i++) {
      var a = Math.random() * Math.PI * 2, sp = 1.8 + Math.random() * 5.2;
      ps.push({
        x: cx + (Math.random() - 0.5) * rect.width * 0.4, y: cy + (Math.random() - 0.5) * 40,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1.2,
        life: 1, r: 1 + Math.random() * 2.6,
        c: Math.random() < 0.5 ? '53,216,154' : (Math.random() < 0.5 ? '234,59,98' : '255,255,255')
      });
    }
    var t0 = performance.now();
    function frame(now) {
      var dt = Math.min(32, now - t0) / 16.7;
      t0 = now;
      ctx.clearRect(0, 0, w, h);
      var alive = false;
      for (var i = 0; i < ps.length; i++) {
        var p = ps[i];
        if (p.life <= 0) continue;
        alive = true;
        p.x += p.vx * dt; p.y += p.vy * dt;
        p.vy += 0.055 * dt; p.vx *= 0.986; p.vy *= 0.986;
        p.life -= 0.011 * dt;
        ctx.beginPath();
        ctx.fillStyle = 'rgba(' + p.c + ',' + Math.max(0, p.life).toFixed(3) + ')';
        ctx.arc(p.x, p.y, p.r, 0, 6.2832);
        ctx.fill();
      }
      if (alive) requestAnimationFrame(frame);
      else { ctx.clearRect(0, 0, w, h); if (cv.parentNode) cv.parentNode.removeChild(cv); }
    }
    requestAnimationFrame(frame);
  }

  /* ---------- 渲染循环 ---------- */
  function render() {
    var t = totals();
    var elapsed = S.elapsedBase + (S.running && S.startedAt ? Date.now() - S.startedAt : 0);
    var att = S.baseAttempts + t.attempts;
    el.timerText.textContent = fmtDur(elapsed);
    el.sAttempts.textContent = fmtInt(att);

    if (S.running) el.sSpeed.textContent = fmtRate(t.speed);
    else if (att > 0 && elapsed > 150) el.sSpeed.textContent = fmtRate((att / elapsed) * 1000);
    else el.sSpeed.textContent = '—';

    var pct = S.found ? 100 : (S.expected ? (att / S.expected) * 100 : 0);
    el.progBar.classList.toggle('ok', !!S.found);
    el.progBar.style.width = Math.min(100, pct) + '%';
    el.progLab.textContent = S.found
      ? T('prog.hit', { a: fmtInt(att) })
      : T('prog.run', { a: fmtInt(att), e: fmtInt(Math.round(S.expected || 0)) });
    el.progPct.textContent = S.found ? T('prog.ok') : (pct >= 1 ? Math.round(pct) + '%' : pct.toFixed(1) + '%');

    if (S.found) el.sEta.textContent = T('eta.done');
    else if (S.paused) el.sEta.textContent = T('eta.paused');
    else if (S.running && t.speed > 0 && S.expected) {
      var remain = S.expected - att;
      el.sEta.textContent = remain > 0 ? T('stat.rate', { r: fmtDur((remain / t.speed) * 1000) }) : T('eta.over');
    } else el.sEta.textContent = T('eta.ready');

    if (render._ver !== S.candVer) { render._ver = S.candVer; paintStream(); }
  }
  setInterval(render, 130);

  /* ---------- 语言切换 ---------- */
  var checkState = 'wait', gpuState = 'detecting';
  function paintCheck() {
    el.pillCheck.className = 'net' + (checkState === 'ok' ? '' : (checkState === 'wait' ? ' wait' : ' bad'));
    el.pillCheck.innerHTML = '<i class="dot"></i><b>' + T('pill.' + checkState) + '</b>';
    el.pillCheck.title = T('tip.check.' + checkState);
  }
  function paintPill() {
    el.pillEngineTxt.textContent = T('pill.engine', { n: S.threads });
    el.pillEngine.title = T('tip.engine');
  }
  function paintGpu() {
    el.gpuInfo.textContent = T(gpuState === 'avail' ? 'gpu.avail' : 'gpu.none');
    el.gpuCell.title = T('gpu.tip');
  }
  function buildThreadOptions() {
    var opts = [];
    for (var i = 1; i <= hc; i++) {
      opts.push('<option value="' + i + '"' + (i === S.threads ? ' selected' : '') + '>' +
        T('opt.threads', { n: i }) + (i === S.threads ? T('opt.rec') : '') + '</option>');
    }
    el.threads.innerHTML = opts.join('');
  }
  function buildInfo() {
    el.infoBody.innerHTML = ['info.p1', 'info.p2', 'info.p3', 'info.p4', 'info.p5']
      .map(function (k) { return '<p>' + T(k) + '</p>'; }).join('');
  }
  function applyLang(lang) {
    L = lang === 'en' ? 'en' : 'zh';
    S.lang = L;
    document.documentElement.lang = L === 'zh' ? 'zh-CN' : 'en';
    var btns = el.langSw.querySelectorAll('button');
    for (var i = 0; i < btns.length; i++) btns[i].classList.toggle('on', btns[i].dataset.lang === L);

    var nodes = document.querySelectorAll('[data-i18n]');
    for (var n = 0; n < nodes.length; n++) {
      var node = nodes[n], k = node.getAttribute('data-i18n');
      if (node.hasAttribute('data-i18n-ph')) node.placeholder = T(k);
      else node.textContent = T(k);
    }
    /* 静态块的 title */
    var off = el.pillCheck.parentNode.querySelector('.net');
    if (off) off.title = T('tip.offline');

    buildThreadOptions();
    paintPill();
    paintCheck();
    paintGpu();
    paintEngine();
    buildInfo();
    setStatus(curStatus);
    setPauseLabel(pauseKey);
    paintSpeed();
    readTarget();
    renderHistory();
    paintStream();
    updateEta();
    if (S.found && current()) renderResult(current());
    render._ver = -1;
  }

  /* ---------- 绑定 ---------- */
  function init() {
    L = (function () {
      var m = /[?&]lang=(zh|en)/.exec(location.search);
      if (m) return m[1];
      return 'zh';
    })();

    buildThreadOptions();
    paintPill();
    paintEngine();
    paintGpu();
    paintCheck();

    el.langSw.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      applyLang(b.dataset.lang);
    });

    el.threads.addEventListener('change', function () {
      S.threads = Number(el.threads.value) || 1;
      paintPill();
      paintEngine();
      buildThreadOptions();
      measureSpeed();
      measureLater();
    });

    el.target.addEventListener('input', readTarget);
    el.target.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !S.running) start(); });

    el.chips.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b || S.running) return;
      var v = b.dataset.v;
      if (!v) {
        var n = Math.max(2, Math.min(4, cleanTarget().length || 3));
        var pool = 'abcdefghijkmnpqrstuvwxyz23456789';
        var buf = new Uint8Array(n);
        crypto.getRandomValues(buf);
        v = '';
        for (var i = 0; i < n; i++) v += pool[buf[i] % pool.length];
      }
      el.target.value = v;
      readTarget();
    });

    el.modeSeg.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b || S.running) return;
      S.mode = b.dataset.mode;
      var all = el.modeSeg.querySelectorAll('button');
      for (var i = 0; i < all.length; i++) all[i].classList.toggle('on', all[i] === b);
      readTarget();
    });

    el.keyMode.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b || S.running) return;
      S.keyMode = b.dataset.key === 'secret' ? 'secret' : 'mnemonic';
      var all = el.keyMode.querySelectorAll('button');
      for (var i = 0; i < all.length; i++) all[i].classList.toggle('on', all[i] === b);
      paintEngine();
      measureSpeed();
      measureLater();
    });


    el.startBtn.addEventListener('click', start);
    el.stopBtn.addEventListener('click', stopAll);
    el.pauseBtn.addEventListener('click', function () {
      if (S.running) {
        freeze();
        S.paused = true;
        stopSpin();
        setStage('idle');
        setStatus('stage.paused');
        setPauseLabel('ctrl.resume');
        el.pauseBtn.disabled = false;
        el.stopBtn.disabled = false;
        lockInputs(false);
        el.startBtn.disabled = false;
      } else if (S.paused) {
        S.paused = false;
        S.startedAt = Date.now();
        S.running = true;
        startSpin();
        setStage('run');
        setStatus('stage.resume');
        setPauseLabel('ctrl.pause');
        lockInputs(true);
        el.startBtn.disabled = true;
        launch();
      }
    });

    el.copyAddr.addEventListener('click', function () {
      var r = current(); if (!r) return;
      copyText(r.address, T('toast.addr'));
      el.copyAddr.classList.add('done');
      setTimeout(function () { el.copyAddr.classList.remove('done'); }, 1400);
    });
    el.copyMn.addEventListener('click', function () {
      var r = current(); if (!r) return;
      copyText(r.mnemonic, T('toast.mn'));
      el.copyMn.classList.add('done');
      setTimeout(function () { el.copyMn.classList.remove('done'); }, 1400);
    });
    el.copyKey.addEventListener('click', function () {
      var r = current(); if (!r) return;
      copyText(el.resKey.textContent, T(S.keyFmt === 'hex' ? 'toast.hex' : 'toast.sk'));
      el.copyKey.classList.add('done');
      setTimeout(function () { el.copyKey.classList.remove('done'); }, 1400);
    });
    el.copyAlt.addEventListener('click', function () {
      copyText(el.keyAlt.textContent, T(S.keyFmt === 'hex' ? 'toast.sk' : 'toast.hex'));
      el.copyAlt.classList.add('done');
      setTimeout(function () { el.copyAlt.classList.remove('done'); }, 1400);
    });
    el.verifyBtn.addEventListener('click', verify);
    el.saveBtn.addEventListener('click', saveText);
    el.againBtn.addEventListener('click', function () { start(); });

    /* 说明 / 记录 弹层 */
    var toggleInfo = function (open) { el.infoPop.hidden = !open; };
    el.infoBtn.addEventListener('click', function (e) { e.stopPropagation(); toggleInfo(el.infoPop.hidden); });
    if (el.disBtn) el.disBtn.addEventListener('click', function (e) { e.stopPropagation(); toggleInfo(true); });
    el.infoClose.addEventListener('click', function () { toggleInfo(false); });
    el.infoPop.addEventListener('click', function (e) { e.stopPropagation(); });
    document.addEventListener('click', function () { if (!el.infoPop.hidden) toggleInfo(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !el.infoPop.hidden) toggleInfo(false); });

    buildStream();
    applyLang(L);
    measureSpeed();
    measureLater();

    core.selfTest().then(function (st) {
      var ok = st.ok && st.mode.secret !== false;
      checkState = ok ? 'ok' : 'bad';
      paintCheck();
    }, function () {
      checkState = 'bad';
      paintCheck();
    });

    gpuState = navigator.gpu ? 'avail' : 'none';
    paintGpu();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

