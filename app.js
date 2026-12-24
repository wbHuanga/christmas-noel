/* ═══════════════════════════════════════════════════════════
   Maison Noël · 圣诞星愿
   旋转圣诞树 / 自由挂饰 / 祝福星河 / 圣诞礼物 / 八音盒
   ═══════════════════════════════════════════════════════════ */
(() => {
  'use strict';

  const doc = document;
  const $ = (selector, root = doc) => root.querySelector(selector);
  const $$ = (selector, root = doc) => Array.from(root.querySelectorAll(selector));
  const TAU = Math.PI * 2;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const rand = (min = 0, max = 1) => min + Math.random() * (max - min);
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── 本地存储 ─────────────────────────────── */
  const store = {
    read(key) {
      try {
        const raw = localStorage.getItem(key);
        return raw === null ? null : JSON.parse(raw);
      } catch (err) { return null; }
    },
    write(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch (err) { /* 隐私模式也没关系 */ }
    }
  };

  /* ── Toast ─────────────────────────────────── */
  const toastEl = $('#toast');
  let toastTimer = 0;
  function toast(message, tone = '') {
    if (!toastEl) return;
    clearTimeout(toastTimer);
    toastEl.textContent = message;
    toastEl.className = 'toast is-visible' + (tone ? ' is-' + tone : '');
    toastTimer = window.setTimeout(() => toastEl.classList.remove('is-visible'), 3000);
  }

  /* ── 小工具 ───────────────────────────────── */
  function shuffle(list) {
    const arr = list.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), a | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function formatMonthDay(date = new Date()) {
    return String(date.getMonth() + 1).padStart(2, '0') + '.' + String(date.getDate()).padStart(2, '0');
  }

  function christmasInfo(now = new Date()) {
    let year = now.getFullYear();
    let target = new Date(year, 11, 25, 0, 0, 0, 0);
    let end = new Date(year, 11, 26, 0, 0, 0, 0);
    if (now >= end) {
      year += 1;
      target = new Date(year, 11, 25, 0, 0, 0, 0);
      end = new Date(year, 11, 26, 0, 0, 0, 0);
    }
    return { year, target, end, arrived: now >= target && now < end };
  }

  /* ── 页面滚动：进度条、导航、顶栏 ────────── */
  const topbar = $('#topbar');
  const scrollProgress = $('#scrollProgress');
  const navLinks = $$('.nav a');
  let scrollTick = false;

  function onScrollFrame() {
    scrollTick = false;
    const docEl = doc.documentElement;
    const max = Math.max(1, docEl.scrollHeight - window.innerHeight);
    const y = window.scrollY || window.pageYOffset || 0;
    if (scrollProgress) scrollProgress.style.transform = 'scaleX(' + clamp(y / max) + ')';
    if (topbar) topbar.classList.toggle('is-scrolled', y > 24);

    let active = '';
    const mark = y + window.innerHeight * 0.42;
    [['tree', 'tree'], ['wishes', 'wishes'], ['santa', 'santa']].forEach(([id, name]) => {
      const el = doc.getElementById(id);
      if (el && el.getBoundingClientRect().top + y <= mark) active = name;
    });
    navLinks.forEach(a => a.classList.toggle('is-active', a.dataset.nav === active));
  }

  function requestScroll() {
    if (scrollTick) return;
    scrollTick = true;
    requestAnimationFrame(onScrollFrame);
  }
  window.addEventListener('scroll', requestScroll, { passive: true });
  window.addEventListener('resize', requestScroll, { passive: true });
  onScrollFrame();

  /* ── 滚动出现 ─────────────────────────────── */
  function setupReveal() {
    const els = $$('.reveal');
    if (reduceMotion || !('IntersectionObserver' in window)) {
      els.forEach(el => el.classList.add('is-visible'));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
    els.forEach(el => io.observe(el));
  }
  setupReveal();

  /* ── 圣诞倒计时 ───────────────────────────── */
  const countdown = $('#countdown');
  const countdownLabel = $('#countdownLabel');
  const cd = {
    days: $('#cdDays'), hours: $('#cdHours'), minutes: $('#cdMinutes'), seconds: $('#cdSeconds')
  };
  function pad2(n, size = 2) { return String(n).padStart(size, '0'); }

  function updateCountdown() {
    if (!countdown) return;
    const now = new Date();
    const info = christmasInfo(now);
    if (countdownLabel) countdownLabel.textContent = info.arrived ? '圣 诞 快 乐' : '距 离 圣 诞';
    if (info.arrived) {
      countdown.classList.add('is-arrived');
    } else {
      countdown.classList.remove('is-arrived');
      const total = Math.max(0, Math.floor((info.target - now) / 1000));
      const days = Math.floor(total / 86400);
      const hours = Math.floor((total % 86400) / 3600);
      const minutes = Math.floor((total % 3600) / 60);
      const seconds = total % 60;
      if (cd.days) cd.days.textContent = pad2(days);
      if (cd.hours) cd.hours.textContent = pad2(hours);
      if (cd.minutes) cd.minutes.textContent = pad2(minutes);
      if (cd.seconds) cd.seconds.textContent = pad2(seconds);
    }
    const yearEl = $('#heroYear');
    if (yearEl) yearEl.textContent = String(info.year);
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  const footerYear = $('#footerYear');
  if (footerYear) footerYear.textContent = String(new Date().getFullYear());

  /* ── 礼花粒子（前景） ─────────────────────── */
  const FX = (() => {
    const canvas = $('#fxCanvas');
    const ctx = canvas ? canvas.getContext('2d') : null;
    if (!canvas || !ctx) return { burst() {}, resize() {} };

    const PALETTE = ['#f7e4ae', '#e3ba62', '#fff5d8', '#e84a63', '#ff9aa8', '#2a9a72', '#a8e4c5'];
    let W = 0, H = 0, dpr = 1;
    let particles = [];
    let running = false;
    let last = 0;

    function resize() {
      W = window.innerWidth;
      H = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function sparkPath(c, r) {
      c.beginPath();
      for (let i = 0; i < 8; i++) {
        const rad = i % 2 ? r * 0.3 : r;
        const a = i * Math.PI / 4;
        const x = Math.cos(a) * rad;
        const y = Math.sin(a) * rad;
        if (i === 0) c.moveTo(x, y); else c.lineTo(x, y);
      }
      c.closePath();
    }

    function add(x, y, opts = {}) {
      if (reduceMotion) return;
      const {
        count = 24, colors = PALETTE, speed = 1, spread = 1,
        gravity = 190, kind = 'spark', size = 1, up = 1
      } = opts;
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * TAU;
        const velocity = (50 + Math.random() * 255) * speed * (0.45 + Math.random() * 0.7);
        const life = 0.55 + Math.random() * 0.85;
        particles.push({
          x, y,
          vx: Math.cos(angle) * velocity * spread,
          vy: Math.sin(angle) * velocity * spread - (65 + Math.random() * 120) * up,
          gravity,
          drag: 0.9 + Math.random() * 1.0,
          size: (1.6 + Math.random() * 3.3) * size,
          color: colors[Math.floor(Math.random() * colors.length)],
          rot: Math.random() * TAU,
          vr: (Math.random() - 0.5) * 11,
          life,
          maxLife: life,
          kind: kind === 'confetti' ? (Math.random() < 0.58 ? 'rect' : (Math.random() < 0.5 ? 'spark' : 'circle')) : (Math.random() < 0.22 ? 'circle' : 'spark')
        });
      }
      if (!running) {
        running = true;
        last = performance.now();
        requestAnimationFrame(loop);
      }
    }

    function loop(now) {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      ctx.clearRect(0, 0, W, H);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life -= dt;
        if (p.life <= 0) { particles.splice(i, 1); continue; }
        p.vy += p.gravity * dt;
        p.vx *= Math.exp(-p.drag * dt);
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vr * dt;

        const alpha = clamp(p.life / (p.maxLife * 0.42)) * 0.95;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        if (p.kind === 'rect') {
          ctx.fillRect(-p.size * 0.55, -p.size * 0.22, p.size * 1.1, p.size * 0.44);
        } else if (p.kind === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.38, 0, TAU);
          ctx.fill();
        } else {
          sparkPath(ctx, p.size);
          ctx.fill();
        }
        ctx.restore();
      }
      ctx.restore();
      if (particles.length) {
        requestAnimationFrame(loop);
      } else {
        running = false;
        ctx.clearRect(0, 0, W, H);
      }
    }

    window.addEventListener('resize', resize, { passive: true });
    resize();

    return {
      burst(x, y, opts) {
        if (x < -60 || y < -60 || x > W + 60 || y > H + 60) return;
        add(x, y, opts);
      },
      burstAt(element, opts) {
        if (!element) return;
        const rect = element.getBoundingClientRect();
        add(rect.left + rect.width / 2, rect.top + rect.height / 2, opts);
      },
      resize
    };
  })();

  /* ── 背景雪夜 & 金粉 ──────────────────────── */
  const Snow = (() => {
    const canvas = $('#snowCanvas');
    const ctx = canvas ? canvas.getContext('2d') : null;
    if (!canvas || !ctx) return { resize() {} };

    let W = 0, H = 0, dpr = 1;
    let flakes = [];
    let motes = [];
    let started = false;
    let last = 0;

    function makeFlake() {
      const bokeh = Math.random() < 0.13;
      return {
        x: Math.random() * W,
        y: Math.random() * H,
        r: bokeh ? rand(5, 13) : rand(0.55, 2.1),
        s: bokeh ? rand(6, 14) : rand(15, 46),
        sway: rand(8, 22),
        phase: Math.random() * TAU,
        alpha: bokeh ? rand(0.035, 0.075) : rand(0.16, 0.55),
        bokeh
      };
    }

    function makeMote() {
      return {
        x: Math.random() * W,
        y: Math.random() * H,
        r: rand(0.6, 1.7),
        vy: -rand(3, 13),
        phase: Math.random() * TAU,
        twinkle: rand(0.7, 2.2),
        drift: rand(4, 12),
        alpha: rand(0.22, 0.62)
      };
    }

    function populate() {
      const count = clamp(Math.round(W * H / 15000), 46, 130);
      const moteCount = clamp(Math.round(W * H / 27000), 22, 62);
      flakes = Array.from({ length: count }, makeFlake);
      motes = Array.from({ length: moteCount }, makeMote);
    }

    function draw(time) {
      ctx.clearRect(0, 0, W, H);
      ctx.save();
      for (const f of flakes) {
        ctx.globalAlpha = f.alpha;
        ctx.fillStyle = '#fdf8ed';
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, TAU);
        ctx.fill();
      }
      ctx.globalCompositeOperation = 'lighter';
      for (const m of motes) {
        const tw = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(time * 0.001 * m.twinkle + m.phase));
        ctx.globalAlpha = m.alpha * tw;
        ctx.fillStyle = '#f4d998';
        ctx.save();
        ctx.translate(m.x, m.y);
        ctx.rotate(m.phase);
        ctx.beginPath();
        ctx.moveTo(0, -m.r * 2.2);
        ctx.lineTo(m.r * 0.5, -m.r * 0.5);
        ctx.lineTo(m.r * 2.2, 0);
        ctx.lineTo(m.r * 0.5, m.r * 0.5);
        ctx.lineTo(0, m.r * 2.2);
        ctx.lineTo(-m.r * 0.5, m.r * 0.5);
        ctx.lineTo(-m.r * 2.2, 0);
        ctx.lineTo(-m.r * 0.5, -m.r * 0.5);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }

    function frame(now) {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      for (const f of flakes) {
        f.y += f.s * dt;
        f.x += Math.sin(now * 0.00055 + f.phase) * f.sway * dt + 3.2 * dt;
        if (f.y > H + 20) { f.y = -20; f.x = Math.random() * W; }
        if (f.x > W + 20) f.x = -20;
      }
      for (const m of motes) {
        m.y += m.vy * dt;
        m.x += Math.sin(now * 0.0007 + m.phase) * m.drift * dt;
        if (m.y < -20) { m.y = H + 20; m.x = Math.random() * W; }
        if (m.x > W + 20) m.x = -20;
        if (m.x < -20) m.x = W + 20;
      }
      draw(now);
      requestAnimationFrame(frame);
    }

    function resize() {
      W = window.innerWidth;
      H = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      populate();
      draw(performance.now());
      if (!reduceMotion && !started) {
        started = true;
        last = performance.now();
        requestAnimationFrame(frame);
      }
    }

    window.addEventListener('resize', resize, { passive: true });
    resize();
    return { resize };
  })();

  /* ── 八音盒 & 圣诞音效 ────────────────────── */
  const NoelSound = (() => {
    let ctx = null;
    let master = null;
    let wet = null;
    let timer = 0;
    let started = false;
    let enabled = false;

    const BPM = 72;
    const BEAT = 60 / BPM;

    // Silent Night · 八音盒版（简化节拍，公有领域旋律）
    const MELODY = [
      ['G4', 1.2], ['A4', 0.6], ['G4', 1.4], ['E4', 2.0],
      ['G4', 1.2], ['A4', 0.6], ['G4', 1.4], ['E4', 2.0], [null, 1.0],
      ['D5', 1.2], ['D5', 0.6], ['B4', 1.4], ['C5', 2.0],
      ['C5', 1.2], ['C5', 0.6], ['G4', 1.4], ['G4', 2.0], [null, 1.0],
      ['A4', 1.6], ['A4', 0.6], ['C5', 1.4], ['B4', 1.2],
      ['A4', 1.2], ['G4', 0.6], ['A4', 1.2], ['G4', 0.6], ['E4', 2.2],
      ['A4', 1.6], ['A4', 0.6], ['C5', 1.4], ['B4', 1.2],
      ['A4', 1.2], ['G4', 0.6], ['A4', 1.2], ['G4', 0.6], ['E4', 2.2], [null, 1.0],
      ['D5', 1.6], ['D5', 0.6], ['F5', 1.4], ['D5', 1.2],
      ['B4', 1.2], ['C5', 0.6], ['E5', 2.2],
      ['C5', 1.4], ['G4', 0.6], ['E4', 1.4], ['G4', 0.6], ['F4', 1.2], ['D4', 1.2], ['C5', 2.8],
      [null, 3.0]
    ];

    const SEMITONE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

    function freqOf(name) {
      const m = /^([A-G])(#?)(\d)$/.exec(name);
      if (!m) return 440;
      const midi = 12 * (parseInt(m[3], 10) + 1) + SEMITONE[m[1]] + (m[2] ? 1 : 0);
      return 440 * Math.pow(2, (midi - 69) / 12);
    }

    function impulse(seconds = 3.2, decay = 2.5) {
      const rate = ctx.sampleRate;
      const len = Math.floor(rate * seconds);
      const buffer = ctx.createBuffer(2, len, rate);
      for (let channel = 0; channel < 2; channel++) {
        const data = buffer.getChannelData(channel);
        for (let i = 0; i < len; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
        }
      }
      return buffer;
    }

    function ensure() {
      if (ctx) return true;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      try {
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = 0;
        master.connect(ctx.destination);

        const convolver = ctx.createConvolver();
        convolver.buffer = impulse();
        wet = ctx.createGain();
        wet.gain.value = 0.42;
        wet.connect(convolver);
        convolver.connect(master);
        return true;
      } catch (err) {
        ctx = null;
        return false;
      }
    }

    function musicBox(freq, at, beats, gain = 0.08, type = 'triangle') {
      const dur = Math.max(0.38, beats * BEAT);
      const end = at + dur * 1.7 + 0.35;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(gain, at + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, at + dur * 1.55 + 0.22);

      const o1 = ctx.createOscillator();
      o1.type = type;
      o1.frequency.value = freq;
      o1.connect(g);

      const o2 = ctx.createOscillator();
      o2.type = 'sine';
      o2.frequency.value = freq * 2.004;
      const g2 = ctx.createGain();
      g2.gain.value = 0.18;
      o2.connect(g2);
      g2.connect(g);

      g.connect(master);
      g.connect(wet);

      o1.start(at); o2.start(at);
      o1.stop(end); o2.stop(end);
    }

    function scheduleMusic() {
      if (!ctx) return;
      const start = ctx.currentTime + 0.18;
      let cursor = 0;
      MELODY.forEach(([name, beats]) => {
        if (name) musicBox(freqOf(name), start + cursor * BEAT, beats, 0.082);
        cursor += beats;
      });
      clearTimeout(timer);
      timer = window.setTimeout(scheduleMusic, Math.max(1500, (cursor * BEAT + 0.7) * 1000));
    }

    function intro() {
      if (!ctx) return;
      const t = ctx.currentTime + 0.08;
      ['C5', 'E5', 'G5', 'C6'].forEach((name, i) => {
        musicBox(freqOf(name), t + i * 0.1, 0.5, 0.055);
      });
    }

    function noiseWhoosh(at, duration = 0.55, gain = 0.13) {
      const len = Math.floor(ctx.sampleRate * duration);
      const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < len; i++) {
        const k = i / len;
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - k, 2.6) * (0.2 + Math.sin(k * Math.PI) * 0.8);
      }
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1300, at);
      filter.frequency.exponentialRampToValueAtTime(360, at + duration);
      filter.Q.value = 0.9;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, at);
      g.gain.linearRampToValueAtTime(gain, at + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, at + duration);
      src.connect(filter);
      filter.connect(g);
      g.connect(master);
      g.connect(wet);
      src.start(at);
    }

    function setEnabled(next) {
      if (next) {
        if (!ensure()) return false;
        if (ctx.state === 'suspended') ctx.resume().catch(() => {});
        enabled = true;
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.setTargetAtTime(0.72, ctx.currentTime, 0.35);
        if (!started) {
          started = true;
          intro();
          scheduleMusic();
        }
        return true;
      }
      enabled = false;
      if (ctx) {
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.setTargetAtTime(0, ctx.currentTime, 0.12);
      }
      return false;
    }

    function sfx(kind, seed = 0) {
      if (!enabled || !ctx) return;
      const t = ctx.currentTime + 0.02;
      if (kind === 'chime') {
        const scale = ['C6', 'D6', 'E6', 'G6', 'A6', 'C7'];
        const i = Math.abs(seed | 0) % scale.length;
        musicBox(freqOf(scale[i]), t, 0.45, 0.048, 'sine');
        musicBox(freqOf(scale[(i + 2) % scale.length]), t + 0.085, 0.5, 0.032, 'sine');
      } else if (kind === 'wish') {
        ['C5', 'E5', 'G5', 'C6', 'E6'].forEach((n, i) => musicBox(freqOf(n), t + i * 0.09, 0.5, 0.05));
      } else if (kind === 'gift') {
        noiseWhoosh(t, 0.6, 0.13);
        ['C6', 'E6', 'G6', 'C7'].forEach((n, i) => musicBox(freqOf(n), t + 0.18 + i * 0.075, 0.55, 0.05));
      } else if (kind === 'sparkle') {
        ['G6', 'C7', 'E7'].forEach((n, i) => musicBox(freqOf(n), t + i * 0.06, 0.35, 0.03, 'sine'));
      } else if (kind === 'clear') {
        ['E6', 'C6', 'A5'].forEach((n, i) => musicBox(freqOf(n), t + i * 0.09, 0.4, 0.035, 'sine'));
      } else if (kind === 'auto') {
        ['G5', 'B5', 'D6'].forEach((n, i) => musicBox(freqOf(n), t + i * 0.07, 0.4, 0.036, 'sine'));
      }
    }

    return {
      setEnabled,
      sfx,
      get enabled() { return enabled; }
    };
  })();

  /* ── 圣诞树 ───────────────────────────────── */
  const ORN = {
    ruby:    { label: '红宝石球', short: '红宝球', kind: 'bauble', colors: ['#ffd0d8', '#e63a57', '#9a0b24', '#4c0511'], glow: 'red', accent: '#ffd6dc' },
    gold:    { label: '鎏金球',   short: '金辉球', kind: 'bauble', colors: ['#fff9df', '#e4bd68', '#a8772f', '#59360b'], glow: 'gold', accent: '#fff1c1' },
    emerald: { label: '祖母绿球', short: '祖母绿', kind: 'bauble', colors: ['#c4ffe8', '#32a57d', '#0b5d44', '#01281e'], glow: 'emerald', accent: '#d6ffed' },
    pearl:   { label: '月光珍珠', short: '月光珠', kind: 'bauble', colors: ['#ffffff', '#fff2db', '#dec8a4', '#8d7757'], glow: 'warm', accent: '#ffffff' },
    star:    { label: '伯利恒星', short: '伯利恒星', kind: 'star',   colors: ['#fff9dc', '#efcf80', '#b07e2e'], glow: 'gold' },
    snow:    { label: '水晶雪花', short: '水晶雪花', kind: 'snow',   colors: ['#f8feff', '#d0f4ff', '#7fb6c9'], glow: 'ice' },
    bell:    { label: '黄金铃铛', short: '黄金铃铛', kind: 'bell',   colors: ['#fff6d0', '#e2ba64', '#8e6226'], glow: 'gold' },
    candy:   { label: '拐杖糖',   short: '拐杖糖',  kind: 'candy',  colors: ['#fffaf0', '#c71634', '#e5bd6e'], glow: 'warm' },
    gift:    { label: '丝带礼盒', short: '丝带礼盒', kind: 'gift',   colors: ['#288a65', '#e6c070', '#b3122e'], glow: 'red' }
  };
  const ORN_ORDER = ['ruby', 'gold', 'emerald', 'pearl', 'star', 'snow', 'bell', 'candy', 'gift'];
  const STYLE_CYCLE = ['ruby', 'gold', 'star', 'emerald', 'snow', 'gold', 'bell', 'pearl', 'ruby', 'gift', 'candy', 'star', 'emerald', 'gold', 'snow', 'bell'];

  const TIERS = [
    { t: 0.18, n: 5,  phase: 0.35 },
    { t: 0.275, n: 6, phase: 1.15 },
    { t: 0.37, n: 7,  phase: 0.55 },
    { t: 0.465, n: 8, phase: 1.35 },
    { t: 0.56, n: 9,  phase: 0.20 },
    { t: 0.655, n: 10, phase: 0.95 },
    { t: 0.75, n: 11, phase: 0.45 },
    { t: 0.845, n: 12, phase: 1.20 },
    { t: 0.94, n: 13, phase: 0.75 }
  ];
  const SLOT_COUNT = TIERS.reduce((sum, tier) => sum + tier.n, 0);
  const INITIAL_TARGET = 27;
  const AUTO_TARGET = 49;

  const RHO = (t) => 0.96 * Math.pow(t, 0.86) + 0.035;
  const GLOW_RGB = {
    gold: [255, 222, 152], warm: [255, 247, 227], red: [255, 86, 112],
    emerald: [128, 255, 205], ice: [191, 241, 255]
  };

  function makeGlowSprite(rgb, strength = 0.9) {
    const canvas = doc.createElement('canvas');
    canvas.width = canvas.height = 128;
    const c = canvas.getContext('2d');
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${strength})`);
    g.addColorStop(0.16, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${strength * 0.64})`);
    g.addColorStop(0.4, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${strength * 0.23})`);
    g.addColorStop(0.7, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${strength * 0.05})`);
    g.addColorStop(1, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0)`);
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
    return canvas;
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    const rr = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    ctx.lineTo(x + rr, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
    ctx.lineTo(x, y + rr);
    ctx.quadraticCurveTo(x, y, x + rr, y);
    ctx.closePath();
  }

  function starPath(ctx, outer, inner, points, rotation = -Math.PI / 2) {
    ctx.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const radius = i % 2 ? inner : outer;
      const a = rotation + (i * Math.PI) / points;
      const x = Math.cos(a) * radius;
      const y = Math.sin(a) * radius;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  const Tree = (() => {
    const canvas = $('#treeCanvas');
    const stageWindow = $('#stageWindow');
    const ctx = canvas ? canvas.getContext('2d') : null;
    if (!canvas || !ctx || !stageWindow) return null;

    const decoCountEl = $('#decoCount');
    const decoTipEl = $('#decoTip');
    const spinToggle = $('#spinToggle');
    const spinLabel = $('#spinLabel');
    const autoBtn = $('#autoBtn');
    const clearBtn = $('#clearBtn');
    const ornamentList = $('#ornamentList');
    const dock = $('#dock');

    const sprites = {};
    Object.keys(GLOW_RGB).forEach(key => { sprites[key] = makeGlowSprite(GLOW_RGB[key], key === 'warm' ? 0.75 : 0.92); });

    const state = {
      W: 0, H: 0, dpr: 1, sprigLimit: 1900,
      cx: 0, topY: 0, baseY: 0, treeH: 0, R: 0,
      rot: 0, time: 0, speed: 0, visualSpeed: 0.27,
      userPaused: reduceMotion,
      visible: true,
      ornaments: [],
      slots: [],
      selectedStyle: 'ruby',
      pointer: { x: 0, y: 0, inside: false },
      previewSlot: -1,
      draggingStyle: null,
      autoRunning: false,
      autoTimer: 0,
      autoRunId: 0,
      tipTimer: 0,
      lastTick: 0
    };

    const DEFAULT_TIP = '拖拽或点选一件挂饰，再轻点树冠把它挂上去。';

    /* 生成的树针 */
    const rnd = mulberry32(261225);
    const sprigs = [];
    (function buildSprigs() {
      const count = 1900;
      for (let i = 0; i < count; i++) {
        const t = 0.012 + Math.pow(rnd(), 0.87) * 0.982;
        const edge = Math.pow(rnd(), 0.48);
        const rr = RHO(t) * (0.06 + 0.99 * edge);
        const angle = rnd() * TAU;
        const taper = 0.52 + t * 0.72;
        const lenR = (0.035 + rnd() * 0.07) * taper;
        const lenY = (0.010 + rnd() * 0.028) * taper;
        const twist = 0.38 + rnd() * 0.24;
        const toneRoll = rnd();
        const tone = toneRoll < 0.052 ? 'gold' : (toneRoll < 0.092 ? 'frost' : 'green');
        const shade = rnd() * 0.42;
        const ux = Math.cos(angle), uz = Math.sin(angle);
        const tx = -uz, tz = ux;
        const bx = ux * rr, bz = uz * rr;
        sprigs.push({
          t, angle, tone, shade,
          bx, bz,
          mx: bx + ux * lenR,
          mz: bz + uz * lenR,
          s1x: bx + ux * lenR * 0.72 + tx * lenR * twist,
          s1z: bz + uz * lenR * 0.72 + tz * lenR * twist,
          s2x: bx + ux * lenR * 0.72 - tx * lenR * twist,
          s2z: bz + uz * lenR * 0.72 - tz * lenR * twist,
          lenY
        });
      }
    })();

    const LEAF_PALETTE = [
      'rgba(4,22,15,.55)', 'rgba(6,30,21,.6)', 'rgba(8,40,28,.66)', 'rgba(11,52,36,.72)',
      'rgba(15,66,46,.78)', 'rgba(22,83,58,.82)', 'rgba(31,100,70,.86)', 'rgba(45,120,84,.88)',
      'rgba(65,141,98,.9)', 'rgba(92,161,111,.9)', 'rgba(130,180,125,.9)', 'rgba(182,199,143,.86)'
    ];
    const GOLD_PALETTE = [
      'rgba(112,83,37,.36)', 'rgba(144,105,44,.44)', 'rgba(177,132,57,.52)', 'rgba(205,160,79,.6)',
      'rgba(229,187,107,.68)', 'rgba(245,213,143,.76)', 'rgba(255,235,184,.82)', 'rgba(255,246,220,.88)'
    ];
    const FROST_PALETTE = [
      'rgba(77,115,109,.32)', 'rgba(104,151,144,.4)', 'rgba(141,190,183,.48)', 'rgba(184,225,221,.56)',
      'rgba(227,249,248,.66)', 'rgba(247,255,255,.75)'
    ];

    /* 金色灯串 */
    const spiral = [];
    (function buildSpiral() {
      const turns = 5.4;
      const points = 232;
      for (let i = 0; i <= points; i++) {
        const s = i / points;
        const t = 0.055 + s * 0.9;
        spiral.push({
          t,
          angle: 0.45 + s * TAU * turns,
          color: (i % 8 === 0) ? i : -1,
          phase: i * 1.73
        });
      }
    })();
    const SPIRAL_BULBS = spiral.filter(p => p.color >= 0).map((p, i) => ({
      t: p.t,
      angle: p.angle,
      color: ['gold', 'warm', 'gold', 'red', 'gold', 'ice', 'warm', 'gold', 'red'][i % 9],
      phase: p.phase
    }));

    /* 随机的星星灯 */
    const FAIRY = [];
    (function buildFairy() {
      const picks = ['gold', 'gold', 'warm', 'red', 'gold', 'ice', 'warm', 'gold', 'emerald'];
      for (let i = 0; i < 42; i++) {
        const t = 0.08 + rnd() * 0.86;
        FAIRY.push({
          t,
          angle: rnd() * TAU,
          rr: RHO(t) * (0.78 + rnd() * 0.2),
          color: picks[i % picks.length],
          phase: rnd() * TAU,
          size: 0.008 + rnd() * 0.006
        });
      }
    })();

    /* 槽位 */
    (function buildSlots() {
      TIERS.forEach((tier, ti) => {
        tier.slots = [];
        const offset = tier.phase + ti * 0.17;
        for (let i = 0; i < tier.n; i++) {
          const slot = {
            index: state.slots.length,
            tier: ti,
            local: i,
            t: tier.t,
            angle: offset + (i / tier.n) * TAU,
            ornament: null
          };
          state.slots.push(slot);
          tier.slots.push(slot);
        }
      });
    })();

    /* ── 绘制函数 ─────────────────────────────── */
    function drawGlowSprite(x, y, size, alpha, key, composite = 'lighter') {
      if (alpha <= 0.001) return;
      ctx.save();
      ctx.globalCompositeOperation = composite;
      ctx.globalAlpha = alpha;
      ctx.drawImage(sprites[key], x - size / 2, y - size / 2, size, size);
      ctx.restore();
    }

    function drawGround() {
      const R = state.R;
      const gy = state.baseY + R * 0.24;
      ctx.save();
      ctx.translate(state.cx, gy);
      ctx.scale(1, 0.3);
      const g = ctx.createRadialGradient(0, 0, R * 0.12, 0, 0, R * 2.05);
      g.addColorStop(0, 'rgba(0,0,0,.62)');
      g.addColorStop(0.45, 'rgba(0,0,0,.32)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, R * 2.05, 0, TAU);
      ctx.fill();
      ctx.restore();

      drawGlowSprite(state.cx, gy, R * 3.6, 0.32, 'gold');
      drawGlowSprite(state.cx, gy, R * 2.2, 0.2, 'warm');
    }

    function drawBody() {
      const { cx, topY, treeH, R, baseY } = state;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx, topY + 4);
      const steps = 42;
      for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        ctx.lineTo(cx + R * RHO(t), topY + t * treeH);
      }
      ctx.quadraticCurveTo(cx, baseY + R * 0.44, cx - R * RHO(1), baseY);
      for (let i = steps - 1; i >= 0; i--) {
        const t = i / steps;
        ctx.lineTo(cx - R * RHO(t), topY + t * treeH);
      }
      ctx.closePath();

      const bodyGrad = ctx.createLinearGradient(0, topY, 0, baseY + R * 0.3);
      bodyGrad.addColorStop(0, 'rgba(8,36,26,.93)');
      bodyGrad.addColorStop(0.45, 'rgba(5,27,20,.95)');
      bodyGrad.addColorStop(0.82, 'rgba(3,17,12,.97)');
      bodyGrad.addColorStop(1, 'rgba(1,8,6,.99)');
      ctx.fillStyle = bodyGrad;
      ctx.fill();

      ctx.save();
      ctx.clip();
      const light = ctx.createRadialGradient(cx - R * 0.28, topY + treeH * 0.42, R * 0.04, cx, topY + treeH * 0.52, R * 1.3);
      light.addColorStop(0, 'rgba(45,118,86,.42)');
      light.addColorStop(0.4, 'rgba(23,77,56,.22)');
      light.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = light;
      ctx.fillRect(cx - R * 1.2, topY, R * 2.4, treeH + R * 0.5);

      const warm = ctx.createRadialGradient(cx + R * 0.5, topY + treeH * 0.38, 0, cx + R * 0.5, topY + treeH * 0.38, R * 0.9);
      warm.addColorStop(0, 'rgba(224,175,86,.18)');
      warm.addColorStop(0.55, 'rgba(152,95,36,.06)');
      warm.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = warm;
      ctx.fillRect(cx - R * 1.2, topY, R * 2.4, treeH + R * 0.5);
      ctx.restore();

      // 淡淡的树干
      const trunk = ctx.createLinearGradient(cx, baseY - R * 0.06, cx, baseY + R * 0.32);
      trunk.addColorStop(0, 'rgba(62,38,19,.84)');
      trunk.addColorStop(1, 'rgba(19,10,5,.9)');
      ctx.fillStyle = trunk;
      ctx.beginPath();
      ctx.moveTo(cx - R * 0.09, baseY + R * 0.01);
      ctx.lineTo(cx + R * 0.09, baseY + R * 0.01);
      ctx.lineTo(cx + R * 0.13, baseY + R * 0.32);
      ctx.lineTo(cx - R * 0.13, baseY + R * 0.32);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    }

    function drawFoliage() {
      const { cx, topY, treeH, R, rot } = state;
      const cosR = Math.cos(rot), sinR = Math.sin(rot);
      const line = Math.max(0.75, treeH / 440 * 0.95);

      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      const leafCount = Math.min(sprigs.length, state.sprigLimit);
      for (let i = 0; i < leafCount; i++) {
        const s = sprigs[i];
        const bx = s.bx, bz = s.bz;
        const xr = bx * cosR + bz * sinR;
        const zr = -bx * sinR + bz * cosR;
        const p = 1 + zr * 0.10;
        const y3 = s.t * treeH;
        const bX = cx + xr * R * p;
        const bY = topY + y3 + zr * R * 0.14;
        const f = clamp(zr / Math.max(RHO(s.t), 0.08), -1, 1);
        const lx = clamp(xr / Math.max(RHO(s.t) * R, 1), -1, 1);
        const lit = clamp(0.45 + 0.28 * f - 0.22 * lx, 0, 1);

        let palette, level;
        if (s.tone === 'gold') {
          palette = GOLD_PALETTE;
          level = Math.min(palette.length - 1, Math.floor(lit * (palette.length - 1) + s.shade * 0.5));
        } else if (s.tone === 'frost') {
          palette = FROST_PALETTE;
          level = Math.min(palette.length - 1, Math.floor(lit * (palette.length - 1) + s.shade * 0.45));
        } else {
          palette = LEAF_PALETTE;
          level = Math.min(palette.length - 1, Math.floor(lit * (palette.length - 1) + s.shade));
        }
        ctx.strokeStyle = palette[level];
        ctx.lineWidth = s.tone === 'gold' ? line * 0.78 : line;

        // 主枝
        const mx3 = s.mx, mz3 = s.mz;
        const mxr = mx3 * cosR + mz3 * sinR;
        const mzr = -mx3 * sinR + mz3 * cosR;
        const mX = cx + mxr * R * (1 + mzr * 0.10);
        const mY = topY + y3 + s.lenY * 0.7 + mzr * R * 0.14;

        // 两侧绒针
        const s1xr = s.s1x * cosR + s.s1z * sinR;
        const s1zr = -s.s1x * sinR + s.s1z * cosR;
        const s1X = cx + s1xr * R * (1 + s1zr * 0.10);
        const s1Y = topY + y3 + s.lenY * 0.58 + s1zr * R * 0.14;

        const s2xr = s.s2x * cosR + s.s2z * sinR;
        const s2zr = -s.s2x * sinR + s.s2z * cosR;
        const s2X = cx + s2xr * R * (1 + s2zr * 0.10);
        const s2Y = topY + y3 + s.lenY * 0.58 + s2zr * R * 0.14;

        ctx.beginPath();
        ctx.moveTo(bX, bY);
        ctx.lineTo(mX, mY);
        ctx.moveTo(bX, bY);
        ctx.lineTo(s1X, s1Y);
        ctx.moveTo(bX, bY);
        ctx.lineTo(s2X, s2Y);
        ctx.stroke();
      }
      ctx.restore();

      // 树尖的一小簇
      ctx.save();
      ctx.strokeStyle = 'rgba(32,88,60,.9)';
      ctx.lineWidth = line;
      ctx.lineCap = 'round';
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * TAU + 0.3;
        const yy = topY + 12 + i * 2.2;
        const dx = Math.cos(a) * (R * 0.08 + i * 0.8);
        const dz = Math.sin(a) * (R * 0.08 + i * 0.8);
        ctx.beginPath();
        ctx.moveTo(cx + dx * 0.2, yy);
        ctx.lineTo(cx + dx, yy + 8 + i * 0.8);
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawSpiralAndFairy() {
      const { cx, topY, treeH, R, rot, time } = state;
      ctx.save();

      // 螺旋金线
      let prev = null;
      ctx.lineCap = 'round';
      for (let i = 0; i < spiral.length; i++) {
        const sp = spiral[i];
        const a = sp.angle - rot;
        const rn = RHO(sp.t) * 1.008;
        const xr = Math.cos(a) * rn;
        const zr = Math.sin(a) * rn;
        const p = 1 + zr * 0.10;
        const pt = {
          x: cx + xr * R * p,
          y: topY + sp.t * treeH + zr * R * 0.14,
          f: Math.sin(a)
        };
        if (prev) {
          const front = clamp((prev.f + pt.f) * 0.5 * 0.5 + 0.5, 0, 1);
          ctx.globalAlpha = 0.18 + 0.58 * front;
          ctx.strokeStyle = '#ffe2a1';
          ctx.lineWidth = 1.05 + front * 0.85;
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(pt.x, pt.y);
          ctx.stroke();
        }
        prev = pt;
      }

      // 螺旋上的小灯
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < SPIRAL_BULBS.length; i++) {
        const b = SPIRAL_BULBS[i];
        const a = b.angle - rot;
        const rn = RHO(b.t) * 1.022;
        const xr = Math.cos(a) * rn;
        const zr = Math.sin(a) * rn;
        const p = 1 + zr * 0.10;
        const x = cx + xr * R * p;
        const y = topY + b.t * treeH + zr * R * 0.14;
        const front = 0.5 + 0.5 * Math.sin(a);
        const twinkle = 0.62 + 0.38 * Math.sin(time * 2.2 + b.phase);
        const alpha = (0.3 + 0.7 * front) * twinkle;
        const size = R * (0.44 + 0.1 * front);
        ctx.globalAlpha = alpha * 0.8;
        ctx.drawImage(sprites[b.color], x - size / 2, y - size / 2, size, size);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = b.color === 'red' ? '#ffe1e4' : (b.color === 'ice' ? '#f2fdff' : '#fff7df');
        ctx.beginPath();
        ctx.arc(x, y, Math.max(1.7, R * 0.013), 0, TAU);
        ctx.fill();
      }

      // 随机星星灯
      const fairyCount = state.W < 520 ? 32 : FAIRY.length;
      for (let i = 0; i < fairyCount; i++) {
        const b = FAIRY[i];
        const a = b.angle - rot;
        const rn = b.rr;
        const xr = Math.cos(a) * rn;
        const zr = Math.sin(a) * rn;
        const p = 1 + zr * 0.10;
        const x = cx + xr * R * p;
        const y = topY + b.t * treeH + zr * R * 0.14;
        const f = clamp(Math.sin(a), -1, 1);
        const twinkle = 0.55 + 0.45 * Math.sin(time * 2.7 + b.phase);
        const alpha = (0.24 + 0.76 * (0.5 + 0.5 * f)) * twinkle;
        const size = R * b.size * 5.2;
        ctx.globalAlpha = alpha * 0.82;
        ctx.drawImage(sprites[b.color], x - size / 2, y - size / 2, size, size);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = '#fff9e9';
        ctx.beginPath();
        ctx.arc(x, y, Math.max(1.1, R * 0.0095), 0, TAU);
        ctx.fill();
      }

      ctx.restore();
    }

    function drawBauble(colors, r, def) {
      // 挂环
      ctx.strokeStyle = 'rgba(235,199,118,.95)';
      ctx.lineWidth = r * 0.12;
      ctx.beginPath();
      ctx.arc(0, -r * 1.2, r * 0.17, 0, TAU);
      ctx.stroke();

      // 金帽
      const cap = ctx.createLinearGradient(-r * 0.3, -r * 1.1, r * 0.3, -r * 0.75);
      cap.addColorStop(0, '#fff1c0');
      cap.addColorStop(0.45, '#d6aa55');
      cap.addColorStop(1, '#8f6327');
      ctx.fillStyle = cap;
      roundRectPath(ctx, -r * 0.3, -r * 1.1, r * 0.6, r * 0.34, r * 0.09);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,249,224,.55)';
      roundRectPath(ctx, -r * 0.22, -r * 1.07, r * 0.5, r * 0.06, r * 0.03);
      ctx.fill();

      // 球体
      const ball = ctx.createRadialGradient(-r * 0.34, -r * 0.4, r * 0.04, 0, 0, r * 1.24);
      ball.addColorStop(0, colors[0]);
      ball.addColorStop(0.24, colors[1]);
      ball.addColorStop(0.66, colors[2]);
      ball.addColorStop(1, colors[3]);
      ctx.fillStyle = ball;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = 'rgba(24,9,4,.32)';
      ctx.lineWidth = Math.max(0.8, r * 0.055);
      ctx.stroke();

      // 高光与反光
      ctx.save();
      ctx.rotate(-0.55);
      const shine = ctx.createLinearGradient(-r * 0.35, -r * 0.42, r * 0.1, r * 0.15);
      shine.addColorStop(0, 'rgba(255,255,255,.58)');
      shine.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = shine;
      ctx.beginPath();
      ctx.ellipse(-r * 0.32, -r * 0.36, r * 0.25, r * 0.42, 0.1, 0, TAU);
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = def.accent || 'rgba(255,255,255,.6)';
      ctx.lineWidth = Math.max(0.8, r * 0.055);
      ctx.globalAlpha *= 0.45;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.81, Math.PI * 0.22, Math.PI * 0.64);
      ctx.stroke();
    }

    function drawStarOrnament(colors, r, time, phase) {
      ctx.save();
      ctx.rotate(-0.08 + Math.sin(time * 0.8 + phase) * 0.06);
      const g = ctx.createLinearGradient(-r, -r, r, r);
      g.addColorStop(0, colors[0]);
      g.addColorStop(0.45, colors[1]);
      g.addColorStop(1, colors[2]);
      ctx.fillStyle = g;
      starPath(ctx, r * 1.34, r * 0.52, 5, -Math.PI / 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,248,219,.78)';
      ctx.lineWidth = Math.max(0.7, r * 0.055);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.55)';
      ctx.beginPath();
      ctx.ellipse(-r * 0.2, -r * 0.4, r * 0.12, r * 0.3, -0.4, 0, TAU);
      ctx.fill();
      ctx.restore();
    }

    function drawSnowOrnament(colors, r) {
      ctx.save();
      ctx.rotate(Math.PI / 6);
      ctx.strokeStyle = colors[0];
      ctx.lineWidth = Math.max(0.9, r * 0.16);
      ctx.lineCap = 'round';
      const arm = r * 1.25;
      for (let i = 0; i < 6; i++) {
        ctx.save();
        ctx.rotate((i / 6) * TAU);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -arm);
        ctx.moveTo(0, -arm * 0.58);
        ctx.lineTo(-arm * 0.24, -arm * 0.8);
        ctx.moveTo(0, -arm * 0.58);
        ctx.lineTo(arm * 0.24, -arm * 0.8);
        ctx.moveTo(0, -arm * 0.8);
        ctx.lineTo(-arm * 0.2, -arm * 0.98);
        ctx.moveTo(0, -arm * 0.8);
        ctx.lineTo(arm * 0.2, -arm * 0.98);
        ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = colors[0];
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.23, 0, TAU);
      ctx.fill();
      ctx.fillStyle = 'rgba(133,206,230,.75)';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.11, 0, TAU);
      ctx.fill();
      ctx.restore();
    }

    function drawBellOrnament(colors, r) {
      ctx.save();
      // 挂环
      ctx.strokeStyle = 'rgba(244,213,142,.9)';
      ctx.lineWidth = r * 0.13;
      ctx.beginPath();
      ctx.arc(0, -r * 1.03, r * 0.18, 0, TAU);
      ctx.stroke();

      const g = ctx.createLinearGradient(-r * 0.6, -r, r * 0.6, r);
      g.addColorStop(0, colors[0]);
      g.addColorStop(0.45, colors[1]);
      g.addColorStop(1, colors[2]);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(-r * 0.82, r * 0.72);
      ctx.bezierCurveTo(-r * 0.64, r * 0.5, -r * 0.62, r * 0.06, -r * 0.48, -r * 0.42);
      ctx.bezierCurveTo(-r * 0.3, -r * 0.92, r * 0.3, -r * 0.92, r * 0.48, -r * 0.42);
      ctx.bezierCurveTo(r * 0.62, r * 0.06, r * 0.64, r * 0.5, r * 0.82, r * 0.72);
      ctx.quadraticCurveTo(r * 0.5, r * 0.84, 0, r * 0.78);
      ctx.quadraticCurveTo(-r * 0.5, r * 0.84, -r * 0.82, r * 0.72);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(83,48,10,.55)';
      ctx.lineWidth = Math.max(0.7, r * 0.06);
      ctx.stroke();

      ctx.fillStyle = 'rgba(255,252,234,.5)';
      ctx.beginPath();
      ctx.ellipse(-r * 0.26, -r * 0.36, r * 0.09, r * 0.36, 0.25, 0, TAU);
      ctx.fill();

      ctx.fillStyle = colors[1];
      ctx.beginPath();
      ctx.arc(0, r * 0.95, r * 0.2, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = 'rgba(85,50,12,.55)';
      ctx.lineWidth = Math.max(0.7, r * 0.05);
      ctx.stroke();

      // 红色蝴蝶结
      ctx.strokeStyle = '#b3122e';
      ctx.lineWidth = r * 0.24;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-r * 0.36, -r * 0.62);
      ctx.quadraticCurveTo(0, -r * 0.92, r * 0.36, -r * 0.62);
      ctx.stroke();
      ctx.fillStyle = '#d52d49';
      ctx.beginPath();
      ctx.arc(0, -r * 0.66, r * 0.15, 0, TAU);
      ctx.fill();
      ctx.restore();
    }

    function drawCandyOrnament(colors, r) {
      ctx.save();
      ctx.rotate(0.12 + Math.sin(state.time * 0.9) * 0.035);
      const w = r * 0.48;
      const path = () => {
        ctx.beginPath();
        ctx.moveTo(r * 0.16, -r * 1.18);
        ctx.bezierCurveTo(-r * 0.3, -r * 0.36, -r * 0.08, r * 0.27, r * 0.16, r * 0.56);
        ctx.bezierCurveTo(r * 0.42, r * 0.94, -r * 0.24, r * 1.2, -r * 0.74, r * 0.78);
      };
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = colors[0];
      ctx.lineWidth = w;
      path();
      ctx.stroke();
      ctx.strokeStyle = colors[1];
      ctx.lineWidth = w * 0.98;
      ctx.setLineDash([w * 0.62, w * 0.55]);
      ctx.lineDashOffset = w * 0.2;
      path();
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = 'rgba(255,255,255,.45)';
      ctx.lineWidth = Math.max(0.7, w * 0.14);
      ctx.beginPath();
      ctx.moveTo(r * 0.0, -r * 0.98);
      ctx.quadraticCurveTo(-r * 0.17, -r * 0.4, -r * 0.06, r * 0.12);
      ctx.stroke();
      // 丝带结
      ctx.strokeStyle = colors[2];
      ctx.lineWidth = r * 0.16;
      ctx.beginPath();
      ctx.moveTo(r * 0.0, -r * 1.05);
      ctx.quadraticCurveTo(r * 0.2, -r * 1.35, r * 0.38, -r * 1.1);
      ctx.quadraticCurveTo(r * 0.18, -r * 0.95, r * 0.0, -r * 1.05);
      ctx.stroke();
      ctx.restore();
    }

    function drawGiftOrnament(colors, r) {
      ctx.save();
      ctx.rotate(-0.1);
      const w = r * 2.08, h = r * 1.38;
      const bodyGrad = ctx.createLinearGradient(-w / 2, 0, w / 2, h);
      bodyGrad.addColorStop(0, '#3aa57c');
      bodyGrad.addColorStop(0.45, '#126a4d');
      bodyGrad.addColorStop(1, '#032a1e');
      ctx.fillStyle = bodyGrad;
      roundRectPath(ctx, -w / 2, -h * 0.34, w, h, r * 0.16);
      ctx.fill();
      ctx.strokeStyle = 'rgba(2,18,12,.35)';
      ctx.lineWidth = Math.max(0.7, r * 0.05);
      ctx.stroke();

      // 盒盖
      const lidGrad = ctx.createLinearGradient(0, -h * 0.55, 0, -h * 0.2);
      lidGrad.addColorStop(0, '#fff0c0');
      lidGrad.addColorStop(0.5, '#dfb763');
      lidGrad.addColorStop(1, '#a8792f');
      ctx.fillStyle = lidGrad;
      roundRectPath(ctx, -w * 0.55, -h * 0.55, w * 1.1, h * 0.34, r * 0.13);
      ctx.fill();
      ctx.strokeStyle = 'rgba(83,48,10,.36)';
      ctx.lineWidth = Math.max(0.7, r * 0.05);
      ctx.stroke();

      // 丝带
      const ribbon = ctx.createLinearGradient(-r * 0.2, 0, r * 0.2, 0);
      ribbon.addColorStop(0, '#a67a31');
      ribbon.addColorStop(0.35, '#ffe4a0');
      ribbon.addColorStop(0.65, '#e2b964');
      ribbon.addColorStop(1, '#8d6323');
      ctx.fillStyle = ribbon;
      ctx.fillRect(-r * 0.17, -h * 0.55, r * 0.34, h * 1.2);
      ctx.fillRect(-w * 0.55, -h * 0.27, w * 1.1, r * 0.24);

      // 蝴蝶结
      ctx.fillStyle = '#e5be6c';
      ctx.strokeStyle = '#78501c';
      ctx.lineWidth = Math.max(0.7, r * 0.07);
      ctx.beginPath();
      ctx.moveTo(0, -h * 0.58);
      ctx.bezierCurveTo(-r * 0.35, -r * 1.25, -r * 1.02, -r * 0.95, -r * 0.68, -r * 0.55);
      ctx.bezierCurveTo(-r * 0.45, -r * 0.35, -r * 0.2, -r * 0.48, 0, -h * 0.58);
      ctx.bezierCurveTo(r * 0.35, -r * 1.25, r * 1.02, -r * 0.95, r * 0.68, -r * 0.55);
      ctx.bezierCurveTo(r * 0.45, -r * 0.35, r * 0.2, -r * 0.48, 0, -h * 0.58);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -h * 0.58, r * 0.2, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    function drawOrnament(style, x, y, r, alpha, scale, phase) {
      if (alpha <= 0.01 || scale <= 0.01) return;
      const def = ORN[style] || ORN.ruby;
      const { time } = state;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(x, y);
      ctx.scale(scale, scale);

      // 柔光
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = alpha * 0.62;
      ctx.drawImage(sprites[def.glow], -r * 2.4, -r * 2.5, r * 4.8, r * 5);
      ctx.restore();

      // 轻轻摇晃
      ctx.rotate(Math.sin(time * 1.15 + phase) * 0.04);

      if (def.kind === 'bauble') drawBauble(def.colors, r, def);
      else if (def.kind === 'star') drawStarOrnament(def.colors, r, time, phase);
      else if (def.kind === 'snow') drawSnowOrnament(def.colors, r);
      else if (def.kind === 'bell') drawBellOrnament(def.colors, r);
      else if (def.kind === 'candy') drawCandyOrnament(def.colors, r);
      else if (def.kind === 'gift') drawGiftOrnament(def.colors, r);

      ctx.restore();
    }

    function projectSlot(slot) {
      const a = slot.angle - state.rot;
      const rn = RHO(slot.t) * 0.965;
      const xr = Math.cos(a) * rn;
      const zr = Math.sin(a) * rn;
      const p = 1 + zr * 0.10;
      const rLocal = state.treeH * 0.039 * (0.83 + 0.25 * slot.t);
      const r = rLocal * p;
      const x = state.cx + xr * state.R * p;
      const y = state.topY + slot.t * state.treeH + zr * state.R * 0.14 + r * 0.92;
      return { x, y, z: zr, p, r, f: clamp(Math.sin(a), -1, 1) };
    }

    function drawOrnaments(time) {
      const list = [];
      for (const orn of state.ornaments) {
        const slot = state.slots[orn.slot];
        if (!slot) continue;
        const pos = projectSlot(slot);
        const fade = clamp((pos.f + 0.3) / 0.42, 0, 1);
        const alpha = fade < 1 ? fade * fade * (3 - 2 * fade) : 1;
        if (alpha > 0.01) list.push({ orn, pos, alpha });
      }
      list.sort((a, b) => a.pos.z - b.pos.z);
      for (const item of list) {
        const orn = item.orn;
        const pop = clamp(orn.pop, 0, 1);
        // easeOutBack
        const c1 = 1.70158, c3 = c1 + 1;
        const ease = 1 + c3 * Math.pow(pop - 1, 3) + c1 * Math.pow(pop - 1, 2);
        const scale = (0.42 + 0.58 * ease) * (0.92 + 0.08 * pop);
        drawOrnament(orn.style, item.pos.x, item.pos.y, item.pos.r, item.alpha, scale, orn.phase);
        orn.pop = Math.min(1, pop + 0.045);
      }
      void time;
    }

    function drawPreview() {
      const slotIndex = state.previewSlot;
      if (slotIndex < 0) return;
      const slot = state.slots[slotIndex];
      if (!slot || slot.ornament) return;
      const pos = projectSlot(slot);
      if (pos.f < -0.08) return;
      const pulse = 0.65 + 0.35 * Math.sin(state.time * 4.2);
      ctx.save();
      ctx.globalAlpha = 0.72;
      ctx.strokeStyle = 'rgba(255,238,190,.85)';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([3, 5]);
      ctx.beginPath();
      ctx.arc(pos.x, pos.y - pos.r * 0.05, pos.r * (1.5 + pulse * 0.08), 0, TAU);
      ctx.stroke();
      ctx.restore();
      drawOrnament(state.selectedStyle, pos.x, pos.y, pos.r, 0.42, 0.93, 0.7);
    }

    function drawTopper(time) {
      const { cx, topY, treeH } = state;
      const outer = treeH * 0.068;
      const cy = topY - treeH * 0.012;
      const pulse = 1 + 0.035 * Math.sin(time * 2.4);

      drawGlowSprite(cx, cy, outer * 8, 0.62, 'gold');
      drawGlowSprite(cx, cy, outer * 4, 0.5, 'warm');

      // 光芒
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(time * 0.09);
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 4; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 4);
        const ray = ctx.createLinearGradient(0, -outer * 3.4, 0, outer * 3.4);
        ray.addColorStop(0, 'rgba(255,230,164,0)');
        ray.addColorStop(0.5, 'rgba(255,241,200,.38)');
        ray.addColorStop(1, 'rgba(255,230,164,0)');
        ctx.fillStyle = ray;
        ctx.beginPath();
        ctx.moveTo(0, -outer * 3.4);
        ctx.lineTo(outer * 0.14, 0);
        ctx.lineTo(0, outer * 3.4);
        ctx.lineTo(-outer * 0.14, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();

      // 五角星
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(pulse, pulse);
      const g = ctx.createLinearGradient(-outer, -outer, outer, outer);
      g.addColorStop(0, '#fffbe9');
      g.addColorStop(0.32, '#ffe3a0');
      g.addColorStop(0.68, '#d5a34b');
      g.addColorStop(1, '#f4d58e');
      ctx.fillStyle = g;
      starPath(ctx, outer, outer * 0.43, 5, -Math.PI / 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,249,226,.88)';
      ctx.lineWidth = Math.max(0.8, outer * 0.055);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.55)';
      ctx.beginPath();
      ctx.ellipse(-outer * 0.18, -outer * 0.34, outer * 0.08, outer * 0.22, -0.5, 0, TAU);
      ctx.fill();
      ctx.restore();
    }

    function draw() {
      if (!state.W || !state.H) return;
      ctx.clearRect(0, 0, state.W, state.H);

      // 决定预览位置
      if (state.draggingStyle) {
        // 拖拽过程中，预览位置由 dragover 事件负责更新
      } else if (state.pointer.inside) {
        state.previewSlot = findNearestSlot(state.pointer.x, state.pointer.y);
      } else {
        state.previewSlot = -1;
      }

      drawGround();
      drawBody();
      drawFoliage();
      drawSpiralAndFairy();
      drawOrnaments(state.time);
      drawPreview();
      drawTopper(state.time);
    }

    /* ── 槽位选择 ─────────────────────────────── */
    function insideTree(x, y) {
      const t = clamp((y - state.topY) / state.treeH, 0, 1);
      const half = state.R * RHO(t) * 1.14 + 16;
      return y > state.topY - state.R * 0.06 && y < state.baseY + state.R * 0.3 && Math.abs(x - state.cx) < half;
    }

    function findNearestSlot(x, y) {
      let best = -1, bestD = Infinity;
      for (const slot of state.slots) {
        if (slot.ornament) continue;
        const pos = projectSlot(slot);
        if (pos.f < -0.08) continue;
        const dx = x - pos.x, dy = y - pos.y;
        const d = dx * dx + dy * dy;
        if (d < bestD) { bestD = d; best = slot.index; }
      }
      if (best < 0) return -1;
      const limit = Math.max(48, state.R * 0.58);
      if (Math.sqrt(bestD) <= limit || insideTree(x, y)) return best;
      return -1;
    }

    function canvasPointFromEvent(event) {
      const rect = canvas.getBoundingClientRect();
      return { x: event.clientX - rect.left, y: event.clientY - rect.top };
    }

    /* ── 挂饰的增删 ───────────────────────────── */
    function updateCount(bump = true) {
      const n = state.ornaments.length;
      if (decoCountEl) decoCountEl.textContent = String(n);
      if (bump) {
        const badge = decoCountEl ? decoCountEl.closest('.dock__count') : null;
        if (badge) {
          badge.classList.remove('is-bump');
          void badge.offsetWidth;
          badge.classList.add('is-bump');
        }
      }
    }

    function setTip(text, tone = '', resetAfter = 0) {
      if (!decoTipEl) return;
      clearTimeout(state.tipTimer);
      decoTipEl.textContent = text;
      decoTipEl.classList.toggle('is-warn', tone === 'warn');
      decoTipEl.classList.toggle('is-good', tone === 'good');
      if (resetAfter > 0) {
        state.tipTimer = window.setTimeout(() => setTip(defaultTip()), resetAfter);
      }
    }

    function defaultTip() {
      const def = ORN[state.selectedStyle] || ORN.ruby;
      return `已选「${def.label}」 · 轻点树冠，或直接拖到树上。`;
    }

    function selectStyle(style, silent = false) {
      if (!ORN[style]) return;
      state.selectedStyle = style;
      $$('.ornament-btn', ornamentList).forEach(btn => {
        const on = btn.dataset.style === style;
        btn.classList.toggle('is-selected', on);
        btn.setAttribute('aria-pressed', String(on));
      });
      canvas.classList.add('can-place');
      if (!silent) setTip(defaultTip());
      else if (decoTipEl && !state.autoRunning) setTip(defaultTip());
    }

    function placeOrnament(style, slotIndex, opts = {}) {
      const slot = state.slots[slotIndex];
      if (!slot || slot.ornament) return false;
      const ornament = {
        slot: slotIndex,
        style: ORN[style] ? style : 'ruby',
        pop: 0,
        phase: rand(0, TAU)
      };
      slot.ornament = ornament;
      state.ornaments.push(ornament);
      if (!opts.noCount) updateCount(!state.autoRunning);
      return true;
    }

    function removeAllOrnaments(save = true) {
      state.slots.forEach(slot => { slot.ornament = null; });
      state.ornaments = [];
      state.previewSlot = -1;
      updateCount();
      if (save) saveDecor();
    }

    function saveDecor() {
      store.write('maison-noel-decor-v1', state.ornaments.map(o => ({ slot: o.slot, style: o.style })));
    }

    function getOrnamentScreenPos(slotIndex) {
      const slot = state.slots[slotIndex];
      if (!slot) return null;
      const pos = projectSlot(slot);
      const rect = canvas.getBoundingClientRect();
      return { x: rect.left + pos.x, y: rect.top + pos.y };
    }

    function burstOnTree(slotIndex, count = 12) {
      const p = getOrnamentScreenPos(slotIndex);
      if (!p) return;
      FX.burst(p.x, p.y, { count, colors: ['#fff4d2', '#eac26f', '#ffe8ac', '#fffdf5'], speed: 0.55, gravity: 130, size: 0.9 });
    }

    function placeFromPoint(style, x, y, clientX, clientY) {
      if (state.ornaments.length >= SLOT_COUNT) {
        setTip('整棵圣诞树都挂满啦，星光已经装不下了 ✦', 'good', 2400);
        return false;
      }
      const slotIndex = findNearestSlot(x, y);
      if (slotIndex < 0) {
        setTip('那里还没有可以挂饰的枝桠，换个位置试试。', 'warn', 2000);
        return false;
      }
      if (!placeOrnament(style, slotIndex)) {
        setTip('这个位置已经挂上啦，换一处枝桠吧。', 'warn', 2000);
        return false;
      }
      saveDecor();
      const pos = getOrnamentScreenPos(slotIndex);
      FX.burst(pos ? pos.x : clientX, pos ? pos.y : clientY, { count: 15, colors: ['#fff4d2', '#eac26f', '#ffe8ac', '#f6dfaa', '#fffdf5'], speed: 0.6, gravity: 140, size: 0.95 });
      NoelSound.sfx('chime', state.ornaments.length);
      setTip('挂好了 ✦ 再点一下树冠，继续把它装点得更丰盛。', 'good', 2200);
      return true;
    }

    /* ── 初始装饰 / 一键布置 ─────────────────── */
    function countInTier(tierIndex) {
      let count = 0;
      for (const slot of state.slots) if (slot.tier === tierIndex && slot.ornament) count++;
      return count;
    }

    function chooseGapLocal(tierIndex, extraLocals = []) {
      const tier = TIERS[tierIndex];
      const occupied = new Set(extraLocals);
      for (const slot of tier.slots) if (slot.ornament) occupied.add(slot.local);
      const free = [];
      for (let i = 0; i < tier.n; i++) if (!occupied.has(i)) free.push(i);
      if (!free.length) return -1;
      if (!occupied.size) {
        const pick = Math.floor(((tier.phase * 0.37 + 0.2) % 1) * tier.n);
        return free.includes(pick) ? pick : free[0];
      }
      let best = free[0], bestScore = -1;
      for (const candidate of free) {
        let nearest = Infinity;
        for (const other of occupied) {
          const dist = Math.min(Math.abs(candidate - other), tier.n - Math.abs(candidate - other));
          if (dist < nearest) nearest = dist;
        }
        const tie = 1 - Math.abs((((candidate + 0.5) / tier.n) + tier.phase) % 1 - 0.5);
        const score = nearest + tie * 0.01;
        if (score > bestScore) { bestScore = score; best = candidate; }
      }
      return best;
    }

    function computeAdditions(target) {
      const additions = [];
      const currentTotal = () => state.ornaments.length + additions.length;
      for (let ti = 0; ti < TIERS.length && currentTotal() < target; ti++) {
        const tier = TIERS[ti];
        const quota = Math.max(1, Math.round(tier.n * (target / SLOT_COUNT)));
        let need = quota - countInTier(ti);
        const pending = additions.filter(a => state.slots[a.slot].tier === ti).map(a => state.slots[a.slot].local);
        while (need > 0 && currentTotal() < target) {
          const local = chooseGapLocal(ti, pending);
          if (local < 0) break;
          const slot = tier.slots[local];
          additions.push({
            slot: slot.index,
            style: STYLE_CYCLE[(state.ornaments.length + additions.length) % STYLE_CYCLE.length]
          });
          pending.push(local);
          need--;
        }
      }
      // 如果配额没有填满（例如已有装饰集中在少数层），继续轮流补齐
      let safety = 0;
      while (currentTotal() < target && safety < 200) {
        let added = false;
        for (let ti = 0; ti < TIERS.length && currentTotal() < target; ti++) {
          const tier = TIERS[ti];
          const pending = additions.filter(a => state.slots[a.slot].tier === ti).map(a => state.slots[a.slot].local);
          const local = chooseGapLocal(ti, pending);
          if (local < 0) continue;
          additions.push({
            slot: tier.slots[local].index,
            style: STYLE_CYCLE[(state.ornaments.length + additions.length) % STYLE_CYCLE.length]
          });
          added = true;
        }
        if (!added) break;
        safety++;
      }
      return additions;
    }

    function applyInitialDecor() {
      const additions = computeAdditions(INITIAL_TARGET);
      additions.forEach(a => placeOrnament(a.style, a.slot, { noCount: true }));
      updateCount(false);
      saveDecor();
    }

    function restoreDecor() {
      const saved = store.read('maison-noel-decor-v1');
      if (!Array.isArray(saved)) {
        applyInitialDecor();
        return;
      }
      let changed = false;
      for (const entry of saved) {
        if (!entry || typeof entry !== 'object') continue;
        const slot = state.slots[Number(entry.slot)];
        if (!slot || slot.ornament || !ORN[entry.style]) { changed = true; continue; }
        const orn = { slot: slot.index, style: entry.style, pop: 1, phase: rand(0, TAU) };
        slot.ornament = orn;
        state.ornaments.push(orn);
      }
      if (changed) saveDecor();
      updateCount(false);
    }

    function cancelAuto() {
      state.autoRunId++;
      clearTimeout(state.autoTimer);
      state.autoRunning = false;
      if (autoBtn) autoBtn.disabled = false;
    }

    function autoDecorate() {
      if (state.autoRunning) return;
      if (state.ornaments.length >= SLOT_COUNT) {
        setTip('整棵圣诞树都已经挂满了，每一根枝桠都在发光 ✦', 'good', 2600);
        return;
      }
      const target = Math.max(AUTO_TARGET, Math.min(SLOT_COUNT, state.ornaments.length + 4));
      if (state.ornaments.length >= AUTO_TARGET) {
        setTip('圣诞树已经很丰盛啦，把剩下的位置留给你的巧思吧。', 'good', 2600);
        return;
      }
      const additions = computeAdditions(target);
      if (!additions.length) {
        setTip('已经找不到空枝桠了，点「清空」可以从头再来。', 'warn', 2600);
        return;
      }
      state.autoRunning = true;
      if (autoBtn) autoBtn.disabled = true;
      const runId = ++state.autoRunId;
      let index = 0;

      const step = () => {
        if (runId !== state.autoRunId) return;
        const item = additions[index++];
        if (!item) {
          state.autoRunning = false;
          if (autoBtn) autoBtn.disabled = false;
          saveDecor();
          updateCount(false);
          NoelSound.sfx('sparkle');
          setTip('已为你布置好圣诞树 ✦ 剩下的位置，留给你亲手点亮。', 'good', 4200);
          const p = getOrnamentScreenPos(state.slots[(additions[additions.length - 1] || {}).slot] ? additions[additions.length - 1].slot : 0);
          if (p) FX.burst(p.x, p.y, { count: 26, colors: ['#fff4d2', '#eac26f', '#ffe8ac', '#fffdf5', '#e84a63'], speed: 0.85, gravity: 160, size: 1.1 });
          return;
        }
        if (placeOrnament(item.style, item.slot, { silent: true })) {
          if (index % 2 === 0) {
            const pos = getOrnamentScreenPos(item.slot);
            if (pos) FX.burst(pos.x, pos.y, { count: 8, colors: ['#fff4d2', '#eac26f', '#fffdf5'], speed: 0.5, gravity: 120, size: 0.8 });
          }
          if (index % 3 === 0) NoelSound.sfx('chime', index + 3);
        }
        updateCount(false);
        state.autoTimer = window.setTimeout(step, 110);
      };
      step();
    }

    function clearDecor() {
      const had = state.ornaments.length > 0;
      cancelAuto();
      if (!had) {
        setTip('圣诞树本来就是空的，先选一件喜欢的挂饰吧。', '', 2000);
        return;
      }
      removeAllOrnaments(true);
      setTip('圣诞树已清空 ✦ 从一颗星开始，慢慢装点它吧。', 'good', 2800);
      toast('已清空圣诞树，重新开始布置吧', 'good');
      NoelSound.sfx('clear');
    }

    /* ── 挂饰匣 ───────────────────────────────── */
    function trayIcon(style) {
      if (style === 'ruby') {
        return `<svg viewBox="0 0 48 48" aria-hidden="true"><defs><radialGradient id="iRuby" cx=".34" cy=".27" r=".82"><stop offset="0" stop-color="#ffd0d6"/><stop offset=".3" stop-color="#e13b58"/><stop offset=".68" stop-color="#a40d28"/><stop offset="1" stop-color="#550411"/></radialGradient></defs><path d="M24 4.6c2.6 0 4.7 1.9 4.7 4.3S26.6 13.2 24 13.2s-4.7-1.9-4.7-4.3S21.4 4.6 24 4.6Z" fill="none" stroke="#e7c476" stroke-width="1.7"/><rect x="19.4" y="12.8" width="9.2" height="6.2" rx="1.8" fill="#d9b15a"/><path d="M20.8 14h6.4" stroke="#fff1c0" stroke-width="1.2" opacity=".65"/><circle cx="24" cy="28.6" r="13.4" fill="url(#iRuby)"/><ellipse cx="18.6" cy="23.4" rx="3.4" ry="5.4" transform="rotate(-32 18.6 23.4)" fill="#fff" opacity=".34"/><path d="M15.6 32.5c4.2 3.5 10.5 4.6 16.1 2.7" fill="none" stroke="#ffd5da" stroke-width="1.2" stroke-linecap="round" opacity=".33"/><circle cx="34" cy="20.5" r="1.2" fill="#fff" opacity=".7"/></svg>`;
      }
      if (style === 'gold') {
        return `<svg viewBox="0 0 48 48" aria-hidden="true"><defs><radialGradient id="iGold" cx=".34" cy=".27" r=".82"><stop offset="0" stop-color="#fffbe6"/><stop offset=".3" stop-color="#f0d17b"/><stop offset=".68" stop-color="#b98a3a"/><stop offset="1" stop-color="#5b390b"/></radialGradient></defs><path d="M24 4.6c2.6 0 4.7 1.9 4.7 4.3S26.6 13.2 24 13.2s-4.7-1.9-4.7-4.3S21.4 4.6 24 4.6Z" fill="none" stroke="#f2d28a" stroke-width="1.7"/><rect x="19.4" y="12.8" width="9.2" height="6.2" rx="1.8" fill="#d4a850"/><circle cx="24" cy="28.6" r="13.4" fill="url(#iGold)"/><ellipse cx="18.6" cy="23.4" rx="3.4" ry="5.4" transform="rotate(-32 18.6 23.4)" fill="#fff" opacity=".44"/><path d="M15.6 32.5c4.2 3.5 10.5 4.6 16.1 2.7" fill="none" stroke="#fff6d4" stroke-width="1.2" stroke-linecap="round" opacity=".44"/><circle cx="34" cy="20.5" r="1.2" fill="#fff" opacity=".8"/></svg>`;
      }
      if (style === 'emerald') {
        return `<svg viewBox="0 0 48 48" aria-hidden="true"><defs><radialGradient id="iEmerald" cx=".34" cy=".27" r=".82"><stop offset="0" stop-color="#d2ffec"/><stop offset=".3" stop-color="#5fcf9f"/><stop offset=".68" stop-color="#187a5a"/><stop offset="1" stop-color="#042f24"/></radialGradient></defs><path d="M24 4.6c2.6 0 4.7 1.9 4.7 4.3S26.6 13.2 24 13.2s-4.7-1.9-4.7-4.3S21.4 4.6 24 4.6Z" fill="none" stroke="#e7c476" stroke-width="1.7"/><rect x="19.4" y="12.8" width="9.2" height="6.2" rx="1.8" fill="#d9b15a"/><circle cx="24" cy="28.6" r="13.4" fill="url(#iEmerald)"/><ellipse cx="18.6" cy="23.4" rx="3.4" ry="5.4" transform="rotate(-32 18.6 23.4)" fill="#fff" opacity=".38"/><path d="M15.6 32.5c4.2 3.5 10.5 4.6 16.1 2.7" fill="none" stroke="#d2ffec" stroke-width="1.2" stroke-linecap="round" opacity=".4"/><circle cx="34" cy="20.5" r="1.2" fill="#fff" opacity=".7"/></svg>`;
      }
      if (style === 'pearl') {
        return `<svg viewBox="0 0 48 48" aria-hidden="true"><defs><radialGradient id="iPearl" cx=".33" cy=".25" r=".86"><stop offset="0" stop-color="#ffffff"/><stop offset=".42" stop-color="#fff5e2"/><stop offset=".78" stop-color="#e2cba6"/><stop offset="1" stop-color="#927957"/></radialGradient></defs><path d="M24 4.6c2.6 0 4.7 1.9 4.7 4.3S26.6 13.2 24 13.2s-4.7-1.9-4.7-4.3S21.4 4.6 24 4.6Z" fill="none" stroke="#e7c476" stroke-width="1.7"/><rect x="19.4" y="12.8" width="9.2" height="6.2" rx="1.8" fill="#d9b15a"/><circle cx="24" cy="28.6" r="13.4" fill="url(#iPearl)"/><ellipse cx="18.4" cy="23" rx="3.8" ry="5.8" transform="rotate(-32 18.4 23)" fill="#fff" opacity=".6"/><path d="M15.6 32.5c4.2 3.5 10.5 4.6 16.1 2.7" fill="none" stroke="#fffaf0" stroke-width="1.2" stroke-linecap="round" opacity=".5"/><circle cx="32.5" cy="34.5" r="2.2" fill="#c2e6ea" opacity=".36"/></svg>`;
      }
      if (style === 'star') {
        return `<svg viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="iStar" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffbe8"/><stop offset=".45" stop-color="#f0d17a"/><stop offset="1" stop-color="#b17f2d"/></linearGradient><radialGradient id="iStarGlow"><stop offset="0" stop-color="#ffe6a0" stop-opacity=".3"/><stop offset="1" stop-color="#ffe6a0" stop-opacity="0"/></radialGradient></defs><circle cx="24" cy="23.5" r="19" fill="url(#iStarGlow)"/><path d="M24 4.8l5.5 12.1 13.1 1.3-9.9 8.8 2.9 12.9L24 33.2 12.4 39.9l2.9-12.9L5.4 18.2l13.1-1.3z" fill="url(#iStar)" stroke="#fff3c9" stroke-width=".8"/><path d="M24 10.8l3.2 7.2" stroke="#fff8df" stroke-width="1.2" stroke-linecap="round" opacity=".6"/></svg>`;
      }
      if (style === 'snow') {
        return `<svg viewBox="0 0 48 48" aria-hidden="true"><defs><radialGradient id="iSnowGlow"><stop offset="0" stop-color="#c9f3ff" stop-opacity=".3"/><stop offset="1" stop-color="#c9f3ff" stop-opacity="0"/></radialGradient><g id="iSnowArm"><path d="M24 5.5v37"/>
<path d="M20 9.5l4 4 4-4M20 38.5l4-4 4 4"/><path d="M20.4 16l3.6 3.1 3.6-3.1M20.4 32l3.6-3.1 3.6 3.1"/></g></defs><circle cx="24" cy="24" r="20" fill="url(#iSnowGlow)"/><g fill="none" stroke="#d7f7ff" stroke-width="1.9" stroke-linecap="round" opacity=".92"><use href="#iSnowArm"/><use href="#iSnowArm" transform="rotate(60 24 24)"/><use href="#iSnowArm" transform="rotate(120 24 24)"/></g><circle cx="24" cy="24" r="3.2" fill="#f4fdff"/></svg>`;
      }
      if (style === 'bell') {
        return `<svg viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="iBell" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#fff8db"/><stop offset=".5" stop-color="#e3bc66"/><stop offset="1" stop-color="#8e6226"/></linearGradient></defs><path d="M24 11.8c-6.4 0-10.8 4.8-10.8 11.3v6.1l-3.8 3.3h29.2l-3.8-3.3v-6.1c0-6.5-4.4-11.3-10.8-11.3Z" fill="url(#iBell)" stroke="#7d551c" stroke-width="1"/><circle cx="24" cy="36.6" r="3.3" fill="#b8842e" stroke="#7d551c" stroke-width="1"/><rect x="20.3" y="7.7" width="7.4" height="5.5" rx="2.4" fill="none" stroke="#e8c574" stroke-width="1.8"/><path d="M15.4 14.6c4.3-3.2 12.9-3.2 17.2 0" fill="none" stroke="#b3122e" stroke-width="3" stroke-linecap="round"/><path d="M18.6 20.4c1.5-2.7 4.2-4.2 7.1-4.6" fill="none" stroke="#fff8df" stroke-width="1.2" stroke-linecap="round" opacity=".55"/></svg>`;
      }
      if (style === 'candy') {
        return `<svg viewBox="0 0 48 48" aria-hidden="true"><g fill="none" stroke-linecap="round"><path d="M29.5 8.4c-7.3 3.5-9.5 13.3-8 23 1.5 8.8-3 13.2-10.2 10" stroke="#fff8ea" stroke-width="7.4"/><path d="M29.5 8.4c-7.3 3.5-9.5 13.3-8 23 1.5 8.8-3 13.2-10.2 10" stroke="#c81736" stroke-width="7.4" stroke-dasharray="4.4 7.8"/></g><path d="M27.7 9.8c1.8-2.5 5.3-3.4 7.6-1.6-2.2 1.8-5.2 3.1-7.6 1.6Z" fill="#b3122e" opacity=".9"/><circle cx="29.8" cy="8.2" r="2" fill="#edcd85"/></svg>`;
      }
      if (style === 'gift') {
        return `<svg viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="iGift" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="#2e9a73"/><stop offset=".55" stop-color="#0e5c42"/><stop offset="1" stop-color="#032b1f"/></linearGradient><linearGradient id="iGiftRibbon" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff4ce"/><stop offset=".5" stop-color="#e4bd67"/><stop offset="1" stop-color="#a6772d"/></linearGradient></defs><rect x="10.5" y="21.5" width="27" height="19.5" rx="2.6" fill="url(#iGift)"/><rect x="19.7" y="21.5" width="8.6" height="19.5" fill="url(#iGiftRibbon)"/><rect x="8.4" y="17" width="31.2" height="7.5" rx="2.3" fill="#c99c45"/><rect x="21.5" y="17" width="5" height="24" fill="url(#iGiftRibbon)"/><path d="M24 17c-5.3-7.7-13.5-4.7-10.8.8 1.6 3.3 7.2 2.6 10.8-.8Zm0 0c5.3-7.7 13.5-4.7 10.8.8-1.6 3.3-7.2 2.6-10.8-.8Z" fill="#e3bd6b" stroke="#8e6527" stroke-width="1.1"/><circle cx="24" cy="17.3" r="2.6" fill="#f4d68c" stroke="#8e6527" stroke-width="1"/><path d="M13.5 37.8h21" stroke="#02180f" stroke-width="1.6" opacity=".35"/></svg>`;
      }
      return '';
    }

    function buildTray() {
      if (!ornamentList) return;
      ORN_ORDER.forEach(style => {
        const def = ORN[style];
        const btn = doc.createElement('button');
        btn.type = 'button';
        btn.className = 'ornament-btn';
        btn.dataset.style = style;
        btn.draggable = true;
        btn.setAttribute('aria-label', '选择' + def.label);
        btn.setAttribute('aria-pressed', 'false');
        btn.innerHTML = trayIcon(style) + '<span>' + def.short + '</span>';
        btn.addEventListener('click', () => selectStyle(style));
        btn.addEventListener('dragstart', (event) => {
          selectStyle(style, true);
          state.draggingStyle = style;
          state.previewSlot = -1;
          state.pointer.inside = false;
          doc.body.classList.add('is-dragging');
          if (event.dataTransfer) {
            event.dataTransfer.effectAllowed = 'copy';
            event.dataTransfer.setData('text/plain', style);
            event.dataTransfer.setData('application/x-noel-ornament', style);
          }
        });
        btn.addEventListener('dragend', () => {
          state.draggingStyle = null;
          state.previewSlot = -1;
          doc.body.classList.remove('is-dragging');
          stageWindow.classList.remove('is-dragover');
          state.pointer.inside = false;
        });
        ornamentList.appendChild(btn);
      });
      selectStyle(state.selectedStyle, true);
    }

    function onResize() {
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) return;
      // 适度超采样：看得清每一根松针，同时把更多帧率留给动画
      const dprCap = 1.5;
      const dpr = Math.min(window.devicePixelRatio || 1, dprCap);
      const sprigLimit = rect.width < 520 ? 1250 : (dpr > 1.3 ? 1400 : 1900);
      const changed = rect.width !== state.W || rect.height !== state.H || dpr !== state.dpr || sprigLimit !== state.sprigLimit;
      if (!changed) return;
      state.W = rect.width;
      state.H = rect.height;
      state.dpr = dpr;
      state.sprigLimit = sprigLimit;
      canvas.width = Math.round(state.W * dpr);
      canvas.height = Math.round(state.H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      state.cx = state.W * 0.5;
      state.topY = state.H * 0.14;
      state.treeH = Math.min(state.H * 0.75, state.W * 1.06);
      state.R = state.treeH * 0.38;
      state.baseY = state.topY + state.treeH;
      draw();
    }

    /* ── 事件 ─────────────────────────────────── */
    if (canvas) {
      canvas.classList.add('can-place');
      canvas.addEventListener('pointerenter', (event) => {
        if (event.pointerType === 'touch') return;
        const p = canvasPointFromEvent(event);
        state.pointer = { x: p.x, y: p.y, inside: true };
      });
      canvas.addEventListener('pointermove', (event) => {
        if (event.pointerType === 'touch') return;
        const p = canvasPointFromEvent(event);
        state.pointer = { x: p.x, y: p.y, inside: true };
      });
      canvas.addEventListener('pointerleave', () => {
        state.pointer.inside = false;
        state.previewSlot = -1;
      });
      canvas.addEventListener('pointercancel', () => {
        state.pointer.inside = false;
        state.previewSlot = -1;
      });
      canvas.addEventListener('click', (event) => {
        const p = canvasPointFromEvent(event);
        placeFromPoint(state.selectedStyle, p.x, p.y, event.clientX, event.clientY);
      });
    }

    stageWindow.addEventListener('dragenter', (event) => {
      event.preventDefault();
      stageWindow.classList.add('is-dragover');
    });
    stageWindow.addEventListener('dragover', (event) => {
      event.preventDefault();
      if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy';
      stageWindow.classList.add('is-dragover');
      const p = canvasPointFromEvent(event);
      state.pointer.inside = false;
      state.previewSlot = findNearestSlot(p.x, p.y);
    });
    stageWindow.addEventListener('dragleave', (event) => {
      if (event.relatedTarget && stageWindow.contains(event.relatedTarget)) return;
      stageWindow.classList.remove('is-dragover');
      state.previewSlot = -1;
    });
    stageWindow.addEventListener('drop', (event) => {
      event.preventDefault();
      stageWindow.classList.remove('is-dragover');
      let style = state.draggingStyle || state.selectedStyle;
      if (event.dataTransfer) {
        const raw = event.dataTransfer.getData('application/x-noel-ornament') || event.dataTransfer.getData('text/plain');
        if (ORN[raw]) style = raw;
      }
      const p = canvasPointFromEvent(event);
      state.draggingStyle = null;
      doc.body.classList.remove('is-dragging');
      selectStyle(style, true);
      placeFromPoint(style, p.x, p.y, event.clientX, event.clientY);
    });

    if (spinToggle) {
      spinToggle.addEventListener('click', () => {
        state.userPaused = !state.userPaused;
        syncSpinUI();
      });
    }
    if (autoBtn) autoBtn.addEventListener('click', autoDecorate);
    if (clearBtn) clearBtn.addEventListener('click', clearDecor);

    function syncSpinUI() {
      if (!spinToggle) return;
      spinToggle.setAttribute('aria-pressed', String(!state.userPaused));
      spinToggle.classList.toggle('is-off', state.userPaused);
      if (spinLabel) spinLabel.textContent = state.userPaused ? '已暂停' : '旋转中';
    }

    // 初始状态
    buildTray();
    restoreDecor();
    syncSpinUI();
    if (reduceMotion) state.userPaused = true;
    syncSpinUI();

    // 尺寸与可见性
    if ('ResizeObserver' in window) {
      const ro = new ResizeObserver(() => onResize());
      ro.observe(canvas);
    }
    window.addEventListener('resize', onResize, { passive: true });
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach(entry => { state.visible = entry.isIntersecting; });
      }, { threshold: 0.04 });
      io.observe(canvas);
    }

    // 画布尺寸可能依赖字体与布局，下一帧再量一次
    requestAnimationFrame(() => {
      onResize();
      draw();
    });

    // 让顶部导航的「亲手装点」跳到装饰匣
    const decorateCta = $('#decorateCta');
    if (decorateCta) {
      decorateCta.addEventListener('click', (event) => {
        event.preventDefault();
        const stage = $('#tree');
        if (stage) {
          const navH = parseFloat(getComputedStyle(doc.documentElement).getPropertyValue('--nav-h')) || 78;
          const top = window.scrollY + stage.getBoundingClientRect().top - navH - 14;
          window.scrollTo({ top: Math.max(0, top), behavior: reduceMotion ? 'auto' : 'smooth' });
        }
        window.setTimeout(() => {
          if (dock) {
            dock.classList.remove('is-pulsing');
            void dock.offsetWidth;
            dock.classList.add('is-pulsing');
          }
          setTip(defaultTip());
        }, reduceMotion ? 0 : 550);
      });
    }

    // 动画时钟
    function tick(now) {
      const dt = Math.min(0.05, Math.max(0, (now - state.lastTick) / 1000)) || 0.016;
      state.lastTick = now;
      if (state.visible && state.W) {
        const hovering = state.previewSlot >= 0;
        const target = state.userPaused ? 0 : (state.draggingStyle ? 0.06 : (hovering ? 0.15 : 0.27));
        state.speed += (target - state.speed) * Math.min(1, dt * 3.2);
        state.rot += state.speed * dt;
        state.time += dt;
        draw();
      }
      requestAnimationFrame(tick);
    }
    state.lastTick = performance.now();
    requestAnimationFrame(tick);

    // 页面可见性变化 / 高度变化时重算（防止滚动条导致宽度抖动）
    window.addEventListener('load', () => {
      onResize();
      draw();
    });

    // 暴露少量状态，方便控制台调试
    return { state, ORN, SLOT_COUNT };
  })();

  /* ── 祝福星河 ─────────────────────────────── */
  const Wishes = (() => {
    const form = $('#wishForm');
    const list = $('#wishList');
    const totalEl = $('#wishTotal');
    const nameInput = $('#wishName');
    const textInput = $('#wishText');
    const countEl = $('#wishCount');
    const wall = $('.wish-wall');
    if (!form || !list) return null;

    const TONES = ['ruby', 'emerald', 'midnight', 'ivory'];
    const MAX = 60;
    let wishes = [];

    function defaults() {
      return [
        { id: 'sample-santa', name: '圣诞老人', text: '愿你平平安安，所求如愿，心想事成。', tone: 'ruby', date: '12.24', sample: true },
        { id: 'sample-post', name: '雪夜邮差', text: '愿这一年的辛苦，都在今夜化作一颗糖。', tone: 'emerald', date: '12.24', sample: true },
        { id: 'sample-star', name: '一颗星', text: '愿你所念皆星河，所行皆坦途。', tone: 'midnight', date: '12.24', sample: true },
        { id: 'sample-holly', name: '冬青与烛火', text: '平安夜，愿你被这个世界温柔以待。', tone: 'ivory', date: '12.24', sample: true }
      ];
    }

    function load() {
      const saved = store.read('maison-noel-wishes-v1');
      if (!Array.isArray(saved)) return defaults();
      const clean = saved.filter(w => w && typeof w.text === 'string' && w.text.trim()).map((w, i) => ({
        id: typeof w.id === 'string' ? w.id : 'wish-' + i,
        name: typeof w.name === 'string' && w.name.trim() ? w.name.trim() : '一位圣诞旅人',
        text: w.text.trim(),
        tone: TONES.includes(w.tone) ? w.tone : TONES[i % TONES.length],
        date: typeof w.date === 'string' ? w.date : '12.24',
        sample: Boolean(w.sample)
      }));
      return clean.length ? clean : defaults();
    }

    function save() {
      store.write('maison-noel-wishes-v1', wishes.slice(0, MAX));
    }

    function makeCard(wish, animate = false) {
      const card = doc.createElement('article');
      card.className = 'wish-card wish-card--' + wish.tone + (animate ? ' is-new' : '');
      const seal = doc.createElement('span');
      seal.className = 'wish-card__seal';
      seal.setAttribute('aria-hidden', 'true');
      seal.textContent = '✦';

      const text = doc.createElement('p');
      text.className = 'wish-card__text';
      text.textContent = wish.text;

      const meta = doc.createElement('footer');
      meta.className = 'wish-card__meta';
      const name = doc.createElement('span');
      name.className = 'wish-card__name';
      name.textContent = '— ' + wish.name;
      const date = doc.createElement('time');
      date.className = 'wish-card__date';
      date.textContent = wish.date;
      meta.append(name, date);

      card.append(seal, text, meta);
      return card;
    }

    function updateFade() {
      if (!wall) return;
      const canScroll = list.scrollHeight > list.clientHeight + 4;
      const atBottom = list.scrollTop + list.clientHeight >= list.scrollHeight - 8;
      wall.classList.toggle('is-scrollable', canScroll && !atBottom);
    }

    function render(animateFirst = false) {
      list.replaceChildren();
      wishes.forEach((wish, index) => {
        list.appendChild(makeCard(wish, animateFirst && index === 0));
      });
      if (totalEl) totalEl.textContent = '共 ' + wishes.length + ' 条';
      requestAnimationFrame(updateFade);
    }

    function updateCount() {
      if (countEl) countEl.textContent = textInput.value.length + ' / 80';
    }

    function updateChips() {
      $$('.wish-chip', form).forEach(chip => {
        chip.classList.toggle('is-used', textInput.value.includes(chip.dataset.wish));
      });
    }

    function shake(field) {
      if (!field) return;
      field.classList.remove('is-shaking');
      void field.offsetWidth;
      field.classList.add('is-shaking');
      window.setTimeout(() => field.classList.remove('is-shaking'), 400);
    }

    function addWish(name, text) {
      const wish = {
        id: 'w-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 1000),
        name: name || '一位圣诞旅人',
        text,
        tone: TONES[(wishes.length + 1) % TONES.length],
        date: formatMonthDay()
      };
      wishes.unshift(wish);
      if (wishes.length > MAX) wishes.length = MAX;
      list.scrollTop = 0;
      render(true);
      save();
      if (totalEl) {
        totalEl.classList.remove('is-bump');
        void totalEl.offsetWidth;
        totalEl.classList.add('is-bump');
      }
      void wish;
    }

    if (textInput) {
      updateCount();
      updateChips();
      textInput.addEventListener('input', () => {
        updateCount();
        updateChips();
      });
      textInput.addEventListener('keydown', (event) => {
        if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
          event.preventDefault();
          form.requestSubmit();
        }
      });
    }

    $$('.wish-chip', form).forEach(chip => {
      chip.addEventListener('click', () => {
        if (!textInput) return;
        const phrase = chip.dataset.wish;
        const current = textInput.value.trim();
        if (current.includes(phrase)) {
          textInput.focus();
          return;
        }
        const next = current ? current + '，' + phrase : phrase;
        if (next.length > 80) {
          toast('祝福语最多 80 个字，先删掉几个字吧', 'warn');
          shake(textInput);
          return;
        }
        textInput.value = next;
        updateCount();
        updateChips();
        textInput.focus();
        textInput.setSelectionRange(next.length, next.length);
      });
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const text = textInput ? textInput.value.trim() : '';
      if (!text) {
        shake(textInput);
        toast('先写下一句祝福，再挂上星河吧', 'warn');
        if (textInput) textInput.focus();
        return;
      }
      const name = nameInput ? nameInput.value.trim() : '';
      addWish(name, text);
      const submit = form.querySelector('button[type="submit"]');
      FX.burstAt(submit, { count: 28, colors: ['#fff4d2', '#eac26f', '#ffe8ac', '#e84a63', '#fffdf5'], speed: 0.9, gravity: 160, size: 1.05 });
      NoelSound.sfx('wish');
      toast('祝福已挂上星河 ✦', 'good');
      if (textInput) {
        textInput.value = '';
        updateCount();
        updateChips();
      }
    });

    list.addEventListener('scroll', updateFade, { passive: true });
    window.addEventListener('resize', () => requestAnimationFrame(updateFade), { passive: true });
    window.addEventListener('load', () => requestAnimationFrame(updateFade));

    wishes = load();
    render(false);
    requestAnimationFrame(updateFade);

    return { get wishes() { return wishes; } };
  })();

  /* ── 圣诞老人礼物工坊 ─────────────────────── */
  const Gifts = (() => {
    const cards = $$('.gift-card');
    const rewrapBtn = $('#rewrapBtn');
    if (!cards.length) return null;

    const POOL = [
      { title: '平安喜乐', desc: '愿这一生，平安喜乐，得偿所愿。' },
      { title: '万事胜意', desc: '所有事情，都比想象中更好一点。' },
      { title: '得偿所愿', desc: '你心里惦记的那件事，正在悄悄靠近你。' },
      { title: '岁岁欢愉', desc: '愿每一年，都有新的欢喜与偏爱。' },
      { title: '所求如愿', desc: '愿你翻过的山，都通向想去的地方。' },
      { title: '喜乐长安', desc: '愿你日日有小确幸，岁岁有大欢喜。' },
      { title: '心想事成', desc: '把心愿写在今夜，星星会替你记得。' },
      { title: '平安顺遂', desc: '愿风雪都绕开你，愿好运都奔向你。' }
    ];
    const timers = new Map();
    let current = [];

    function setCardMessage(card, index, item) {
      const title = card.querySelector('.gift-card__title');
      const desc = card.querySelector('.gift-card__desc');
      if (title) title.textContent = item.title;
      if (desc) desc.textContent = item.desc;
      card.setAttribute('aria-label', '拆开第 ' + (index + 1) + ' 份圣诞礼物');
      card.setAttribute('aria-expanded', 'false');
      const paper = card.querySelector('.gift-card__paper');
      if (paper) paper.setAttribute('aria-hidden', 'true');
    }

    function resetCards(animate = false) {
      timers.forEach(timer => clearTimeout(timer));
      timers.clear();
      cards.forEach(card => {
        card.classList.remove('is-open', 'is-popping');
        card.setAttribute('aria-expanded', 'false');
        const paper = card.querySelector('.gift-card__paper');
        if (paper) paper.setAttribute('aria-hidden', 'true');
      });
      current = shuffle(POOL).slice(0, cards.length);
      cards.forEach((card, index) => setCardMessage(card, index, current[index]));
      if (animate && typeof cards[0].animate === 'function') {
        cards.forEach((card, i) => {
          card.animate(
            [
              { transform: 'translateY(0) rotate(0)' },
              { transform: 'translateY(-5px) rotate(' + (i % 2 ? '0.7deg' : '-0.7deg') + ')' },
              { transform: 'translateY(0) rotate(0)' }
            ],
            { duration: 520, easing: 'cubic-bezier(.2,.72,.2,1)', delay: i * 55 }
          );
        });
      }
    }

    function openCard(card) {
      if (card.classList.contains('is-open') || card.classList.contains('is-popping')) return;
      const title = card.querySelector('.gift-card__title');
      const desc = card.querySelector('.gift-card__desc');
      const name = title ? title.textContent : '一份礼物';
      card.classList.add('is-popping');
      card.setAttribute('aria-expanded', 'true');
      FX.burstAt(card, {
        count: 34, kind: 'confetti', colors: ['#f7e4ae', '#e3ba62', '#fff5d8', '#e84a63', '#ff9aa8', '#2a9a72', '#a8e4c5'],
        speed: 1.0, gravity: 260, size: 1.08, up: 1.1
      });
      NoelSound.sfx('gift');

      const timer = window.setTimeout(() => {
        timers.delete(card);
        card.classList.remove('is-popping');
        card.classList.add('is-open');
        const paper = card.querySelector('.gift-card__paper');
        if (paper) paper.setAttribute('aria-hidden', 'false');
        card.setAttribute('aria-label', '已拆开圣诞礼物：' + name + '。' + (desc ? desc.textContent : ''));
        card.setAttribute('aria-expanded', 'true');
        NoelSound.sfx('sparkle');
      }, reduceMotion ? 0 : 560);
      timers.set(card, timer);
    }

    cards.forEach(card => {
      card.addEventListener('click', () => openCard(card));
    });

    if (rewrapBtn) {
      rewrapBtn.addEventListener('click', () => {
        resetCards(true);
        FX.burstAt(rewrapBtn, { count: 20, colors: ['#fff4d2', '#eac26f', '#e84a63', '#fffdf5'], speed: 0.75, gravity: 160, size: 0.9 });
        NoelSound.sfx('sparkle');
        toast('礼物已重新包装，再拆一次吧 ✦', 'good');
      });
    }

    resetCards(false);
    return { openCard, resetCards };
  })();

  /* ── 音乐按钮 ─────────────────────────────── */
  const musicBtn = $('#musicToggle');
  function syncMusicButton() {
    if (!musicBtn) return;
    const on = NoelSound.enabled;
    musicBtn.classList.toggle('is-playing', on);
    musicBtn.setAttribute('aria-pressed', String(on));
    musicBtn.setAttribute('aria-label', on ? '关闭音乐' : '开启音乐');
    musicBtn.title = on ? '关闭八音盒 · Silent Night' : '播放八音盒 · Silent Night';
  }
  if (musicBtn) {
    musicBtn.addEventListener('click', () => {
      if (NoelSound.enabled) {
        NoelSound.setEnabled(false);
      } else {
        const ok = NoelSound.setEnabled(true);
        if (!ok) toast('当前浏览器不支持声音播放', 'warn');
      }
      syncMusicButton();
    });
  }
  syncMusicButton();

  /* ── 装饰匣点击上的微小弹跳动画 ──────────── */
  const style = doc.createElement('style');
  style.textContent = `
    .dock__count.is-bump b { display: inline-block; animation: count-bump .38s cubic-bezier(.2,.72,.2,1); }
    .wish-wall__total.is-bump { animation: count-bump .38s cubic-bezier(.2,.72,.2,1); }
    @keyframes count-bump { 0% { transform: scale(1); } 35% { transform: scale(1.35); color: #fff5d8; } 100% { transform: scale(1); } }
  `;
  doc.head.appendChild(style);

  // 键盘快捷键：聚焦任意位置时按「M」开关音乐（输入框内除外）
  doc.addEventListener('keydown', (event) => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
    const tag = (event.target && event.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || (event.target && event.target.isContentEditable)) return;
    if (event.key.toLowerCase() === 'm' && musicBtn) musicBtn.click();
  });

  // 让外部也能确认页面初始化完成
  window.__NOEL_READY__ = true;
  clearTimeout(window.__noelRevealTimer);
  doc.documentElement.classList.remove('no-reveal');
})();
