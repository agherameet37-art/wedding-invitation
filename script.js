/* =========================================================
   ANANYA & ARJUN — ROYAL WEDDING INVITATION
   script.js
   ========================================================= */
(() => {
  'use strict';

  const $  = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* =========================================================
     1. WEDDING DATE / COUNTDOWN
     ========================================================= */
  const WEDDING_DATE = new Date('2026-12-12T19:00:00+05:30').getTime();

  function updateCountdown() {
    const now = Date.now();
    const diff = Math.max(0, WEDDING_DATE - now);

    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);

    setUnit('days', d);
    setUnit('hours', h);
    setUnit('minutes', m);
    setUnit('seconds', s);
  }
  function setUnit(unit, value) {
    const el = $(`.cd-num[data-unit="${unit}"]`);
    if (el) el.textContent = String(value).padStart(2, '0');
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* =========================================================
     2. LOADING SCREEN
     ========================================================= */
  window.addEventListener('load', () => {
    let progress = 0;
    const bar = $('#loaderProgress');
    const interval = setInterval(() => {
      progress += Math.random() * 18;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        setTimeout(() => {
          document.body.classList.remove('loading-active');
          document.body.style.overflow = '';
          launchFireworks(true);
        }, 350);
      }
      if (bar) bar.style.width = progress + '%';
    }, 160);
  });
  document.body.style.overflow = 'hidden';
  setTimeout(() => { document.body.style.overflow = ''; }, 3000); // safety fallback

  /* =========================================================
     3. SCROLL PROGRESS BAR
     ========================================================= */
  const scrollProgressBar = $('#scrollProgressBar');
  function updateScrollProgress() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    if (scrollProgressBar) scrollProgressBar.style.width = pct + '%';

    const backToTop = $('#backToTop');
    if (backToTop) backToTop.classList.toggle('visible', scrollTop > 600);
  }
  window.addEventListener('scroll', updateScrollProgress, { passive: true });
  updateScrollProgress();

  $('#backToTop')?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  });

  /* =========================================================
     4. SECTION NAV DOTS — highlight active section
     ========================================================= */
  const navDots = $$('.nav-dot');
  const sections = navDots
    .map(dot => document.getElementById(dot.getAttribute('href').slice(1)))
    .filter(Boolean);

  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        navDots.forEach(dot => dot.classList.toggle('active', dot.getAttribute('href') === `#${id}`));
      }
    });
  }, { rootMargin: '-45% 0px -45% 0px' });
  sections.forEach(sec => navObserver.observe(sec));

  /* =========================================================
     5. REVEAL ON SCROLL
     ========================================================= */
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  $$('.reveal-on-scroll').forEach(el => revealObserver.observe(el));

  // Stagger children inside grids for a nicer cascade
  $$('.events-grid, .timeline, .wishes-grid').forEach(grid => {
    [...grid.children].forEach((child, i) => {
      child.style.transitionDelay = prefersReducedMotion ? '0s' : `${Math.min(i * 90, 400)}ms`;
    });
  });

  /* =========================================================
     6. CUSTOM CURSOR
     ========================================================= */
  const cursorDot = $('.cursor-dot');
  const cursorRing = $('.cursor-ring');
  if (window.matchMedia('(hover:hover) and (pointer:fine)').matches) {
    document.body.classList.add('cursor-active');
    let ringX = 0, ringY = 0, dotX = 0, dotY = 0;

    window.addEventListener('mousemove', (e) => {
      dotX = e.clientX; dotY = e.clientY;
      cursorDot.style.left = dotX + 'px';
      cursorDot.style.top = dotY + 'px';
    });

    function animateRing() {
      ringX += (dotX - ringX) * 0.18;
      ringY += (dotY - ringY) * 0.18;
      if (cursorRing) {
        cursorRing.style.left = ringX + 'px';
        cursorRing.style.top = ringY + 'px';
      }
      requestAnimationFrame(animateRing);
    }
    animateRing();

    $$('a, button, .event-card, .tl-card, .gallery-tile').forEach(el => {
      el.addEventListener('mouseenter', () => cursorRing?.classList.add('hovering'));
      el.addEventListener('mouseleave', () => cursorRing?.classList.remove('hovering'));
    });
  }

  /* =========================================================
     7. THEME TOGGLE (DARK MODE)
     ========================================================= */
  const themeToggle = $('#themeToggle');
  const iconSun = themeToggle?.querySelector('.icon-sun');
  const iconMoon = themeToggle?.querySelector('.icon-moon');

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    themeToggle?.setAttribute('aria-pressed', theme === 'dark');
    if (iconSun && iconMoon) {
      iconSun.hidden = theme === 'dark';
      iconMoon.hidden = theme !== 'dark';
    }
    localStorage.setItem('wedding_theme', theme);
  }

  const savedTheme = localStorage.getItem('wedding_theme') ||
    (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  applyTheme(savedTheme);

  themeToggle?.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(current);
  });

  /* =========================================================
     8. BACKGROUND MUSIC
     ========================================================= */
  const bgMusic = $('#bgMusic');
  const musicToggle = $('#musicToggle');
  const iconPlay = musicToggle?.querySelector('.icon-play');
  const iconPause = musicToggle?.querySelector('.icon-pause');

  function setMusicUI(playing) {
    musicToggle?.classList.toggle('playing', playing);
    musicToggle?.setAttribute('aria-pressed', playing);
    if (iconPlay && iconPause) {
      iconPlay.hidden = playing;
      iconPause.hidden = !playing;
    }
  }

  musicToggle?.addEventListener('click', async () => {
    if (!bgMusic) return;
    try {
      if (bgMusic.paused) {
        await bgMusic.play();
        setMusicUI(true);
      } else {
        bgMusic.pause();
        setMusicUI(false);
      }
    } catch (err) {
      console.warn('Playback requires user interaction or the audio source is unavailable.', err);
    }
  });

  /* =========================================================
     9. AMBIENT FLOATING PETALS (canvas)
     ========================================================= */
  const petalsCanvas = $('#petalsCanvas');
  if (petalsCanvas && !prefersReducedMotion) {
    const ctx = petalsCanvas.getContext('2d');
    let W, H, petals = [];
    const PETAL_COUNT = window.innerWidth < 700 ? 16 : 28;

    function resizePetals() {
      W = petalsCanvas.width = window.innerWidth;
      H = petalsCanvas.height = document.documentElement.scrollHeight;
    }
    resizePetals();
    window.addEventListener('resize', resizePetals);

    function createPetal() {
      return {
        x: Math.random() * W,
        y: Math.random() * -H,
        size: 6 + Math.random() * 8,
        speedY: 0.4 + Math.random() * 0.9,
        speedX: Math.sin(Math.random() * Math.PI),
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.02,
        hue: Math.random() > 0.5 ? '#C8A24A' : '#B76E79',
        opacity: 0.4 + Math.random() * 0.4,
      };
    }
    petals = Array.from({ length: PETAL_COUNT }, createPetal);

    function drawPetal(p) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.globalAlpha = p.opacity;
      ctx.fillStyle = p.hue;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function tickPetals() {
      ctx.clearRect(0, 0, W, H);
      petals.forEach(p => {
        p.y += p.speedY;
        p.x += Math.sin(p.y * 0.01) * 0.6;
        p.angle += p.spin;
        if (p.y > H + 20) Object.assign(p, createPetal(), { y: -20 });
        drawPetal(p);
      });
      requestAnimationFrame(tickPetals);
    }
    tickPetals();
  }

  /* =========================================================
     10. FIREWORKS (hero, triggered once on load / CTA click)
     ========================================================= */
  const fireworksCanvas = $('#fireworksCanvas');
  function launchFireworks(auto = false) {
    if (!fireworksCanvas || prefersReducedMotion) return;
    const hero = $('.hero');
    const rect = hero.getBoundingClientRect();
    fireworksCanvas.width = hero.offsetWidth;
    fireworksCanvas.height = hero.offsetHeight;
    const ctx = fireworksCanvas.getContext('2d');

    const colors = ['#EFDBA3', '#C8A24A', '#B76E79', '#FBF6EC'];
    let particles = [];

    function burst(x, y) {
      const count = 34;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count;
        const speed = 1.5 + Math.random() * 2.6;
        particles.push({
          x, y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          color: colors[Math.floor(Math.random() * colors.length)],
        });
      }
    }

    const bursts = [
      [fireworksCanvas.width * 0.28, fireworksCanvas.height * 0.32],
      [fireworksCanvas.width * 0.72, fireworksCanvas.height * 0.24],
      [fireworksCanvas.width * 0.5, fireworksCanvas.height * 0.4],
    ];
    bursts.forEach(([x, y], i) => setTimeout(() => burst(x, y), i * 350));

    function animate() {
      ctx.clearRect(0, 0, fireworksCanvas.width, fireworksCanvas.height);
      particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.02;
        p.life -= 0.014;
        ctx.globalAlpha = Math.max(p.life, 0);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
        ctx.fill();
      });
      particles = particles.filter(p => p.life > 0);
      ctx.globalAlpha = 1;
      if (particles.length > 0 || bursts.length) requestAnimationFrame(animate);
    }
    animate();
    if (!auto) return;
  }

  /* =========================================================
     11. GALLERY — lazy-loaded grid + lightbox
     ========================================================= */
  const galleryData = [
    { caption: 'The Proposal — Lake Pichola', tone: ['#5C0E1F', '#C8A24A'], tall: true },
    { caption: 'Engagement Day', tone: ['#3D0813', '#B76E79'] },
    { caption: 'First Trip Together — Goa', tone: ['#9C7A2C', '#2B1810'] },
    { caption: 'Family Blessings', tone: ['#B76E79', '#5C0E1F'], wide: true },
    { caption: 'Haldi Prep', tone: ['#C8A24A', '#3D0813'] },
    { caption: 'College Days', tone: ['#2B1810', '#C8A24A'] },
    { caption: 'Pre-Wedding Shoot', tone: ['#5C0E1F', '#EFDBA3'], tall: true },
    { caption: 'With Our Families', tone: ['#9C7A2C', '#B76E79'] },
  ];

  function svgPlaceholder([c1, c2], label) {
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='600' height='450'>
      <defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>
        <stop offset='0' stop-color='${c1}'/><stop offset='1' stop-color='${c2}'/>
      </linearGradient></defs>
      <rect width='600' height='450' fill='url(#g)'/>
      <circle cx='300' cy='190' r='46' fill='none' stroke='#F3E6D0' stroke-width='1.5' opacity='0.55'/>
      <text x='300' y='198' font-family='Georgia,serif' font-size='20' fill='#F3E6D0' text-anchor='middle' opacity='0.8'>A &amp; A</text>
      <text x='300' y='400' font-family='Georgia,serif' font-size='16' fill='#F3E6D0' text-anchor='middle' opacity='0.65'>${label}</text>
    </svg>`;
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
  }

  const galleryGrid = $('#galleryGrid');
  if (galleryGrid) {
    galleryData.forEach((item, i) => {
      const fig = document.createElement('figure');
      fig.className = 'gallery-tile' + (item.tall ? ' tall' : '') + (item.wide ? ' wide' : '');
      fig.dataset.caption = item.caption;
      fig.dataset.index = i;
      const img = document.createElement('img');
      img.loading = 'lazy';
      img.alt = item.caption;
      img.src = svgPlaceholder(item.tone, 'Replace with photo');
      fig.appendChild(img);
      fig.addEventListener('click', () => openLightbox(i));
      galleryGrid.appendChild(fig);
    });
  }

  // Lightbox
  const lightbox = $('#lightbox');
  const lbFrame = $('#lbFrame');
  const lbCaption = $('#lbCaption');
  let currentLbIndex = 0;

  function renderLightbox(index) {
    const item = galleryData[index];
    lbFrame.innerHTML = `<img src="${svgPlaceholder(item.tone, 'Replace with photo')}" alt="${item.caption}">`;
    lbCaption.textContent = item.caption;
    currentLbIndex = index;
  }
  function openLightbox(index) {
    renderLightbox(index);
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function closeLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = '';
  }
  $('#lbClose')?.addEventListener('click', closeLightbox);
  lightbox?.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });
  $('#lbPrev')?.addEventListener('click', () => renderLightbox((currentLbIndex - 1 + galleryData.length) % galleryData.length));
  $('#lbNext')?.addEventListener('click', () => renderLightbox((currentLbIndex + 1) % galleryData.length));
  window.addEventListener('keydown', (e) => {
    if (lightbox?.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') $('#lbPrev')?.click();
    if (e.key === 'ArrowRight') $('#lbNext')?.click();
  });

  /* =========================================================
     12. WEATHER WIDGET — Open-Meteo (no API key required)
     ========================================================= */
  const weatherBody = $('#weatherBody');
  const UDAIPUR = { lat: 24.5854, lon: 73.7125 };

  async function loadWeather() {
    if (!weatherBody) return;
    try {
      const res = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${UDAIPUR.lat}&longitude=${UDAIPUR.lon}&current_weather=true&temperature_unit=celsius`
      );
      if (!res.ok) throw new Error('Weather service unavailable');
      const data = await res.json();
      const temp = Math.round(data.current_weather.temperature);
      const code = data.current_weather.weathercode;
      const { label, icon } = weatherCodeToLabel(code);
      weatherBody.innerHTML = `<span aria-hidden="true">${icon}</span> ${temp}°C — ${label} <span style="font-size:.8rem;color:var(--text-soft);font-family:var(--font-body)">(live, right now)</span>`;
    } catch (err) {
      weatherBody.innerHTML = `<span style="font-size:.9rem;color:var(--text-soft);font-family:var(--font-body)">Live weather unavailable right now — but Udaipur Decembers are reliably beautiful.</span>`;
    }
  }
  function weatherCodeToLabel(code) {
    if (code === 0) return { label: 'Clear Sky', icon: '☀️' };
    if ([1, 2, 3].includes(code)) return { label: 'Partly Cloudy', icon: '⛅' };
    if ([45, 48].includes(code)) return { label: 'Misty', icon: '🌫️' };
    if ([51, 53, 55, 61, 63, 65].includes(code)) return { label: 'Light Rain', icon: '🌦️' };
    if ([71, 73, 75].includes(code)) return { label: 'Snow', icon: '❄️' };
    if ([95, 96, 99].includes(code)) return { label: 'Thunderstorms', icon: '⛈️' };
    return { label: 'Pleasant', icon: '🌤️' };
  }
  loadWeather();

  /* =========================================================
     13. RSVP FORM — Firebase/Supabase-ready storage layer
     ========================================================= */

  /**
   * Persist an RSVP submission.
   * Currently stores to localStorage so the site works with zero backend.
   * To go live with Firebase or Supabase, replace the body of this
   * function with your SDK call — the `payload` shape is already
   * flat and ready to insert as a document/row.
   *
   * Example (Firebase Firestore):
   *   import { addDoc, collection } from "firebase/firestore";
   *   await addDoc(collection(db, "rsvps"), payload);
   *
   * Example (Supabase):
   *   await supabase.from('rsvps').insert([payload]);
   */
  async function saveRSVP(payload) {
    const existing = JSON.parse(localStorage.getItem('wedding_rsvps') || '[]');
    existing.push(payload);
    localStorage.setItem('wedding_rsvps', JSON.stringify(existing));
    return { success: true };
  }

  const rsvpForm = $('#rsvpForm');
  rsvpForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const submitBtn = $('#rsvpSubmit');
    const btnText = submitBtn.querySelector('.btn-text');
    const spinner = submitBtn.querySelector('.btn-spinner');

    const payload = {
      name: $('#guestName').value.trim(),
      phone: $('#guestPhone').value.trim(),
      guestCount: $('#guestCount').value,
      foodPreference: $('#foodPref').value,
      willAttend: rsvpForm.querySelector('input[name="willAttend"]:checked')?.value,
      message: $('#guestMessage').value.trim(),
      submittedAt: new Date().toISOString(),
    };

    if (!payload.name || !payload.phone) {
      $('#guestName').reportValidity?.();
      return;
    }

    submitBtn.disabled = true;
    btnText.textContent = 'Sending…';
    spinner.hidden = false;

    try {
      await saveRSVP(payload);
      await new Promise(r => setTimeout(r, 500)); // gentle perceived-latency
      $('#rsvpSuccess').hidden = false;
      rsvpForm.reset();
      launchConfetti();
    } catch (err) {
      console.error('RSVP submission failed', err);
      btnText.textContent = 'Something went wrong — try again';
    } finally {
      submitBtn.disabled = false;
      spinner.hidden = true;
      btnText.textContent = 'Send RSVP';
    }
  });

  /* =========================================================
     14. BLESSINGS / WISHES WALL
     ========================================================= */
  const WISHES_KEY = 'wedding_wishes';
  const defaultWishes = [
    { name: 'Priya & Karan', text: 'Wishing you a lifetime of love, laughter and endless chai dates. Congratulations!' },
    { name: 'Aunty Kavita', text: 'May your bond grow stronger with each passing year, just like a fine Rajasthani spice blend — bold and unforgettable.' },
    { name: 'Rohan', text: 'Bhai, finally someone who can out-argue you. Wishing you both a lifetime of happiness!' },
  ];

  function loadWishes() {
    const stored = JSON.parse(localStorage.getItem(WISHES_KEY) || 'null');
    return stored && stored.length ? stored : defaultWishes;
  }

  /**
   * Persist a wish. Same pattern as saveRSVP — swap in Firebase/Supabase here.
   */
  async function saveWish(wish) {
    const wishes = loadWishes();
    wishes.unshift(wish);
    localStorage.setItem(WISHES_KEY, JSON.stringify(wishes));
    return wishes;
  }

  function renderWishes(wishes) {
    const grid = $('#wishesGrid');
    if (!grid) return;
    grid.innerHTML = '';
    wishes.forEach(w => {
      const card = document.createElement('article');
      card.className = 'wish-card';
      const p = document.createElement('p');
      p.textContent = `"${w.text}"`;
      const span = document.createElement('span');
      span.textContent = `— ${w.name}`;
      card.append(p, span);
      grid.appendChild(card);
    });
  }
  renderWishes(loadWishes());

  const wishForm = $('#wishForm');
  wishForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = $('#wishName').value.trim();
    const text = $('#wishText').value.trim();
    if (!name || !text) return;
    const wishes = await saveWish({ name, text });
    renderWishes(wishes);
    wishForm.reset();
  });

  /* =========================================================
     15. CONFETTI (post-RSVP celebration)
     ========================================================= */
  function launchConfetti() {
    if (prefersReducedMotion) return;
    const canvas = document.createElement('canvas');
    canvas.style.cssText = 'position:fixed;inset:0;z-index:5000;pointer-events:none;';
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    document.body.appendChild(canvas);
    const ctx = canvas.getContext('2d');

    const colors = ['#C8A24A', '#B76E79', '#5C0E1F', '#EFDBA3', '#FBF6EC'];
    const pieces = Array.from({ length: 140 }, () => ({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * canvas.height * 0.5,
      size: 5 + Math.random() * 6,
      speedY: 2 + Math.random() * 3,
      speedX: (Math.random() - 0.5) * 3,
      rotation: Math.random() * 360,
      spin: (Math.random() - 0.5) * 10,
      color: colors[Math.floor(Math.random() * colors.length)],
    }));

    let frame = 0;
    function tick() {
      frame++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pieces.forEach(p => {
        p.y += p.speedY;
        p.x += p.speedX;
        p.rotation += p.spin;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        ctx.restore();
      });
      if (frame < 220) {
        requestAnimationFrame(tick);
      } else {
        canvas.remove();
      }
    }
    tick();
  }

  /* =========================================================
     16. HERO CTA -> extra firework burst on click
     ========================================================= */
  $$('.hero-ctas .btn-primary').forEach(btn => {
    btn.addEventListener('click', () => launchFireworks(false));
  });

})();
