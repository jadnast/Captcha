/* Ход игры: виджет → задание → проверка → следующий уровень */

'use strict';

const $ = id => document.getElementById(id);
const KEY = 'sto-kaptch-v1';
const fresh = () => ({ level: 0, max: 0, fails: 0, skipped: 0, ms: 0, done: false });
let save = fresh();
try { save = { ...fresh(), ...JSON.parse(localStorage.getItem(KEY)) }; } catch { /* хранилище недоступно */ }
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* играем без сохранения */ } };

let cur = null;          // текущее задание
let page = 0, tries = 0; // страница уровня и ошибки на нём
let left = 0;            // остаток времени, с

/* ---------- Экраны ---------- */
function show(id) { for (const s of ['widget', 'card', 'final']) $(s).hidden = s !== id; }

function heading() {
  const l = LEVELS[save.level];
  $('num').textContent = `Уровень ${save.level + 1}`;
  $('name').textContent = l.name;
  document.querySelectorAll('#ticks i').forEach((t, i) => t.className = i < save.max || save.done ? 'done' : i === save.level ? 'now' : '');
  $('ticks').setAttribute('aria-label', `Пройдено уровней: ${save.done ? 100 : save.max} из 100`);
}

function home() {
  stop(); show('widget'); heading();
  $('widget').classList.remove('busy');
  $('widget-note').textContent = save.max ? `Продолжить с уровня ${save.level + 1}` : '100 проверок. Каждая сложнее предыдущей.';
}

/* ---------- Задание ---------- */
function stop() {
  if (cur) { cur.over = true; cur.cleanups.forEach(f => f()); }
  cur = null;
}

function mount() {
  stop();
  const l = LEVELS[save.level], [type, params] = l.pages[page], stage = $('stage');
  const me = cur = { over: false, ready: true, cleanups: [], type };
  stage.replaceChildren(); stage.className = 'stage t-' + type;
  $('card').classList.remove('bad', 'good'); $('msg').textContent = '';
  const api = {
    clean: f => me.cleanups.push(f),
    later: (f, ms) => { const t = setTimeout(f, ms); me.cleanups.push(() => clearTimeout(t)); },
    loop: f => {
      let id, last = performance.now();
      const tick = t => { const dt = Math.max(0, Math.min(.05, (t - last) / 1000)); last = t; id = requestAnimationFrame(tick); f(dt); };
      id = requestAnimationFrame(tick); me.cleanups.push(() => cancelAnimationFrame(id));
    },
    ready: v => { me.ready = v; $('verify').disabled = !v; },
    submit: () => verify(),
    done: (ok, why) => finish(me, ok, why)
  };
  $('verify').disabled = false;
  const ch = TYPES[type](stage, params, api);
  Object.assign(me, { check: ch.check, answer: ch.answer });
  $('ask').textContent = ch.prompt[0]; $('goal').textContent = ch.prompt[1];
  $('pic').textContent = ch.pic || ''; $('pic').hidden = !ch.pic;
  $('verify').hidden = !ch.check;
  $('verify').textContent = page < l.pages.length - 1 ? 'Далее' : 'Проверить';
  $('pages').replaceChildren(...(l.pages.length > 1 ? l.pages.map((_, i) => h('i', i === page ? 'now' : i < page ? 'done' : '')) : []));
  $('skip').hidden = tries < 5;
  $('clock').hidden = !l.time;
  if (l.time) {
    paintClock();
    api.loop(dt => {
      if (me.over || !me.ready) return;
      left -= dt; paintClock();
      if (left <= 0) finish(me, false, 'Время вышло');
    });
  }
}
function paintClock() {
  const t = LEVELS[save.level].time, s = Math.max(0, Math.ceil(left));
  $('clock-bar').style.transform = `scaleX(${Math.max(0, left / t)})`;
  $('clock-num').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  $('clock').classList.toggle('low', left < 8);
}

function verify() {
  if (!cur || cur.over || !cur.ready || !cur.check) return;
  finish(cur, cur.check());
}

function finish(me, ok, why) {
  if (me !== cur || me.over) return;
  me.over = true;
  const card = $('card');
  if (!ok) {
    save.fails++; tries++; store();
    card.classList.add('bad'); $('msg').textContent = `${why ? why + '. ' : ''}Попробуйте ещё раз`;
    /* После ошибки страница остаётся той же, но время полное и задание новое */
    left = LEVELS[save.level].time;
    return void setTimeout(() => { if (me === cur) mount(); }, 1100);
  }
  if (page < LEVELS[save.level].pages.length - 1) {
    page++; return void setTimeout(() => { if (me === cur) mount(); }, 350);
  }
  card.classList.add('good'); $('msg').textContent = 'Верно';
  setTimeout(() => { if (me === cur) advance(); }, 900);
}

function advance() {
  save.ms += performance.now() - startedAt;
  save.max = Math.max(save.max, Math.min(LEVELS.length - 1, save.level + 1));
  if (save.level === LEVELS.length - 1) { save.done = true; store(); return finale(); }
  save.level++; store(); start();
}

let startedAt = 0;
function start(level = save.level) {
  save.level = level; page = 0; tries = 0; left = LEVELS[level].time; startedAt = performance.now();
  store(); show('card'); heading(); mount();
}

function finale() {
  stop(); show('final'); heading();
  $('num').textContent = 'Проверка завершена'; $('name').textContent = 'Скорее всего, вы человек';
  const m = Math.round(save.ms / 60000);
  $('st-time').textContent = m < 60 ? `${m} мин` : `${Math.floor(m / 60)} ч ${m % 60} мин`;
  $('st-fails').textContent = save.fails; $('st-skip').textContent = save.skipped;
}

/* ---------- Список уровней ---------- */
function openLevels() {
  $('list').replaceChildren(...LEVELS.map((l, i) => {
    const locked = i > save.max && !save.done;
    const b = h('button', i === save.level ? 'now' : i < save.max || save.done ? 'done' : '', String(i + 1));
    b.disabled = locked; b.title = locked ? 'Ещё закрыт' : l.name; b.setAttribute('aria-label', `Уровень ${i + 1}${locked ? ', закрыт' : ', ' + l.name}`);
    b.onclick = () => { $('levels').close(); start(i); };
    return b;
  }));
  $('levels').showModal();
}

/* ---------- Запуск ---------- */
$('ticks').append(...LEVELS.map(() => h('i')));
$('check').onclick = () => {
  if ($('widget').classList.contains('busy')) return;
  $('widget').classList.add('busy'); setTimeout(() => start(), 700);
};
$('verify').onclick = verify;
$('again').onclick = () => { if (cur && !cur.over) mount(); };
$('skip').onclick = () => { if (cur && !cur.over) { save.skipped++; advance(); } };
$('open-levels').onclick = openLevels;
$('close-levels').onclick = () => $('levels').close();
$('levels').onclick = e => { if (e.target === $('levels')) $('levels').close(); };
$('reset').onclick = () => {
  if (!confirm('Стереть весь прогресс и начать с первого уровня?')) return;
  save = fresh(); store(); $('levels').close(); home();
};
$('replay').onclick = () => { save = fresh(); store(); home(); };
$('share').onclick = async () => {
  const text = `100 капч пройдено за ${$('st-time').textContent}. Ошибок: ${save.fails}. ${location.href}`;
  try { await navigator.clipboard.writeText(text); $('share').textContent = 'Скопировано'; }
  catch { prompt('Скопируйте результат:', text); }
};
if (save.done) finale(); else home();
