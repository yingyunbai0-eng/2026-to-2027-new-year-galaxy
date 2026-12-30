/* 2027 New Year Galaxy v1.5.0 — galaxy-plus
   Rich upgrade layer: relay timeline, city greetings/customs, confetti,
   share poster, midnight bell, region starfield.
   Pure static, no external dependencies. Loaded before app.js / region.js. */
(() => {
  'use strict';

  /* ---- mock time injection (testing / preview): ?mock=2026-12-31T21:30:00+08:00 ---- */
  const mockParam = new URLSearchParams(location.search).get('mock');
  if (mockParam) {
    const parsed = Date.parse(mockParam);
    if (!Number.isNaN(parsed)) window.__NYG_OFFSET__ = parsed - Date.now();
  }
  const nowMs = () => Date.now() + (window.__NYG_OFFSET__ || 0);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);

  const CITIES = [
    { id: 'sydney', name: '悉尼', english: 'Sydney', zone: 'Australia/Sydney', flag: '🇦🇺',
      greeting: 'Happy New Year!', custom: '夏日海港大桥烟花，全球最早的大型跨年庆典之一', scene: 'scene-australia.svg' },
    { id: 'tokyo', name: '东京', english: 'Tokyo', zone: 'Asia/Tokyo', flag: '🇯🇵',
      greeting: 'あけましておめでとう！', custom: '除夜之钟敲响 108 下，初诣祈福迎新年', scene: 'scene-japan.svg' },
    { id: 'beijing', name: '北京', english: 'Beijing', zone: 'Asia/Shanghai', flag: '🇨🇳',
      greeting: '新年快乐！', custom: '元旦翻开新日历，春节守岁团圆', scene: 'scene-china.svg' },
    { id: 'moscow', name: '莫斯科', english: 'Moscow', zone: 'Europe/Moscow', flag: '🇷🇺',
      greeting: 'С Новым годом!', custom: '红场新年树下，家人围坐迎接新年', scene: 'scene-russia.svg' },
    { id: 'berlin', name: '柏林', english: 'Berlin', zone: 'Europe/Berlin', flag: '🇩🇪',
      greeting: 'Frohes neues Jahr!', custom: '勃兰登堡门前烟花，互赠幸运符', scene: 'scene-germany.svg' },
    { id: 'paris', name: '巴黎', english: 'Paris', zone: 'Europe/Paris', flag: '🇫🇷',
      greeting: 'Bonne année !', custom: '香榭丽舍灯火，团聚晚餐迎新年', scene: 'scene-france.svg' },
    { id: 'london', name: '伦敦', english: 'London', zone: 'Europe/London', flag: '🇬🇧',
      greeting: 'Happy New Year!', custom: '大本钟午夜钟声，泰晤士河畔烟花', scene: 'scene-uk.svg' },
    { id: 'washington', name: '华盛顿', english: 'Washington, D.C.', zone: 'America/New_York', flag: '🇺🇸',
      greeting: 'Happy New Year!', custom: '倒数与烟花，写下新年决心', scene: 'scene-usa.svg' }
  ];

  /* Same iterative IANA conversion as app.js / region.js (verified correct). */
  function zonedLocalToUtc(parts, zone) {
    const desiredUtc = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
    let guess = desiredUtc;
    const fmt = new Intl.DateTimeFormat('en-US', {
      timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
    });
    for (let i = 0; i < 4; i += 1) {
      const part = Object.fromEntries(fmt.formatToParts(new Date(guess)).map(p => [p.type, p.value]));
      const representedUtc = Date.UTC(+part.year, +part.month - 1, +part.day, +part.hour, +part.minute, +part.second);
      guess += desiredUtc - representedUtc;
    }
    return guess;
  }
  CITIES.forEach(c => { c.target = zonedLocalToUtc({ year: 2027, month: 1, day: 1, hour: 0, minute: 0, second: 0 }, c.zone); });
  const relayOrder = [...CITIES].sort((a, b) => a.target - b.target || CITIES.indexOf(a) - CITIES.indexOf(b));
  const pad = v => String(v).padStart(2, '0');

  function shanghaiLabel(ts) {
    const p = Object.fromEntries(new Intl.DateTimeFormat('zh-CN', {
      timeZone: 'Asia/Shanghai', month: 'numeric', day: 'numeric',
      hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
    }).formatToParts(new Date(ts)).map(x => [x.type, x.value]));
    return `${p.month}月${p.day}日 ${p.hour}:${p.minute}`;
  }
  function remainingText(ms) {
    const total = Math.max(0, Math.floor(ms / 1000));
    const d = Math.floor(total / 86400), h = Math.floor((total % 86400) / 3600);
    const m = Math.floor((total % 3600) / 60), s = total % 60;
    return `${d}天 ${pad(h)}:${pad(m)}:${pad(s)}`;
  }
  const stateOf = (city, now) => (now >= city.target ? 'done' : 'wait');
  function nextCities(now) {
    const upcoming = relayOrder.filter(c => c.target > now);
    if (!upcoming.length) return [];
    return upcoming.filter(c => c.target === upcoming[0].target);
  }

  /* ---------------- confetti ---------------- */
  let confettiCanvas = null, confettiCtx = null, confettiPieces = [], confettiRunning = false;
  function ensureConfetti() {
    if (confettiCanvas) return;
    confettiCanvas = document.createElement('canvas');
    confettiCanvas.className = 'nyg-confetti';
    confettiCanvas.setAttribute('aria-hidden', 'true');
    document.body.append(confettiCanvas);
    confettiCtx = confettiCanvas.getContext('2d');
    const resize = () => { confettiCanvas.width = innerWidth; confettiCanvas.height = innerHeight; };
    addEventListener('resize', resize, { passive: true }); resize();
  }
  function confettiBurst(count = 130) {
    if (reducedMotion) return;
    ensureConfetti();
    const colors = ['#ffd98a', '#f5b7d0', '#9ed9ff', '#b8f1cc', '#fff4d6', '#c9b8ff'];
    for (let i = 0; i < count; i += 1) {
      confettiPieces.push({
        x: Math.random() * confettiCanvas.width, y: -20 - Math.random() * confettiCanvas.height * 0.35,
        w: 5 + Math.random() * 7, h: 8 + Math.random() * 9,
        vy: 1.6 + Math.random() * 2.6, vx: -1.2 + Math.random() * 2.4,
        rot: Math.random() * Math.PI, vr: -0.12 + Math.random() * 0.24,
        color: colors[i % colors.length], sway: Math.random() * Math.PI * 2
      });
    }
    if (!confettiRunning) { confettiRunning = true; requestAnimationFrame(confettiFrame); }
  }
  function confettiFrame() {
    const { width: W, height: H } = confettiCanvas;
    confettiCtx.clearRect(0, 0, W, H);
    confettiPieces = confettiPieces.filter(p => p.y < H + 30);
    confettiPieces.forEach(p => {
      p.sway += 0.03; p.x += p.vx + Math.sin(p.sway) * 0.9; p.y += p.vy; p.rot += p.vr;
      confettiCtx.save(); confettiCtx.translate(p.x, p.y); confettiCtx.rotate(p.rot);
      confettiCtx.fillStyle = p.color; confettiCtx.globalAlpha = 0.92;
      confettiCtx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); confettiCtx.restore();
    });
    if (confettiPieces.length) requestAnimationFrame(confettiFrame);
    else { confettiRunning = false; confettiCtx.clearRect(0, 0, W, H); }
  }
  function celebrateConfetti() {
    confettiBurst(150);
    setTimeout(() => confettiBurst(110), 900);
    setTimeout(() => confettiBurst(90), 2000);
  }

  /* ---------------- midnight bell (default off, WebAudio synth) ---------------- */
  let bellOn = false, bellCtx = null;
  function ringBell(times = 3) {
    if (!bellOn) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    bellCtx = bellCtx || new AudioCtx();
    if (bellCtx.state === 'suspended') bellCtx.resume();
    for (let i = 0; i < times; i += 1) {
      const t0 = bellCtx.currentTime + i * 1.15;
      [659.25, 987.77, 1318.5].forEach((freq, j) => {
        const osc = bellCtx.createOscillator(), gain = bellCtx.createGain();
        osc.type = 'sine'; osc.frequency.value = freq;
        const peak = [0.16, 0.07, 0.035][j];
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.exponentialRampToValueAtTime(peak, t0 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.4);
        osc.connect(gain); gain.connect(bellCtx.destination);
        osc.start(t0); osc.stop(t0 + 2.5);
      });
    }
  }

  window.addEventListener('nyg:crossed', () => { celebrateConfetti(); ringBell(3); });

  /* ---------------- homepage: greetings on clock cards ---------------- */
  const isHome = Boolean($('.global-clock-grid'));
  if (isHome) {
    CITIES.forEach(city => {
      const card = document.querySelector(`[data-city="${city.id}"]`);
      if (!card || card.querySelector('.city-greeting')) return;
      const el = document.createElement('div');
      el.className = 'city-greeting';
      el.innerHTML = `<strong></strong><span></span>`;
      el.querySelector('strong').textContent = city.greeting;
      el.querySelector('span').textContent = city.custom;
      card.append(el);
    });

    /* ---------------- relay timeline + actions ---------------- */
    const panel = $('.countdown-panel');
    if (panel && !$('#nyg-relay')) {
      const relay = document.createElement('section');
      relay.className = 'nyg-relay';
      relay.id = 'nyg-relay';
      relay.setAttribute('aria-label', '全球跨年接力时间轴');
      relay.innerHTML = `
        <div class="nyg-relay-head">
          <h2>🌏 全球跨年接力</h2>
          <p id="nyg-relay-summary">按上海时间 · 八城依次迎接 2027</p>
        </div>
        <div class="nyg-relay-track" aria-hidden="true"><div class="nyg-relay-fill" id="nyg-relay-fill"></div></div>
        <ol class="nyg-relay-nodes" id="nyg-relay-nodes"></ol>
        <div class="nyg-actions">
          <button type="button" class="nyg-action-btn" id="nyg-poster-btn">🖼️ 生成分享海报</button>
          <button type="button" class="nyg-action-btn" id="nyg-bell-btn" aria-pressed="false">🔔 整点钟声：关</button>
        </div>`;
      panel.after(relay);

      const nodesEl = $('#nyg-relay-nodes');
      relayOrder.forEach(city => {
        const li = document.createElement('li');
        li.className = 'nyg-node';
        li.id = `nyg-node-${city.id}`;
        li.innerHTML = `<span class="nyg-node-dot" aria-hidden="true"></span>
          <span class="nyg-node-flag" aria-hidden="true">${city.flag}</span>
          <strong>${city.name}</strong>
          <small>${shanghaiLabel(city.target)}</small>
          <em class="nyg-node-state">等待中</em>`;
        nodesEl.append(li);
      });

      $('#nyg-bell-btn').addEventListener('click', event => {
        bellOn = !bellOn;
        event.currentTarget.textContent = bellOn ? '🔔 整点钟声：开' : '🔔 整点钟声：关';
        event.currentTarget.setAttribute('aria-pressed', String(bellOn));
        if (bellOn) ringBell(1);
      });
      $('#nyg-poster-btn').addEventListener('click', makePoster);
    }

    function updateRelay() {
      const now = nowMs();
      const next = nextCities(now);
      const doneCount = relayOrder.filter(c => stateOf(c, now) === 'done').length;
      relayOrder.forEach(city => {
        const li = document.getElementById(`nyg-node-${city.id}`);
        if (!li) return;
        const state = stateOf(city, now) === 'done' ? 'done' : (next.includes(city) ? 'next' : 'wait');
        li.dataset.state = state;
        li.querySelector('.nyg-node-state').textContent =
          state === 'done' ? '已跨年 🎆' : state === 'next' ? '下一场' : '等待中';
      });
      const fill = $('#nyg-relay-fill');
      if (fill) fill.style.width = `${(doneCount / relayOrder.length) * 100}%`;
      const summary = $('#nyg-relay-summary');
      if (summary) {
        summary.textContent = doneCount === relayOrder.length
          ? '🎆 八座城市已全部进入 2027 · Happy New Year!'
          : `按上海时间 · 已跨年 ${doneCount} / 8 城 · 下一场：${next.map(c => c.name).join(' / ')}`;
      }
    }
    updateRelay();
    setInterval(updateRelay, 1000);
  }

  /* ---------------- region pages: greeting + starfield ---------------- */
  const regionKey = document.body.dataset.region;
  if (regionKey) {
    const map = { china: 'beijing', germany: 'berlin', uk: 'london', russia: 'moscow',
      france: 'paris', australia: 'sydney', japan: 'tokyo', usa: 'washington' };
    const city = CITIES.find(c => c.id === map[regionKey]);
    const card = $('.region-time-card');
    if (city && card && !card.querySelector('.city-greeting')) {
      const el = document.createElement('div');
      el.className = 'city-greeting region-greeting';
      el.innerHTML = `<strong></strong><span></span>`;
      el.querySelector('strong').textContent = city.greeting;
      el.querySelector('span').textContent = city.custom;
      card.append(el);
      const actions = document.createElement('div');
      actions.className = 'nyg-actions region-actions';
      actions.innerHTML = `<button type="button" class="nyg-action-btn" id="nyg-bell-btn" aria-pressed="false">🔔 整点钟声：关</button>`;
      card.append(actions);
      $('#nyg-bell-btn').addEventListener('click', event => {
        bellOn = !bellOn;
        event.currentTarget.textContent = bellOn ? '🔔 整点钟声：开' : '🔔 整点钟声：关';
        event.currentTarget.setAttribute('aria-pressed', String(bellOn));
        if (bellOn) ringBell(1);
      });
    }
    if (!$('#sky-canvas')) {
      const cvs = document.createElement('canvas');
      cvs.className = 'nyg-stars'; cvs.setAttribute('aria-hidden', 'true');
      document.body.prepend(cvs);
      const ctx2 = cvs.getContext('2d');
      let stars = [];
      const resize = () => {
        cvs.width = innerWidth; cvs.height = innerHeight;
        stars = Array.from({ length: Math.min(150, Math.floor(innerWidth / 6)) }, () => ({
          x: Math.random() * cvs.width, y: Math.random() * cvs.height,
          r: Math.random() * 1.3 + 0.3, a: 0.25 + Math.random() * 0.6,
          phase: Math.random() * Math.PI * 2, speed: 0.4 + Math.random() * 0.9
        }));
        if (reducedMotion) drawStars(0);
      };
      function drawStars(ts) {
        ctx2.clearRect(0, 0, cvs.width, cvs.height);
        stars.forEach(s => {
          const alpha = reducedMotion ? s.a : s.a * (0.65 + 0.35 * Math.sin(ts / 1000 * s.speed + s.phase));
          ctx2.fillStyle = `rgba(226,235,255,${alpha})`;
          ctx2.beginPath(); ctx2.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx2.fill();
        });
        if (!reducedMotion) requestAnimationFrame(drawStars);
      }
      addEventListener('resize', resize, { passive: true });
      resize();
      if (!reducedMotion) requestAnimationFrame(drawStars);
    }
  }

  /* On load, if a city crossed within the last hour, celebrate once. */
  const loadNow = nowMs();
  if (CITIES.some(c => loadNow >= c.target && loadNow - c.target < 60 * 60 * 1000)) {
    setTimeout(celebrateConfetti, 700);
  }

  /* ---------------- share poster (Canvas -> PNG download) ---------------- */
  function makePoster() {
    const W = 1080, H = 1350;
    const cvs = document.createElement('canvas'); cvs.width = W; cvs.height = H;
    const g = cvs.getContext('2d');
    const grad = g.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, '#071126'); grad.addColorStop(0.55, '#101d42'); grad.addColorStop(1, '#2a1a4a');
    g.fillStyle = grad; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 260; i += 1) {
      g.fillStyle = `rgba(226,235,255,${0.25 + Math.random() * 0.7})`;
      g.beginPath(); g.arc(Math.random() * W, Math.random() * H, Math.random() * 2 + 0.4, 0, Math.PI * 2); g.fill();
    }
    // fireworks dots
    [['#ffd98a', 200, 240], ['#f5b7d0', 880, 200], ['#9ed9ff', 760, 420]].forEach(([color, cx, cy]) => {
      g.strokeStyle = color; g.globalAlpha = 0.85; g.lineWidth = 3;
      for (let i = 0; i < 26; i += 1) {
        const a = (Math.PI * 2 * i) / 26, r1 = 26, r2 = 74 + Math.random() * 36;
        g.beginPath();
        g.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
        g.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
        g.stroke();
      }
      g.globalAlpha = 1;
    });
    g.textAlign = 'center';
    g.fillStyle = '#ffd98a';
    g.font = '700 150px "PingFang SC","Microsoft YaHei",sans-serif';
    g.fillText('2027', W / 2, 300);
    g.fillStyle = '#ffffff';
    g.font = '600 64px "PingFang SC","Microsoft YaHei",sans-serif';
    g.fillText('新 年 星 河', W / 2, 400);
    g.font = '400 34px "PingFang SC","Microsoft YaHei",sans-serif';
    g.fillStyle = '#c9d6f5';
    g.fillText('八座城市 · 全球跨年接力', W / 2, 465);

    const now = nowMs();
    const next = nextCities(now);
    g.fillStyle = 'rgba(255,255,255,0.08)';
    const boxY = 520, boxH = 240;
    g.beginPath(); g.roundRect(90, boxY, W - 180, boxH, 28); g.fill();
    g.strokeStyle = 'rgba(255,217,138,0.55)'; g.lineWidth = 2; g.stroke();
    if (next.length) {
      g.fillStyle = '#ffd98a'; g.font = '600 40px "PingFang SC","Microsoft YaHei",sans-serif';
      g.fillText(`下一场 · ${next.map(c => `${c.flag} ${c.name}`).join(' / ')}`, W / 2, boxY + 78);
      g.fillStyle = '#ffffff'; g.font = '700 84px "PingFang SC","Microsoft YaHei",sans-serif';
      g.fillText(remainingText(next[0].target - now), W / 2, boxY + 182);
    } else {
      g.fillStyle = '#ffd98a'; g.font = '700 58px "PingFang SC","Microsoft YaHei",sans-serif';
      g.fillText('🎆 全球已进入 2027', W / 2, boxY + 110);
      g.fillStyle = '#ffffff'; g.font = '600 44px "PingFang SC","Microsoft YaHei",sans-serif';
      g.fillText('Happy New Year!', W / 2, boxY + 182);
    }

    g.textAlign = 'left';
    let y = 860;
    relayOrder.forEach(city => {
      const done = now >= city.target;
      const isNext = next.includes(city);
      g.font = '400 36px "PingFang SC","Microsoft YaHei",sans-serif';
      g.fillStyle = done ? '#ffd98a' : isNext ? '#ffffff' : '#9eb1cf';
      g.fillText(`${done ? '🎆' : isNext ? '●' : '○'} ${city.flag} ${city.name}`, 150, y);
      g.textAlign = 'right';
      g.fillText(`${shanghaiLabel(city.target)}${done ? ' · 已跨年' : ''}`, W - 150, y);
      g.textAlign = 'left';
      y += 56;
    });
    g.textAlign = 'center';
    g.fillStyle = '#8fa3c8'; g.font = '400 30px "PingFang SC","Microsoft YaHei",sans-serif';
    g.fillText('2027 New Year Galaxy · 与星河一起迎接新年', W / 2, H - 56);

    const link = document.createElement('a');
    link.download = 'new-year-galaxy-2027-poster.png';
    link.href = cvs.toDataURL('image/png');
    link.click();
  }

  /* Expose for testing only: targets + mock control. */
  window.__NYG__ = {
    cities: relayOrder.map(c => ({ id: c.id, name: c.name, zone: c.zone, target: c.target, shanghai: shanghaiLabel(c.target) })),
    setMock(iso) { window.__NYG_OFFSET__ = Date.parse(iso) - Date.now(); },
    clearMock() { window.__NYG_OFFSET__ = 0; }
  };
})();
