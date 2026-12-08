'use strict';
// Наложение «Скидка за выпуск карты» — решение Ника 06.12.2026, вариант А по типу карты (ALT UIX · админка).
//
// Поверх боевого экрана шага «Выпустить карту» (fnStepPaint, src/admin_funnel.py), ?v=t. Блок
// «Скидка на выпуск» — сетка «типы карт × скидки»: строки — типы карт бренда со своим пределом,
// столбцы — скидки, каждую выдаёт своё сообщение цепочки со своими процентами по типам (20 % в одном,
// 50 % в другом). Лестницы по времени нет. Скидка по приглашению — отдельная ветка, здесь только
// справкой. Только системные классы «Воронки»; новое — сетка .sv6-* в sv.css.
//   ?v=t        — сохранённое состояние;
//   ?v=t&err=1  — скидка 2 на универсальную 50 % больше наценки бренда: сохранить нельзя.
// Числа в проде считает сервер (здесь выдуманные): наш слой 25 / 5 / 100 $, наценка бренда 15 / 5 / 30 $.
(function () {
  const Q = new URLSearchParams(location.search);
  if (Q.get('v') !== 't' || typeof fnStepPaint !== 'function') return;
  const ERR = Q.get('err') === '1', NB = ' ';
  const usd = n => (Number.isInteger(n) ? String(n) : n.toFixed(2).replace('.', ',')) + NB + '$';
  const pct = p => p + NB + '%';
  const TYPES = [
    { nm: 'Универсальная', tok: 'путешествия', ours: 25, mk: 15 },
    { nm: 'Онлайн', tok: 'онлайн', ours: 5, mk: 5 },
    { nm: 'Пластик с доставкой', tok: 'пластик', ours: 100, mk: 30 },
  ];
  TYPES.forEach(t => { t.full = t.ours + t.mk; t.cap = Math.floor(t.mk / t.full * 100); });
  const OFFERS = [
    { n: 1, by: 'Сообщение 2', when: 'через 1 день', term: '24 часа', show: 'Оба', p: [20, 30, 10], got: '377 выдано · 61 применили' },
    { n: 2, by: 'Сообщение 4', when: 'через 5 дней', term: '3 дня', show: '%', p: [ERR ? 50 : 35, 50, 20], got: 'ещё не выдавалась' },
  ];
  // Подстановки — как их заполнит сервер клиенту со скидкой 2 (ему доступны все три типа).
  const O = OFFERS[1];
  const disc = (t, p) => Math.floor(t.full * p) / 100;
  const FILL = { '{скидка}': 'до ' + pct(Math.max(...O.p)), '{цена_со_скидкой}': usd(TYPES[1].full - disc(TYPES[1], O.p[1])),
    '{срок}': 'до 7 декабря', '{осталось}': 'ещё 2 дня' };
  TYPES.forEach((t, i) => { FILL['{скидка_' + t.tok + '}'] = pct(O.p[i]); });
  const TOK = ['{скидка}', '{цена_со_скидкой}', '{срок}', '{осталось}'];
  const TOKK = TYPES.map(t => '{скидка_' + t.tok + '}');
  const RX = /\{скидка(?:_[а-я]+)?\}|\{цена_со_скидкой\}|\{срок\}|\{осталось\}/g;

  const of = fnFill;
  fnFill = function (t) { return of(String(t || '').replace(RX, x => FILL[x] || x)); };
  const oe = fnLineErr;
  fnLineErr = function (t) { const a = [...arguments]; a[0] = String(t || '').replace(RX, ''); return oe.apply(this, a); };

  const el = h => { const d = document.createElement('div'); d.innerHTML = h; return d.firstElementChild; };
  const seg = (opts, on) => '<div class="seg fn-seg">' + opts.map(o => '<button type="button"' + (o === on ? ' class="on"' : '') + '>' + o + '</button>').join('') + '</div>';
  const pick = v => '<button class="edit sv6-pick" type="button">' + v + icon('chev', 14) + '</button>';

  function cell(t, o, i) {
    const p = o.p[i], d = disc(t, p), over = d > t.mk;
    return '<div class="sv6-c' + (over ? ' bad' : '') + '"><span class="sv6-in"><input class="fn-num' + (over ? ' fn-bad' : '') + '" value="' + p +
      '" inputmode="numeric" aria-label="' + t.nm + ', скидка ' + o.n + ', %"><span class="unit">%</span></span>' +
      '<i>' + (over ? 'больше наценки, предел ' + pct(t.cap) : usd(t.full - d) + ' · −' + usd(d)) + '</i></div>';
  }

  function block() {
    const head = '<div class="sv6-r sv6-h"><span>Тип карты</span><span class="c">Предел</span>' +
      OFFERS.map(o => '<div class="sv6-oh"><b>Скидка ' + o.n + '</b><i>' + o.by + ' · ' + o.when + '</i></div>').join('') + '</div>';
    const rows = TYPES.map((t, i) => '<div class="sv6-r"><div class="nm"><b>' + t.nm + '</b><i>' + usd(t.full) + ' · наценка бренда ' + usd(t.mk) + '</i></div>' +
      '<span class="c">' + pct(t.cap) + '</span>' + OFFERS.map(o => cell(t, o, i)).join('') + '</div>').join('');
    const term = '<div class="sv6-r sv6-s"><span class="sv6-k">Срок</span><span></span>' + OFFERS.map(o => '<div>' + pick(o.term) + '</div>').join('') + '</div>';
    const show = '<div class="sv6-r sv6-s"><span class="sv6-k">Показывать</span><span></span>' + OFFERS.map(o => '<div>' + seg(['%', '$', 'Оба'], o.show) + '</div>').join('') + '</div>';
    const got = '<div class="sv6-r sv6-s sv6-f"><span class="sv6-k">Цифры</span><span></span>' + OFFERS.map(o => '<span class="n">' + o.got + '</span>').join('') + '</div>';
    return '<div class="block sv-of sv6"><div class="bh"><h2>Скидка на выпуск</h2><span class="sp"></span>' +
      '<span class="n sv-bhn">из наценки бренда · согласие бренда 05.12</span>' + fnSw(true, false, ' aria-label="Скидка на выпуск"') + '</div>' +
      '<div class="sv6-g wlpay">' + head + rows + term + show + got + '</div>' +
      (ERR ? '<div class="fn-err sv6-err">Скидка 2 на универсальную карту больше наценки бренда (15' + NB + '$): предел 37' + NB + '%. Сохранить нельзя, пока так.</div>' : '') +
      '<div class="wlpay fn-ed sv6-bn">' +
      '<div class="r"><span class="lbl">Заголовок</span><input value="Карта со скидкой {скидка}"><span class="n">24 из 26</span></div>' +
      '<div class="r"><span class="lbl">Подпись</span><input value="{цена_со_скидкой} вместо {цена} · {срок}"><span class="n">30 из 35</span></div>' +
      '<div class="n sv-bn">Баннер шага, пока у клиента действует скидка. Числа — из этой таблицы для его карт: поменяете процент — баннер и сообщения покажут новый.</div></div>' +
      '<div class="fn-add"><button class="edit" type="button">' + icon('plus', 15) + 'Добавить скидку</button>' +
      '<span class="n">Скидку выдаёт сообщение, когда уходит клиенту; срок — с этой минуты по часам сервера. Новая — только когда прежней у клиента нет. ' +
      'Скидка по приглашению — отдельно, в «Партнёрке» (у этого бренда 5' + NB + '$ на универсальную): у клиента с обеими действует большая.</span></div></div>';
  }

  function tokRow() {
    return '<div class="fn-vars fnt-addr sv-tok"><span class="fnt-tl">Скидка</span>' + TOK.concat(TOKK).map(v => '<button type="button"><span translate="no">' + v + '</span></button>').join('') + '</div>';
  }
  const TAGS = { m2: 'выдаёт скидку 1', m3: 'напоминает о скидке', m4: 'выдаёт скидку 2' };

  function decorate() {
    const root = $('#v-fun');
    if (!root) return;
    const bn = $('.fn-bnb', root);
    if (bn) bn.after(el(block()));
    $$('.fn-ms-b .fn-m', root).forEach((m, i) => {
      const t = TAGS[['m1', 'm2', 'm3', 'm4'][i]], mh = $('.fn-mh', m);
      if (mh && t) { const ms = $('.fn-ms', mh); if (ms) ms.before(el('<span class="sv-tag">' + t + '</span>')); mh.classList.add('sv-mh'); }
    });
    const vars = $('.fn-ms-b .fn-ed .fn-vars', root);
    if (vars) vars.after(el(tokRow()));
    const tx = $('.fn-ms-b .fn-ed .r.fn-top', root);
    if (tx) tx.before(el('<div class="r sv-mo"><span class="lbl">Скидка</span>' + seg(['Нет', 'Скидка 1', 'Скидка 2'], 'Скидка 1') +
      '<span class="n">проценты по типам и срок — в блоке «Скидка на выпуск»</span></div>'));
    const bnr = $('#fn-dev .fn-bnr');
    if (bnr) {
      $('b', bnr).textContent = 'Карта со скидкой ' + FILL['{скидка}'];
      $('i', bnr).textContent = FILL['{цена_со_скидкой}'] + ' вместо 10' + NB + '$ · ' + FILL['{срок}'];
    }
  }

  const orig = fnStepPaint;
  fnStepPaint = function () {
    const r = orig.apply(this, arguments);
    try { decorate(); } catch (e) { console.error(e); }
    return r;
  };
  // Открыто сообщение 2 — видно, какую скидку оно выдаёт.
  const so = fnStepOpen;
  fnStepOpen = async function () { const r = await so.apply(this, arguments); fnS.open = 1; fnStepPaint(); return r; };
})();
