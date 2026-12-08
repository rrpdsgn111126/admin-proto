'use strict';
// Наложение «Скидка за выпуск карты в Воронке» — эскизы вариантов (ALT UIX · админка, 04.12.2026).
//
// Поверх боевого экрана шага «Выпустить карту» (fnStepPaint, src/admin_funnel.py). Только системные
// классы «Воронки»: .block/.bh, .wlpay .r/.lbl/.n, .seg, .fn-m/.fn-mh (сворачиваемая строка),
// .fn-vars (подстановки), .pill. Новое в sv.css — только сетки строк-таблиц и метка у сообщения.
//   ?v=a  — А: блок «Скидка на выпуск» с лестницей уровней на шаге; сообщение выдаёт уровень;
//   ?v=a&err=1 — А: уровень 50 % больше наценки бренда — сохранить нельзя;
//   ?v=b2 — Б: у сообщения выбор офера из раздела «Оферы»; &scr=offers — сам раздел;
//   ?v=c  — В: скидка в карточке сообщения;  ?v=b — как сейчас.
// Числа в проде считает сервер (здесь — выдуманные): бренд с наценкой 15 / 5 / 30 $ на универсальную,
// онлайн и пластик, наш слой 25 / 5 / 100 $. Скидка — от всей платы, только из наценки бренда.
(function () {
  const Q = new URLSearchParams(location.search), V = Q.get('v') || 'a', ERR = Q.get('err') === '1', SCR = Q.get('scr') || '';
  if (V === 't' || V === 'g') return; // решение 06.12 — sv6.js (?v=t) и sv7.js (?v=g)
  const NB = ' ';
  const usd = n => (Number.isInteger(n) ? String(n) : n.toFixed(2).replace('.', ',')) + NB + '$';
  const KINDS = [['Универсальная', 25, 15], ['Онлайн', 5, 5], ['Пластик с доставкой', 100, 30]];
  const L2 = ERR ? 50 : 35;
  const LEVELS = [
    { n: 1, pct: 20, term: '24 часа', show: 'Оба', by: 'сообщение 2, через 1 день', cards: [1, 1, 1], got: 377, used: 61 },
    { n: 2, pct: L2, term: '3 дня', show: 'Оба', by: 'сообщение 4, через 5 дней', cards: [1, 1, 0], got: 0, used: 0 },
  ];
  const pctTx = p => p + NB + '%';
  const showTx = (l, k) => {
    const full = KINDS[k][1] + KINDS[k][2], d = Math.floor(full * l.pct) / 100;
    return l.show === '%' ? pctTx(l.pct) : l.show === '$' ? usd(d) : usd(d) + ' (' + pctTx(l.pct) + ')';
  };
  // Подстановки — как их заполнит сервер этому клиенту: универсальная карта, уровень 2, до 7 декабря.
  const FILL = { '{скидка}': pctTx(L2), '{цена_со_скидкой}': usd(40 - 40 * L2 / 100), '{срок}': 'до 7 декабря',
    '{осталось}': 'ещё 2 дня' };
  const TOK = ['{скидка}', '{цена_со_скидкой}', '{срок}', '{осталось}'];

  if (V !== 'b' && typeof fnFill === 'function') {
    const of = fnFill;
    fnFill = function (t) { return of(String(t || '').replace(/\{скидка\}|\{цена_со_скидкой\}|\{срок\}|\{осталось\}/g, x => FILL[x])); };
  }
  // Проверка на лету знает новые подстановки — как будет у сервера (funnel.tokensOK).
  if (V !== 'b' && typeof fnLineErr === 'function') {
    const oe = fnLineErr;
    fnLineErr = function (t) { const a = [...arguments]; a[0] = String(t || '').replace(/\{скидка\}|\{цена_со_скидкой\}|\{срок\}|\{осталось\}/g, ''); return oe.apply(this, a); };
  }
  if (V === 'b' || typeof fnStepPaint !== 'function') return;

  const el = h => { const d = document.createElement('div'); d.innerHTML = h; return d.firstElementChild; };
  const seg = (opts, on) => '<div class="seg fn-seg">' + opts.map(o => '<button type="button"' + (o === on ? ' class="on"' : '') + '>' + o + '</button>').join('') + '</div>';
  const TERMS = ['24 часа', '3 дня', '5 дней', 'Месяц', 'Своё'];
  const SHOWS = ['%', '$', 'Оба'];

  // Расчёт по картам: вся плата → со скидкой, скидка, из наценки бренда. Потолок — наценка бренда.
  function cardRows(l) {
    return '<div class="sv-k sv-kh"><span>Карта</span><span class="c">Плата</span><span class="c">Со скидкой</span><span class="c">Скидка</span></div>' +
      KINDS.map(([nm, ours, mk], i) => {
        const full = ours + mk, d = Math.floor(full * l.pct) / 100, cap = Math.floor(mk / full * 100);
        const over = d > mk, on = l.cards[i];
        const sub = !on ? (over ? 'не входит: ' + pctTx(l.pct) + ' больше наценки бренда, предел ' + pctTx(cap) : 'не входит')
          : over ? '' : 'из наценки ' + usd(mk) + ' · бренду останется ' + usd(mk - d);
        return '<div class="sv-k' + (on ? '' : ' off') + '"><div class="nm"><b>' + nm + '</b>' +
          (sub ? '<i>' + sub + '</i>' : '') +
          (on && over ? '<i class="sv-bad">Больше наценки бренда (' + usd(mk) + '). Предел ' + pctTx(cap) + ' — или снимите карту</i>' : '') + '</div>' +
          '<span class="c">' + usd(full) + '</span><span class="c">' + (on ? usd(full - d) : '—') + '</span><span class="c' + (on && over ? ' sv-bad' : '') + '">' + (on ? '−' + usd(d) : '—') + '</span></div>';
      }).join('');
  }

  function levelRow(l, open) {
    const head = '<div class="fn-mh sv-lh"><b>Уровень ' + l.n + '</b><span class="sv-lt"><b>' + pctTx(l.pct) + '</b> · ' + l.term + ' · выдаёт ' + l.by + '</span>' +
      '<span class="fn-ms">' + (l.got ? l.got + ' выдано · ' + l.used + ' применили' : 'ещё не выдавался') + '</span>' +
      '<span class="fn-go' + (open ? ' up' : '') + '">' + icon('chev', 18) + '</span></div>';
    if (!open) return '<div class="fn-m">' + head + '</div>';
    return '<div class="fn-m on">' + head + '<div class="wlpay fn-ed">' +
      '<div class="r"><span class="lbl">Скидка</span><input class="fn-num' + (ERR ? ' fn-bad' : '') + '" value="' + l.pct + '" inputmode="numeric" aria-label="Скидка, %"><span class="unit">%</span>' +
      '<span class="n">от всей платы за выпуск: наш слой и наценка бренда вместе</span></div>' +
      (ERR ? '<div class="fn-err fn-erri">Больше наценки бренда на универсальную карту: предел 37' + NB + '%. «Сохранить» не сработает, пока так.</div>' : '') +
      '<div class="r"><span class="lbl">Срок</span>' + seg(TERMS, l.term) + '<span class="n sv-nw">с минуты, когда ушло сообщение</span></div>' +
      '<div class="r"><span class="lbl">Показывать</span>' + seg(SHOWS, l.show) + '<span class="n">{скидка} — «' + showTx(l, 0) + '»</span></div>' +
      '<div class="r fn-top sv-kr"><span class="lbl">Карты</span><div class="sv-kw">' + cardRows(l) + '</div></div>' +
      '<div class="r"><span class="lbl">Заголовок</span><input value="Карта со скидкой {скидка}"><span class="n">21 из 26</span></div>' +
      '<div class="r"><span class="lbl">Подпись</span><input value="{цена_со_скидкой} вместо {цена} · {срок}"><span class="n">31 из 35</span></div>' +
      '<div class="n sv-bn">Баннер шага, пока у клиента действует этот уровень. Числа берутся из уровня: поменяете процент — баннер и сообщения покажут новый.</div>' +
      '</div></div>';
  }

  function offerBlock() {
    return '<div class="block sv-of"><div class="bh"><h2>Скидка на выпуск</h2><span class="sp"></span>' +
      '<span class="n sv-bhn">наценка бренда ' + KINDS.map(k => usd(k[2])).join(' · ') + '</span>' +
      fnSw(true, false, ' aria-label="Скидка на выпуск"') + '</div>' +
      levelRow(LEVELS[0], false) + levelRow(LEVELS[1], true) +
      '<div class="fn-add"><button class="edit" type="button">' + icon('plus', 15) + 'Добавить уровень</button>' +
      '<span class="n">Уровень выдаёт сообщение цепочки. Следующий заменяет прежний: скидки не складываются, со скидкой по приглашению действует большая. Срок — по часам сервера.</span></div>' +
'</div>';
  }

  // Строка «Скидка» под подстановками «Данные».
  function tokRow() {
    return '<div class="fn-vars fnt-addr sv-tok"><span class="fnt-tl">Скидка</span>' + TOK.map(v => '<button type="button"><span translate="no">' + v + '</span></button>').join('') + '</div>';
  }

  // Метка у сообщения цепочки: какую скидку оно выдаёт или о какой напоминает.
  const TAGS = V === 'a' ? { m2: 'выдаёт уровень 1 · ' + pctTx(20), m3: 'напоминает о скидке', m4: 'выдаёт уровень 2 · ' + pctTx(L2) }
    : V === 'b2' ? { m2: 'офер «Первая карта»', m4: 'офер «Последний шанс»' }
      : { m2: 'скидка ' + pctTx(20) + ' · 24 часа', m4: 'скидка ' + pctTx(35) + ' · 3 дня' };

  function msgOffer() {
    // Вариант Б: выбор офера; В: вся скидка — здесь же.
    if (V === 'b2') {
      return '<div class="r sv-mo"><span class="lbl">Офер</span>' + seg(['Нет', 'Первая карта', 'Последний шанс'], 'Первая карта') +
        '<span class="n">' + pctTx(20) + ' · 24 часа · процент и срок — в «Оферах»</span></div>';
    }
    return '<div class="r sv-mo"><span class="lbl">Скидка</span>' + seg(['Нет', 'Дать скидку'], 'Дать скидку') +
      '<span class="n">выдаётся с этим сообщением</span></div>' +
      '<div class="r"><span class="lbl">Размер и срок</span><input class="fn-num" value="20" inputmode="numeric" aria-label="Скидка, %"><span class="unit">%</span>' +
      seg(TERMS, '24 часа') + '</div>' +
      '<div class="r"><span class="lbl">Показывать</span>' + seg(SHOWS, 'Оба') + '<span class="n">универсальная 40' + NB + '$ → 32' + NB + '$, онлайн 10' + NB + '$ → 8' + NB + '$, пластик 130' + NB + '$ → 104' + NB + '$</span></div>';
  }

  function decorate() {
    const root = $('#v-fun');
    if (!root) return;
    if (V === 'a') { const bn = $('.fn-bnb', root); if (bn) bn.after(el(offerBlock())); }
    if (V === 'b2') {
      const h = $('.dash-head', root);
      if (h) h.after(el('<div class="block sv-link"><span>Скидки этого шага — в разделе <b>«Оферы»</b>: 2 офера · выдано 377 · применили 61</span><span class="sp"></span><button class="edit" type="button">Оферы</button></div>'));
    }
    $$('.fn-ms-b .fn-m', root).forEach((m, i) => {
      const slot = ['m1', 'm2', 'm3', 'm4'][i];
      const mh = $('.fn-mh', m), t = TAGS[slot];
      if (mh && t) {
        const ms = $('.fn-ms', mh);
        if (ms) ms.before(el('<span class="sv-tag">' + t + '</span>'));
        mh.classList.add('sv-mh');
      }
    });
    const vars = $('.fn-ms-b .fn-ed .fn-vars', root);
    if (vars) vars.after(el(tokRow()));
    if (V === 'b2' || V === 'c') {
      const tx = $('.fn-ms-b .fn-ed .r.fn-top', root);
      if (tx) {
        const box = document.createElement('div');
        box.innerHTML = msgOffer();
        tx.before(...box.children);
      }
    }
    // Превью: баннер шага у клиента с действующим уровнем 2 (универсальная карта).
    const bnr = $('#fn-dev .fn-bnr');
    if (bnr) {
      $('b', bnr).textContent = 'Карта со скидкой ' + FILL['{скидка}'];
      $('i', bnr).textContent = FILL['{цена_со_скидкой}'] + ' вместо 40' + NB + '$ · ' + FILL['{срок}'];
    }
  }

  // Вариант Б, экран «Оферы».
  function offersScreen() {
    const rows = [
      ['Первая карта', '20' + NB + '%', '24 часа', 'Выпустить карту · сообщение 2', '377', '61', '498' + NB + '$', 'действует'],
      ['Последний шанс', '35' + NB + '%', '3 дня', 'Выпустить карту · сообщение 4', '0', '0', '0' + NB + '$', 'действует'],
      ['Пополните — карта дешевле', '15' + NB + '%', '5 дней', 'Пополнить счёт · сообщение 3', '—', '—', '—', 'черновик'],
    ];
    fnPaint('<button class="backbtn" type="button"><span class="rb">' + icon('back', 18) + '</span>Воронка</button>' +
      '<div class="dash-head"><h1>Оферы</h1><span class="at">скидки на выпуск карты · APRIORI · из наценки бренда</span><span class="sp"></span>' +
      '<button class="edit" type="button">' + icon('plus', 15) + 'Новый офер</button></div>' +
      '<div class="block sv-ol"><div class="sv-o sv-oh"><span>Офер</span><span class="c">Скидка</span><span>Срок</span><span>Где выдаётся</span><span class="c">Выдано</span><span class="c">Применили</span><span class="c">Скидок</span><span>Статус</span></div>' +
      rows.map((r, i) => '<div class="sv-o' + (i === 0 ? ' on' : '') + '"><div class="nm"><b>' + r[0] + '</b></div><span class="c">' + r[1] + '</span><span>' + r[2] +
        '</span><span class="sv-w">' + r[3] + '</span><span class="c">' + r[4] + '</span><span class="c">' + r[5] + '</span><span class="c">' + r[6] + '</span><span><span class="pill ' + (r[7] === 'действует' ? 'ok' : 'mute') + '">' + r[7] + '</span></span></div>').join('') +
      '</div>' +
      '<div class="block sv-oe"><div class="bh"><h2>Первая карта</h2><span class="sp"></span>' + fnSw(true, false, ' aria-label="Офер"') + '</div>' +
      '<div class="wlpay fn-ed">' +
      '<div class="r"><span class="lbl">Название</span><input value="Первая карта"><span class="n">клиент его не видит</span></div>' +
      '<div class="r"><span class="lbl">Скидка</span><input class="fn-num" value="20" inputmode="numeric"><span class="unit">%</span><span class="n">от всей платы за выпуск</span></div>' +
      '<div class="r"><span class="lbl">Срок</span>' + seg(TERMS, '24 часа') + '</div>' +
      '<div class="r"><span class="lbl">Показывать</span>' + seg(SHOWS, 'Оба') + '</div>' +
      '<div class="r"><span class="lbl">После срока</span>' + seg(['Обычная цена', 'Следующий офер'], 'Следующий офер') + '<span class="n">«Последний шанс»</span></div>' +
      '<div class="r fn-top sv-kr"><span class="lbl">Карты</span><div class="sv-kw">' + cardRows(LEVELS[0]) + '</div></div>' +
      '<div class="r"><span class="lbl">Заголовок</span><input value="Карта со скидкой {скидка}"><span class="n">21 из 26</span></div>' +
      '<div class="r"><span class="lbl">Подпись</span><input value="{цена_со_скидкой} вместо {цена} · {срок}"><span class="n">31 из 35</span></div></div>' +
      '<div class="fn-save"><button class="btn go" type="button" disabled>Сохранить</button><button class="btn quiet" type="button" disabled>Отмена</button>' +
      '<span class="n">Изменения — новым получателям. Уже выданные скидки не меняются.</span></div></div>');
  }

  const orig = fnStepPaint;
  fnStepPaint = function () {
    const r = orig.apply(this, arguments);
    try { if (SCR === 'offers') offersScreen(); else decorate(); } catch (e) { console.error(e); }
    return r;
  };
  // А — все сообщения свёрнуты (открыт уровень 2), Б и В — открыто сообщение 2.
  const o = fnStepOpen;
  fnStepOpen = async function () {
    const r = await o.apply(this, arguments);
    fnS.open = V === 'a' ? -1 : 1;
    fnStepPaint();
    return r;
  };
})();

(function () {
  let n = 0;
  if (new URLSearchParams(location.search).get('scr') === 'k') return; // карточка клиента — sv7.js
  const go = () => {
    if (typeof me === 'undefined' || !me || !me.id || typeof show !== 'function') { if (n++ < 100) setTimeout(go, 50); return; }
    show('fun');
    setTimeout(() => fnStepOpen('issue'), 200);
  };
  go();
})();
