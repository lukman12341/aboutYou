(() => {
  'use strict';

  const DURATION = 39.95;
  // Same query as the fluid layout in style.css: phones, tablets, touch devices, short screens
  const FLUID_MQ = window.matchMedia('(max-width: 1024px), (max-height: 600px), (pointer: coarse)');
  let isPhoneLayout = FLUID_MQ.matches;
  let isMobile = isPhoneLayout;
  // Measured from the real DOM in updateLayoutMetrics() so it fits any screen
  let lineHeight = 34;
  let codeLeftPad = 73;
  let codeTopPad = 12;
  let caretH = 24;
  let editorW = 800;
  let editorH = 520;
  let termH = 162;
  let frameW = 1100;
  let frameH = 750;
  let edOffsetX = 240;
  let edOffsetY = 95;

  // ===== DOM References =====
  const audio = document.getElementById('song-audio');
  const lockOverlay = document.getElementById('lock-overlay');
  const lockForm = document.getElementById('lock-form');
  const lockInput = document.getElementById('lock-input');
  const lockError = document.getElementById('lock-error');
  const togglePwBtn = document.getElementById('toggle-pw-btn');
  const eyeOpen = document.getElementById('eye-open');
  const eyeClosed = document.getElementById('eye-closed');
  const startOverlay = document.getElementById('start-overlay');
  const endOverlay = document.getElementById('end-overlay');
  const fadeCurtain = document.getElementById('fade-curtain');
  const startBtn = document.getElementById('start-btn');
  const replayHeroBtn = document.getElementById('replay-hero-btn');
  const inspectBtn = document.getElementById('inspect-btn');

  const viewportEl = document.getElementById('viewport');
  const cameraRig = document.getElementById('camera-rig');
  const monitorFrameEl = document.querySelector('.monitor-frame');
  const editorArea = document.getElementById('editor-area');
  const codeViewport = document.getElementById('code-viewport');
  const codeLinesEl = document.getElementById('code-lines');
  const activeLineBg = document.getElementById('active-line-bg');
  const lineReflection = document.getElementById('line-reflection');
  const caretEl = document.getElementById('caret');
  const autocompleteEl = document.getElementById('autocomplete');
  const terminalPanel = document.getElementById('terminal-panel');
  const terminalBody = document.getElementById('terminal-body');
  const minimapLinesEl = document.getElementById('minimap-lines');
  const minimapSliderEl = document.getElementById('minimap-slider');
  const cursorPosEl = document.getElementById('cursor-pos');
  const warnCountEl = document.getElementById('warn-count');

  const ambPhotos = Array.from(document.querySelectorAll('.amb-photo'));
  const edPhotoSlides = Array.from(document.querySelectorAll('.ed-photo-slide'));
  const edPhotoMains = edPhotoSlides.map(el => el.querySelector('.ed-photo-main'));

  const hud = document.getElementById('hud');
  const playPauseBtn = document.getElementById('play-pause-btn');
  const iconPlay = document.getElementById('icon-play');
  const iconPause = document.getElementById('icon-pause');
  const replayBtn = document.getElementById('replay-btn');
  const timeCurrentEl = document.getElementById('time-current');
  const scrubber = document.getElementById('scrubber');
  const scrubberFill = document.getElementById('scrubber-fill');
  const camToggleBtn = document.getElementById('cam-toggle-btn');
  const muteBtn = document.getElementById('mute-btn');
  const iconVolOn = document.getElementById('icon-vol-on');
  const iconVolOff = document.getElementById('icon-vol-off');
  const fsBtn = document.getElementById('fs-btn');

  const sparkCanvas = document.getElementById('spark-canvas');
  const sparkCtx = sparkCanvas.getContext('2d');

  // ===== Tokenized Code Lines (21 lines matching the reference video) =====
  // Each token: [text, cssClass, extraFlags?]
  const LINE_SPECS = [
    // 01
    {
      num: 1, indent: 0, git: 'added',
      tokens: [
        ['async ', 'tok-kw'], ['function ', 'tok-kw'], ['aboutYou', 'tok-fn'],
        ['(', 'tok-p2'], ['memory', 'tok-param'], [')', 'tok-p2'], [' ', ''], ['{', 'tok-p3']
      ]
    },
    // 02
    {
      num: 2, indent: 1, git: 'added',
      tokens: [
        ['doYou', 'tok-id'], ['.', 'tok-punct'], ['think', 'tok-fn'], ['(', 'tok-p1']
      ]
    },
    // 03
    {
      num: 3, indent: 2, git: 'added',
      tokens: [
        ['i', 'tok-id'], ['.', 'tok-punct'], ['have', 'tok-kw'], ['.', 'tok-punct'],
        ['forgotten', 'tok-fn'], ['(', 'tok-p2']
      ]
    },
    // 04
    {
      num: 4, indent: 3, git: 'added',
      tokens: [
        ['"about you"', 'tok-str-warm', 'squiggly4'],
        [')', 'tok-p2'], [')', 'tok-p1'], [';', 'tok-punct']
      ]
    },
    // 05 (blank)
    { num: 5, indent: 0, git: '', tokens: [] },
    // 06
    {
      num: 6, indent: 1, git: 'added',
      tokens: [
        ['andThereWas', 'tok-kw'], ['.', 'tok-punct'], ['something', 'tok-fn'],
        ['(', 'tok-p1'], ['"bout you"', 'tok-str-warm'], [')', 'tok-p1']
      ]
    },
    // 07
    {
      num: 7, indent: 2, git: 'added',
      tokens: [
        ['.', 'tok-punct'], ['that', 'tok-fn'], ['(', 'tok-p1'], ['now', 'tok-param'],
        [' ', ''], ['=>', 'tok-kw'], [' ', ''], ['i', 'tok-id'], ['.', 'tok-punct'],
        ['cantRemember', 'tok-id', 'squiggly7'], ['(', 'tok-p2', 'squiggly7'],
        [')', 'tok-p2', 'squiggly7'], [')', 'tok-p1'], [';', 'tok-punct']
      ]
    },
    // 08 (blank)
    { num: 8, indent: 0, git: '', tokens: [] },
    // 09
    {
      num: 9, indent: 1, git: 'added',
      tokens: [
        ['const ', 'tok-kw'], ['sameDamnThing', 'tok-param'], [' ', ''],
        ['=', 'tok-punct'], [' ', ''], ['that', 'tok-fn'], ['.', 'tok-punct'],
        ['made', 'tok-fn'], ['(', 'tok-p1']
      ]
    },
    // 10
    {
      num: 10, indent: 2, git: 'added',
      tokens: [
        ['my', 'tok-id'], ['.', 'tok-punct'], ['heart', 'tok-id'], ['.', 'tok-punct'],
        ['surrender', 'tok-param'], ['(', 'tok-p2'], [')', 'tok-p2'], [')', 'tok-p1'], [';', 'tok-punct']
      ]
    },
    // 11 (blank)
    { num: 11, indent: 0, git: '', tokens: [] },
    // 12
    {
      num: 12, indent: 1, git: 'added',
      tokens: [
        ['andI', 'tok-kw'], ['.', 'tok-punct'], ['miss', 'tok-fn'],
        ['(', 'tok-p2'], ['you', 'tok-id'], [', ', 'tok-punct'],
        ['"on a train"', 'tok-str-green'], [')', 'tok-p2']
      ]
    },
    // 13
    {
      num: 13, indent: 2, git: 'added',
      tokens: [
        ['.', 'tok-punct'], ['miss', 'tok-fn'], ['(', 'tok-p1'], ['you', 'tok-id'],
        [')', 'tok-p1'], ['.', 'tok-punct'], ['in', 'tok-fn'], ['(', 'tok-p2'],
        ['"the morning"', 'tok-str-green'], [')', 'tok-p2'], [';', 'tok-punct']
      ]
    },
    // 14 (blank)
    { num: 14, indent: 0, git: '', tokens: [] },
    // 15
    {
      num: 15, indent: 1, git: 'added',
      tokens: [
        ['i', 'tok-id'], [' ', ''], ['// ...', 'tok-comment-dim']
      ]
    },
    // 16
    {
      num: 16, indent: 2, git: 'added',
      tokens: [
        ['.', 'tok-punct'], ['neverKnow', 'tok-fn'], ['(', 'tok-p1'], ['what', 'tok-param'],
        [' ', ''], ['=>', 'tok-kw'], [' ', ''], ['thinkAbout', 'tok-fn'],
        ['(', 'tok-p2'], [')', 'tok-p2'], [')', 'tok-p1']
      ]
    },
    // 17 (blank)
    { num: 17, indent: 0, git: '', tokens: [] },
    // 18 (special dynamic line: types null first, then replaces with "you")
    {
      num: 18, indent: 1, git: 'modified',
      tokens: [
        ['return ', 'tok-kw'], ['i', 'tok-id'], ['.', 'tok-punct'], ['thinkAbout', 'tok-fn'],
        ['(', 'tok-p2'], ['"you"', 'tok-str-warm', 'sel18'], [')', 'tok-p2'], [';', 'tok-punct']
      ],
      altNullTokens: [
        ['return ', 'tok-kw'], ['i', 'tok-id'], ['.', 'tok-punct'], ['thinkAbout', 'tok-fn'],
        ['(', 'tok-p2'], ['null', 'tok-param', 'selNull']
      ]
    },
    // 19
    {
      num: 19, indent: 1, git: 'added',
      tokens: [
        ["// so don't let go...", 'tok-comment-pink']
      ]
    },
    // 20
    {
      num: 20, indent: 1, git: 'added',
      tokens: [
        ['forever', 'tok-kw'], ['.', 'tok-punct'], ['about', 'tok-fn'],
        ['(', 'tok-p2'], ['you', 'tok-param', 'sel20'], [')', 'tok-p2'], [';', 'tok-punct']
      ]
    },
    // 21
    {
      num: 21, indent: 0, git: 'added',
      tokens: [
        ['}', 'tok-p3']
      ]
    }
  ];

  // Helper to get full plain text length of a token array
  function tokensLength(tokens) {
    let n = 0;
    for (const tok of tokens) n += tok[0].length;
    return n;
  }

  // ===== Autocomplete Menus =====
  const AC_MENUS = {
    forgotten: [
      { kind: 'm', kindClass: 'm', label: 'forgotten', detail: '(about: You)', selected: true },
      { kind: 'm', kindClass: 'm', label: 'forgiven', detail: '(time: number)', selected: false },
      { kind: 'f', kindClass: 'f', label: 'forever', detail: 'readonly true', selected: false }
    ],
    morning: [
      { kind: 's', kindClass: 's', label: '"the morning"', detail: '06:15 AM', selected: true },
      { kind: 's', kindClass: 's', label: '"the quiet"', detail: '03:00 AM', selected: false },
      { kind: 's', kindClass: 's-warm', label: '"everywhere"', detail: 'always', selected: false }
    ]
  };

  // ===== Terminal Output Schedule =====
  const TERMINAL_LOGS = [
    {
      t: 33.12,
      html: `<span class="t-user">PS</span> <span class="t-path">C:\\Users\\LENOVO\\song1&gt;</span> <span class="t-cmd">bun run aboutYou.ts</span>`
    },
    {
      t: 33.42,
      html: `<span class="t-warn-tag">warn</span> <span class="t-muted">memory reference "about you" cannot be freed</span>`
    },
    {
      t: 34.80,
      html: `<span class="t-err-tag">err </span> <span class="t-err-msg">ReferenceError: detail undefined, feeling persists</span>`
    },
    {
      t: 36.28,
      html: `<span class="t-info-tag">info</span> <span class="t-muted">resolved → </span><span class="t-info-msg">return i.thinkAbout("you")</span>`
    },
    {
      t: 37.62,
      html: `<span class="t-ok">✓ compiled in 96ms · 1 eternal memory retained</span>`
    }
  ];

  // ===== Build Initial DOM for All 21 Lines =====
  const lineEls = [];
  const lineContentEls = [];
  const pillEls = {};

  function buildEditorDOM() {
    codeLinesEl.innerHTML = '';
    for (const spec of LINE_SPECS) {
      const row = document.createElement('div');
      row.className = 'code-line';
      row.dataset.line = spec.num;

      const numEl = document.createElement('span');
      numEl.className = 'line-num';
      numEl.textContent = String(spec.num).padStart(2, '0');

      const gitEl = document.createElement('span');
      gitEl.className = 'git-bar';

      const contentEl = document.createElement('span');
      contentEl.className = 'code-content';

      row.appendChild(numEl);
      row.appendChild(gitEl);
      row.appendChild(contentEl);

      // Attach inline diagnostic pills to lines 4 and 20
      if (spec.num === 4) {
        const pill = document.createElement('span');
        pill.className = 'inline-pill error';
        pill.textContent = '! memory still retained';
        row.appendChild(pill);
        pillEls[4] = pill;
      } else if (spec.num === 20) {
        const pill = document.createElement('span');
        pill.className = 'inline-pill success';
        pill.textContent = '✓ never forgotten';
        row.appendChild(pill);
        pillEls[20] = pill;
      }

      codeLinesEl.appendChild(row);
      lineEls[spec.num] = row;
      lineContentEls[spec.num] = contentEl;
    }
  }

  buildEditorDOM();

  // Measure monospace character width accurately for current viewport (phone vs desktop)
  let charWidth = 11.7;
  let lastActiveLineRendered = -1;
  let layoutVersion = 0;

  // Reads layout ONCE (on load / resize / rotate), never inside the animation loop.
  function updateLayoutMetrics() {
    isPhoneLayout = FLUID_MQ.matches;
    isMobile = isPhoneLayout;

    const row = lineEls[1];
    const content = lineContentEls[1];
    lineHeight = row.offsetHeight || lineHeight;
    codeTopPad = codeLinesEl.offsetTop + row.offsetTop;
    codeLeftPad = codeLinesEl.offsetLeft + row.offsetLeft + content.offsetLeft;

    // Probe inherits the exact code font/size of the current device
    const probe = document.createElement('span');
    probe.style.position = 'absolute';
    probe.style.visibility = 'hidden';
    probe.style.whiteSpace = 'pre';
    probe.textContent = 'M'.repeat(40);
    content.appendChild(probe);
    charWidth = (probe.offsetWidth || 468) / 40;
    probe.remove();

    caretH = caretEl.offsetHeight || caretH;
    editorW = editorArea.clientWidth || editorW;
    editorH = editorArea.clientHeight || editorH;
    termH = terminalPanel.offsetHeight || termH;

    if (monitorFrameEl) {
      frameW = monitorFrameEl.offsetWidth || frameW;
      frameH = monitorFrameEl.offsetHeight || frameH;
      let ex = 0, ey = 0, el = editorArea;
      while (el && el !== monitorFrameEl) {
        ex += el.offsetLeft;
        ey += el.offsetTop;
        el = el.offsetParent;
      }
      if (el === monitorFrameEl) {
        edOffsetX = ex;
        edOffsetY = ey;
      }
    }

    lastActiveLineRendered = -1;
    layoutVersion++;
    if (typeof resizeSparkCanvas === 'function') resizeSparkCanvas();
  }

  let metricsRaf = 0;
  function scheduleLayoutMetrics() {
    cancelAnimationFrame(metricsRaf);
    metricsRaf = requestAnimationFrame(updateLayoutMetrics);
  }
  window.addEventListener('resize', scheduleLayoutMetrics);
  window.addEventListener('orientationchange', scheduleLayoutMetrics);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(scheduleLayoutMetrics);
  }

  // ===== Deterministic Timeline Solver =====
  // Returns full visual state for any timestamp t in [0, DURATION]
  function clamp01(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }

  function prog(t, start, end) {
    if (t <= start) return 0;
    if (t >= end) return 1;
    return (t - start) / (end - start);
  }

  function computeStateAt(t) {
    // Map of lineNum -> { chars, useNullAlt, visible }
    const lines = {};
    for (let i = 1; i <= 21; i++) {
      lines[i] = { chars: 0, useNullAlt: false, visible: false };
    }

    // Line 1 is already present at t=0
    lines[1] = { chars: tokensLength(LINE_SPECS[0].tokens), useNullAlt: false, visible: true };

    let activeLine = 1;
    let isTyping = false;
    let acMenu = null;
    let acAnchorChar = 0;

    // Helper for simple typed line
    function scheduleLine(lineNum, start, end, holdUntil = end) {
      const len = tokensLength(LINE_SPECS[lineNum - 1].tokens);
      if (t >= start) {
        lines[lineNum].visible = true;
        const p = prog(t, start, end);
        lines[lineNum].chars = Math.floor(p * len);
        if (t >= end) lines[lineNum].chars = len;
        if (t <= holdUntil) {
          activeLine = lineNum;
          isTyping = t < end;
        }
      }
    }

    // Line 02: doYou.think(   [0.48s -> 2.02s]
    scheduleLine(2, 0.48, 2.02, 2.18);

    // Line 03: i.have.forgotten(   with IntelliSense at [2.88s -> 3.62s]
    if (t >= 2.20) {
      lines[3].visible = true;
      const full3 = tokensLength(LINE_SPECS[2].tokens); // 17 chars: "i.have.forgotten("
      if (t < 3.60) {
        // Types "i.have.for" (10 chars) from 2.20s to 3.40s
        const p = prog(t, 2.20, 3.38);
        lines[3].chars = Math.max(1, Math.floor(p * 10));
        if (t >= 2.86) {
          acMenu = 'forgotten';
          acAnchorChar = 7; // aligns nicely below "for"
        }
      } else if (t < 3.88) {
        // Accepts autocomplete -> "i.have.forgotten" (16 chars)
        lines[3].chars = 16;
      } else {
        // Types "(" -> 17 chars
        lines[3].chars = full3;
      }
      if (t < 5.76) {
        activeLine = 3;
        isTyping = t < 3.92;
      }
    }

    // Line 04: "about you"));   [5.78s -> 7.82s]
    scheduleLine(4, 5.78, 7.82, 10.68);

    // Line 06: andThereWas.something("bout you")   [10.72s -> 13.05s]
    if (t >= 10.72) lines[5].visible = true;
    scheduleLine(6, 10.72, 13.05, 13.20);

    // Line 07: .that(now => i.cantRemember());   [13.22s -> 15.85s]
    scheduleLine(7, 13.22, 15.85, 16.18);

    // Line 09: const sameDamnThing = that.made(   [16.22s -> 19.08s]
    if (t >= 16.22) lines[8].visible = true;
    scheduleLine(9, 16.22, 19.08, 19.14);

    // Line 10: my.heart.surrender());   [19.15s -> 20.92s]
    scheduleLine(10, 19.15, 20.92, 21.18);

    // Line 12: andI.miss(you, "on a train")   [21.22s -> 23.22s]
    if (t >= 21.22) lines[11].visible = true;
    scheduleLine(12, 21.22, 23.22, 23.58);

    // Line 13: .miss(you).in("the morning");   with IntelliSense at [24.30s -> 25.25s]
    if (t >= 23.62) {
      lines[13].visible = true;
      const full13 = tokensLength(LINE_SPECS[12].tokens); // 29 chars
      if (t < 25.22) {
        // Types `.miss(you).in("the ` (19 chars) from 23.62s to 24.75s
        const p = prog(t, 23.62, 24.72);
        lines[13].chars = Math.max(1, Math.floor(p * 19));
        if (t >= 24.28) {
          acMenu = 'morning';
          acAnchorChar = 14;
        }
      } else if (t < 25.68) {
        // Accepts `"the morning"` -> 27 chars
        lines[13].chars = 27;
      } else {
        // Finishes `);`
        const p = prog(t, 25.68, 25.95);
        lines[13].chars = 27 + Math.round(p * (full13 - 27));
      }
      if (t < 26.30) {
        activeLine = 13;
        isTyping = t < 25.98;
      }
    }

    // Line 15: i // ...   [26.34s -> 27.32s]
    if (t >= 26.34) lines[14].visible = true;
    scheduleLine(15, 26.34, 27.32, 27.42);

    // Line 16: .neverKnow(what => thinkAbout())   [27.44s -> 30.22s]
    scheduleLine(16, 27.44, 30.22, 30.58);

    // Line 18: return i.thinkAbout(null -> "you");   [30.62s -> 33.15s]
    if (t >= 30.62) {
      lines[17].visible = true;
      lines[18].visible = true;
      const prefixLen = 'return i.thinkAbout('.length; // 20
      const nullFull = prefixLen + 4; // 24
      const full18 = tokensLength(LINE_SPECS[17].tokens); // 27

      if (t < 31.86) {
        lines[18].useNullAlt = true;
        const p = prog(t, 30.62, 31.48);
        lines[18].chars = Math.max(1, Math.floor(p * nullFull));
        if (t >= 31.48) lines[18].chars = nullFull;
      } else {
        lines[18].useNullAlt = false;
        const p = prog(t, 31.86, 33.05);
        lines[18].chars = prefixLen + Math.max(1, Math.round(p * (full18 - prefixLen)));
      }
      if (t < 33.30) {
        activeLine = 18;
        isTyping = (t < 31.50) || (t >= 31.86 && t < 33.08);
      }
    }

    // Line 19: // so don't let go...   [33.34s -> 35.15s]
    scheduleLine(19, 33.34, 35.15, 35.30);

    // Line 20: forever.about(you);   [35.34s -> 37.55s]
    scheduleLine(20, 35.34, 37.55, 37.70);

    // Line 21: }   [37.74s -> 38.02s]
    scheduleLine(21, 37.74, 38.02, 45.0);

    return {
      lines,
      activeLine,
      isTyping,
      acMenu,
      acAnchorChar,
      squiggly4: t >= 7.38,
      pill4: t >= 7.52,
      squiggly7: t >= 15.30,
      selectNull18: t >= 31.58 && t < 31.86,
      selectYou18: t >= 32.80 && t < 33.30,
      selectYou20: t >= 37.28,
      pill20: t >= 37.38,
      terminalOpen: t >= 33.02
    };
  }

  // ===== Render Token Slice to HTML =====
  function renderTokensHTML(spec, charCount, useNullAlt, flags) {
    let html = '';
    // Indent guides (each level = 2ch)
    for (let g = 0; g < spec.indent; g++) {
      html += '<span class="indent-guide"></span>';
    }

    const tokenList = (useNullAlt && spec.altNullTokens) ? spec.altNullTokens : spec.tokens;
    let remaining = charCount;

    for (const [text, cls, flag] of tokenList) {
      if (remaining <= 0) break;
      const slice = text.slice(0, remaining);
      remaining -= slice.length;

      const classes = [];
      if (cls) classes.push(cls);
      if (flag === 'squiggly4' && flags.squiggly4) classes.push('squiggly-red');
      if (flag === 'squiggly7' && flags.squiggly7) classes.push('squiggly-red');
      if (flag === 'selNull' && flags.selectNull18) classes.push('tok-selected');
      if (flag === 'sel18' && flags.selectYou18) classes.push('tok-selected');
      if (flag === 'sel20' && flags.selectYou20) classes.push('tok-selected');

      const escaped = slice
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');

      if (classes.length) {
        html += `<span class="${classes.join(' ')}">${escaped}</span>`;
      } else {
        html += escaped;
      }
    }

    return html;
  }

  // ===== Mobile Detection & Keystroke Spark Particles =====
  const sparks = [];
  let sparksDirty = false;
  const SPARK_COLORS = ['#79c0ff', '#d2a8ff', '#ff7b72', '#a5d6ff', '#e3b341'];

  function resizeSparkCanvas() {
    // Sparks are a desktop-only flourish; phones skip the extra full-screen canvas layer
    const dpr = isMobile ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    const w = isMobile ? 1 : editorW;
    const h = isMobile ? 1 : editorH;
    sparkCanvas.width = Math.max(1, Math.floor(w * dpr));
    sparkCanvas.height = Math.max(1, Math.floor(h * dpr));
    sparkCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawnSparks(x, y, isPink) {
    if (isMobile) return;
    const count = 3;
    for (let i = 0; i < count; i++) {
      const angle = (Math.random() - 0.5) * Math.PI * 1.4 - Math.PI * 0.5;
      const speed = 18 + Math.random() * 44;
      sparks.push({
        x,
        y: y + (Math.random() - 0.5) * 14,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 10,
        life: 0,
        maxLife: 0.32 + Math.random() * 0.28,
        size: 1.3 + Math.random() * 1.6,
        color: isPink ? '#ff7b72' : SPARK_COLORS[(Math.random() * SPARK_COLORS.length) | 0]
      });
    }
    sparksDirty = true;
  }

  function updateSparks(dt) {
    if (!sparks.length) {
      if (sparksDirty) {
        sparkCtx.clearRect(0, 0, editorW, editorH);
        sparksDirty = false;
      }
      return;
    }
    const w = editorW;
    const h = editorH;
    sparkCtx.clearRect(0, 0, w, h);

    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        sparks.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 45 * dt;
      const alpha = 1 - p.life / p.maxLife;
      sparkCtx.globalAlpha = alpha * 0.88;
      sparkCtx.fillStyle = p.color;
      sparkCtx.beginPath();
      sparkCtx.arc(p.x, p.y, p.size * (0.45 + 0.55 * alpha), 0, Math.PI * 2);
      sparkCtx.fill();
    }
    sparkCtx.globalAlpha = 1;
  }

  // ===== Camera State (3D Smooth Tracking Rig) =====
  let cinemaCamEnabled = true;
  const cam = {
    x: 0, y: 0, scale: 1,
    rx: 6, ry: -9, rz: -4,
    scrollY: 0
  };

  let lastScrollPx = -1;

  function getBaseFitScale() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    if (isPhoneLayout) {
      const hudReserve = vh > vw ? 76 : 58;
      return Math.min((vw * 0.94) / frameW, ((vh - hudReserve) * 0.94) / frameH);
    }
    return Math.min((vw * 0.92) / frameW, (vh * 0.88) / frameH);
  }

  function updateCamera(t, caretX, caretY, activeLine, dt, instant = false) {
    const baseFit = getBaseFitScale();

    // Vertical scroll inside editor (uses cached sizes — no forced layout per frame)
    const lineTop = codeTopPad + (activeLine - 1) * lineHeight;
    let targetScrollY = 0;
    if (lineTop > editorH * 0.56) {
      targetScrollY = lineTop - editorH * 0.56;
    }
    if (t >= 33.02 && activeLine >= 18) {
      // Keep the last lines framed right above the terminal (which slides over the editor)
      const neededBottom = codeTopPad + 21 * lineHeight + 16;
      const openEditorH = Math.max(lineHeight * 4, editorH - termH);
      targetScrollY = Math.max(targetScrollY, Math.max(0, neededBottom - openEditorH));
    }
    const scrollLerp = instant ? 1 : 1 - Math.exp(-7 * dt);
    cam.scrollY += (targetScrollY - cam.scrollY) * scrollLerp;
    const scrollPx = Math.round(cam.scrollY * 2) / 2;
    if (scrollPx !== lastScrollPx) {
      lastScrollPx = scrollPx;
      codeViewport.style.transform = `translate3d(0, ${-scrollPx}px, 0)`;
    }

    let targetScale, targetX, targetY, targetRx, targetRy, targetRz;

    if (!cinemaCamEnabled) {
      // Flat full-editor inspection view (includes Activity Bar + Explorer Sidebar)
      targetScale = baseFit;
      targetX = 0;
      targetY = isPhoneLayout ? -18 : 0;
      targetRx = 0;
      targetRy = 0;
      targetRz = 0;
    } else {
      // Compute caret position relative to monitor center using cached DOM offsets
      const monCaretX = edOffsetX + caretX;
      const monCaretY = edOffsetY + caretY - cam.scrollY;
      const dxFromCenter = monCaretX - frameW * 0.5;
      const dyFromCenter = monCaretY - frameH * 0.5;

      // Subtle breathing handheld gimbal motion (exact reference video feel)
      const swayX = Math.sin(t * 0.85) * 4;
      const swayY = Math.cos(t * 0.62) * 3;
      const swayRot = Math.sin(t * 0.55) * 0.9;

      // Reference-video 3D shot choreography across all devices
      const isPortrait = window.innerHeight > window.innerWidth;
      const macroBoost = isPhoneLayout ? (isPortrait ? 1.24 : 1.12) : (isPortrait ? 1.35 : 1.0);

      if (t < 0.85) {
        // Opening swoop-in from sidebar & tab bar onto line 02
        const p = clamp01(t / 0.85);
        const ease = 1 - Math.pow(1 - p, 3);
        targetScale = baseFit * (1.05 + 0.68 * ease) * macroBoost;
        targetRx = 11 - 3 * ease;
        targetRy = -14 + 4 * ease;
        targetRz = -6.5 + 2.0 * ease;
        targetX = -dxFromCenter * (0.4 + 0.45 * ease);
        targetY = -dyFromCenter * (0.4 + 0.45 * ease);
      } else if (t >= 8.35 && t < 10.65) {
        // Dramatic pullback on "about you" + ! memory still retained + Photo 1
        targetScale = baseFit * (isPhoneLayout ? 1.06 : 1.18 * (isPortrait ? 1.12 : 1.0));
        targetRx = 7;
        targetRy = -8;
        targetRz = -3.8;
        targetX = -(dxFromCenter - (isPhoneLayout ? 100 : 72)) * (isPhoneLayout ? 0.38 : 0.50);
        targetY = -dyFromCenter * 0.50;
      } else if (t >= 37.95) {
        // Grand finale pullback showing full Explorer + Code + Photo 4 + Terminal + Status bar above HUD
        const p = clamp01((t - 37.95) / 1.1);
        const ease = 1 - Math.pow(1 - p, 3);
        targetScale = baseFit * (1.56 - 0.62 * ease);
        targetRx = 6 * (1 - 0.45 * ease);
        targetRy = -8 * (1 - 0.45 * ease);
        targetRz = -3.5 * (1 - 0.5 * ease);
        targetX = -dxFromCenter * (0.62 * (1 - ease));
        targetY = -dyFromCenter * (0.62 * (1 - ease)) - (isPhoneLayout ? 24 : 34) * ease;
      } else if (t >= 33.10 && t < 37.95) {
        // Finale crescendo: frame code, glowing portrait photo 3 -> photo 4, and terminal
        targetScale = baseFit * 1.44 * macroBoost;
        targetRx = 5.5 + swayRot * 0.4;
        targetRy = -7.5 + swayRot * 0.6;
        targetRz = -3.0 + swayRot * 0.35;
        targetX = -(dxFromCenter + 45) * 0.66 + swayX;
        targetY = -(dyFromCenter + 20) * 0.76 + swayY;
      } else {
        // Intimate macro tracking following the glowing caret
        let zoom = 1.72;
        let photoOffsetX = 0;
        const inPhotoBeat =
          (t >= 5.75 && t < 10.65) ||
          (t >= 11.80 && t < 16.20) ||
          (t >= 31.80 && t < 33.10);
        if (inPhotoBeat) {
          zoom = 1.46;
          photoOffsetX = 56;
        }
        targetScale = baseFit * zoom * macroBoost;
        targetRx = 7.0 + swayRot * 0.5;
        targetRy = -9.0 + swayRot * 0.7;
        targetRz = -3.8 + swayRot * 0.4;
        targetX = -(dxFromCenter + photoOffsetX) * 0.76 + swayX;
        targetY = -dyFromCenter * 0.82 + swayY;
      }
    }

    const lerp = instant ? 1 : 1 - Math.exp(-5.2 * dt);
    cam.scale += (targetScale - cam.scale) * lerp;
    cam.x += (targetX - cam.x) * lerp;
    cam.y += (targetY - cam.y) * lerp;
    cam.rx += (targetRx - cam.rx) * lerp;
    cam.ry += (targetRy - cam.ry) * lerp;
    cam.rz += (targetRz - cam.rz) * lerp;

    // Single GPU compositor transform (120Hz hardware accelerated on both desktop & mobile)
    cameraRig.style.transform =
      `scale(${cam.scale.toFixed(4)}) ` +
      `rotateX(${cam.rx.toFixed(2)}deg) ` +
      `rotateY(${cam.ry.toFixed(2)}deg) ` +
      `rotateZ(${cam.rz.toFixed(2)}deg) ` +
      `translate3d(${cam.x.toFixed(1)}px, ${cam.y.toFixed(1)}px, 0)`;
  }

  // ===== Minimap Live Renderer =====
  const MINI_COLOR_MAP = {
    'tok-kw': '#ff7b72',
    'tok-id': '#79c0ff',
    'tok-fn': '#d2a8ff',
    'tok-param': '#ffa657',
    'tok-str-warm': '#a5d6ff',
    'tok-str-green': '#a5d6ff',
    'tok-comment-pink': '#ff7b72',
    'tok-comment-dim': '#7b7c8e',
    'tok-p1': '#e3b341',
    'tok-p2': '#da70d6',
    'tok-p3': '#79c0ff',
    'tok-punct': '#8b949e'
  };
  let lastMinimapKey = '';

  function updateMinimap(state) {
    if (!minimapLinesEl) return;
    let key = '';
    for (let i = 1; i <= 21; i++) {
      key += state.lines[i].visible ? state.lines[i].chars + ',' : '0,';
    }
    if (key !== lastMinimapKey) {
      lastMinimapKey = key;
      let html = '';
      for (let i = 1; i <= 21; i++) {
        const spec = LINE_SPECS[i - 1];
        const st = state.lines[i];
        if (!st.visible || st.chars === 0) {
          html += '<div class="mini-row"></div>';
          continue;
        }
        const padPx = spec.indent * 4;
        const toks = (st.useNullAlt && spec.altNullTokens) ? spec.altNullTokens : spec.tokens;
        let rem = st.chars;
        let segs = '';
        for (const [text, cls] of toks) {
          if (rem <= 0) break;
          const len = Math.min(text.length, rem);
          rem -= len;
          if (!text.trim()) continue;
          const w = Math.max(2, Math.round(len * 1.4));
          const col = MINI_COLOR_MAP[cls] || '#8b949e';
          segs += `<span class="mini-seg" style="width:${w}px;background:${col}"></span>`;
        }
        html += `<div class="mini-row" style="padding-left:${padPx}px">${segs}</div>`;
      }
      minimapLinesEl.innerHTML = html;
    }
    if (minimapSliderEl) {
      const top = 8 + Math.max(0, Math.min(82, (state.activeLine - 1) * 3.8));
      minimapSliderEl.style.top = `${top.toFixed(1)}px`;
    }
  }

  // ===== 4 Cinematic Memory Photo Beats (one for every "about you" moment) =====
  const PHOTO_BEATS = [
    // 1. Line 04: "about you"
    { id: 1, fadeInStart: 5.75, fadeInEnd: 6.80, fadeOutStart: 9.90, fadeOutEnd: 10.95, edPeak: 0.74, ambPeak: 0.52 },
    // 2. Line 06: "bout you"
    { id: 2, fadeInStart: 11.80, fadeInEnd: 12.85, fadeOutStart: 15.65, fadeOutEnd: 16.85, edPeak: 0.72, ambPeak: 0.50 },
    // 3. Line 18: return i.thinkAbout("you")
    { id: 3, fadeInStart: 31.80, fadeInEnd: 32.85, fadeOutStart: 34.90, fadeOutEnd: 36.15, edPeak: 0.74, ambPeak: 0.52 },
    // 4. Line 20: forever.about(you); (final "about you" — couple photo!)
    { id: 4, fadeInStart: 35.30, fadeInEnd: 36.55, fadeOutStart: 99.00, fadeOutEnd: 100.00, edPeak: 0.82, ambPeak: 0.58 }
  ];

  function smoothstep(x) {
    const c = clamp01(x);
    return c * c * (3 - 2 * c);
  }

  const lastEdOpacity = [-1, -1, -1, -1];
  const lastAmbOpacity = [-1, -1, -1, -1];

  function updatePhotoBackdrops(t) {
    let anyPhotoWeight = 0;

    for (let i = 0; i < PHOTO_BEATS.length; i++) {
      const b = PHOTO_BEATS[i];
      let weight = 0;

      if (t >= b.fadeInStart && t <= b.fadeOutEnd) {
        if (t < b.fadeInEnd) {
          weight = smoothstep((t - b.fadeInStart) / (b.fadeInEnd - b.fadeInStart));
        } else if (t <= b.fadeOutStart) {
          weight = 1;
        } else {
          weight = 1 - smoothstep((t - b.fadeOutStart) / (b.fadeOutEnd - b.fadeOutStart));
        }
      }

      anyPhotoWeight = Math.max(anyPhotoWeight, weight);

      const edVal = Math.round(weight * b.edPeak * 100) / 100;
      const ambVal = Math.round(weight * b.ambPeak * 100) / 100;

      const edSlide = edPhotoSlides[i];
      const edMain = edPhotoMains[i];
      const ambImg = ambPhotos[i];

      if (edSlide && lastEdOpacity[i] !== edVal) {
        lastEdOpacity[i] = edVal;
        edSlide.style.opacity = edVal;
      }
      if (ambImg && lastAmbOpacity[i] !== ambVal) {
        lastAmbOpacity[i] = ambVal;
        ambImg.style.opacity = ambVal;
      }

      // Gentle Ken Burns drift on the main photo only while visible
      if (weight > 0.01 && edMain) {
        const span = Math.min(8, Math.max(3.5, b.fadeOutEnd - b.fadeInStart));
        const p = clamp01((t - b.fadeInStart) / span);
        const zoom = 1.0 + p * (isMobile ? 0.035 : 0.06);
        const panY = (p - 0.5) * (isMobile ? -4 : -8);
        edMain.style.transform = `scale(${zoom.toFixed(4)}) translate3d(0, ${panY.toFixed(1)}px, 0)`;
      }
    }

    return anyPhotoWeight;
  }

  // ===== Render Full Frame at Timestamp t =====
  let lastRenderedLineChars = {};
  let lastTerminalCount = 0;
  let lastAcMenu = null;

  let lastCursorPosText = '';
  let lastTimeLabel = '';
  let lastCurtainVal = -1;

  // Per-line caches: skip string building AND DOM writes when nothing changed
  const lastLineKey = new Array(22).fill('');
  const lastLineHTML = new Array(22).fill('');
  const lastRowState = new Array(22).fill('');
  let lastPill4 = null, lastPill20 = null, lastWarn = '';
  let lastCaretKey = '', lastCaretIdle = null, lastCaretPink = null;
  let lastTermOpen = null, lastScrubT = -1, lastAcKey = '';
  let lastReflectionHTML = null;

  function renderAtTime(t, dt, instantCam = false) {
    const state = computeStateAt(t);
    const flagsKey =
      (state.squiggly4 ? 1 : 0) + (state.squiggly7 ? 2 : 0) + (state.selectNull18 ? 4 : 0) +
      (state.selectYou18 ? 8 : 0) + (state.selectYou20 ? 16 : 0);

    // 1. Update each of the 21 lines (only the lines that changed)
    for (let i = 1; i <= 21; i++) {
      const spec = LINE_SPECS[i - 1];
      const st = state.lines[i];
      const isActive = i === state.activeLine;

      const rowKey = (isActive ? 'a' : '-') + (st.visible ? spec.git : '');
      if (lastRowState[i] !== rowKey) {
        lastRowState[i] = rowKey;
        const row = lineEls[i];
        row.classList.toggle('active', isActive);
        row.classList.toggle('git-added', st.visible && spec.git === 'added');
        row.classList.toggle('git-modified', st.visible && spec.git === 'modified');
      }

      const key = st.visible ? `${st.chars}|${st.useNullAlt ? 1 : 0}|${flagsKey}` : 'x';
      if (lastLineKey[i] !== key) {
        lastLineKey[i] = key;
        const html = st.visible ? renderTokensHTML(spec, st.chars, st.useNullAlt, state) : '';
        if (lastLineHTML[i] !== html) {
          lastLineHTML[i] = html;
          lineContentEls[i].innerHTML = html;
        }
      }
    }

    if (!isPhoneLayout) updateMinimap(state);
    updatePhotoBackdrops(t);

    // 2. Inline diagnostic pills & warn counter
    if (lastPill4 !== state.pill4) {
      lastPill4 = state.pill4;
      pillEls[4].classList.toggle('show', state.pill4);
    }
    if (lastPill20 !== state.pill20) {
      lastPill20 = state.pill20;
      pillEls[20].classList.toggle('show', state.pill20);
    }
    const nextWarn = state.pill4 ? '1' : '0';
    if (lastWarn !== nextWarn) {
      lastWarn = nextWarn;
      warnCountEl.textContent = nextWarn;
    }

    // 3. Active line background + Mirror Reflection (GPU transform-positioned)
    const activeTop = codeTopPad + (state.activeLine - 1) * lineHeight;
    if (lastActiveLineRendered !== state.activeLine) {
      lastActiveLineRendered = state.activeLine;
      activeLineBg.style.transform = `translate3d(0, ${activeTop}px, 0)`;
      if (!isMobile) {
        lineReflection.style.transform = `translate3d(0, ${activeTop + lineHeight - 4}px, 0) scaleY(-0.68)`;
      }
    }

    const activeSpec = LINE_SPECS[state.activeLine - 1];
    const activeSt = state.lines[state.activeLine];
    if (!isMobile) {
      const reflectionHTML = activeSt.visible ? lastLineHTML[state.activeLine] : '';
      if (lastReflectionHTML !== reflectionHTML) {
        lastReflectionHTML = reflectionHTML;
        lineReflection.innerHTML = reflectionHTML;
      }
    }

    // 4. Caret position (GPU transform — zero layout reflow!) & spark emission
    const totalCols = activeSpec.indent * 2 + activeSt.chars;
    const caretX = codeLeftPad + totalCols * charWidth;
    const caretY = activeTop + Math.round((lineHeight - caretH) / 2);
    const caretKey = `${caretX.toFixed(1)}|${caretY}`;
    if (lastCaretKey !== caretKey) {
      lastCaretKey = caretKey;
      caretEl.style.transform = `translate3d(${caretX.toFixed(1)}px, ${caretY}px, 0)`;
    }
    const caretIdle = !state.isTyping;
    if (lastCaretIdle !== caretIdle) {
      lastCaretIdle = caretIdle;
      caretEl.classList.toggle('idle', caretIdle);
    }
    const caretPink = state.activeLine === 19;
    if (lastCaretPink !== caretPink) {
      lastCaretPink = caretPink;
      caretEl.classList.toggle('pink', caretPink);
    }

    // Emit subtle sparks whenever a character was newly typed (desktop only)
    const prevKey = `${state.activeLine}:${activeSt.useNullAlt ? 'n' : 'a'}`;
    const prevChars = lastRenderedLineChars[prevKey] || 0;
    if (isPlaying && !isMobile && activeSt.chars > prevChars && activeSt.chars - prevChars <= 3) {
      spawnSparks(caretX, caretY - cam.scrollY + 12, caretPink);
    }
    lastRenderedLineChars[prevKey] = activeSt.chars;

    // Update status bar Ln / Col only when changed
    const nextCursorText = `Ln ${state.activeLine}, Col ${totalCols + 1}`;
    if (lastCursorPosText !== nextCursorText) {
      lastCursorPosText = nextCursorText;
      cursorPosEl.textContent = nextCursorText;
    }

    // 5. IntelliSense Autocomplete Popup
    if (state.acMenu) {
      if (lastAcMenu !== state.acMenu) {
        const items = AC_MENUS[state.acMenu];
        autocompleteEl.innerHTML = items.map(item => `
          <div class="ac-item ${item.selected ? 'selected' : ''}">
            <span class="ac-kind ${item.kindClass}">${item.kind}</span>
            <span class="ac-label">${item.label}</span>
            <span class="ac-detail">${item.detail}</span>
          </div>
        `).join('');
        lastAcMenu = state.acMenu;
        autocompleteEl.classList.remove('hidden');
      }
      const acKey = `${state.acMenu}|${state.activeLine}|${layoutVersion}`;
      if (lastAcKey !== acKey) {
        lastAcKey = acKey;
        const rawAcLeft = codeLeftPad + (activeSpec.indent * 2 + state.acAnchorChar) * charWidth;
        const acWidth = autocompleteEl.offsetWidth || 260;
        const maxAcLeft = Math.max(8, editorW - acWidth - 8);
        const acLeft = Math.min(rawAcLeft, maxAcLeft);
        autocompleteEl.style.left = `${acLeft.toFixed(1)}px`;
        autocompleteEl.style.top = `${activeTop + lineHeight + 4}px`;
      }
    } else if (lastAcMenu !== null) {
      autocompleteEl.classList.add('hidden');
      lastAcMenu = null;
      lastAcKey = '';
    }

    // 6. Terminal Panel (slides over the editor with transform) & Live Logs
    if (lastTermOpen !== state.terminalOpen) {
      lastTermOpen = state.terminalOpen;
      terminalPanel.classList.toggle('open', state.terminalOpen);
    }
    let visibleLogs = 0;
    for (const log of TERMINAL_LOGS) {
      if (t >= log.t) visibleLogs++;
    }
    if (visibleLogs !== lastTerminalCount) {
      terminalBody.innerHTML = TERMINAL_LOGS
        .slice(0, visibleLogs)
        .map(l => `<div class="term-line">${l.html}</div>`)
        .join('');
      lastTerminalCount = visibleLogs;
    }

    // 7. Opening & Closing Cinema Fade Curtain + Audio Fade-out
    let curtainOpacity = 0;
    if (t < 0.45) {
      curtainOpacity = 1 - t / 0.45;
    } else if (t > 38.85) {
      curtainOpacity = clamp01((t - 38.85) / 1.05);
    }
    const curtainRounded = Math.round(curtainOpacity * 50) / 50;
    if (lastCurtainVal !== curtainRounded) {
      lastCurtainVal = curtainRounded;
      fadeCurtain.style.opacity = curtainRounded;
      fadeCurtain.style.visibility = curtainRounded > 0 ? 'visible' : 'hidden';
    }

    // Smooth audio fade-out so it stops cleanly before the outro
    if (!isMuted && t > 38.70) {
      const vol = clamp01(1 - (t - 38.70) / 1.15);
      if (Math.abs(audio.volume - vol) > 0.02) audio.volume = vol;
    } else if (!isMuted && audio.volume < 0.999) {
      audio.volume = 1;
    }

    // 8. HUD scrubber (compositor-only scaleX, throttled) & time label
    if (!isScrubbing && Math.abs(t - lastScrubT) >= 0.1) {
      lastScrubT = t;
      scrubber.value = t.toFixed(1);
      scrubberFill.style.transform = `scaleX(${clamp01(t / DURATION).toFixed(4)})`;
    }
    const nextTimeLabel = formatTime(t);
    if (lastTimeLabel !== nextTimeLabel) {
      lastTimeLabel = nextTimeLabel;
      timeCurrentEl.textContent = nextTimeLabel;
    }

    // 9. Update Camera & Sparks
    updateCamera(t, caretX, caretY, state.activeLine, dt, instantCam);
    if (!isMobile) updateSparks(dt);
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${String(r).padStart(2, '0')}`;
  }

  // ===== Password Gate Logic =====
  let isLocked = true;
  document.body.classList.add('locked');

  function hashPass(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16);
  }
  const PASS_HASH = '43c2c0d8'; // FNV-1a 32-bit hash of '12345'

  if (togglePwBtn) {
    togglePwBtn.addEventListener('click', () => {
      const showing = lockInput.type === 'text';
      lockInput.type = showing ? 'password' : 'text';
      eyeOpen.classList.toggle('hidden', !showing);
      eyeClosed.classList.toggle('hidden', showing);
      lockInput.focus();
    });
  }

  if (lockInput) {
    lockInput.addEventListener('input', () => {
      lockInput.classList.remove('error');
      if (!lockError.classList.contains('ok')) {
        lockError.textContent = '';
      }
    });
  }

  if (lockForm) {
    lockForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!isLocked) return;

      const entered = (lockInput.value || '').trim();
      if (hashPass(entered) === PASS_HASH) {
        isLocked = false;
        document.body.classList.remove('locked');
        lockInput.classList.remove('error');
        lockError.classList.add('ok');
        lockError.textContent = '✓ access granted — membuka...';
        lockOverlay.classList.add('fade-out');
        startOverlay.classList.add('hidden');
        // Start audio & animation immediately inside the user submit gesture
        startPlayback(0);
      } else {
        lockInput.classList.add('error');
        lockError.classList.remove('ok');
        lockError.textContent = 'Error: password salah, coba lagi';
        lockForm.classList.remove('shake');
        void lockForm.offsetWidth;
        lockForm.classList.add('shake');
        lockInput.select();
      }
    });
  }

  // ===== Playback Clock & Controls =====
  let isPlaying = false;
  let isMuted = false;
  let isScrubbing = false;
  let hasStartedOnce = false;
  let currentTime = 0;
  let lastFrameNow = performance.now();
  let lastAudioClock = 0;
  let lastAudioSyncNow = performance.now();

  function setPlayUI(playing) {
    iconPlay.classList.toggle('hidden', playing);
    iconPause.classList.toggle('hidden', !playing);
  }

  async function startPlayback(fromTime = null) {
    if (fromTime !== null) {
      currentTime = fromTime;
      lastRenderedLineChars = {};
      lastTerminalCount = 0;
      try {
        audio.currentTime = fromTime;
      } catch (_) {}
    }

    hasStartedOnce = true;
    startOverlay.classList.add('fade-out');
    endOverlay.classList.add('hidden');
    endOverlay.classList.remove('fade-out');

    audio.muted = isMuted;
    audio.volume = isMuted ? 0 : 1;

    try {
      await audio.play();
    } catch (err) {
      // If browser blocks unmuted autoplay, still run visual clock
      console.warn('Audio playback notice:', err);
    }

    isPlaying = true;
    lastAudioClock = audio.currentTime || currentTime;
    lastAudioSyncNow = performance.now();
    setPlayUI(true);
    bumpHudActivity();
  }

  function pausePlayback() {
    isPlaying = false;
    audio.pause();
    setPlayUI(false);
    hud.classList.remove('idle');
  }

  function togglePlayPause() {
    if (!hasStartedOnce) {
      startPlayback(0);
      return;
    }
    if (currentTime >= DURATION - 0.05) {
      startPlayback(0);
      return;
    }
    if (isPlaying) {
      pausePlayback();
    } else {
      startPlayback(null);
    }
  }

  function finishPlayback() {
    isPlaying = false;
    audio.pause();
    setPlayUI(false);
    currentTime = DURATION;
    endOverlay.classList.remove('hidden');
    hud.classList.remove('idle');
  }

  // ===== Main Animation Loop (60/120fps) =====
  function tick(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameNow) / 1000));
    lastFrameNow = now;

    if (isPlaying && !isScrubbing) {
      if (!audio.paused && !audio.ended && audio.readyState >= 2) {
        // Smooth frame clock (runs at the screen's refresh rate: 60/90/120/144Hz).
        // Phones only update audio.currentTime every ~250ms, so instead of freezing
        // between updates we advance by dt and gently steer toward the audio clock.
        currentTime += dt;
        const aTime = audio.currentTime;
        if (Math.abs(aTime - lastAudioClock) > 0.001) {
          lastAudioClock = aTime;
          lastAudioSyncNow = now;
        }
        const audioEstimate = lastAudioClock + (now - lastAudioSyncNow) / 1000;
        const drift = audioEstimate - currentTime;
        if (Math.abs(drift) > 0.3) {
          currentTime = audioEstimate;
        } else {
          currentTime += drift * Math.min(1, dt * 3);
        }
      } else {
        currentTime += dt;
      }

      if (currentTime >= DURATION) {
        currentTime = DURATION;
        renderAtTime(currentTime, dt);
        finishPlayback();
      } else {
        renderAtTime(currentTime, dt);
      }
    } else if (!hasStartedOnce) {
      if (isLocked) {
        // Keep photos & code completely hidden behind the lock screen until unlocked
        updatePhotoBackdrops(0);
      } else {
        // Keep glowing preview subtly breathing behind the start overlay
        renderAtTime(9.2, dt);
        fadeCurtain.style.opacity = '0';
      }
      scrubber.value = '0';
      scrubberFill.style.transform = 'scaleX(0)';
      timeCurrentEl.textContent = '0:00';
    } else {
      // Keep smooth camera & sparks alive even when paused or scrubbing
      renderAtTime(currentTime, dt);
    }

    requestAnimationFrame(tick);
  }

  // ===== UI Event Listeners =====
  startBtn.addEventListener('click', () => startPlayback(0));
  startOverlay.addEventListener('click', (e) => {
    if (e.target === startOverlay) startPlayback(0);
  });

  replayHeroBtn.addEventListener('click', () => {
    cinemaCamEnabled = true;
    document.body.classList.remove('cam-flat');
    camToggleBtn.classList.add('active');
    startPlayback(0);
  });

  inspectBtn.addEventListener('click', () => {
    endOverlay.classList.add('hidden');
    cinemaCamEnabled = false;
    document.body.classList.add('cam-flat');
    camToggleBtn.classList.remove('active');
    currentTime = 38.4; // Full code + terminal, before fade-out
    audio.currentTime = 38.4;
    fadeCurtain.style.opacity = '0';
    renderAtTime(currentTime, 0.016, false);
  });

  playPauseBtn.addEventListener('click', togglePlayPause);
  replayBtn.addEventListener('click', () => startPlayback(0));

  camToggleBtn.addEventListener('click', () => {
    cinemaCamEnabled = !cinemaCamEnabled;
    document.body.classList.toggle('cam-flat', !cinemaCamEnabled);
    camToggleBtn.classList.toggle('active', cinemaCamEnabled);
  });

  muteBtn.addEventListener('click', () => {
    isMuted = !isMuted;
    audio.muted = isMuted;
    iconVolOn.classList.toggle('hidden', isMuted);
    iconVolOff.classList.toggle('hidden', !isMuted);
  });

  fsBtn.addEventListener('click', () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  });

  scrubber.addEventListener('input', () => {
    isScrubbing = true;
    currentTime = parseFloat(scrubber.value) || 0;
    scrubberFill.style.transform = `scaleX(${clamp01(currentTime / DURATION).toFixed(4)})`;
    lastScrubT = -1;
    lastRenderedLineChars = {};
    lastTerminalCount = 0;
    endOverlay.classList.add('hidden');
    renderAtTime(currentTime, 0.016, true);
  });

  scrubber.addEventListener('change', () => {
    isScrubbing = false;
    try {
      audio.currentTime = currentTime;
      lastAudioClock = currentTime;
      lastAudioSyncNow = performance.now();
    } catch (_) {}
  });

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    if (isLocked) return;
    if (e.code === 'Space') {
      e.preventDefault();
      togglePlayPause();
    } else if (e.key === 'r' || e.key === 'R') {
      startPlayback(0);
    } else if (e.key === 'c' || e.key === 'C') {
      cinemaCamEnabled = !cinemaCamEnabled;
      document.body.classList.toggle('cam-flat', !cinemaCamEnabled);
      camToggleBtn.classList.toggle('active', cinemaCamEnabled);
    } else if (e.key === 'm' || e.key === 'M') {
      muteBtn.click();
    } else if (e.key === 'f' || e.key === 'F') {
      fsBtn.click();
    } else if (e.code === 'ArrowRight') {
      currentTime = Math.min(DURATION - 0.1, currentTime + 2);
      try { audio.currentTime = currentTime; } catch (_) {}
      lastAudioClock = currentTime;
      lastAudioSyncNow = performance.now();
      lastRenderedLineChars = {};
      endOverlay.classList.add('hidden');
    } else if (e.code === 'ArrowLeft') {
      currentTime = Math.max(0, currentTime - 2);
      try { audio.currentTime = currentTime; } catch (_) {}
      lastAudioClock = currentTime;
      lastAudioSyncNow = performance.now();
      lastRenderedLineChars = {};
      endOverlay.classList.add('hidden');
    }
  });

  // Auto-dim HUD while playing when mouse is idle
  let hudIdleTimer = null;
  function bumpHudActivity() {
    hud.classList.remove('idle');
    clearTimeout(hudIdleTimer);
    if (isPlaying) {
      hudIdleTimer = setTimeout(() => {
        if (isPlaying) hud.classList.add('idle');
      }, 2200);
    }
  }
  window.addEventListener('mousemove', bumpHudActivity);
  window.addEventListener('touchstart', bumpHudActivity, { passive: true });

  // Initial clean state (wait for password unlock before showing photos)
  edPhotoMains.forEach(img => { if (img && img.decode) img.decode().catch(() => {}); });
  updateLayoutMetrics();
  renderAtTime(0, 0.016, true);
  fadeCurtain.style.opacity = '0';
  currentTime = 0;

  requestAnimationFrame(tick);
})();
