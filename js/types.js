/* Механики капч.
   Каждая функция получает (stage, p, api), рисует задание в stage и возвращает:
     prompt: [мелкая строка, крупная строка], pic: необязательная картинка-пример
     check(): верно ли решено (если нет, механика сама вызывает api.done)
     answer: правильное решение (нужно для автотестов) */

'use strict';

/* ---------- Помощники ---------- */
const rnd = n => Math.floor(Math.random() * n);
const between = (a, b) => a + rnd(b - a + 1);
const pick = a => a[rnd(a.length)];
const shuffle = a => {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
const sample = (a, n) => shuffle(a).slice(0, n);
const range = n => Array.from({ length: n }, (_, i) => i);
const h = (tag, cls = '', text = '') => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== '') e.textContent = text;
  if (tag === 'button') e.type = 'button';
  return e;
};
const canvas = (w, ht = w) => { const c = h('canvas'); c.width = w; c.height = ht; return c; };
const EMOJI = '"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';
const SANS = 'system-ui,"Segoe UI",Roboto,Arial,sans-serif';
const pct = v => v + '%';
const angDiff = a => { a = ((a % 360) + 360) % 360; return Math.min(a, 360 - a); };

/* Точки, разбросанные по полю без наложений (в процентах) */
function scatter(n, y0 = 0, y1 = 100) {
  const cols = Math.ceil(Math.sqrt(n * 100 / (y1 - y0)));
  const rows = Math.ceil(n / cols);
  const cw = 100 / cols, ch = (y1 - y0) / rows, size = Math.min(cw, ch);
  return Object.assign(sample(range(cols * rows), n).map(i => ({
    x: (i % cols + .5) * cw + (Math.random() - .5) * cw * .22,
    y: y0 + (Math.floor(i / cols) + .5) * ch + (Math.random() - .5) * ch * .22
  })), { size });
}

/* «Фотография» с эмодзи: фон, пятна света, шум */
function photo(e, { rot = 0, noise = 0, scale = 1, blur = 0, gray = false } = {}) {
  const c = canvas(200), g = c.getContext('2d'), hue = rnd(360);
  const bg = g.createLinearGradient(0, 0, rnd(200), 200);
  bg.addColorStop(0, `hsl(${hue} 45% 82%)`);
  bg.addColorStop(1, `hsl(${hue + 50} 38% 62%)`);
  g.fillStyle = bg; g.fillRect(0, 0, 200, 200);
  for (let i = 0; i < 7; i++) {
    g.fillStyle = `hsl(${hue + rnd(90)} 60% 90% / .28)`;
    g.beginPath(); g.arc(rnd(200), rnd(200), 12 + rnd(40), 0, 7); g.fill();
  }
  g.save();
  g.translate(100 + (Math.random() - .5) * 30, 104 + (Math.random() - .5) * 24);
  g.rotate(rot * Math.PI / 180);
  g.font = `${112 * scale}px ${EMOJI}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#222'; g.fillText(e, 0, 0);
  g.restore();
  addNoise(g, 200, 200, noise);
  const f = [];
  if (gray) f.push('grayscale(1)');
  if (blur) f.push(`blur(${blur}px)`);
  if (f.length) c.style.filter = f.join(' ');
  return c;
}
function addNoise(g, w, ht, k) {
  for (let i = 0; i < k * 2200; i++) {
    g.fillStyle = `hsl(${rnd(360)} 40% ${rnd(100)}% / .55)`;
    g.fillRect(rnd(w), rnd(ht), 3, 3);
  }
  for (let i = 0; i < k * 8; i++) {
    g.strokeStyle = `hsl(${rnd(360)} 50% 45% / .6)`; g.lineWidth = 1 + rnd(3);
    g.beginPath(); g.moveTo(rnd(w), rnd(ht)); g.lineTo(rnd(w), rnd(ht)); g.stroke();
  }
}

/* Пейзаж для пазлов */
function scene(w, ht, rings = false) {
  const c = canvas(w, ht), g = c.getContext('2d'), hue = pick([190, 205, 220, 25, 330]);
  const sky = g.createLinearGradient(0, 0, 0, ht);
  sky.addColorStop(0, `hsl(${hue} 65% 58%)`); sky.addColorStop(.7, `hsl(${hue + 20} 80% 86%)`);
  g.fillStyle = sky; g.fillRect(0, 0, w, ht);
  g.fillStyle = '#fff6c9'; g.beginPath(); g.arc(w * (.2 + Math.random() * .6), ht * .2, ht * .09, 0, 7); g.fill();
  [[.62, 46, 38], [.74, 32, 32]].forEach(([b, l, s], k) => {
    g.fillStyle = `hsl(${hue + 40 + k * 15} ${s}% ${l}%)`;
    g.beginPath(); g.moveTo(0, ht);
    const st = 5 + rnd(3);
    for (let i = 0; i <= st; i++) g.lineTo(i / st * w, ht * (b - (i % 2 ? .22 : 0) + Math.random() * .1));
    g.lineTo(w, ht); g.fill();
  });
  g.fillStyle = `hsl(${between(85, 140)} 40% 42%)`; g.fillRect(0, ht * .8, w, ht * .2);
  g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.font = `${ht * .17}px ${EMOJI}`; g.fillStyle = '#222';
  const things = shuffle(['🌲', '🏠', '🌳', '🐄', '🚗', '🌲', '🌻']);
  for (let i = 0; i < 5; i++) g.fillText(things[i], w * (.1 + i * .2), ht * (.86 + Math.random() * .08));
  if (rings) {
    const x = w * Math.random() * .4, y = ht * Math.random() * .4;
    for (let r = 1; r < 12; r++) {
      g.strokeStyle = `hsl(${r * 31} 80% 55% / .5)`; g.lineWidth = w * .02;
      g.beginPath(); g.arc(x, y, r * w * .12, 0, 7); g.stroke();
    }
  }
  return c;
}

/* Сетка плиток с выбором */
function tiles(stage, items, cols, single = false) {
  const g = h('div', 'grid'); g.style.setProperty('--n', cols);
  items.forEach((it, i) => {
    const b = it.btn = h('button', 'tile');
    b.append(it.el); b.setAttribute('aria-pressed', 'false'); b.setAttribute('aria-label', 'Плитка ' + (i + 1));
    b.onclick = () => {
      if (g.dataset.lock) return;
      const v = !it.on;
      if (single) items.forEach(o => set(o, false));
      set(it, v);
    };
    g.append(b);
  });
  function set(it, v) { it.on = v; it.btn.classList.toggle('on', v); it.btn.setAttribute('aria-pressed', v); }
  stage.append(g);
  return {
    g, check: () => items.every(it => !!it.on === !!it.ok),
    answer: { click: items.filter(it => it.ok).map(it => it.btn) }
  };
}
/* Флаги «верная плитка»: k верных из n */
const flags = (n, k) => shuffle(range(n).map(i => i < k));

const HOMOGLYPH = { А: 'A', В: 'B', С: 'C', Е: 'E', Н: 'H', К: 'K', М: 'M', Р: 'P', Т: 'T', Х: 'X', З: '3' };
const norm = s => s.toUpperCase().replace(/\s/g, '').replace(/[−–]/g, '-').replace(/[А-Я]/g, c => HOMOGLYPH[c] || c);
function answerBox(stage, api, right, numeric, label = 'Ответ') {
  const i = h('input', 'answer');
  i.type = 'text'; i.autocomplete = 'off'; i.spellcheck = false; i.placeholder = label;
  i.setAttribute('aria-label', label); i.autocapitalize = 'characters';
  if (numeric) i.inputMode = 'numeric';
  i.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); api.submit(); } };
  stage.append(i);
  if (matchMedia('(pointer:fine)').matches) api.later(() => i.focus({ preventScroll: true }), 60);
  return { check: () => norm(i.value) === String(right), answer: { fill: [i, String(right)] } };
}
function slider(stage, max, label) {
  const r = h('input', 'range');
  r.type = 'range'; r.min = 0; r.max = max; r.value = 0; r.setAttribute('aria-label', label);
  stage.append(r); return r;
}
const bestValue = (max, err) => range(max + 1).reduce((b, v) => err(v) < err(b) ? v : b, 0);

/* ---------- Данные ---------- */
const CATS = {
  transport: { n: 'Транспорт', y: ['🚗', '🚕', '🚌', '🚓', '🚑', '🚒', '🚜', '🚲', '🚂', '🚚'] },
  mammals: { n: 'Млекопитающие', y: ['🐶', '🐱', '🐭', '🐰', '🦊', '🐻', '🐼', '🐯', '🦁', '🐮', '🐷', '🐵'] },
  fruit: { n: 'Фрукты и ягоды', y: ['🍎', '🍌', '🍇', '🍓', '🍉', '🍊', '🍍', '🍒', '🍑', '🍐'] },
  sea: { n: 'Морские обитатели', y: ['🐟', '🐠', '🐡', '🐙', '🦀', '🦑', '🦈', '🦐'] },
  birds: { n: 'Птицы', y: ['🐦', '🐤', '🦅', '🦆', '🦉', '🐔', '🦃'] },
  sport: { n: 'Мячи', y: ['⚽', '🏀', '🏈', '⚾', '🎾', '🏐'] },
  music: { n: 'Музыкальные инструменты', y: ['🎸', '🎹', '🎺', '🎻', '🥁', '🎷'] },
  sweets: { n: 'Сладости', y: ['🍩', '🍪', '🎂', '🍰', '🍫', '🍬', '🍭', '🍦'] },
  flowers: { n: 'Цветы', y: ['🌸', '🌹', '🌻', '🌷', '🌺', '🌼'] },
  clothes: { n: 'Одежда и обувь', y: ['👕', '👖', '👗', '👟', '👠', '🧤', '🧣', '👞'] },
  fly: { n: 'То, что умеет летать', y: ['✈️', '🚁', '🚀', '🦅', '🦉', '🦋', '🐝', '🎈'], no: ['🐧', '🚗', '🐢', '🐘', '🚲', '🐟', '🏠', '🐍', '⛵', '🐌'] },
  electric: { n: 'То, что работает от электричества', y: ['💡', '📺', '💻', '📱', '🎮', '🚦', '📠'], no: ['🕯️', '📕', '✏️', '🔨', '🍎', '✂️', '🥄', '🔑', '🎻', '🚲'] },
  cold: { n: 'То, что холодное', y: ['🍦', '⛄', '🧊', '🍧', '🏔️', '🍨'], no: ['🔥', '☕', '🌋', '☀️', '🍕', '🍳', '🏜️', '🕯️', '🍜'] },
  wheels: { n: 'То, что ездит на колёсах', y: ['🚗', '🚲', '🛴', '🛒', '🚌', '🚜', '🚚', '🛵'], no: ['⛵', '🐎', '🎈', '🚀', '🛷', '🐘', '🚤', '🏂', '👟'] },
  legs: { n: 'Животные, у которых больше четырёх ног', y: ['🐜', '🐝', '🦀', '🐞', '🕷️', '🦂'], no: ['🐘', '🐍', '🦆', '🐟', '🐢', '🐎', '🐸', '🐧', '🦎', '🐇'] }
};
const LOOKALIKE = [['😀', '😃'], ['🌕', '🌖'], ['🐺', '🐶'], ['🕐', '🕑'], ['🙂', '😊'], ['🐭', '🐹'], ['🍎', '🍅'], ['😐', '😑'], ['🌲', '🌳'], ['😮', '😯'], ['🔒', '🔓'], ['📕', '📗'], ['🐪', '🐫'], ['👨', '👩']];
const FIND = [['🐱', ['🐶', '🐭', '🐹', '🐰']], ['🍋', ['🍌', '🌕', '🌻', '🍊']], ['🐧', ['🐼', '🎱', '🐄', '🐦']], ['🍓', ['🍎', '🍒', '🍅', '🌹']], ['🐸', ['🍏', '🌲', '🐢', '🐍']], ['🐻', ['🐵', '🍪', '🥔', '🐶']]];
const SILHOUETTES = ['🐘', '🦋', '🚲', '🔑', '🌵', '🎸', '🦆', '🍌', '⚓', '🏆', '🐍', '🍄', '✈️', '🌲'];

const TYPES = {};

/* ---------- Плитки ---------- */
TYPES.emoji = (stage, p) => {
  const cat = CATS[p.cat], n = p.n * p.n;
  const no = cat.no || Object.keys(CATS).filter(k => k !== p.cat && !CATS[k].no).flatMap(k => CATS[k].y);
  const f = flags(n, between(Math.max(2, Math.round(n * .3)), Math.round(n * .48)));
  const ys = shuffle(cat.y), ns = shuffle(no);
  let a = 0, b = 0;
  const t = tiles(stage, f.map(ok => ({
    ok, el: photo(ok ? ys[a++ % ys.length] : ns[b++ % ns.length], {
      rot: p.rot ? between(-p.rot, p.rot) : 0, noise: p.noise, blur: p.blur, gray: p.gray, scale: p.small ? .55 + Math.random() * .2 : 1
    })
  })), p.n);
  return { prompt: ['Выберите все изображения:', cat.n], pic: cat.no ? null : cat.y[0], ...t };
};

TYPES.odd = (stage, p) => {
  const [a, b] = shuffle(pick(LOOKALIKE)), n = p.n * p.n, f = flags(n, p.k || 1);
  const t = tiles(stage, f.map(ok => {
    const e = h('span', 'glyph', ok ? a : b);
    if (p.rot) e.style.transform = `rotate(${between(-p.rot, p.rot)}deg)`;
    return { ok, el: e };
  }), p.n);
  return { prompt: ['Не такие, как все. Найдите:', p.k > 1 ? `${p.k} лишние картинки` : 'Одну лишнюю картинку'], ...t };
};

TYPES.shade = (stage, p) => {
  const hue = rnd(360), l = between(48, 62), dl = p.d * pick([1, -1]);
  const t = tiles(stage, flags(p.n * p.n, 1).map(ok => {
    const e = h('span', 'fill'); e.style.background = `hsl(${hue} 55% ${ok ? l + dl : l}%)`; return { ok, el: e };
  }), p.n, true);
  return { prompt: ['Выберите плитку, которая отличается:', 'Другой оттенок'], ...t };
};

TYPES.biggest = (stage, p) => {
  const max = p.small ? 30 : 78, sign = p.small ? 1 : -1;
  const t = tiles(stage, flags(p.n * p.n, 1).map(ok => {
    const e = h('span', 'disc'), d = ok ? max : max + sign * (p.d + Math.random() * p.d * 2);
    e.style.width = e.style.height = pct(d);
    e.style.background = `hsl(${p.hue ? rnd(360) : 187} 60% 40%)`;
    return { ok, el: e };
  }), p.n, true);
  return { prompt: ['Выберите:', p.small ? 'Самый маленький круг' : 'Самый большой круг'], ...t };
};

const INKS = { красный: '#d32f2f', синий: '#1e56d6', зелёный: '#2e8b3d', чёрный: '#1b1b1b', розовый: '#e754a6', жёлтый: '#d9a400' };
TYPES.stroop = (stage, p) => {
  const names = Object.keys(INKS), n = p.n * p.n, f = flags(n, between(Math.round(n * .25), Math.round(n * .45)));
  const target = pick(names);
  const t = tiles(stage, f.map(ok => {
    const word = pick(names);
    let ink;
    if (p.ink) ink = ok ? target : pick(names.filter(x => x !== target));
    else ink = ok !== !!p.inv ? word : pick(names.filter(x => x !== word));
    const e = h('span', 'word', word); e.style.color = INKS[ink];
    return { ok, el: e };
  }), p.n);
  const q = p.ink ? `Чернила: ${target}` : p.inv ? 'Цвет НЕ совпадает со словом' : 'Цвет совпадает со словом';
  return { prompt: [p.ink ? 'Смысл слов не важен. Выберите все плитки:' : 'Выберите все плитки, где:', q], ...t };
};

function clockFace(hh, mm, { bare, mirror }) {
  const c = canvas(200), g = c.getContext('2d');
  g.fillStyle = '#e9eef0'; g.fillRect(0, 0, 200, 200);
  g.translate(100, 100); if (mirror) g.scale(-1, 1);
  g.fillStyle = '#fff'; g.strokeStyle = '#37474f'; g.lineWidth = 5;
  g.beginPath(); g.arc(0, 0, 84, 0, 7); g.fill(); g.stroke();
  g.font = `600 19px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineCap = 'round';
  for (let i = 1; i <= 12; i++) {
    const a = i * Math.PI / 6, s = Math.sin(a), k = -Math.cos(a);
    if (bare) { g.lineWidth = i % 3 ? 2 : 6; g.beginPath(); g.moveTo(s * 74, k * 74); g.lineTo(s * 64, k * 64); g.stroke(); }
    else { g.fillStyle = '#37474f'; g.fillText(i, s * 67, k * 67); }
  }
  const hand = (a, len, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(a) * len, -Math.cos(a) * len); g.stroke(); };
  hand((hh + mm / 60) * Math.PI / 6, 36, 9, '#263238');
  hand(mm * Math.PI / 30, 56, 5, '#00838f');
  return c;
}
TYPES.clock = (stage, p) => {
  const H = between(1, 12), M = between(1, 11) * 5, key = (a, b) => a % 12 * 60 + b;
  const seen = new Map([[key(H, M), [H, M]]]);
  const near = [[H % 12 + 1, M], [(H + 10) % 12 + 1, M], [H, (M + 5) % 60], [H, (M + 55) % 60], [M / 5, H * 5 % 60], [(24 - H - 1) % 12 || 12, 60 - M]];
  for (const [a, b] of p.near ? shuffle(near) : []) if (!seen.has(key(a, b))) seen.set(key(a, b), [a, b]);
  while (seen.size < p.n * p.n) { const a = between(1, 12), b = rnd(12) * 5; if (!seen.has(key(a, b))) seen.set(key(a, b), [a, b]); }
  const t = tiles(stage, shuffle([...seen.values()].map(([a, b], i) => ({ ok: i === 0, el: clockFace(a, b, p) }))), p.n, true);
  return { prompt: [p.mirror ? 'Часы отражены в зеркале. Какие показывают:' : 'Выберите часы, которые показывают:', `${H}:${String(M).padStart(2, '0')}`], ...t };
};

function diceTile(vals) {
  const c = canvas(200), g = c.getContext('2d'), n = vals.length, s = n > 2 ? 78 : 86;
  g.fillStyle = `hsl(${rnd(360)} 30% 78%)`; g.fillRect(0, 0, 200, 200);
  const at = n === 1 ? [[100, 100]] : n === 2 ? [[55, 65], [145, 135]] : [[52, 55], [148, 55], [52, 145], [148, 145]];
  const pips = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, 1], [-1, 1], [1, -1]], 5: [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]], 6: [[-1, -1], [1, 1], [-1, 1], [1, -1], [-1, 0], [1, 0]] };
  vals.forEach((v, i) => {
    g.save(); g.translate(...at[i]); g.rotate((Math.random() - .5) * .9);
    g.fillStyle = '#fff'; g.beginPath(); g.roundRect(-s / 2, -s / 2, s, s, 13); g.fill();
    g.fillStyle = '#263238';
    pips[v].forEach(([x, y]) => { g.beginPath(); g.arc(x * s * .27, y * s * .27, s * .085, 0, 7); g.fill(); });
    g.restore();
  });
  return c;
}
/* Подбор случайного значения под нужный флаг */
const roll = (make, test, ok) => { let v; do v = make(); while (test(v) !== ok); return v; };
TYPES.dice = (stage, p) => {
  const target = between(Math.ceil(p.k * 3), Math.floor(p.k * 4.2)), n = p.n * p.n, sum = a => a.reduce((x, y) => x + y, 0);
  const t = tiles(stage, flags(n, between(2, Math.round(n * .4))).map(ok => ({
    ok, el: diceTile(roll(() => range(p.k).map(() => between(1, 6)), v => sum(v) === target, ok))
  })), p.n);
  return { prompt: ['Выберите все плитки, где сумма на кубиках:', `Ровно ${target}`], ...t };
};

const isPrime = n => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
const RULES = {
  even: ['Чётные числа', () => between(1, 60), v => v % 2 === 0],
  m3: ['Числа, которые делятся на 3', () => between(10, 99), v => v % 3 === 0],
  m7: ['Числа, которые делятся на 7', () => between(20, 160), v => v % 7 === 0],
  prime: ['Простые числа', () => pick(range(90).map(i => i + 5).filter(v => v % 2)), isPrime],
  square: ['Квадраты целых чисел', () => Math.random() < .5 ? between(4, 20) ** 2 : between(4, 20) ** 2 + pick([-3, 3, -5, 5, 10]), v => Number.isInteger(Math.sqrt(v))]
};
TYPES.numbers = (stage, p) => {
  const n = p.n * p.n, f = flags(n, between(Math.round(n * .3), Math.round(n * .45)));
  let title, cells;
  if (p.rule === 'expr') {
    const N = between(12, 40); title = `Равно ${N}`;
    cells = f.map(ok => {
      const a = between(3, 9), b = between(3, 9), r = ok ? N : N + pick([-10, -3, -2, -1, 1, 2, 3, 10]), d = r - a * b;
      return `${a}×${b}${d < 0 ? '−' : '+'}${Math.abs(d)}`;
    });
  } else {
    const [name, make, test] = RULES[p.rule]; title = name;
    cells = f.map(ok => roll(make, test, ok));
  }
  const t = tiles(stage, f.map((ok, i) => ({ ok, el: h('span', p.rule === 'expr' ? 'num expr' : 'num', String(cells[i])) })), p.n);
  return { prompt: ['Выберите все плитки:', title], ...t };
};

TYPES.mirror = (stage, p) => {
  const ch = pick(['F', 'G', 'K', '4', 'Б', 'У', 'Ю', 'Ц']), n = p.n * p.n;
  const t = tiles(stage, flags(n, between(2, Math.round(n * .4))).map(ok => {
    const e = h('span', 'num big', ch);
    e.style.transform = `rotate(${p.rot ? between(-p.rot, p.rot) : 0}deg) scaleX(${ok ? -1 : 1})`;
    return { ok, el: e };
  }), p.n);
  return { prompt: ['Выберите все символы, отражённые в зеркале:', `Правильный вид: ${ch}`], ...t };
};

/* ---------- Ввод ответа ---------- */
TYPES.text = (stage, p, api) => {
  const set = p.digits ? '2345679' : 'ABCEHKMPTX2345679';
  let chars = range(p.len).map(() => pick([...set])), right, colors = null, title = 'Символы с картинки';
  if (p.mode === 'math') {
    const a = between(...p.r), b = between(...p.r), op = pick(p.ops || ['+', '−']);
    const [x, y] = op === '−' ? [Math.max(a, b), Math.min(a, b)] : [a, b];
    chars = [...`${x}${op}${y}`]; right = op === '+' ? x + y : op === '−' ? x - y : x * y; title = 'Результат вычисления';
  } else if (p.mode === 'reverse') { right = [...chars].reverse().join(''); title = 'Символы справа налево'; }
  else if (p.mode === 'red') {
    const f = flags(p.len, Math.ceil(p.len / 2)); colors = f.map(r => r ? '#d32f2f' : pick(['#1e56d6', '#2e8b3d', '#37474f']));
    right = chars.filter((_, i) => f[i]).join(''); title = 'Только красные символы';
  }
  else right = chars.join('');
  const W = 720, H = 260, src = canvas(W, H), g = src.getContext('2d'), step = W / (chars.length + .6);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  chars.forEach((c, i) => {
    g.save(); g.translate(step * (i + .8), H / 2 + (Math.random() - .5) * 50 * (p.warp || 0));
    g.rotate((Math.random() - .5) * (p.warp || 0) * .8);
    g.font = `${pick([600, 700])} ${Math.min(130, step * 1.3)}px ${pick([SANS, 'Georgia,serif', '"Courier New",monospace'])}`;
    g.fillStyle = colors ? colors[i] : `hsl(${rnd(360)} 55% 32%)`; g.fillText(c, 0, 0); g.restore();
  });
  const c = canvas(W, H); c.className = 'pane'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Искажённый текст'); stage.append(c);
  const o = c.getContext('2d'), k = p.noise || 0;
  const specks = canvas(W, H); addNoise(specks.getContext('2d'), W, H, k);
  const draw = t => {
    o.fillStyle = '#eef3f4'; o.fillRect(0, 0, W, H);
    for (let x = 0; x < W; x += 4) o.drawImage(src, x, 0, 4, H, x, Math.sin(x / 55 + t) * 16 * (p.warp || 0), 4, H);
    o.drawImage(specks, 0, 0);
  };
  if (p.live) { let t = 0; api.loop(dt => draw(t += dt * 3)); } else draw(rnd(7));
  return { prompt: ['Введите:', title], ...answerBox(stage, api, right, p.digits || p.mode === 'math') };
};

TYPES.count = (stage, p, api) => {
  const [target, near] = pick(FIND), k = between(Math.round(p.n * .22), Math.round(p.n * .45));
  const f = h('div', 'field sky'), pos = scatter(p.n);
  pos.forEach((q, i) => {
    const e = h('span', 'item' + (p.move ? ' drift' : ''), i < k ? target : pick(near));
    place(e, q, pos.size * .62); if (p.rot) e.style.rotate = between(-p.rot, p.rot) + 'deg';
    if (p.move) drift(e, pos.size);
    f.append(e);
  });
  stage.append(f);
  return { prompt: ['Сосчитайте на картинке:', 'Сколько здесь таких?'], pic: target, ...answerBox(stage, api, k, true, 'Количество') };
};
function place(e, { x, y }, size) { e.style.left = pct(x); e.style.top = pct(y); e.style.fontSize = size + 'cqw'; }
function drift(e, size) {
  const a = Math.random() * 7, r = size * .25;
  e.style.setProperty('--dx', Math.cos(a) * r + 'cqw'); e.style.setProperty('--dy', Math.sin(a) * r + 'cqw');
  e.style.animationDuration = 1.2 + Math.random() * 1.6 + 's'; e.style.animationDelay = -Math.random() * 3 + 's';
}

TYPES.seq = (stage, p, api) => {
  const a = between(2, 9), d = between(3, 9), s = pick([1, 2, 3]);
  const gen = {
    add: i => a + d * i,
    mul: i => a * 2 ** i,
    grow: i => a + s * i * (i + 1) / 2 + i,
    fib: i => { let x = s, y = a; while (i--) [x, y] = [y, x + y]; return x; },
    square: i => (i + s) ** 2 + d,
    zip: i => i % 2 ? 60 + a - d * (i - 1) / 2 : a + (d + 1) * i / 2,
    prime: i => range(200).filter(isPrime)[i + s] + s,
    cube: i => (i + 1) ** 3 - a
  }[p.kind], n = p.kind === 'zip' ? 6 : 5;
  const row = h('div', 'pane seq');
  range(n).forEach(i => row.append(h('span', '', String(gen(i))))); row.append(h('span', 'q', '?'));
  stage.append(row);
  return { prompt: ['Продолжите ряд:', 'Какое число следующее?'], ...answerBox(stage, api, gen(n), true, 'Число') };
};

/* ---------- Ползунки ---------- */
function shapePath(kind, s) {
  const P = new Path2D(), poly = (n, inner) => {
    for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI - Math.PI / 2, r = inner && i % 2 ? s * .5 : s; P.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    P.closePath();
  };
  if (kind === 'puzzle') {
    const q = s * .78; P.moveTo(-q, -q); P.lineTo(-q * .3, -q); P.arc(0, -q, q * .32, Math.PI, 0); P.lineTo(q, -q);
    P.lineTo(q, -q * .3); P.arc(q, 0, q * .32, -Math.PI / 2, Math.PI / 2); P.lineTo(q, q); P.lineTo(-q, q); P.closePath();
  } else if (kind === 'circle') P.arc(0, 0, s * .9, 0, 7);
  else poly({ star: 10, hex: 6, tri: 3, rhomb: 4 }[kind], kind === 'star');
  return P;
}
TYPES.slide = (stage, p) => {
  const W = 360, H = 220, S = 30, img = scene(W * 2, H * 2);
  const kinds = shuffle(['puzzle', 'circle', 'star', 'hex', 'tri', 'rhomb']);
  const slots = shuffle([115, 180, 245, 310]).slice(0, 1 + (p.decoys || 0)).map(x => x + between(-8, 8));
  const tx = slots[0], ty = between(65, H - 65), path = shapePath(kinds[0], S);
  const c = canvas(W * 2, H * 2); c.className = 'pane'; stage.append(c);
  const g = c.getContext('2d'), r = slider(stage, 1000, 'Положение детали');
  const pos = v => { let t = v / 1000; if (p.ease) t = t * t; if (p.rev) t = 1 - t; return 35 + t * (W - 70); };
  const draw = () => {
    const x = pos(+r.value), y = ty + (p.curve || 0) * Math.sin((x - tx) / 32);
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(img, 0, 0);
    slots.forEach((sx, i) => {
      const q = shapePath(kinds[i], S); g.setTransform(2, 0, 0, 2, sx * 2, ty * 2);
      g.fillStyle = `rgb(0 0 0 / ${p.faint ? .28 : .5})`; g.fill(q); g.strokeStyle = 'rgb(255 255 255 / .6)'; g.lineWidth = 1; g.stroke(q);
    });
    g.setTransform(2, 0, 0, 2, x * 2, y * 2);
    g.save(); g.shadowColor = '#000a'; g.shadowBlur = 14; g.fillStyle = '#fff'; g.fill(path); g.restore();
    g.save(); g.clip(path); g.drawImage(img, -tx, -ty, W, H); g.restore();
    g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(path);
  };
  r.oninput = draw; draw();
  const err = v => Math.abs(pos(v) - tx);
  return { prompt: ['Передвиньте ползунок, чтобы деталь встала на место:', 'Соберите пазл'], check: () => err(+r.value) <= p.tol, answer: { range: [[r, bestValue(1000, err)]] } };
};

TYPES.rotate = (stage, p) => {
  const S = 520, n = p.rings || 1, img = scene(S, S), c = canvas(S); c.className = 'pane round'; stage.append(c);
  const g = c.getContext('2d');
  const rings = range(n).map(i => ({ r: slider(stage, 360, n > 1 ? `Кольцо ${i + 1}` : 'Поворот'), off: between(50, 310), k: (p.mix && i % 2 ? -1 : 1) * (p.speed || 1) }));
  const ang = (q, v) => q.off + q.k * v;
  const draw = () => {
    g.clearRect(0, 0, S, S);
    rings.forEach((q, i) => {
      const out = S / 2 * (n - i) / n;
      g.save(); g.translate(S / 2, S / 2); g.beginPath(); g.arc(0, 0, out, 0, 7); g.clip();
      g.rotate(ang(q, +q.r.value) * Math.PI / 180); g.drawImage(img, -S / 2, -S / 2); g.restore();
      if (i) { g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(S / 2, S / 2, out, 0, 7); g.stroke(); }
    });
  };
  rings.forEach(q => q.r.oninput = draw); draw();
  return {
    prompt: [n > 1 ? 'Поверните все кольца, чтобы картинка сошлась:' : 'Поверните картинку ползунком:', 'Земля внизу, небо вверху'],
    check: () => rings.every(q => angDiff(ang(q, +q.r.value)) <= p.tol),
    answer: { range: rings.map(q => [q.r, bestValue(360, v => angDiff(ang(q, v)))]) }
  };
};

/* ---------- Клики по полю ---------- */
TYPES.order = (stage, p, api) => {
  const f = h('div', 'field'), pos = scatter(p.n), hue = rnd(360);
  const vals = p.mode === 'rand' ? sample(range(99).map(i => i + 1), p.n).sort((a, b) => a - b) : range(p.n);
  let els = vals.map((v, i) => {
    const b = h('button', 'dot'); place(b, pos[i], pos.size * .34);
    let d = pos.size * .74;
    if (p.mode === 'shade') { b.style.background = `hsl(${hue} 60% ${88 - i * 66 / (p.n - 1)}%)`; b.setAttribute('aria-label', 'Цвет'); }
    else if (p.mode === 'size') { d = pos.size * (.3 + .6 * i / (p.n - 1)); b.setAttribute('aria-label', 'Круг'); }
    else b.textContent = p.mode === 'abc' ? 'АБВГДЕЖЗИКЛМНОПРСТ'[i] : p.mode === 'rand' ? v : i + 1;
    b.style.width = b.style.height = d + 'cqw';
    if (p.move) { b.classList.add('drift'); drift(b, pos.size * .6); }
    return b;
  });
  shuffle(els).forEach(b => f.append(b));
  if (p.desc) els.reverse();
  let at = 0;
  els.forEach((b, i) => b.onclick = () => {
    if (i < at) return;
    if (i !== at) return api.done(false);
    at++; b.classList.add('hit');
    if (p.blind && at === 1) f.classList.add('blind');
    if (at === els.length) api.done(true);
  });
  stage.append(f);
  const what = { abc: 'По алфавиту', shade: 'От светлого к тёмному', size: 'От маленького к большому' }[p.mode];
  return { prompt: [p.blind ? 'Запомните места: после первого клика числа исчезнут.' : 'Нажмите по порядку:', p.desc ? { abc: 'С конца алфавита', shade: 'От тёмного к светлому', size: 'От большого к маленькому' }[p.mode] || 'От большего к меньшему' : what || 'От меньшего к большему'], answer: { click: els } };
};

TYPES.find = (stage, p) => {
  const [target, near] = pick(FIND), f = h('div', 'field sky'), pos = scatter(p.n);
  let sel = null, goal;
  const els = pos.map((q, i) => {
    const b = h('button', 'item' + (p.move ? ' drift' : ''), i ? pick(near) : target);
    place(b, q, pos.size * .66); if (p.rot) b.style.rotate = between(-p.rot, p.rot) + 'deg';
    if (p.move) drift(b, pos.size);
    b.onclick = () => { sel?.classList.remove('sel'); sel = b; b.classList.add('sel'); };
    if (!i) goal = b;
    return b;
  });
  f.append(...shuffle(els)); stage.append(f);
  if (p.gray) f.style.filter = 'grayscale(1)';
  return { prompt: ['Найдите на картинке и нажмите:', 'Такую же картинку'], pic: target, check: () => sel === goal, answer: { click: [goal] } };
};

TYPES.drag = (stage, p) => {
  const f = h('div', 'field'), em = sample(SILHOUETTES, p.n + (p.fakes || 0)), pos = scatter(em.length, 0, 68), size = Math.min(pos.size * .66, 17);
  const slots = em.map((e, i) => {
    const s = h('span', 'item shadow', e); place(s, pos[i], size);
    if (p.rot) s.style.rotate = between(-p.rot, p.rot) + 'deg';
    f.append(s); return s;
  });
  const line = h('div', 'tray'); f.append(line);
  const pieces = shuffle(range(p.n)).map((k, j) => {
    const e = h('span', 'item piece', em[k]), q = { x: (j + .5) * 100 / p.n, y: 84 }; place(e, q, size);
    e.onpointerdown = ev => { e.setPointerCapture(ev.pointerId); e.classList.add('held'); ev.preventDefault(); };
    e.onpointermove = ev => {
      if (!e.hasPointerCapture(ev.pointerId)) return;
      const b = f.getBoundingClientRect();
      q.x = Math.max(4, Math.min(96, (ev.clientX - b.left) / b.width * 100)); q.y = Math.max(4, Math.min(96, (ev.clientY - b.top) / b.height * 100));
      e.style.left = pct(q.x); e.style.top = pct(q.y);
    };
    e.onpointerup = e.onpointercancel = () => e.classList.remove('held');
    f.append(e); return { e, q, k };
  });
  stage.append(f);
  return {
    prompt: ['Перетащите каждый предмет:', 'На его силуэт'],
    check: () => pieces.every(({ q, k }) => Math.hypot(q.x - pos[k].x, q.y - pos[k].y) < 7.5),
    answer: { drag: pieces.map(({ e, k }) => [e, slots[k]]) }
  };
};

/* ---------- Память ---------- */
TYPES.memory = (stage, p, api) => {
  const items = flags(p.n * p.n, p.k).map(lit => ({ lit, ok: lit !== !!p.inv, el: h('span', 'fill cell') }));
  const t = tiles(stage, items, p.n); t.g.dataset.lock = 1; api.ready(false);
  api.later(() => items.forEach(i => i.lit && i.btn.classList.add('lit')), 500);
  api.later(() => items.forEach(i => i.btn.classList.remove('lit')), 500 + p.ms);
  if (p.turn) api.later(() => { t.g.style.transform = `rotate(${p.turn}deg)`; }, 900 + p.ms);
  api.later(() => { delete t.g.dataset.lock; api.ready(true); }, 600 + p.ms + (p.turn ? 1300 : 0));
  t.g.classList.add('turning');
  return { prompt: [p.turn ? 'Запомните вспышки. Потом поле повернётся.' : 'Запомните вспыхнувшие плитки.', p.inv ? 'Выберите те, что НЕ вспыхнули' : 'Повторите узор'], ...t };
};

TYPES.pairs = (stage, p, api) => {
  const g = h('div', 'grid'); g.style.setProperty('--n', p.cols);
  const em = p.look ? sample(LOOKALIKE, Math.ceil(p.k / 2)).flat().slice(0, p.k) : sample(CATS.mammals.y.concat(CATS.fruit.y, CATS.sport.y), p.k);
  let open = [], left = p.k, miss = p.miss;
  const note = h('p', 'note'), say = () => note.textContent = `Осталось ошибок: ${miss}`; say();
  const cards = shuffle([...em, ...em]).map((e, i) => {
    const b = h('button', 'tile card'); b.append(h('span', 'glyph', e)); b.setAttribute('aria-label', 'Карта ' + (i + 1)); b.dataset.e = e;
    b.onclick = () => {
      if (open.length === 2 || b.classList.contains('open')) return;
      b.classList.add('open'); open.push(b);
      if (open.length < 2) return;
      const [x, y] = open;
      if (x.dataset.e === y.dataset.e) { open = []; if (!--left) api.done(true); }
      else { miss--; say(); if (miss < 0) return api.done(false); api.later(() => { x.classList.remove('open'); y.classList.remove('open'); open = []; }, 650); }
    };
    g.append(b); return b;
  });
  stage.append(g, note);
  return { prompt: ['Открывайте карты по две:', 'Найдите все пары'], answer: { click: em.flatMap(e => cards.filter(c => c.dataset.e === e)) } };
};

TYPES.simon = (stage, p, api) => {
  const g = h('div', 'grid pads'); g.style.setProperty('--n', p.n); api.ready(false); g.dataset.lock = 1;
  const pads = range(p.n * p.n).map(i => {
    const b = h('button', 'tile'), s = h('span', 'fill'); s.style.background = `hsl(${i * 360 / (p.n * p.n)} 62% 55%)`;
    b.append(s); b.setAttribute('aria-label', 'Кнопка ' + (i + 1)); g.append(b); return b;
  });
  const seq = range(p.len).map(() => pick(pads)), want = p.rev ? [...seq].reverse() : seq;
  const flash = (b, ms) => { b.classList.add('flash'); api.later(() => b.classList.remove('flash'), ms); };
  seq.forEach((b, i) => api.later(() => flash(b, p.ms * .6), 600 + i * p.ms));
  api.later(() => { delete g.dataset.lock; api.ready(true); }, 600 + p.len * p.ms);
  let at = 0;
  pads.forEach(b => b.onclick = () => {
    if (g.dataset.lock) return; flash(b, 160);
    if (b !== want[at]) return api.done(false);
    if (++at === want.length) api.done(true);
  });
  stage.append(g);
  return { prompt: ['Посмотрите, какие кнопки загораются, и повторите:', p.rev ? 'В обратном порядке' : 'В том же порядке'], answer: { click: want } };
};

TYPES.shell = (stage, p, api) => {
  const f = h('div', 'field low'), ball = h('span', 'ball'), w = 100 / p.cups, win = rnd(p.cups);
  const slot = range(p.cups), cups = slot.map(i => {
    const b = h('button', 'cup'); b.setAttribute('aria-label', 'Стакан'); b.style.width = w * .7 + '%'; b.style.transitionDuration = p.ms * .85 + 'ms';
    f.append(b); return b;
  });
  const lay = () => cups.forEach((b, i) => b.style.left = pct((slot[i] + .5) * w));
  lay(); ball.style.left = pct((win + .5) * w); f.append(ball); api.ready(false); f.dataset.lock = 1;
  cups[win].classList.add('up');
  api.later(() => cups[win].classList.remove('up'), 1100);
  api.later(() => ball.hidden = true, 1500);
  range(p.swaps).forEach(k => api.later(() => { const [a, b] = sample(range(p.cups), 2);[slot[a], slot[b]] = [slot[b], slot[a]]; lay(); }, 1700 + k * p.ms));
  api.later(() => { delete f.dataset.lock; api.ready(true); }, 1750 + p.swaps * p.ms);
  cups.forEach((b, i) => b.onclick = () => {
    if (f.dataset.lock) return; f.dataset.lock = 1;
    ball.style.left = pct((slot[win] + .5) * w); ball.hidden = false; b.classList.add('up'); cups[win].classList.add('up');
    api.later(() => api.done(i === win), 550);
  });
  stage.append(f);
  return { prompt: ['Следите за шариком и нажмите на стакан:', 'Где шарик?'], answer: { click: [cups[win]] } };
};

TYPES.mot = (stage, p, api) => {
  const f = h('div', 'field'), R = 5; api.ready(false);
  const pos = scatter(p.n);
  const items = pos.map((q, i) => {
    const b = h('button', 'dot orb'), a = Math.random() * 7; b.setAttribute('aria-label', 'Шар ' + (i + 1));
    b.style.width = b.style.height = R * 2 + 'cqw'; f.append(b);
    const it = { x: q.x, y: q.y, vx: Math.cos(a) * p.speed, vy: Math.sin(a) * p.speed, ok: i < p.k, btn: b };
    b.onclick = () => { if (!live) return; it.on = !it.on; b.classList.toggle('sel', it.on); };
    if (it.ok) b.classList.add('mark');
    return it;
  });
  let t = 0, live = false;
  const lay = () => items.forEach(o => { o.btn.style.left = pct(o.x); o.btn.style.top = pct(o.y); });
  lay(); stage.append(f);
  api.loop(dt => {
    t += dt; if (t < 1.8 || live) return;
    items.forEach(o => {
      o.btn.classList.remove('mark'); o.x += o.vx * dt; o.y += o.vy * dt;
      if (o.x < R || o.x > 100 - R) { o.vx = Math.abs(o.vx) * (o.x < R ? 1 : -1); }
      if (o.y < R || o.y > 100 - R) { o.vy = Math.abs(o.vy) * (o.y < R ? 1 : -1); }
    });
    lay();
    /* Останавливаемся, когда шары не накрывают друг друга */
    const clear = items.every((a, i) => items.every((b, j) => j <= i || Math.hypot(a.x - b.x, a.y - b.y) > R * 2));
    if (t > 1.8 + p.sec && (clear || t > 6 + p.sec)) { live = true; api.ready(true); }
  });
  return { prompt: ['Следите за подсвеченными шарами. Когда все остановятся, выберите:', `Те самые ${p.k}`], check: () => items.every(o => !!o.on === o.ok), answer: { click: items.filter(o => o.ok).map(o => o.btn) } };
};

/* ---------- Головоломки ---------- */
TYPES.swap = (stage, p, api) => {
  const S = 480, n = p.n, N = n * n, img = scene(S, S, true), g = h('div', 'grid tight'); g.style.setProperty('--n', n);
  const s = S / n, els = range(N).map(i => {
    const b = h('button', 'tile'), c = canvas(s); c.getContext('2d').drawImage(img, i % n * s, Math.floor(i / n) * s, s, s, 0, 0, s, s);
    b.append(c); b.setAttribute('aria-label', 'Фрагмент'); return b;
  });
  let ord = range(N), sel = -1, path = [];
  const solved = () => ord.every((v, i) => v === i), lay = () => g.replaceChildren(...ord.map(i => els[i]));
  const near = (a, b) => Math.abs(a % n - b % n) + Math.abs(Math.floor(a / n) - Math.floor(b / n)) === 1;
  const flip = (a, b) => [ord[a], ord[b]] = [ord[b], ord[a]];
  if (p.moves) {
    els[N - 1].classList.add('hole'); let prev = -1;
    while (path.length < p.moves || solved()) {
      const e = ord.indexOf(N - 1), o = pick(range(N).filter(i => near(i, e) && ord[i] !== prev));
      prev = ord[o]; path.push(els[prev]); flip(o, e);
    }
  } else do ord = shuffle(ord); while (ord.filter((v, i) => v === i).length > 1);
  els.forEach((b, v) => b.onclick = () => {
    const i = ord.indexOf(v);
    if (p.moves) { const e = ord.indexOf(N - 1); if (!near(i, e)) return; flip(i, e); }
    else if (sel < 0) { sel = i; b.classList.add('on'); return; }
    else { els[ord[sel]].classList.remove('on'); flip(sel, i); sel = -1; }
    lay(); if (solved()) api.done(true);
  });
  lay(); stage.append(g);
  return {
    prompt: [p.moves ? 'Двигайте плитки на пустое место:' : 'Нажмите на две плитки, чтобы поменять их местами:', 'Соберите картинку'],
    answer: p.moves ? { click: path.reverse() } : { next: () => { const i = ord.findIndex((v, k) => v !== k); return i < 0 ? null : [els[ord[i]], els[i]]; } }
  };
};

TYPES.lights = (stage, p, api) => {
  const n = p.n, g = h('div', 'grid'); g.style.setProperty('--n', n);
  const on = Array(n * n).fill(false);
  const bulbs = on.map((_, i) => { const b = h('button', 'tile bulb'); b.append(h('span', 'fill')); b.setAttribute('aria-label', 'Лампа ' + (i + 1)); g.append(b); return b; });
  const press = i => range(n * n).forEach(j => { if (Math.abs(i % n - j % n) + Math.abs(Math.floor(i / n) - Math.floor(j / n)) <= 1) on[j] = !on[j]; });
  const lay = () => bulbs.forEach((b, i) => { b.classList.toggle('lamp', on[i]); b.setAttribute('aria-pressed', on[i]); });
  let keys;
  do { on.fill(false); keys = sample(range(n * n), p.k); keys.forEach(press); } while (!on.includes(true));
  bulbs.forEach((b, i) => b.onclick = () => { press(i); lay(); if (!on.includes(true)) api.done(true); });
  lay(); stage.append(g);
  return { prompt: ['Каждое нажатие переключает лампу и её соседей:', 'Погасите все лампы'], answer: { click: keys.map(i => bulbs[i]) } };
};

TYPES.maze = (stage, p, api) => {
  const n = p.n, S = 720, s = S / n, open = range(n * n).map(() => new Set()), D = [1, -1, n, -n];
  const step = (a, d) => { const b = a + d; return b < 0 || b >= n * n || (Math.abs(d) === 1 && Math.floor(a / n) !== Math.floor(b / n)) ? -1 : b; };
  const seen = new Set([0]), st = [0], from = {};
  while (st.length) {
    const a = st.at(-1), d = shuffle(D).find(d => step(a, d) >= 0 && !seen.has(a + d));
    if (d === undefined) { st.pop(); continue; }
    open[a].add(d); open[a + d].add(-d); seen.add(a + d); from[a + d] = d; st.push(a + d);
  }
  const goal = n * n - 1, keys = []; for (let a = goal; a; a -= from[a]) keys.unshift({ 1: 'ArrowRight', [-1]: 'ArrowLeft', [n]: 'ArrowDown', [-n]: 'ArrowUp' }[from[a]]);
  const c = canvas(S); c.className = 'pane maze'; c.tabIndex = 0; c.setAttribute('aria-label', 'Лабиринт, управление стрелками'); stage.append(c);
  const g = c.getContext('2d'), mid = a => [(a % n + .5) * s, (Math.floor(a / n) + .5) * s];
  let me = 0, trail = [0], over = false;
  const draw = () => {
    g.fillStyle = '#fff'; g.fillRect(0, 0, S, S);
    g.fillStyle = '#c9ecd0'; g.fillRect((n - 1) * s, (n - 1) * s, s, s);
    g.strokeStyle = '#7fd3da'; g.lineWidth = s * .28; g.lineCap = g.lineJoin = 'round';
    g.beginPath(); trail.forEach(a => g.lineTo(...mid(a))); g.stroke();
    g.strokeStyle = '#37474f'; g.lineWidth = Math.max(4, s * .09); g.beginPath();
    range(n * n).forEach(a => {
      const x = a % n * s, y = Math.floor(a / n) * s;
      if (!open[a].has(1)) { g.moveTo(x + s, y); g.lineTo(x + s, y + s); }
      if (!open[a].has(n)) { g.moveTo(x, y + s); g.lineTo(x + s, y + s); }
    });
    g.moveTo(0, S); g.lineTo(0, 0); g.lineTo(S, 0); g.stroke();
    const [x, y] = mid(me);
    if (p.fog) {
      const f = g.createRadialGradient(x, y, s * p.fog * .5, x, y, s * p.fog); f.addColorStop(0, '#26323800'); f.addColorStop(1, '#263238');
      g.fillStyle = f; g.fillRect(0, 0, S, S);
      g.fillStyle = '#7ddc92'; g.beginPath(); g.arc(...mid(goal), s * .22, 0, 7); g.fill();
    }
    g.fillStyle = '#00838f'; g.beginPath(); g.arc(x, y, s * .3, 0, 7); g.fill();
  };
  const go = d => {
    if (over || !open[me].has(d)) return false;
    me += d; if (trail.at(-2) === me) trail.pop(); else trail.push(me);
    draw(); if (me === goal) { over = true; api.done(true); }
    return true;
  };
  let drag = false;
  const follow = e => {
    const b = c.getBoundingClientRect(), cl = v => Math.max(0, Math.min(n - 1, Math.floor(v * n)));
    const x = cl((e.clientX - b.left) / b.width), y = cl((e.clientY - b.top) / b.height);
    for (let i = 0; i < n; i++) {
      const dx = Math.sign(x - me % n), dy = Math.sign(y - Math.floor(me / n));
      if (!(dx && go(dx)) && !(dy && go(dy * n))) break;
    }
  };
  c.onpointerdown = e => { drag = true; c.setPointerCapture(e.pointerId); follow(e); };
  c.onpointermove = e => drag && follow(e);
  c.onpointerup = c.onpointercancel = () => drag = false;
  const key = e => { const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: n, ArrowUp: -n }[e.key]; if (d) { e.preventDefault(); go(d); } };
  addEventListener('keydown', key); api.clean(() => removeEventListener('keydown', key));
  draw();
  return { prompt: ['Проведите точку пальцем, мышью или стрелками:', 'К зелёному выходу'], answer: { keys } };
};

TYPES.wires = (stage, p) => {
  const n = p.n, f = h('div', 'field'), S = 720, c = canvas(S); c.className = 'cover'; f.append(c);
  const g = c.getContext('2d'), y = i => (i + .5) * S / n, cols = [range(n), ...range(p.knots).map(() => shuffle(range(n))), shuffle(range(n))];
  const X = k => S * .13 + k * S * .74 / (cols.length - 1), target = rnd(n), hue = rnd(360);
  shuffle(range(n)).forEach(i => {
    const path = new Path2D(); path.moveTo(X(0), y(cols[0][i]));
    for (let k = 1; k < cols.length; k++) { const a = X(k - 1), b = X(k), m = (a + b) / 2; path.bezierCurveTo(m, y(cols[k - 1][i]), m, y(cols[k][i]), b, y(cols[k][i])); }
    g.strokeStyle = '#fff'; g.lineWidth = 15; g.stroke(path);
    g.strokeStyle = p.gray ? '#455a64' : `hsl(${hue + i * 360 / n} 60% 45%)`; g.lineWidth = 8; g.stroke(path);
  });
  let sel = null, goal;
  range(n).forEach(i => {
    const l = h('span', 'plug' + (i === target ? ' src' : ''), 'АБВГДЕЖЗИК'[i]); l.style.left = '6.5%'; l.style.top = pct((i + .5) * 100 / n);
    const b = h('button', 'plug end', String(i + 1)); b.style.left = '93.5%'; b.style.top = l.style.top;
    b.onclick = () => { sel?.classList.remove('sel'); sel = b; b.classList.add('sel'); };
    if (cols.at(-1)[target] === i) goal = b;
    f.append(l, b);
  });
  stage.append(f);
  return { prompt: ['Проследите за проводом и нажмите на номер:', `Куда ведёт провод ${'АБВГДЕЖЗИК'[target]}?`], check: () => sel === goal, answer: { click: [goal] } };
};

/* ---------- Реакция ---------- */
TYPES.timing = (stage, p, api) => {
  const bar = h('div', 'pane track'), zone = h('span', 'zone'), mark = h('span', 'marker'), b = h('button', 'action', 'Стоп'), note = h('p', 'note');
  bar.append(zone, mark); stage.append(bar, b, note);
  let left = p.hits, t = 0, x = 0, z, sp = p.speed;
  const next = () => { z = 15 + Math.random() * (80 - p.w - 10); zone.style.left = pct(z); zone.style.width = pct(p.w); note.textContent = `Осталось попаданий: ${left}`; };
  next();
  api.loop(dt => { t += dt * sp; const q = t % 200; x = q < 100 ? q : 200 - q; mark.style.left = pct(x); });
  const inside = () => x >= z && x <= z + p.w;
  b.onclick = () => { if (!inside()) return api.done(false); left--; sp *= 1.12; if (!left) return api.done(true); next(); };
  return { prompt: ['Нажмите «Стоп», когда метка в зелёной зоне:', p.hits > 1 ? `Попаданий подряд: ${p.hits}` : 'Поймайте момент'], answer: { when: () => x > z + p.w * .3 && x < z + p.w * .7, el: b, times: p.hits } };
};

TYPES.hold = (stage, p, api) => {
  const b = h('button', 'action hold', 'Удерживайте'), out = h('output', 'pane timer', '0,0'), note = h('p', 'note', p.hide ? 'Через секунду счётчик скроется. Считайте про себя.' : `Допуск: ±${String(p.tol).replace('.', ',')} с`);
  stage.append(out, b, note);
  let t0 = 0;
  const down = e => { if (e.repeat || t0) return; t0 = performance.now(); b.classList.add('held'); };
  const up = () => { if (!t0) return; const s = (performance.now() - t0) / 1000; t0 = 0; b.classList.remove('held'); out.textContent = s.toFixed(1).replace('.', ','); api.done(Math.abs(s - p.sec) <= p.tol, `Вышло ${s.toFixed(2).replace('.', ',')} с`); };
  b.onpointerdown = e => { b.setPointerCapture(e.pointerId); down(e); };
  b.onpointerup = b.onpointercancel = up; b.oncontextmenu = e => e.preventDefault();
  b.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); down(e); } };
  b.onkeyup = e => { if (e.key === ' ' || e.key === 'Enter') up(); };
  api.loop(() => { if (t0) { const s = (performance.now() - t0) / 1000; out.textContent = p.hide && s > 1 ? '?' : s.toFixed(1).replace('.', ','); } });
  return { prompt: ['Нажмите, удерживайте и отпустите ровно через:', `${String(p.sec).replace('.', ',')} с`], answer: { hold: [b, p.sec * 1000] } };
};

TYPES.runaway = (stage, p, api) => {
  const f = h('div', 'field'), n = 1 + (p.fakes || 0); let left = p.times, last = 0;
  const lay = () => { const pos = scatter(Math.max(n, 6)); boxes.forEach((b, i) => { b.style.left = pct(Math.max(25, Math.min(75, pos[i].x))); b.style.top = pct(rows[i] = (order[i] + .5) * 100 / Math.max(n, 6)); }); };
  const rows = []; let order = shuffle(range(Math.max(n, 6)));
  const boxes = range(n).map(i => {
    const b = h('button', 'mini'); b.append(h('i'), h('span', '', i ? pick(['Я робот', 'Я не человек', 'Я челобек', 'Я почти человек']) : 'Я человек')); f.append(b); return b;
  });
  const flee = () => { if (left <= 0 || performance.now() - last < 130) return left > 0; last = performance.now(); left--; order = shuffle(order); lay(); return true; };
  lay(); stage.append(f);
  f.onpointermove = e => {
    const r = boxes[0].getBoundingClientRect();
    if (left > 0 && e.clientX > r.left - 14 && e.clientX < r.right + 14 && e.clientY > r.top - 14 && e.clientY < r.bottom + 14) flee();
  };
  boxes.forEach((b, i) => b.onclick = () => { if (i) return api.done(false); if (left > 0 && flee()) return; b.classList.add('ok'); api.done(true); });
  return { prompt: ['Подтвердите. Флажок устанет убегать, не сдавайтесь:', 'Нажмите «Я человек»'], answer: { chase: boxes[0] } };
};
