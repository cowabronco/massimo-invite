const EVENT_DATE = new Date('2027-01-16T15:00:00+01:00');
const MAX_SCOOPS = 3;

const FLAVOURS = {
  gelato: [
    { name: 'Fior di Latte', c: '#fbf7ea' },
    { name: 'Stracciatella', c: '#f8f3e4', chunk: '#3b2418' },
    { name: 'Yoghurt', c: '#f4f3ee' },
    { name: 'Ricotta & vijg', c: '#efe0d0', chunk: '#7b3f5a' },
    { name: 'Cheesecake', c: '#f3e2b8', chunk: '#c48a4a' },
    { name: 'Karamel & zeezout', c: '#d69a52' },
    { name: 'Koffie', c: '#a57856' },
    { name: 'Melkchocolade', c: '#8a5a3c' },
    { name: 'Chocolade, karamel & zeezout', c: '#73452c', chunk: '#e0a35c' },
    { name: 'Vanille', c: '#f6e7b0', chunk: '#3a2a1a' },
    { name: 'Crema', c: '#f3d98f' },
    { name: 'Tiramisu', c: '#d9bc93', chunk: '#5a3a22' },
    { name: 'Pistache', c: '#b9c98a' },
    { name: 'Hazelnoot', c: '#c79a6b' },
  ],
  sorbetto: [
    { name: 'Citroen', c: '#f5e27a' },
    { name: 'Mango', c: '#f6b042' },
    { name: 'Passievrucht', c: '#f1c84b', chunk: '#2c2a1e' },
    { name: 'Framboos', c: '#d9485f' },
    { name: 'Aardbei', c: '#ef7a85' },
    { name: 'Kokos', c: '#faf8f2', chunk: '#d6c9b0' },
    { name: 'Pure chocolade', c: '#4a2a1c' },
    { name: 'Pistache', c: '#a3bb68' },
    { name: 'Hazelnoot', c: '#b8875a' },
  ],
};

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Snow + confetti ---------- */

const canvas = document.getElementById('snow');
const ctx = canvas.getContext('2d');
let flakes = [];
let confetti = [];
const snowOn = !reducedMotion;
let dpr = 1;

function resize() {
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = innerWidth * dpr;
  canvas.height = innerHeight * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const target = Math.round(Math.min(innerWidth, 1400) / 14);
  while (flakes.length < target) flakes.push(makeFlake(true));
  flakes.length = target;
}

function makeFlake(anywhere) {
  return {
    x: Math.random() * innerWidth,
    y: anywhere ? Math.random() * innerHeight : -10,
    r: 1 + Math.random() * 2.6,
    vy: 0.3 + Math.random() * 0.8,
    drift: Math.random() * Math.PI * 2,
    o: 0.5 + Math.random() * 0.5,
  };
}

const SCOOP_COLORS = [...FLAVOURS.gelato, ...FLAVOURS.sorbetto].map((f) => f.c);

function burst(x, y, count = 60) {
  for (let i = 0; i < count; i++) {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.1;
    const speed = 6 + Math.random() * 9;
    confetti.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      r: 6 + Math.random() * 6,
      rot: (Math.random() - 0.5) * 0.8,
      vr: (Math.random() - 0.5) * 0.08,
      color: SCOOP_COLORS[(Math.random() * SCOOP_COLORS.length) | 0],
      life: 1,
    });
  }
}

function drawScoop(r, color) {
  ctx.fillStyle = color;
  ctx.strokeStyle = 'rgba(0,0,0,0.12)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(0, 0, r, Math.PI, 0);
  ctx.lineTo(r, r * 0.25);
  for (let k = 4; k >= 0; k--) {
    ctx.arc(-r + (k + 0.5) * (r / 2.5), r * 0.25, r / 5, 0, Math.PI);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.35, -r * 0.45, r * 0.28, r * 0.16, -0.5, 0, Math.PI * 2);
  ctx.fill();
}

function frame() {
  ctx.clearRect(0, 0, innerWidth, innerHeight);

  if (snowOn) {
    const onGreen = document.body.classList.contains('is-wrapped');
    for (const f of flakes) {
      f.drift += 0.01;
      f.y += f.vy;
      f.x += Math.sin(f.drift) * 0.4;
      if (f.y > innerHeight + 10) Object.assign(f, makeFlake(false));
      ctx.beginPath();
      ctx.fillStyle = onGreen ? `rgba(255,255,255,${f.o})` : `rgba(203,210,217,${f.o})`;
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  for (let i = confetti.length - 1; i >= 0; i--) {
    const p = confetti[i];
    p.vy += 0.25;
    p.vx *= 0.985;
    p.x += p.vx;
    p.y += p.vy;
    p.rot += p.vr;
    if (p.vy > 0) p.life -= 0.006;
    if (p.y > innerHeight + 20 || p.life <= 0) {
      confetti.splice(i, 1);
      continue;
    }
    ctx.save();
    ctx.globalAlpha = Math.max(p.life, 0);
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    drawScoop(p.r, p.color);
    ctx.restore();
  }

  requestAnimationFrame(frame);
}

resize();
addEventListener('resize', resize);
requestAnimationFrame(frame);

/* ---------- Gift ---------- */

const gift = document.getElementById('gift');
const openBtn = document.getElementById('openGift');

function openGift() {
  if (gift.classList.contains('is-open')) return;
  gift.classList.add('is-open');
  const rect = openBtn.getBoundingClientRect();
  if (!reducedMotion) burst(rect.left + rect.width / 2, rect.top + 20, 70);
  setTimeout(() => {
    document.body.classList.remove('is-wrapped');
    window.scrollTo(0, 0);
    observeReveals();
  }, 650);
}

openBtn.addEventListener('click', openGift);

/* ---------- Reveal on scroll ---------- */

function observeReveals() {
  const els = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('is-visible'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      }
    },
    { threshold: 0.15, rootMargin: '0px 0px -40px 0px' },
  );
  els.forEach((el) => io.observe(el));
}

/* ---------- Countdown ---------- */

const units = Object.fromEntries(
  [...document.querySelectorAll('#countdown [data-unit]')].map((el) => [el.dataset.unit, el]),
);

function tick() {
  const diff = Math.max(0, EVENT_DATE - Date.now());
  const s = Math.floor(diff / 1000);
  const values = {
    days: Math.floor(s / 86400),
    hours: Math.floor((s % 86400) / 3600),
    minutes: Math.floor((s % 3600) / 60),
    seconds: s % 60,
  };
  for (const [unit, el] of Object.entries(units)) {
    const v = unit === 'days' ? String(values[unit]) : String(values[unit]).padStart(2, '0');
    if (el.textContent !== v) el.textContent = v;
  }
}

tick();
setInterval(tick, 1000);

/* ---------- Cone builder ---------- */

const builderEl = document.querySelector('.builder');
const scoopsEl = document.getElementById('scoops');
const coneEl = document.getElementById('cone');
const resultEl = document.getElementById('coneResult');
const hintEl = document.getElementById('autoHint');
const chips = new Map();
const ALL_FLAVOURS = [...FLAVOURS.gelato, ...FLAVOURS.sorbetto];
let picked = [];

function miniScoop(flavour) {
  const wrap = document.createElement('span');
  wrap.className = 'chip__scoop';
  wrap.setAttribute('aria-hidden', 'true');
  const scoop = document.createElement('span');
  scoop.className = 'scoop scoop--mini';
  scoop.style.setProperty('--c', flavour.c);
  if (flavour.chunk) {
    scoop.dataset.chunks = '';
    scoop.style.setProperty('--chunk', flavour.chunk);
  }
  wrap.append(scoop);
  return wrap;
}

function renderChips(list, container) {
  for (const flavour of list) {
    const chip = document.createElement('button');
    chip.className = 'chip';
    chip.type = 'button';
    chip.append(miniScoop(flavour), flavour.name);
    chip.addEventListener('click', () => {
      stopAutoplay();
      addScoop(flavour);
    });
    container.appendChild(chip);
    chips.set(flavour, chip);
  }
}

renderChips(FLAVOURS.gelato, document.getElementById('gelatoList'));
renderChips(FLAVOURS.sorbetto, document.getElementById('sorbettoList'));

function addScoop(flavour, { auto = false } = {}) {
  if (picked.length >= MAX_SCOOPS) return;
  const index = picked.length;
  picked.push(flavour);

  const scoop = document.createElement('div');
  scoop.className = 'scoop';
  scoop.style.setProperty('--c', flavour.c);
  scoop.style.setProperty('--i', index);
  if (flavour.chunk) {
    scoop.dataset.chunks = '';
    scoop.style.setProperty('--chunk', flavour.chunk);
  }
  scoop.title = flavour.name;
  scoopsEl.appendChild(scoop);

  const chip = chips.get(flavour);
  chip.classList.remove('is-picked');
  void chip.offsetWidth;
  chip.classList.add('is-picked');

  updateResult();

  if (picked.length === MAX_SCOOPS) {
    coneEl.classList.remove('is-full');
    void coneEl.offsetWidth;
    coneEl.classList.add('is-full');
    if (auto) return;
    chips.forEach((c) => (c.disabled = true));
    if (!reducedMotion) {
      const r = coneEl.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + 60, 30);
    }
  }
}

function updateResult() {
  if (!picked.length) {
    resultEl.textContent = 'Kies een smaak…';
    return;
  }
  const names = picked.map((f) => f.name);
  const list = names.length > 1 ? `${names.slice(0, -1).join(', ')} en ${names.at(-1)}` : names[0];
  resultEl.textContent = picked.length === MAX_SCOOPS ? `Perfetto! ${list}` : list;
}

function resetCone() {
  picked = [];
  scoopsEl.replaceChildren();
  chips.forEach((c) => (c.disabled = false));
  coneEl.classList.remove('is-full');
  updateResult();
}

document.getElementById('resetCone').addEventListener('click', resetCone);

/* Autoplay: stacks random cones until the visitor picks a flavour. */

let autoplay = !reducedMotion;
let autoTimer = null;
let builderVisible = false;

function autoStep() {
  autoTimer = null;
  if (!autoplay || !builderVisible) return;
  if (picked.length >= MAX_SCOOPS) {
    resetCone();
    autoTimer = setTimeout(autoStep, 500);
    return;
  }
  const options = ALL_FLAVOURS.filter((f) => !picked.includes(f));
  addScoop(options[(Math.random() * options.length) | 0], { auto: true });
  autoTimer = setTimeout(autoStep, picked.length === MAX_SCOOPS ? 2400 : 1100);
}

function stopAutoplay() {
  if (!autoplay) return;
  autoplay = false;
  clearTimeout(autoTimer);
  builderEl.classList.remove('is-auto');
  resetCone();
}

if (autoplay) {
  builderEl.classList.add('is-auto');
  new IntersectionObserver(
    ([entry]) => {
      builderVisible = entry.isIntersecting;
      if (builderVisible && autoplay && !autoTimer) autoTimer = setTimeout(autoStep, 400);
    },
    { threshold: 0.1 },
  ).observe(builderEl);
} else {
  hintEl.hidden = true;
}

/* ---------- Add to calendar ---------- */

document.getElementById('addCal').addEventListener('click', () => {
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Massimo Gelato//Workshop Invite//NL',
    'BEGIN:VEVENT',
    `UID:massimo-workshop-20270116@massimogelato.nl`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z`,
    'DTSTART:20270116T140000Z',
    'DTEND:20270116T160000Z',
    'SUMMARY:Gelatoworkshop bij Massimo Gelato West 🍦',
    'DESCRIPTION:Een smakelijk cadeau om samen te beleven.\\nhttps://www.massimogelato.nl/',
    'LOCATION:Massimo Gelato West\\, Jan Hanzenstraat 15\\, 1053 SJ Amsterdam',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'massimo-gelato-workshop.ics';
  a.click();
  URL.revokeObjectURL(url);
});
