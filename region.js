(() => {
  'use strict';
  const configs = {
    japan: { name: '东京', zone: 'Asia/Tokyo', label: 'JST · UTC+9' },
    usa: { name: '华盛顿特区', zone: 'America/New_York', label: 'Eastern Time' },
    china: { name: '北京', zone: 'Asia/Shanghai', label: 'CST · UTC+8' }
  };
  const key = document.body.dataset.region;
  const config = configs[key];
  if (!config) return;
  const $ = selector => document.querySelector(selector);
  const clock = $('#region-clock');
  const date = $('#region-date');
  const countdown = $('#region-countdown');
  const pad = value => String(value).padStart(2, '0');
  const dateFormatter = new Intl.DateTimeFormat('zh-CN', {
    timeZone: config.zone, year: 'numeric', month: 'long', day: 'numeric', weekday: 'long'
  });
  const timeFormatter = new Intl.DateTimeFormat('zh-CN', {
    timeZone: config.zone, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
  });
  // Each page counts down to midnight in its own IANA time zone.
  const target = key === 'japan' ? Date.UTC(2026, 11, 31, 15) :
    key === 'china' ? Date.UTC(2026, 11, 31, 16) : Date.UTC(2027, 0, 1, 5);
  function tick() {
    const now = new Date();
    clock.textContent = timeFormatter.format(now);
    date.textContent = `${dateFormatter.format(now)} · ${config.label}`;
    const ms = target - now.getTime();
    if (ms <= 0) {
      countdown.textContent = '2027 · 新年快乐！';
      return;
    }
    const total = Math.floor(ms / 1000);
    const days = Math.floor(total / 86400);
    const hours = Math.floor(total % 86400 / 3600);
    const minutes = Math.floor(total % 3600 / 60);
    const seconds = total % 60;
    countdown.textContent = `${days} 天 ${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  }
  tick();
  window.setInterval(tick, 1000);

  const result = $('#experience-result');
  const toast = $('#region-toast');
  let toastTimer;
  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('show'), 2600);
  }
  const actions = {
    japan: () => {
      const fortunes = [
        '大吉 · 愿新的一年，所行皆坦途。',
        '中吉 · 慢慢积累的努力，会在恰当的时候开花。',
        '吉 · 保持好奇，新的相遇正在路上。',
        '小吉 · 不必急于抵达，沿途也有风景。',
        '末吉 · 把今天照顾好，明天自会展开。'
      ];
      result.textContent = fortunes[Math.floor(Math.random() * fortunes.length)];
      showToast('御神签已抽取 · Omikuji');
    },
    usa: () => {
      const ideas = [
        '给重要的人打一个电话，把感谢说出口。',
        '选一项想学习的技能，每周留出固定时间。',
        '每个月读完一本书，让好奇心持续生长。',
        '多去户外走走，为身心留出呼吸的空间。',
        '把一个大目标拆成今天就能完成的小步骤。'
      ];
      result.textContent = ideas[Math.floor(Math.random() * ideas.length)];
      showToast('A fresh resolution, just for you.');
    },
    china: () => {
      const couplets = [
        '上联：春风得意启新程　｜　下联：瑞气盈门纳百福　｜　横批：万象更新',
        '上联：山河锦绣千秋画　｜　下联：岁月辉煌万卷诗　｜　横批：国泰民安',
        '上联：一元复始春常在　｜　下联：万象更新福自来　｜　横批：迎春纳福'
      ];
      result.textContent = couplets[Math.floor(Math.random() * couplets.length)];
      showToast('送你一副春节主题春联');
    }
  };
  const action = actions[key];
  const button = $('#culture-action');
  if (button && action) button.addEventListener('click', action);
})();
