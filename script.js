/* ==========================================================================
   梦境气象台 · script.js
   ========================================================================== */

(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- Nav scroll + mobile toggle ---------------- */

  const nav = document.getElementById('site-nav');
  const navToggle = document.getElementById('nav-toggle');
  const navLinks = document.getElementById('nav-links');

  const onScroll = () => {
    nav.classList.toggle('scrolled', window.scrollY > 40);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  navToggle.addEventListener('click', () => {
    const open = navLinks.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(open));
  });
  navLinks.querySelectorAll('a').forEach((a) =>
    a.addEventListener('click', () => {
      navLinks.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    })
  );

  /* ---------------- Reveal on scroll ---------------- */

  const revealEls = document.querySelectorAll('.reveal');
  if (reduceMotion) {
    revealEls.forEach((el) => el.classList.add('in-view'));
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    revealEls.forEach((el) => io.observe(el));
  }

  /* ---------------- Footer year ---------------- */

  document.getElementById('footer-year').textContent = `© ${new Date().getFullYear()}`;

  /* ==========================================================================
     Starfield / drifting nebula background canvas
     ========================================================================== */

  const canvas = document.getElementById('sky-canvas');
  const ctx = canvas.getContext('2d');
  let stars = [];
  let clouds = [];
  let w, h, dpr;

  function resizeCanvas() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    initField();
  }

  function initField() {
    const starCount = Math.round((w * h) / 9000);
    stars = Array.from({ length: starCount }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 1.2 + 0.2,
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.4 + 0.1,
    }));

    clouds = Array.from({ length: 5 }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h * 0.8,
      r: Math.random() * 240 + 200,
      hue: i % 2 === 0 ? 'rgba(111,242,224,' : 'rgba(123,107,255,',
      drift: (Math.random() - 0.5) * 0.06,
      alpha: Math.random() * 0.05 + 0.03,
    }));
  }

  let t = 0;
  function draw() {
    ctx.clearRect(0, 0, w, h);

    // Drifting nebula clouds
    clouds.forEach((c) => {
      c.x += c.drift;
      if (c.x < -c.r) c.x = w + c.r;
      if (c.x > w + c.r) c.x = -c.r;
      const g = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, c.r);
      g.addColorStop(0, c.hue + c.alpha + ')');
      g.addColorStop(1, c.hue + '0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    });

    // Twinkling stars
    stars.forEach((s) => {
      const tw = reduceMotion ? 1 : 0.55 + 0.45 * Math.sin(t * s.speed + s.phase);
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(238,241,251,${0.5 * tw})`;
      ctx.fill();
    });

    t += 0.01;
    if (!reduceMotion) requestAnimationFrame(draw);
  }

  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);
  draw();
  if (reduceMotion) {
    // draw a single static frame
  }

  /* ==========================================================================
     Icon factory — small inline SVG generator for weather icons
     ========================================================================== */

  function icon(kind) {
    const base = `xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="44" height="44"`;
    const icons = {
      fog: `<g fill="none" stroke="#6ff2e0" stroke-width="1.6" stroke-linecap="round">
        <line x1="8" y1="18" x2="40" y2="18" opacity="0.9"/>
        <line x1="12" y1="24" x2="36" y2="24" opacity="0.6"/>
        <line x1="6" y1="30" x2="42" y2="30" opacity="0.8"/>
        <circle cx="24" cy="12" r="4" fill="#6ff2e0" stroke="none" opacity="0.5"/>
      </g>`,
      aurora: `<g fill="none" stroke-width="1.6" stroke-linecap="round">
        <path d="M6 30 Q16 10 24 24 Q32 38 42 16" stroke="#7b6bff" opacity="0.85"/>
        <path d="M6 22 Q16 6 24 18 Q32 30 42 10" stroke="#6ff2e0" opacity="0.7"/>
      </g>`,
      storm: `<g fill="none" stroke="#e8a06a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
        <path d="M14 10 L30 10 L22 22 L32 22 L16 40 L20 26 L10 26 Z" fill="rgba(232,160,106,0.15)"/>
      </g>`,
      rain: `<g fill="none" stroke="#6ff2e0" stroke-width="1.6" stroke-linecap="round">
        <path d="M14 18 a8 8 0 0 1 16 -2 a6 6 0 0 1 2 11.6 H12 a7 7 0 0 1 2 -9.6" fill="rgba(111,242,224,0.12)"/>
        <line x1="16" y1="32" x2="14" y2="40"/>
        <line x1="24" y1="32" x2="22" y2="40"/>
        <line x1="32" y1="32" x2="30" y2="40"/>
      </g>`,
      reverse: `<g fill="none" stroke="#7b6bff" stroke-width="1.6" stroke-linecap="round">
        <path d="M10 24 a14 14 0 1 1 4 9.9" />
        <path d="M10 24 l0 8 l8 0" />
      </g>`,
      meteor: `<g fill="none" stroke="#6ff2e0" stroke-width="1.6" stroke-linecap="round">
        <line x1="10" y1="10" x2="38" y2="38" opacity="0.9"/>
        <line x1="18" y1="10" x2="38" y2="30" opacity="0.5"/>
        <line x1="10" y1="18" x2="30" y2="38" opacity="0.5"/>
        <circle cx="38" cy="38" r="3" fill="#6ff2e0" stroke="none"/>
      </g>`,
      clear: `<g fill="none" stroke="#eef1fb" stroke-width="1.6" stroke-linecap="round">
        <circle cx="24" cy="24" r="8" opacity="0.9"/>
        <line x1="24" y1="6" x2="24" y2="11"/>
        <line x1="24" y1="37" x2="24" y2="42"/>
        <line x1="6" y1="24" x2="11" y2="24"/>
        <line x1="37" y1="24" x2="42" y2="24"/>
      </g>`,
    };
    return `<svg ${base} aria-hidden="true">${icons[kind] || icons.clear}</svg>`;
  }

  /* ==========================================================================
     Forecast data — 7 nights
     ========================================================================== */

  const forecastData = [
    { day: '星期一', name: '记忆薄雾', desc: '旧日片段在清晨前逐渐凝结，边界模糊。', temp: '17℃', intensity: '中', wake: '36%', icon: 'fog' },
    { day: '星期二', name: '灵感极光', desc: '零散想法在睡眠深处发生短暂共振。', temp: '21℃', intensity: '高', wake: '44%', icon: 'aurora' },
    { day: '星期三', name: '焦虑雷暴', desc: '未完成的事情在潜意识中形成强烈放电。', temp: '26℃', intensity: '极高', wake: '61%', icon: 'storm' },
    { day: '星期四', name: '童年阵雨', desc: '熟悉的声音、房间和气味短暂回归。', temp: '19℃', intensity: '低', wake: '28%', icon: 'rain' },
    { day: '星期五', name: '时间逆流', desc: '梦境中的过去与未来开始交换位置。', temp: '15℃', intensity: '中', wake: '52%', icon: 'reverse' },
    { day: '星期六', name: '失眠流星雨', desc: '意识边缘的碎片持续掠过，难以定格。', temp: '23℃', intensity: '高', wake: '73%', icon: 'meteor' },
    { day: '星期日', name: '无梦晴空', desc: '意识保持安静，没有形成可被记录的梦境。', temp: '12℃', intensity: '无', wake: '18%', icon: 'clear' },
  ];

  const forecastGrid = document.getElementById('forecast-grid');
  forecastGrid.innerHTML = forecastData
    .map(
      (f) => `
    <article class="forecast-card">
      <p class="forecast-day">${f.day}</p>
      <div class="forecast-icon">${icon(f.icon)}</div>
      <h3 class="forecast-name">${f.name}</h3>
      <p class="forecast-desc">${f.desc}</p>
      <div class="forecast-stats">
        <div><span>情绪温度</span><span>${f.temp}</span></div>
        <div><span>梦境强度</span><span>${f.intensity}</span></div>
        <div><span>清醒概率</span><span>${f.wake}</span></div>
      </div>
    </article>`
    )
    .join('');

  /* ==========================================================================
     Archive data — phenomena grid with canvas backgrounds
     ========================================================================== */

  const archiveData = [
    { num: '档案 Ø1', title: '记忆薄雾', desc: '旧日片段在清晨前逐渐凝结。', palette: ['#6ff2e0', '#131c3a'], type: 'fog' },
    { num: '档案 Ø2', title: '焦虑雷暴', desc: '未完成的事情在潜意识中形成强烈放电。', palette: ['#e8a06a', '#131c3a'], type: 'bolt' },
    { num: '档案 Ø3', title: '灵感极光', desc: '零散想法在睡眠深处发生短暂共振。', palette: ['#7b6bff', '#6ff2e0'], type: 'wave' },
    { num: '档案 Ø4', title: '时间逆流', desc: '梦境中的过去与未来开始交换位置。', palette: ['#7b6bff', '#131c3a'], type: 'spiral' },
    { num: '档案 Ø5', title: '童年阵雨', desc: '熟悉的声音、房间和气味短暂回归。', palette: ['#6ff2e0', '#e8a06a'], type: 'drops' },
    { num: '档案 Ø6', title: '无梦晴空', desc: '意识保持安静，没有形成可被记录的梦境。', palette: ['#eef1fb', '#131c3a'], type: 'grid' },
  ];

  const archiveGrid = document.getElementById('archive-grid');
  archiveGrid.innerHTML = archiveData
    .map(
      (a, i) => `
    <article class="archive-card">
      <canvas class="archive-canvas" data-type="${a.type}" data-c1="${a.palette[0]}" data-c2="${a.palette[1]}" width="400" height="260"></canvas>
      <div class="archive-body">
        <p class="archive-num">${a.num}</p>
        <h3 class="archive-title">${a.title}</h3>
        <p class="archive-desc">${a.desc}</p>
      </div>
    </article>`
    )
    .join('');

  // Draw abstract generative backgrounds per card
  document.querySelectorAll('.archive-canvas').forEach((cv) => {
    const actx = cv.getContext('2d');
    const type = cv.dataset.type;
    const c1 = cv.dataset.c1;
    const c2 = cv.dataset.c2;
    const cw = cv.width, ch = cv.height;

    actx.globalAlpha = 0.5;

    if (type === 'fog') {
      for (let i = 0; i < 6; i++) {
        const g = actx.createRadialGradient(
          Math.random() * cw, Math.random() * ch, 0,
          Math.random() * cw, Math.random() * ch, 120
        );
        g.addColorStop(0, c1 + '55');
        g.addColorStop(1, c1 + '00');
        actx.fillStyle = g;
        actx.fillRect(0, 0, cw, ch);
      }
    } else if (type === 'bolt') {
      actx.strokeStyle = c1;
      actx.lineWidth = 2;
      for (let i = 0; i < 4; i++) {
        let x = Math.random() * cw, y = 0;
        actx.beginPath();
        actx.moveTo(x, y);
        while (y < ch) {
          x += (Math.random() - 0.5) * 40;
          y += 30 + Math.random() * 20;
          actx.lineTo(x, y);
        }
        actx.globalAlpha = 0.35;
        actx.stroke();
      }
    } else if (type === 'wave') {
      for (let i = 0; i < 5; i++) {
        actx.beginPath();
        const amp = 20 + i * 8;
        const yOff = (ch / 6) * (i + 1);
        for (let x = 0; x <= cw; x += 8) {
          const y = yOff + Math.sin(x / 40 + i) * amp * 0.4;
          if (x === 0) actx.moveTo(x, y);
          else actx.lineTo(x, y);
        }
        actx.strokeStyle = i % 2 === 0 ? c1 : c2;
        actx.globalAlpha = 0.3;
        actx.lineWidth = 1.5;
        actx.stroke();
      }
    } else if (type === 'spiral') {
      actx.strokeStyle = c1;
      actx.globalAlpha = 0.4;
      actx.lineWidth = 1.4;
      actx.beginPath();
      const cx = cw / 2, cy = ch / 2;
      for (let a = 0; a < Math.PI * 12; a += 0.1) {
        const r = a * 4;
        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r * 0.5;
        if (a === 0) actx.moveTo(x, y);
        else actx.lineTo(x, y);
      }
      actx.stroke();
    } else if (type === 'drops') {
      for (let i = 0; i < 30; i++) {
        actx.beginPath();
        const x = Math.random() * cw, y = Math.random() * ch, r = Math.random() * 2 + 1;
        actx.fillStyle = i % 2 === 0 ? c1 : c2;
        actx.globalAlpha = 0.4;
        actx.arc(x, y, r, 0, Math.PI * 2);
        actx.fill();
      }
    } else if (type === 'grid') {
      actx.strokeStyle = c1;
      actx.globalAlpha = 0.12;
      for (let x = 0; x <= cw; x += 24) {
        actx.beginPath();
        actx.moveTo(x, 0);
        actx.lineTo(x, ch);
        actx.stroke();
      }
      for (let y = 0; y <= ch; y += 24) {
        actx.beginPath();
        actx.moveTo(0, y);
        actx.lineTo(cw, y);
        actx.stroke();
      }
    }
  });

  /* ==========================================================================
     Dream generator
     ========================================================================== */

  const chipGroups = document.querySelectorAll('.chip-row');
  const selections = { mood: null, time: null, memory: null };

  chipGroups.forEach((group) => {
    const key = group.dataset.group;
    group.querySelectorAll('.chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        group.querySelectorAll('.chip').forEach((c) => c.classList.remove('active'));
        chip.classList.add('active');
        selections[key] = chip.dataset.value;
      });
    });
  });

  const adjectives = ['紫色回声', '低语', '玻璃', '潮汐', '碎光', '铜色残响', '雾中信号', '折叠', '静电', '悬浮'];
  const nouns = ['阵雨', '薄雾', '低压带', '暗涌', '微光带', '回廊', '静默场', '涡流', '余震', '折射带'];

  const noteTemplates = [
    (mood, time, memory) =>
      `你最近关于${memory}的想法可能在${time}形成短暂回声。建议醒来后立即记录梦中的颜色与声音。`,
    (mood, time, memory) =>
      `${mood}的情绪正与${memory}的记忆相互干涉，${time}前后是信号最不稳定的时段。`,
    (mood, time, memory) =>
      `潜意识对${memory}尚未完成处理，${time}将出现短暂的高强度片段，醒来后可能只留下模糊印象。`,
    (mood, time, memory) =>
      `观测显示，${mood}状态下与${memory}相关的信号在${time}容易被放大，建议入睡前避免强光与噪音。`,
  ];

  function seedRandom(seedStr) {
    let seed = 0;
    for (let i = 0; i < seedStr.length; i++) seed = (seed * 31 + seedStr.charCodeAt(i)) >>> 0;
    return function () {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  const form = document.getElementById('generator-form');
  const resultEmpty = document.getElementById('result-empty');
  const resultContent = document.getElementById('result-content');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const { mood, time, memory } = selections;
    if (!mood || !time || !memory) {
      form.querySelectorAll('.param-group').forEach((group) => {
        const key = group.querySelector('.chip-row').dataset.group;
        if (!selections[key]) {
          group.animate(
            [{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(0)' }],
            { duration: 320 }
          );
        }
      });
      return;
    }

    const rng = seedRandom(mood + time + memory + Date.now());
    const adj = adjectives[Math.floor(rng() * adjectives.length)];
    const noun = nouns[Math.floor(rng() * nouns.length)];
    const temp = Math.round(12 + rng() * 20);
    const intensity = Math.round(30 + rng() * 65);
    const wake = Math.round(10 + rng() * 70);
    const note = noteTemplates[Math.floor(rng() * noteTemplates.length)](mood, time, memory);

    document.getElementById('result-name').textContent = `${adj}${noun}`;
    document.getElementById('result-temp').textContent = `${temp}℃`;
    document.getElementById('result-intensity').textContent = `${intensity}%`;
    document.getElementById('result-wake').textContent = `${wake}%`;
    document.getElementById('result-note').textContent = note;

    resultEmpty.hidden = true;
    resultContent.hidden = false;
    resultContent.style.animation = 'none';
    // eslint-disable-next-line no-unused-expressions
    resultContent.offsetHeight;
    resultContent.style.animation = '';
  });

  /* ==========================================================================
     Global dream map
     ========================================================================== */

  const mapPoints = [
    { city: '东京', phenom: '霓虹细雨', x: 830, y: 200 },
    { city: '雷克雅未克', phenom: '极夜静电', x: 460, y: 90 },
    { city: '开罗', phenom: '沙海回声', x: 560, y: 230 },
    { city: '巴黎', phenom: '旧信薄雾', x: 490, y: 130 },
    { city: '上海', phenom: '高楼云层', x: 800, y: 220 },
    { city: '月球背面', phenom: '无声风暴', x: 150, y: 340 },
  ];

  const mapPointsG = document.getElementById('map-points');
  const mapGridG = document.getElementById('map-grid');
  const tooltip = document.getElementById('map-tooltip');
  const tooltipCity = document.getElementById('tooltip-city');
  const tooltipPhenom = document.getElementById('tooltip-phenom');
  const mapWrap = document.querySelector('.map-wrap');

  // faint grid lines for star-chart feel
  let gridSvg = '';
  for (let x = 0; x <= 1000; x += 50) gridSvg += `<line x1="${x}" y1="0" x2="${x}" y2="500"/>`;
  for (let y = 0; y <= 500; y += 50) gridSvg += `<line x1="0" y1="${y}" x2="1000" y2="${y}"/>`;
  mapGridG.innerHTML = gridSvg;

  mapPointsG.innerHTML = mapPoints
    .map(
      (p, i) => `
    <g class="map-point" data-i="${i}" transform="translate(${p.x}, ${p.y})">
      <circle class="pulse" r="6"/>
      <circle class="core" r="4"/>
      <text x="10" y="4">${p.city}</text>
    </g>`
    )
    .join('');

  document.querySelectorAll('.map-point').forEach((el, i) => {
    const p = mapPoints[i];
    const show = (evt) => {
      tooltipCity.textContent = p.city;
      tooltipPhenom.textContent = p.phenom;
      tooltip.hidden = false;
      const rect = mapWrap.getBoundingClientRect();
      const svgRect = document.getElementById('map-svg').getBoundingClientRect();
      const scaleX = svgRect.width / 1000;
      const scaleY = svgRect.height / 500;
      tooltip.style.left = `${(svgRect.left - rect.left) + p.x * scaleX}px`;
      tooltip.style.top = `${(svgRect.top - rect.top) + p.y * scaleY}px`;
    };
    el.addEventListener('mouseenter', show);
    el.addEventListener('focus', show);
    el.addEventListener('mouseleave', () => (tooltip.hidden = true));
    el.addEventListener('blur', () => (tooltip.hidden = true));
    el.setAttribute('tabindex', '0');
  });
})();
