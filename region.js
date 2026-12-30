(() => {
  'use strict';

  const configs = {
    japan: { name: '东京', zone: 'Asia/Tokyo', label: 'JST · UTC+9' },
    usa: { name: '华盛顿特区', zone: 'America/New_York', label: 'Eastern Time' },
    china: { name: '北京', zone: 'Asia/Shanghai', label: 'CST · UTC+8' },
    germany: { name: '柏林', zone: 'Europe/Berlin', label: 'CET · UTC+1' },
    uk: { name: '伦敦', zone: 'Europe/London', label: 'GMT · UTC+0' },
    russia: { name: '莫斯科', zone: 'Europe/Moscow', label: 'MSK · UTC+3' },
    france: { name: '巴黎', zone: 'Europe/Paris', label: 'CET · UTC+1' },
    australia: { name: '悉尼', zone: 'Australia/Sydney', label: 'AEDT · UTC+11' }
  };
  const key = document.body.dataset.region;
  const config = configs[key];
  if (!config) return;

  const $ = selector => document.querySelector(selector);
  const pad = value => String(value).padStart(2, '0');
  const clock = $('#region-clock');
  const date = $('#region-date');
  const countdown = $('#region-countdown');
  const result = $('#experience-result');
  const toast = $('#region-toast');
  let toastTimer;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('show'), 2600);
  }

  function zonedLocalToUtc(parts, timeZone) {
    const desiredUtc = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour || 0, parts.minute || 0, parts.second || 0);
    let guess = desiredUtc;
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
    });
    for (let attempt = 0; attempt < 4; attempt += 1) {
      const values = Object.fromEntries(formatter.formatToParts(new Date(guess)).map(part => [part.type, part.value]));
      const represented = Date.UTC(+values.year, +values.month - 1, +values.day, +values.hour, +values.minute, +values.second);
      guess += desiredUtc - represented;
    }
    return guess;
  }

  const target = zonedLocalToUtc({ year: 2027, month: 1, day: 1, hour: 0, minute: 0, second: 0 }, config.zone);
  const dateFormatter = new Intl.DateTimeFormat('zh-CN', {
    timeZone: config.zone, year: 'numeric', month: 'long', day: 'numeric', weekday: 'long'
  });
  const timeFormatter = new Intl.DateTimeFormat('zh-CN', {
    timeZone: config.zone, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
  });

  let previousRemaining;
  function tick() {
    const now = new Date(Date.now() + (window.__NYG_OFFSET__ || 0));
    if (clock) clock.textContent = timeFormatter.format(now);
    if (date) date.textContent = `${dateFormatter.format(now)} · ${config.label}`;
    const remaining = target - now.getTime();
    if (!countdown) return;
    if (remaining <= 0) {
      countdown.textContent = '已跨年 🎆 Happy New Year!';
      const label = document.querySelector('.time-countdown-label');
      if (label) label.textContent = `${config.name}已进入 2027`;
      document.body.classList.add('is-crossed');
      if (previousRemaining !== undefined && previousRemaining > 0) {
        window.dispatchEvent(new CustomEvent('nyg:crossed', { detail: { id: key, name: config.name } }));
        showToast(`${config.name}已经迎来 2027！`);
      }
      previousRemaining = remaining;
      return;
    }
    previousRemaining = remaining;
    const total = Math.floor(remaining / 1000);
    const days = Math.floor(total / 86400);
    const hours = Math.floor((total % 86400) / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    const seconds = total % 60;
    countdown.textContent = `${days} 天 ${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  }
  tick();
  window.setInterval(tick, 1000);

  // Japan: a small, clearly labelled omikuji-inspired cultural interaction.
  if (key === 'japan') {
    const fortunes = [
      { grade: '大吉 · GREAT BLESSING', title: '愿你所行皆有光', advice: '顺势而行，也记得把善意分享给身边的人。' },
      { grade: '中吉 · GOOD FORTUNE', title: '努力会在适当的时候开花', advice: '把远大的愿望拆成今天能完成的一小步。' },
      { grade: '吉 · FORTUNE', title: '新的相遇正在路上', advice: '保持好奇，给意料之外的机会留一扇门。' },
      { grade: '小吉 · SMALL BLESSING', title: '平凡日子也有星光', advice: '照顾好睡眠、饮食与心情，就是很好的开始。' },
      { grade: '末吉 · LATER FORTUNE', title: '不必急于抵达', advice: '耐心积累，沿途的风景也值得珍惜。' }
    ];
    const grade = $('#fortune-grade');
    const message = $('#fortune-message');
    const advice = $('#fortune-advice');
    const panel = $('.omikuji-panel');
    const button = $('#culture-action');
    if (button && result) {
      button.addEventListener('click', () => {
        if (panel) {
          panel.classList.remove('is-drawing');
          // Force a reflow so the shake animation can be replayed.
          void panel.offsetWidth;
          panel.classList.add('is-drawing');
        }
        button.disabled = true;
        window.setTimeout(() => {
          const fortune = fortunes[Math.floor(Math.random() * fortunes.length)];
          if (grade) grade.textContent = fortune.grade;
          if (message) message.textContent = fortune.title;
          if (advice) advice.textContent = fortune.advice;
          if (panel) panel.classList.remove('is-drawing');
          button.disabled = false;
          showToast('御神签已抽取 · Omikuji');
        }, 520);
      });
    }
  }

  // USA: generate practical resolutions and persist the visitor's list locally.
  if (key === 'usa') {
    const library = {
      learning: [
        { title: '给一项技能留出固定时间', step: '今天先安排每周两次、每次 25 分钟的学习时段。' },
        { title: '让阅读成为日常的一部分', step: '选一本真正感兴趣的书，今晚读 10 页即可。' },
        { title: '练习把复杂问题讲清楚', step: '本周选一个知识点，用 3 分钟向朋友解释。' }
      ],
      health: [
        { title: '让身体每天动起来', step: '从饭后散步 15 分钟开始，不追求一次做到完美。' },
        { title: '给睡眠一个稳定的节奏', step: '今晚比平时提前 15 分钟放下手机。' },
        { title: '为自己准备一顿好好吃的饭', step: '本周安排一次有蔬菜、有蛋白质的简单自制餐。' }
      ],
      connection: [
        { title: '把感谢说出口', step: '今天给一位重要的人发一条真诚的信息。' },
        { title: '为一次面对面的相聚留时间', step: '联系一位朋友，约定一个双方都方便的日期。' },
        { title: '认真听完一个人的故事', step: '下次聊天时先放下手机，多问一个问题。' }
      ],
      creativity: [
        { title: '开始一个小型创作项目', step: '把想法写成三行，并完成第一个 20 分钟版本。' },
        { title: '每周探索一个新地方或新主题', step: '先列出三个一直想了解、却还没开始的主题。' },
        { title: '把灵感记录下来', step: '创建一个随手笔记，今天先记下第一条灵感。' }
      ]
    };
    const category = $('#resolution-category');
    const title = $('#resolution-title');
    const step = $('#resolution-step');
    const saveButton = $('#save-resolution');
    const list = $('#resolution-list');
    const count = $('#resolution-count');
    let currentGoal = null;
    const STORAGE_KEY = 'new-year-galaxy-2027-resolutions';

    function readGoals() {
      try {
        const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
        return Array.isArray(parsed) ? parsed.filter(item => item && typeof item.title === 'string' && typeof item.step === 'string').slice(0, 30) : [];
      } catch { return []; }
    }
    function writeGoals(items) {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(items.slice(0, 30))); return true; }
      catch { showToast('浏览器暂时无法保存，请检查本地存储空间。'); return false; }
    }
    function renderGoals() {
      if (!list) return;
      const items = readGoals();
      if (count) count.textContent = `${items.length} 项已保存`;
      list.replaceChildren();
      if (!items.length) {
        const empty = document.createElement('li');
        empty.className = 'saved-empty';
        empty.textContent = '你的第一项目标，还在等你写下。';
        list.append(empty);
        return;
      }
      items.forEach(item => {
        const li = document.createElement('li');
        li.className = `saved-goal${item.done ? ' is-done' : ''}`;
        const toggle = document.createElement('button');
        toggle.type = 'button'; toggle.className = 'goal-toggle';
        toggle.dataset.goalToggle = item.id; toggle.setAttribute('aria-pressed', String(Boolean(item.done)));
        toggle.textContent = item.done ? '✓' : '○';
        toggle.setAttribute('aria-label', item.done ? '标记为未完成' : '标记为完成');
        const copy = document.createElement('span'); copy.className = 'saved-goal-copy';
        const goalTitle = document.createElement('strong'); goalTitle.textContent = item.title;
        const goalStep = document.createElement('small'); goalStep.textContent = item.step;
        copy.append(goalTitle, goalStep);
        const remove = document.createElement('button');
        remove.type = 'button'; remove.className = 'goal-remove'; remove.dataset.goalRemove = item.id;
        remove.textContent = '删除';
        li.append(toggle, copy, remove); list.append(li);
      });
    }
    if ($('#culture-action')) {
      $('#culture-action').addEventListener('click', () => {
        const options = library[category?.value] || library.learning;
        currentGoal = options[Math.floor(Math.random() * options.length)];
        if (title) title.textContent = currentGoal.title;
        if (step) step.textContent = currentGoal.step;
        if (saveButton) saveButton.disabled = false;
        showToast('一个可以从今天开始的小目标，已经准备好。');
      });
    }
    saveButton?.addEventListener('click', () => {
      if (!currentGoal) return;
      const items = readGoals();
      if (items.some(item => item.title === currentGoal.title)) {
        showToast('这项目标已经在清单里了。'); return;
      }
      items.unshift({ id: `${Date.now()}-${Math.random().toString(16).slice(2)}`, ...currentGoal, done: false });
      if (writeGoals(items)) { renderGoals(); showToast('已保存在这台设备的目标清单中。'); }
    });
    list?.addEventListener('click', event => {
      const toggleId = event.target.closest('[data-goal-toggle]')?.dataset.goalToggle;
      const removeId = event.target.closest('[data-goal-remove]')?.dataset.goalRemove;
      if (!toggleId && !removeId) return;
      let items = readGoals();
      if (toggleId) items = items.map(item => item.id === toggleId ? { ...item, done: !item.done } : item);
      if (removeId) items = items.filter(item => item.id !== removeId);
      if (writeGoals(items)) renderGoals();
    });
    renderGoals();
  }

  // China: create original themed couplets and copy them in a shareable text format.
  if (key === 'china') {
    const couplets = {
      peace: [
        { upper: '春风入户添新岁', lower: '瑞气盈门纳百祥', banner: '平安顺遂' },
        { upper: '四季平安添福寿', lower: '一家和乐满春风', banner: '岁岁安康' }
      ],
      study: [
        { upper: '书山有路勤为径', lower: '学海无涯志作舟', banner: '学业精进' },
        { upper: '灯下勤读开新境', lower: '笔端有梦写华章', banner: '金榜题名' }
      ],
      career: [
        { upper: '长风破浪开新局', lower: '骏业腾飞启远程', banner: '事业长虹' },
        { upper: '宏图大展春常在', lower: '骏业腾飞福自来', banner: '再创佳绩' }
      ],
      family: [
        { upper: '一庭和气迎新岁', lower: '四季欢歌颂团圆', banner: '阖家幸福' },
        { upper: '家和自有春风暖', lower: '人顺常逢喜事多', banner: '和美团圆' }
      ],
      journey: [
        { upper: '心有星河行有路', lower: '胸怀山海步生风', banner: '一路生花' },
        { upper: '乘风此去千山阔', lower: '逐梦归来万里春', banner: '前程似锦' }
      ]
    };
    const theme = $('#couplet-theme');
    const upper = $('#couplet-upper');
    const lower = $('#couplet-lower');
    const banner = $('#couplet-banner');
    const copyButton = $('#copy-couplet');
    let currentCouplet = null;
    $('#culture-action')?.addEventListener('click', () => {
      const options = couplets[theme?.value] || couplets.peace;
      currentCouplet = options[Math.floor(Math.random() * options.length)];
      if (upper) upper.textContent = currentCouplet.upper;
      if (lower) lower.textContent = currentCouplet.lower;
      if (banner) banner.textContent = currentCouplet.banner;
      if (copyButton) copyButton.disabled = false;
      result?.classList.remove('is-new');
      if (result) { void result.offsetWidth; result.classList.add('is-new'); }
      showToast('一副新春祝福，已经为你写好。');
    });
    copyButton?.addEventListener('click', async () => {
      if (!currentCouplet) { showToast('请先生成一副春联。'); return; }
      const text = `上联：${currentCouplet.upper}\n下联：${currentCouplet.lower}\n横批：${currentCouplet.banner}`;
      try {
        if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(text);
        else {
          const textarea = document.createElement('textarea');
          textarea.value = text; textarea.style.position = 'fixed'; textarea.style.opacity = '0';
          document.body.append(textarea); textarea.select();
          const copied = document.execCommand('copy'); textarea.remove();
          if (!copied) throw new Error('copy failed');
        }
        showToast('春联已复制，可以分享给朋友了。');
      } catch { showToast('复制暂不可用，请手动选择春联文字。'); }
    });
  }
  // v1.4: lightweight cultural prompt interactions for the five added regions.
  const genericMessages = {
    uk: ['写下一件今年想勇敢开始的事。', '给远方的人送上一句新年祝福。', '为新的一年留一个值得期待的约定。'],
    france: ['给新的一年写下一句美好愿望。', '想象一顿与重要的人共享的晚餐。', '为自己安排一次艺术与灵感之旅。'],
    russia: ['写下一件想与家人分享的喜悦。', '为新的一年选择一个温暖的关键词。', '记下一项愿意坚持的计划。'],
    germany: ['写下一件想认真完成的小目标。', '选一个象征好运的愿望送给自己。', '为新的一年安排一次新的探索。'],
    australia: ['写下一场想去海边完成的冒险。', '为新的一年设定一个健康目标。', '记下一件想与朋友共同体验的事。']
  };
  if (genericMessages[key]) {
    const button = $('#culture-action');
    const grade = $('#fortune-grade'); const message = $('#fortune-message'); const advice = $('#fortune-advice');
    if (button) button.addEventListener('click', () => {
      const choices = genericMessages[key];
      if (grade) grade.textContent = 'YOUR NEW YEAR PROMPT';
      if (message) message.textContent = choices[Math.floor(Math.random() * choices.length)];
      if (advice) advice.textContent = '把这句话写进计划，让愿望从一个小行动开始。';
      showToast('愿这份新年灵感陪你开启新的旅程。');
    });
  }

})();
