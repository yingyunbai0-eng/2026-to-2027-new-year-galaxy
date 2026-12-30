(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CITY_CONFIG = [
    { id: 'beijing', name: '北京', english: 'BEIJING', zone: 'Asia/Shanghai', clock: 'clock-beijing', date: 'date-beijing', countdown: 'city-countdown-beijing', status: 'status-beijing' },
    { id: 'berlin', name: '柏林', english: 'BERLIN', zone: 'Europe/Berlin', clock: 'clock-berlin', date: 'date-berlin', countdown: 'city-countdown-berlin', status: 'status-berlin' },
    { id: 'london', name: '伦敦', english: 'LONDON', zone: 'Europe/London', clock: 'clock-london', date: 'date-london', countdown: 'city-countdown-london', status: 'status-london' },
    { id: 'moscow', name: '莫斯科', english: 'MOSCOW', zone: 'Europe/Moscow', clock: 'clock-moscow', date: 'date-moscow', countdown: 'city-countdown-moscow', status: 'status-moscow' },
    { id: 'paris', name: '巴黎', english: 'PARIS', zone: 'Europe/Paris', clock: 'clock-paris', date: 'date-paris', countdown: 'city-countdown-paris', status: 'status-paris' },
    { id: 'sydney', name: '悉尼', english: 'SYDNEY', zone: 'Australia/Sydney', clock: 'clock-sydney', date: 'date-sydney', countdown: 'city-countdown-sydney', status: 'status-sydney' },
    { id: 'tokyo', name: '东京', english: 'TOKYO', zone: 'Asia/Tokyo', clock: 'clock-tokyo', date: 'date-tokyo', countdown: 'city-countdown-tokyo', status: 'status-tokyo' },
    { id: 'washington', name: '华盛顿', english: 'WASHINGTON, D.C.', zone: 'America/New_York', clock: 'clock-washington', date: 'date-washington', countdown: 'city-countdown-washington', status: 'status-washington' }
  ];
  const NEW_YEAR_PARTS = { year: 2027, month: 1, day: 1, hour: 0, minute: 0, second: 0 };
  const firedCities = new Set();
  const previousCountdowns = new Map();
  const formatterCache = new Map();

  function formatter(zone, options) {
    const key = `${zone}|${JSON.stringify(options)}`;
    if (!formatterCache.has(key)) formatterCache.set(key, new Intl.DateTimeFormat('zh-CN', { timeZone: zone, ...options }));
    return formatterCache.get(key);
  }

  // Convert a wall-clock time in an IANA zone to an absolute timestamp.
  // The iterative offset calculation correctly handles DST transitions.
  function zonedLocalToUtc(parts, zone) {
    const desiredUtc = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
    let guess = desiredUtc;
    for (let i = 0; i < 4; i += 1) {
      const values = formatter(zone, {
        year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
      }).formatToParts(new Date(guess));
      const part = Object.fromEntries(values.map(({ type, value }) => [type, value]));
      const representedUtc = Date.UTC(+part.year, +part.month - 1, +part.day, +part.hour, +part.minute, +part.second);
      guess += desiredUtc - representedUtc;
    }
    return guess;
  }

  const cities = CITY_CONFIG.map(city => ({ ...city, target: zonedLocalToUtc(NEW_YEAR_PARTS, city.zone) }));
  const pad = value => String(value).padStart(2, '0');
  function formatRemaining(milliseconds) {
    const total = Math.max(0, Math.floor(milliseconds / 1000));
    const days = Math.floor(total / 86400);
    const hours = Math.floor((total % 86400) / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    const seconds = total % 60;
    return { days, hours, minutes, seconds, text: `${days}天 ${pad(hours)}:${pad(minutes)}:${pad(seconds)}` };
  }

  const toast = $('#toast');
  let toastTimer;
  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
  }

  function launchCelebration(city) {
    if (firedCities.has(city.id)) return;
    firedCities.add(city.id);
    const card = $(`[data-city="${city.id}"]`);
    card?.classList.add('is-celebrated');
    $('#status-' + city.id).textContent = '🎆 已跨年 · Happy New Year';
    window.dispatchEvent(new CustomEvent('nyg:crossed', { detail: { id: city.id, name: city.name } }));
    for (let i = 0; i < 7; i += 1) {
      const x = window.innerWidth * (0.2 + Math.random() * 0.6);
      const y = window.innerHeight * (0.15 + Math.random() * 0.42);
      fireworkEngine.launch(x, y, ['#ffe0a1', '#f5b7d0', '#9ed9ff', '#fff4d6'][i % 4], ['burst', 'ring', 'willow'][i % 3]);
    }
    $('#celebration-city').textContent = city.english;
    $('#celebration-overlay').classList.add('show');
    $('#celebration-overlay').setAttribute('aria-hidden', 'false');
    showToast(`${city.name}已经迎来 2027！`);
  }

  function updateClocks(now) {
    cities.forEach(city => {
      const localDate = formatter(city.zone, { year: 'numeric', month: '2-digit', day: '2-digit', weekday: 'short' }).format(now);
      const localTime = formatter(city.zone, { hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).format(now);
      const diff = city.target - now.getTime();
      const clockEl = $('#' + city.clock);
      clockEl.textContent = localTime;
      clockEl.dateTime = now.toISOString();
      $('#' + city.date).textContent = localDate;
      $('#' + city.countdown).textContent = diff > 0 ? formatRemaining(diff).text : '已跨年 🎆';
      const previousDiff = previousCountdowns.get(city.id);
      const card = $(`[data-city="${city.id}"]`);
      const label = card?.querySelector('.city-countdown-label');
      if (diff <= 0) {
        $('#' + city.status).textContent = '🎆 已跨年 · Happy New Year';
        if (label) label.textContent = '已进入 2027';
        card?.classList.add('is-celebrated');
        if (previousDiff !== undefined && previousDiff > 0) launchCelebration(city);
      } else if (label) {
        label.textContent = '迎接 2027 还有';
      }
      previousCountdowns.set(city.id, diff);
    });

    const next = cities.filter(city => city.target > now.getTime()).sort((a, b) => a.target - b.target)[0];
    const main = $('#countdown');
    const note = $('#countdown-note');
    if (!next) {
      ['days', 'hours', 'minutes', 'seconds'].forEach(id => $('#' + id).textContent = '00');
      $('.countdown-caption').innerHTML = '<span class="tiny-star">✦</span> 八座城市，已经全部进入 2027 <span class="tiny-star">✦</span>';
      note.textContent = '🎆 全球八城已全部进入 2027 · Happy New Year!';
      return;
    }
    const time = formatRemaining(next.target - now.getTime());
    $('#days').textContent = pad(time.days);
    $('#hours').textContent = pad(time.hours);
    $('#minutes').textContent = pad(time.minutes);
    $('#seconds').textContent = pad(time.seconds);
    $('.countdown-caption').innerHTML = `<span class="tiny-star">✦</span> 距离下一场新年庆典 · ${next.name} <span class="tiny-star">✦</span>`;
    note.textContent = `${next.name}当地时间 · 2027.01.01 00:00 · ${next.zone}`;
    main.setAttribute('aria-label', `距离${next.name}时间 2027 年 1 月 1 日零点还有 ${time.text}`);
  }

  const nowDate = () => new Date(Date.now() + (window.__NYG_OFFSET__ || 0));
  updateClocks(nowDate());
  setInterval(() => updateClocks(nowDate()), 1000);

  // Canvas particle system: used by the hero sky and the fireworks laboratory.
  const canvas = $('#sky-canvas');
  const ctx = canvas.getContext('2d', { alpha: true });
  let width = 0, height = 0, dpr = 1;
  let particles = [];
  let stars = [];
  let selectedStyle = 'burst';
  let selectedColor = '#ffd98a';
  let lastFrame = 0;

  function resizeCanvas() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    stars = Array.from({ length: Math.min(130, Math.floor(width / 7)) }, () => ({
      x: Math.random() * width, y: Math.random() * height,
      r: Math.random() * 1.25 + .2, a: Math.random() * .55 + .15,
      phase: Math.random() * Math.PI * 2, speed: Math.random() * .9 + .25
    }));
  }
  window.addEventListener('resize', resizeCanvas, { passive: true });
  resizeCanvas();

  function hexToRgb(hex) {
    const clean = hex.replace('#', '');
    return { r: parseInt(clean.slice(0, 2), 16), g: parseInt(clean.slice(2, 4), 16), b: parseInt(clean.slice(4, 6), 16) };
  }

  const fireworkEngine = {
    launch(x, y, color = selectedColor, style = selectedStyle) {
      const rgb = hexToRgb(color);
      const count = style === 'willow' ? 95 : style === 'ring' ? 76 : style === 'heart' ? 88 : 65;
      const baseSpeed = style === 'willow' ? 2.4 : 3.2;
      for (let i = 0; i < count; i += 1) {
        let angle, speed;
        if (style === 'ring') { angle = Math.PI * 2 * i / count; speed = 2.5 + Math.random() * .7; }
        else if (style === 'heart') {
          const t = Math.PI * 2 * i / count;
          const hx = 16 * Math.pow(Math.sin(t), 3);
          const hy = -(13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t));
          const length = Math.hypot(hx, hy) || 1;
          angle = Math.atan2(hy, hx); speed = (length / 18) * (2.2 + Math.random() * .5);
        } else { angle = Math.random() * Math.PI * 2; speed = style === 'willow' ? baseSpeed * (.5 + Math.random()) : baseSpeed * (.5 + Math.random() * 1.4); }
        particles.push({ x, y, px: x, py: y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
          life: 1, decay: style === 'willow' ? .004 + Math.random() * .006 : .009 + Math.random() * .012,
          gravity: style === 'willow' ? .035 : .018, r: Math.random() * 1.6 + .7,
          color: `rgba(${rgb.r},${rgb.g},${rgb.b},`, twinkle: Math.random() * .5 + .5 });
      }
      if (particles.length > 1400) particles.splice(0, particles.length - 1400);
    }
  };

  function drawFrame(timestamp) {
    if (timestamp - lastFrame < (reducedMotion ? 50 : 24)) { requestAnimationFrame(drawFrame); return; }
    lastFrame = timestamp;
    ctx.clearRect(0, 0, width, height);
    stars.forEach(star => {
      const alpha = star.a * (.65 + .35 * Math.sin(timestamp / 1000 * star.speed + star.phase));
      ctx.fillStyle = `rgba(226,235,255,${alpha})`;
      ctx.beginPath(); ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2); ctx.fill();
    });
    for (let i = particles.length - 1; i >= 0; i -= 1) {
      const p = particles[i];
      p.px = p.x; p.py = p.y; p.x += p.vx; p.y += p.vy;
      p.vx *= .986; p.vy = p.vy * .986 + p.gravity; p.life -= p.decay;
      if (p.life <= 0) { particles.splice(i, 1); continue; }
      const alpha = Math.max(0, p.life * p.twinkle);
      ctx.strokeStyle = `${p.color}${alpha})`;
      ctx.lineWidth = p.r;
      ctx.beginPath(); ctx.moveTo(p.px, p.py); ctx.lineTo(p.x, p.y); ctx.stroke();
      if (p.life > .75) { ctx.fillStyle = `rgba(255,246,220,${alpha * .7})`; ctx.fillRect(p.x, p.y, 1.2, 1.2); }
    }
    requestAnimationFrame(drawFrame);
  }
  requestAnimationFrame(drawFrame);

  function launchAt(clientX, clientY, style = selectedStyle, color = selectedColor) {
    fireworkEngine.launch(clientX, clientY, color, style);
  }
  $('#home').addEventListener('pointerdown', event => {
    if (event.target.closest('button,a,input,textarea,label,form')) return;
    launchAt(event.clientX, event.clientY);
  }, { passive: true });
  $('#firework-stage').addEventListener('pointerdown', event => {
    const rect = event.currentTarget.getBoundingClientRect();
    launchAt(event.clientX, event.clientY, selectedStyle, selectedColor);
  });
  $$('.style-button').forEach(button => button.addEventListener('click', () => {
    $$('.style-button').forEach(item => item.classList.toggle('active', item === button));
    selectedStyle = button.dataset.style;
  }));
  $('#firework-color').addEventListener('input', event => { selectedColor = event.target.value; });
  $('#clear-fireworks').addEventListener('click', () => { particles = []; showToast('夜空已清空，等待下一场烟花。'); });
  $('#celebrate-btn').addEventListener('click', () => {
    for (let i = 0; i < 9; i += 1) setTimeout(() => fireworkEngine.launch(width * (.15 + Math.random() * .7), height * (.12 + Math.random() * .42), ['#ffd98a', '#f6b7cf', '#a4d9ff', '#fff0c9'][i % 4], ['burst', 'ring', 'willow'][i % 3]), i * 120);
    showToast('把你的烟花，送给即将到来的 2027！');
  });

  // Simple original ambient chime made with Web Audio; never autoplays.
  let audioContext = null, musicTimer = null, musicOn = false, noteIndex = 0;
  const notes = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880, 698.46];
  function playChime() {
    if (!audioContext || audioContext.state === 'closed') return;
    const frequency = notes[noteIndex++ % notes.length];
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = 'sine'; oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(.0001, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(.035, audioContext.currentTime + .035);
    gain.gain.exponentialRampToValueAtTime(.0001, audioContext.currentTime + 1.1);
    oscillator.connect(gain); gain.connect(audioContext.destination);
    oscillator.start(); oscillator.stop(audioContext.currentTime + 1.12);
  }
  $('#music-toggle').addEventListener('click', async () => {
    if (!musicOn) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) { showToast('当前浏览器不支持 Web Audio。'); return; }
      audioContext = audioContext || new AudioCtx();
      if (audioContext.state === 'suspended') await audioContext.resume();
      playChime(); musicTimer = setInterval(playChime, 1250); musicOn = true;
      $('#music-label').textContent = '关闭音乐'; $('#music-toggle').setAttribute('aria-pressed', 'true');
    } else {
      clearInterval(musicTimer); musicTimer = null; musicOn = false;
      if (audioContext && audioContext.state !== 'closed') await audioContext.suspend();
      $('#music-label').textContent = '开启音乐'; $('#music-toggle').setAttribute('aria-pressed', 'false');
    }
  });

  // IndexedDB keeps photos local to the visitor's own browser.
  const DB_NAME = 'new-year-galaxy-2027';
  const STORE_NAME = 'memories';
  function openMemoryDb() {
    return new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) { reject(new Error('此浏览器不支持本地照片存储。')); return; }
      const request = indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error('无法打开本地相册。'));
    });
  }
  async function memoryRequest(mode, action) {
    const db = await openMemoryDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, mode);
      const store = tx.objectStore(STORE_NAME);
      const request = action(store);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
      tx.oncomplete = () => db.close();
      tx.onerror = () => { db.close(); reject(tx.error); };
    });
  }
  const memoryGallery = $('#memory-gallery');
  function safeText(value) { return String(value ?? '').replace(/[\u0000-\u001f]/g, '').trim(); }
  function dateLabel(value) { return new Intl.DateTimeFormat('zh-CN', { month: '2-digit', day: '2-digit' }).format(new Date(value)); }
  async function renderMemories() {
    try {
      const entries = await memoryRequest('readonly', store => store.getAll());
      entries.sort((a, b) => b.createdAt - a.createdAt);
      $('#memory-count').textContent = `${entries.length} 个瞬间`;
      memoryGallery.replaceChildren();
      if (!entries.length) {
        const empty = document.createElement('div'); empty.className = 'empty-state';
        empty.innerHTML = '<span>✧</span><strong>这里还没有回忆</strong><p>从一张照片开始，收藏属于你的 2026。</p>';
        memoryGallery.append(empty); return;
      }
      entries.forEach(entry => {
        const card = document.createElement('article'); card.className = 'memory-card';
        const image = document.createElement('img'); image.src = URL.createObjectURL(entry.photo); image.alt = entry.title;
        const body = document.createElement('div'); body.className = 'memory-card-body';
        const title = document.createElement('h4'); title.textContent = entry.title;
        const note = document.createElement('p'); note.textContent = entry.note || '把这一刻，留给未来的自己。';
        const footer = document.createElement('footer');
        const date = document.createElement('span'); date.textContent = dateLabel(entry.createdAt);
        const del = document.createElement('button'); del.className = 'delete-memory'; del.type = 'button'; del.textContent = '删除';
        const imageUrl = image.src;
        del.addEventListener('click', async () => { await memoryRequest('readwrite', store => store.delete(entry.id)); URL.revokeObjectURL(imageUrl); await renderMemories(); showToast('这段回忆已删除。'); });
        footer.append(date, del); body.append(title, note, footer); card.append(image, body); memoryGallery.append(card);
      });
    } catch (error) {
      memoryGallery.innerHTML = '<div class="empty-state"><strong>本地相册暂不可用</strong><p>请使用支持 IndexedDB 的现代浏览器。</p></div>';
      $('#memory-feedback').textContent = error.message;
    }
  }
  $('#memory-form').addEventListener('submit', async event => {
    event.preventDefault();
    const file = $('#memory-photo').files[0];
    const title = safeText($('#memory-title').value);
    const note = safeText($('#memory-note').value);
    if (!file || !title) { $('#memory-feedback').textContent = '请先选择照片并填写标题。'; return; }
    if (!file.type.startsWith('image/')) { $('#memory-feedback').textContent = '请选择图片文件。'; return; }
    if (file.size > 12 * 1024 * 1024) { $('#memory-feedback').textContent = '原始照片请控制在 12MB 以内。'; return; }
    try {
      const bitmap = await createImageBitmap(file);
      const scale = Math.min(1, 1440 / Math.max(bitmap.width, bitmap.height));
      const output = document.createElement('canvas');
      output.width = Math.round(bitmap.width * scale); output.height = Math.round(bitmap.height * scale);
      const out = output.getContext('2d'); out.drawImage(bitmap, 0, 0, output.width, output.height); bitmap.close();
      const blob = await new Promise(resolve => output.toBlob(resolve, 'image/jpeg', .78));
      if (!blob) throw new Error('照片处理失败，请换一张图片试试。');
      await memoryRequest('readwrite', store => store.add({ id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`, title, note, photo: blob, createdAt: Date.now() }));
      event.target.reset(); $('#memory-feedback').textContent = '已珍藏在这台设备的浏览器中。';
      await renderMemories(); showToast('一段新的回忆，已收入时光胶囊。');
    } catch (error) { $('#memory-feedback').textContent = error.message || '保存失败，请稍后重试。'; }
  });
  $('#clear-memories').addEventListener('click', async () => {
    if (!confirm('确定清空这台设备上的全部回忆照片吗？此操作无法撤销。')) return;
    try { await memoryRequest('readwrite', store => store.clear()); await renderMemories(); showToast('本地回忆相册已清空。'); }
    catch (error) { showToast(error.message || '清空失败。'); }
  });
  renderMemories();

  // Wishes are text-only and stay in this browser's localStorage.
  const WISH_KEY = 'new-year-galaxy-2027-wishes';
  function getWishes() {
    try { const items = JSON.parse(localStorage.getItem(WISH_KEY) || '[]'); return Array.isArray(items) ? items.slice(0, 50) : []; }
    catch { return []; }
  }
  function renderWishes() {
    const items = getWishes();
    const list = $('#wish-list'); list.replaceChildren();
    if (!items.length) { const empty = document.createElement('div'); empty.className = 'wish-empty'; empty.textContent = '第一盏愿望灯，等你点亮。'; list.append(empty); return; }
    items.forEach(item => {
      const chip = document.createElement('div'); chip.className = 'wish-chip';
      const wish = document.createElement('span'); wish.textContent = item.text;
      const time = document.createElement('small'); time.textContent = new Date(item.createdAt).toLocaleDateString('zh-CN');
      chip.append(wish, time); list.append(chip);
    });
  }
  const wishInput = $('#wish-input');
  wishInput.addEventListener('input', () => { $('#wish-remaining').textContent = `${wishInput.value.length} / 80`; });
  $('#wish-form').addEventListener('submit', event => {
    event.preventDefault();
    const text = safeText(wishInput.value);
    if (!text) return;
    const items = getWishes(); items.unshift({ text, createdAt: Date.now() });
    try { localStorage.setItem(WISH_KEY, JSON.stringify(items.slice(0, 50))); }
    catch { $('#wish-feedback').textContent = '浏览器存储空间不足，无法保存愿望。'; return; }
    wishInput.value = ''; $('#wish-remaining').textContent = '0 / 80';
    $('#wish-feedback').textContent = '愿望已点亮，愿你一步步靠近它。';
    renderWishes();
    fireworkEngine.launch(width * (.25 + Math.random() * .5), height * .28, '#ffd98a', 'willow');
    showToast('愿望已升上星河。');
  });
  renderWishes();

  // Navigation, overlay and page actions.
  const menuToggle = $('#menu-toggle');
  menuToggle.addEventListener('click', () => {
    const open = $('.main-nav').classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? '关闭导航' : '打开导航');
  });
  $$('.nav-link').forEach(link => link.addEventListener('click', () => {
    $('.main-nav').classList.remove('open'); menuToggle.setAttribute('aria-expanded', 'false');
    $$('.nav-link').forEach(item => item.classList.toggle('active', item === link));
  }));
  $('#back-top').addEventListener('click', () => window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' }));
  function closeCelebration() { $('#celebration-overlay').classList.remove('show'); $('#celebration-overlay').setAttribute('aria-hidden', 'true'); }
  $('#close-celebration').addEventListener('click', closeCelebration);
  $('#celebration-overlay').addEventListener('click', event => { if (event.target.id === 'celebration-overlay') closeCelebration(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closeCelebration(); });

  const sections = ['home', 'memories', 'wishes', 'lab'].map(id => $('#' + id)).filter(Boolean);
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        $$('.nav-link').forEach(link => link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`));
      });
    }, { rootMargin: '-30% 0px -60% 0px' });
    sections.forEach(section => observer.observe(section));
  }

  // Expose no app data globally. All user-created content remains in browser storage.
})();
