/* 100 уровней. Формат: L(название, лимит в секундах (0 = без лимита), [механика, параметры], ...)
   Несколько механик в одном уровне идут страницами подряд. */

'use strict';

const L = (name, time, ...pages) => ({ name, time, pages });

const LEVELS = [
  // 1-10: знакомство
  L('Разминка', 0, ['emoji', { cat: 'transport', n: 3 }]),
  L('Просто текст', 0, ['text', { len: 4, digits: true, warp: .2, noise: .1 }]),
  L('Недостающая деталь', 0, ['slide', { tol: 8 }]),
  L('Раз, два, три', 0, ['order', { n: 5 }]),
  L('Белая ворона', 0, ['odd', { n: 3 }]),
  L('Кверху дном', 0, ['rotate', { tol: 14 }]),
  L('Зоопарк', 0, ['emoji', { cat: 'mammals', n: 3, rot: 20 }]),
  L('Арифметика', 0, ['text', { len: 4, mode: 'math', r: [2, 9], ops: ['+'], warp: .3, noise: .1 }]),
  L('Тени', 0, ['drag', { n: 3 }]),
  L('Перепись', 0, ['count', { n: 12 }]),

  // 11-20: появляется время
  L('Вспышка', 45, ['memory', { n: 3, k: 3, ms: 1300 }]),
  L('Чуть темнее', 45, ['shade', { n: 3, d: 9 }]),
  L('Который час', 45, ['clock', { n: 2 }]),
  L('Кубики', 45, ['dice', { n: 3, k: 1 }]),
  L('Беглец', 45, ['runaway', { times: 4 }]),
  L('Пары', 60, ['pairs', { k: 4, cols: 4, miss: 8 }]),
  L('Найдите меня', 40, ['find', { n: 25 }]),
  L('Напёрстки', 30, ['shell', { cups: 3, swaps: 5, ms: 520 }]),
  L('Чёт и нечет', 40, ['numbers', { n: 3, rule: 'even' }]),
  L('Первый лабиринт', 60, ['maze', { n: 7 }]),

  // 21-30
  L('Стоп-кран', 40, ['timing', { hits: 1, w: 18, speed: 60 }]),
  L('Фруктовый шум', 40, ['emoji', { cat: 'fruit', n: 3, noise: .5, rot: 25 }]),
  L('Слово и цвет', 45, ['stroop', { n: 3 }]),
  L('Провода', 45, ['wires', { n: 4, knots: 1 }]),
  L('Повторяй за мной', 40, ['simon', { n: 2, len: 4, ms: 650 }]),
  L('Самый большой', 35, ['biggest', { n: 3, d: 8 }]),
  L('Ряд чисел', 60, ['seq', { kind: 'add' }]),
  L('Три секунды', 40, ['hold', { sec: 3, tol: .4 }]),
  L('Зеркало', 45, ['mirror', { n: 3 }]),
  L('Перестановка', 90, ['swap', { n: 3 }]),

  // 31-40
  L('Волны', 40, ['text', { len: 5, warp: .7, noise: .3 }]),
  L('Погасите свет', 90, ['lights', { n: 3, k: 2 }]),
  L('Не упусти', 30, ['mot', { n: 6, k: 2, speed: 28, sec: 4 }]),
  L('Обманка', 40, ['slide', { tol: 6, decoys: 1 }]),
  L('Алфавит', 40, ['order', { n: 9, mode: 'abc' }]),
  L('Близнецы', 40, ['odd', { n: 4 }]),
  L('Море', 40, ['emoji', { cat: 'sea', n: 4, noise: .3 }]),
  L('Два кольца', 60, ['rotate', { tol: 11, rings: 2 }]),
  L('Подсчёт на ходу', 45, ['count', { n: 16, move: true }]),
  L('Справа налево', 45, ['text', { len: 5, mode: 'reverse', warp: .5, noise: .3 }]),

  // 41-50
  L('Семь теней', 60, ['drag', { n: 5, fakes: 2 }]),
  L('Оттенки', 40, ['shade', { n: 4, d: 6 }]),
  L('Трижды', 45, ['numbers', { n: 4, rule: 'm3' }]),
  L('Пять вспышек', 35, ['memory', { n: 4, k: 5, ms: 1200 }]),
  L('Крылья', 40, ['emoji', { cat: 'fly', n: 3, rot: 40, noise: .3 }]),
  L('Стрелки', 45, ['clock', { n: 3, near: true }]),
  L('Градиент', 40, ['order', { n: 7, mode: 'shade' }]),
  L('Удвоение', 50, ['seq', { kind: 'mul' }]),
  L('Двойной кубик', 45, ['dice', { n: 3, k: 2 }]),
  L('Экватор', 80, ['emoji', { cat: 'music', n: 3, gray: true }], ['timing', { hits: 2, w: 15, speed: 70 }]),

  // 51-60: вторая половина
  L('Только красные', 40, ['text', { len: 7, mode: 'red', warp: .5, noise: .4 }]),
  L('Клубок', 45, ['wires', { n: 6, knots: 2 }]),
  L('Самозванцы', 40, ['runaway', { times: 7, fakes: 3 }]),
  L('Слепой счёт', 40, ['order', { n: 6, blind: true }]),
  L('Ложь о цвете', 40, ['stroop', { n: 4, inv: true }]),
  L('Пропажа', 30, ['find', { n: 64, rot: 40 }]),
  L('Обратная память', 40, ['simon', { n: 2, len: 5, ms: 600, rev: true }]),
  L('Плитка на плитку', 100, ['swap', { n: 3, moves: 8 }]),
  L('Сумерки', 35, ['emoji', { cat: 'birds', n: 4, gray: true, noise: .5, rot: 30 }]),
  L('Четыре кубика', 45, ['dice', { n: 3, k: 4 }]),

  // 61-70
  L('Кривая дорожка', 35, ['slide', { tol: 5, decoys: 2, curve: 26 }]),
  L('Лишний в толпе', 35, ['odd', { n: 5, rot: 25 }]),
  L('Быстрые стаканы', 25, ['shell', { cups: 4, swaps: 9, ms: 380 }]),
  L('Умножение', 40, ['text', { len: 4, mode: 'math', r: [6, 19], ops: ['×'], warp: .6, noise: .5 }]),
  L('Крестом', 90, ['lights', { n: 3, k: 4 }]),
  L('Электричество', 35, ['emoji', { cat: 'electric', n: 4, noise: .5, rot: 45 }]),
  L('Кривые буквы', 40, ['mirror', { n: 4, rot: 90 }]),
  L('В тумане', 75, ['maze', { n: 9, fog: 3.2 }]),
  L('Считай про себя', 40, ['hold', { sec: 4, tol: .4, hide: true }]),
  L('Восемь пар', 80, ['pairs', { k: 8, cols: 4, miss: 16 }]),

  // 71-80
  L('По росту', 30, ['order', { n: 8, mode: 'size', desc: true }]),
  L('Рекурсия', 60, ['seq', { kind: 'fib' }]),
  L('Поворот памяти', 40, ['memory', { n: 4, k: 5, ms: 1300, turn: 90 }]),
  L('Почти одинаковы', 35, ['shade', { n: 5, d: 4.5 }]),
  L('Три кольца', 70, ['rotate', { tol: 9, rings: 3, mix: true }]),
  L('Мелочь', 35, ['emoji', { cat: 'sweets', n: 4, small: true, noise: .7, rot: 60 }]),
  L('Рой', 35, ['mot', { n: 9, k: 3, speed: 36, sec: 6 }]),
  L('Простые числа', 45, ['numbers', { n: 4, rule: 'prime' }]),
  L('Танцующий текст', 35, ['text', { len: 6, warp: 1, noise: .6, live: true }]),
  L('Двойная проверка', 80, ['clock', { n: 3, near: true, bare: true }], ['wires', { n: 6, knots: 2, gray: true }]),

  // 81-90
  L('Скрученные тени', 55, ['drag', { n: 6, fakes: 3, rot: 170 }]),
  L('Перепись беглецов', 40, ['count', { n: 30, move: true, rot: 40 }]),
  L('Ледниковый период', 30, ['emoji', { cat: 'cold', n: 4, gray: true, noise: .4, blur: 1 }]),
  L('Миллиметры', 30, ['biggest', { n: 4, d: 3, hue: true }]),
  L('Две чередующиеся', 60, ['seq', { kind: 'zip' }]),
  L('Метроном', 45, ['timing', { hits: 4, w: 11, speed: 85 }]),
  L('Зазеркалье', 45, ['clock', { n: 3, near: true, mirror: true }]),
  L('Инверсия', 35, ['memory', { n: 4, k: 9, ms: 1200, inv: true }]),
  L('Пятнашки', 150, ['swap', { n: 3, moves: 16 }]),
  L('Тройная проверка', 90, ['stroop', { n: 4, ink: true }], ['numbers', { n: 4, rule: 'expr' }], ['slide', { tol: 4, decoys: 3, curve: 30, rev: true }]),

  // 91-100: финал
  L('Живые числа', 35, ['order', { n: 14, mode: 'rand', move: true }]),
  L('Много ног', 40, ['emoji', { cat: 'legs', n: 4, noise: .8, rot: 90, small: true }]),
  L('Узел', 45, ['wires', { n: 8, knots: 4, gray: true }]),
  L('Двойники', 90, ['pairs', { k: 10, cols: 5, miss: 24, look: true }]),
  L('Полная темнота', 90, ['maze', { n: 13, fog: 2.6 }]),
  L('Кратность', 80, ['numbers', { n: 4, rule: 'm7' }], ['numbers', { n: 4, rule: 'square' }]),
  L('Пять стаканов', 22, ['shell', { cups: 5, swaps: 15, ms: 290 }]),
  L('Слепая память', 60, ['order', { n: 8, blind: true }], ['simon', { n: 3, len: 6, ms: 520 }]),
  L('Почти человек', 90, ['mot', { n: 11, k: 4, speed: 42, sec: 7 }], ['shade', { n: 6, d: 3.6 }], ['hold', { sec: 5, tol: .3, hide: true }]),
  L('Последняя проверка', 200,
    ['emoji', { cat: 'wheels', n: 4, noise: .9, gray: true, rot: 60 }],
    ['text', { len: 7, warp: 1, noise: .7, live: true }],
    ['rotate', { tol: 7, rings: 3, mix: true, speed: 2 }],
    ['lights', { n: 3, k: 5 }],
    ['runaway', { times: 12, fakes: 5 }])
];
