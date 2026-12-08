'use strict';
// Наложение «Скидка за выпуск карты» — решение Ника 06.12.2026, упрощённое: одна скидка на шаг,
// исключения по группам (способ А) и личная скидка из карточки клиента (способ Б). ALT UIX · админка.
//
// Поверх боевых экранов снимка 0da70dac9: шаг «Выпустить карту» (fnStepPaint, src/admin_funnel.py)
// и карточка клиента (paintUser, src/admin.py). Только системные классы; новое — сетки .sv7-* в sv.css.
//   ?v=g              — шаг: одна скидка по типам карт, исключения по группам, метка у сообщений;
//   ?v=g&err=1        — исключение группы VIP больше наценки в цене группы: сохранить нельзя;
//   ?v=g&st=nobrand   — бренд не дал согласия: блок виден, выключен и не включается;
//   ?v=g&scr=k        — карточка клиента: строка «Скидка на выпуск» и кнопка «Выдать скидку на выпуск»;
//     &m=1            — открыто окно выдачи; &err=1 — процент больше предела; &st=act — у клиента уже действует.
// Числа в проде считает сервер (здесь — выдуманные): наш слой 25 / 5 / 100 $, наценка бренда 15 / 5 / 30 $.
(function () {
  const Q = new URLSearchParams(location.search);
  if (Q.get('v') !== 'g') return;
  const ERR = Q.get('err') === '1', ST = Q.get('st') || '', SCR = Q.get('scr') || '', NB = ' ';
  const usd = n => (Number.isInteger(n) ? String(n) : n.toFixed(2).replace('.', ',')) + NB + '$';
  const pct = p => p + NB + '%';
  const disc = (full, p) => Math.floor(full * p) / 100;
  const cap = (mk, full) => Math.floor(mk / full * 100);
  const el = h => { const d = document.createElement('div'); d.innerHTML = h; return d.firstElementChild; };
  const seg = (opts, on, dis) => '<div class="seg fn-seg">' + opts.map(o => '<button type="button"' + (o === on ? ' class="on"' : '') +
    (dis ? ' disabled' : '') + '>' + o + '</button>').join('') + '</div>';
  const pick = (v, dis) => '<button class="edit sv6-pick" type="button"' + (dis ? ' disabled' : '') + '>' + v + icon('chev', 14) + '</button>';

  // Типы карт бренда — с сервера (строки карт визарда; их может быть больше трёх).
  const TYPES = [
    { nm: 'Универсальная', tok: 'путешествия', ours: 25, mk: 15, p: 20 },
    { nm: 'Онлайн', tok: 'онлайн', ours: 5, mk: 5, p: 30 },
    { nm: 'Пластик с доставкой', tok: 'пластик', ours: 100, mk: 30, p: 10 },
  ];
  TYPES.forEach(t => { t.full = t.ours + t.mk; t.cap = cap(t.mk, t.full); });
  // Исключения по группам: группа главнее общей скидки; предел — наценка бренда в цене группы.
  const GROUPS = [
    { g: 'VIP', n: 214, ti: 0, full: 30, mk: 5, p: ERR ? 20 : 15, why: 'цена группы' },
    { g: 'Блогеры', n: 38, ti: 1, full: 10, mk: 5, p: 50, why: 'цена бренда' },
  ];
  const NOBRAND = ST === 'nobrand';

  if (SCR !== 'k') stepOverlay(); else cardOverlay();

  // ── шаг «Выпустить карту» ─────────────────────────────────────────────────
  function stepOverlay() {
    if (typeof fnStepPaint !== 'function') return;
    // Подстановки — как их заполнит сервер клиенту с общей скидкой (ему доступны все три типа).
    const best = TYPES.reduce((a, t) => Math.min(a, t.full - disc(t.full, t.p)), 1e9);
    const FILL = { '{скидка}': 'до ' + pct(Math.max(...TYPES.map(t => t.p))), '{цена_со_скидкой}': usd(best),
      '{срок}': 'до 9 декабря', '{осталось}': 'ещё 3 дня' };
    TYPES.forEach(t => { FILL['{скидка_' + t.tok + '}'] = pct(t.p); });
    const RX = /\{скидка(?:_[а-я]+)?\}|\{цена_со_скидкой\}|\{срок\}|\{осталось\}/g;
    const of = fnFill;
    fnFill = function (t) { return of(String(t || '').replace(RX, x => FILL[x] || x)); };
    const oe = fnLineErr;
    fnLineErr = function (t) { const a = [...arguments]; a[0] = String(t || '').replace(RX, ''); return oe.apply(this, a); };

    function row(t) {
      const d = disc(t.full, t.p), over = d > t.mk;
      return '<div class="sv7-r"><div class="nm"><b>' + t.nm + '</b><i>' + usd(t.full) + ' · наценка бренда ' + usd(t.mk) + '</i></div>' +
        '<span class="c">' + pct(t.cap) + '</span>' +
        '<span class="sv6-in"><input class="fn-num' + (over ? ' fn-bad' : '') + '" value="' + t.p + '" inputmode="numeric"' +
        (NOBRAND ? ' disabled' : '') + ' aria-label="' + t.nm + ', скидка, %"><span class="unit">%</span></span>' +
        '<span class="c sv7-sum">' + usd(t.full - d) + '<i>−' + usd(d) + '</i></span></div>';
    }
    function grp(x) {
      const t = TYPES[x.ti], d = disc(x.full, x.p), c = cap(x.mk, x.full), over = d > x.mk;
      return '<div class="sv7-x' + (over ? ' bad' : '') + '"><div class="nm"><b>' + x.g + '</b><i>' + x.n + ' клиентов · ' + usd(x.full) + ', наценка ' + usd(x.mk) + '</i></div>' +
        '<div>' + pick(t.nm, NOBRAND) + '</div>' +
        '<span class="sv6-in"><input class="fn-num' + (over ? ' fn-bad' : '') + '" value="' + x.p + '" inputmode="numeric"' + (NOBRAND ? ' disabled' : '') +
        ' aria-label="' + x.g + ', ' + t.nm + ', %"><span class="unit">%</span></span>' +
        '<span class="c sv7-sum' + (over ? ' bad' : '') + '">' + (over ? 'предел ' + pct(c) : usd(x.full - d) + '<i>−' + usd(d) + '</i>') + '</span>' +
        '<button class="sv7-rm" type="button" aria-label="Убрать исключение ' + x.g + '"' + (NOBRAND ? ' disabled' : '') + '>' + icon('x', 16) + '</button></div>';
    }
    function block() {
      const head = '<div class="sv7-r sv7-h"><span>Тип карты</span><span class="c">Предел</span><span>Скидка</span><span class="c">Цена со скидкой</span></div>';
      const xs = '<div class="sv7-xh"><b>Исключения по группам</b><span class="n">группа главнее общей скидки; предел — наценка бренда в цене группы</span></div>' +
        GROUPS.map(grp).join('') +
        '<div class="sv7-xa"><button class="edit" type="button"' + (NOBRAND ? ' disabled' : '') + '>' + icon('plus', 15) + 'Добавить исключение</button></div>';
      const nob = NOBRAND ? '<div class="sv7-nb"><b>Бренд не дал согласия на скидки из своей наценки</b><span>Блок включится, когда APRIORI отметит согласие в своём кабинете: «Маркетинг» → «Воронка». Настройки сохранятся.</span></div>' : '';
      return '<div class="block sv-of sv6 sv7' + (NOBRAND ? ' off' : '') + '"><div class="bh"><h2>Скидка на выпуск</h2><span class="sp"></span>' +
        '<span class="n sv-bhn">' + (NOBRAND ? 'нет согласия бренда' : 'из наценки бренда · согласие бренда 05.12') + '</span>' +
        fnSw(!NOBRAND, NOBRAND, ' aria-label="Скидка на выпуск"') + '</div>' + nob +
        '<div class="sv6-g wlpay">' + head + TYPES.map(row).join('') + xs + '</div>' +
        (ERR ? '<div class="fn-err sv6-err">VIP: 20' + NB + '% от цены группы 30' + NB + '$ — 6' + NB + '$, а наценка бренда в ней 5' + NB +
          '$. Предел 16' + NB + '%. Сохранить нельзя, пока так.</div>' : '') +
        '<div class="wlpay fn-ed sv6-bn">' +
        '<div class="r"><span class="lbl">Срок</span>' + seg(['24 часа', '3 дня', '5 дней', 'Месяц', 'Своё'], '3 дня', NOBRAND) +
        '<span class="n">с отправки сообщения, по часам сервера</span></div>' +
        '<div class="r"><span class="lbl">Показывать</span>' + seg(['%', '$', 'Оба'], 'Оба', NOBRAND) + '<span class="n">«20' + NB + '% (−8' + NB + '$)»</span></div>' +
        '<div class="r"><span class="lbl">Заголовок</span><input value="Карта со скидкой {скидка}"' + (NOBRAND ? ' disabled' : '') + '><span class="n">24 из 26</span></div>' +
        '<div class="r"><span class="lbl">Подпись</span><input value="{цена_со_скидкой} вместо {цена} · {срок}"' + (NOBRAND ? ' disabled' : '') + '><span class="n">30 из 35</span></div>' +
        '<div class="n sv-bn">Баннер шага, пока у клиента действует скидка. Числа — его: общая, группы или личная, по картам, доступным ему.</div></div>' +
        '<div class="sv7-f"><span class="n"><b>377</b> выдано · <b>61</b> применили · <b>412' + NB + '$</b> скидок · из них лично <b>4</b></span>' +
        '<span class="n">У 14 клиентов шага скидки нет: личная цена выпуска без наценки бренда (ссылка канала) — сообщение «выдаёт скидку» им не уходит.</span>' +
        '<span class="n">Выдаёт сообщение с меткой «выдаёт скидку» в минуту отправки. Новая — только когда прежней у клиента нет; поменяете процент — следующие выдачи пойдут по новому, выданное не меняется. ' +
        'Скидка по приглашению — отдельно, в «Партнёрке»: у клиента с обеими действует большая.</span></div></div>';
    }
    const TAGS = { 1: ['выдаёт скидку', ''], 2: ['напоминание', ' q'], 3: ['выдаёт скидку', ''] };
    function decorate() {
      const root = $('#v-fun');
      if (!root) return;
      const bn = $('.fn-bnb', root);
      if (bn) bn.after(el(block()));
      $$('.fn-ms-b .fn-m', root).forEach((m, i) => {
        const t = TAGS[i], mh = $('.fn-mh', m);
        if (mh && t) { const ms = $('.fn-ms', mh); if (ms) ms.before(el('<span class="sv-tag' + t[1] + '">' + t[0] + '</span>')); mh.classList.add('sv-mh'); }
      });
      const vars = $('.fn-ms-b .fn-ed .fn-vars', root);
      if (vars) vars.after(el('<div class="fn-vars fnt-addr sv-tok"><span class="fnt-tl">Скидка</span>' +
        ['{скидка}', '{цена_со_скидкой}', '{срок}', '{осталось}'].concat(TYPES.map(t => '{скидка_' + t.tok + '}'))
          .map(v => '<button type="button"><span translate="no">' + v + '</span></button>').join('') + '</div>'));
      const tx = $('.fn-ms-b .fn-ed .r.fn-top', root);
      if (tx) tx.before(el('<div class="r sv-mo"><span class="lbl">Скидка</span>' + fnSw(true, false, ' aria-label="Выдаёт скидку"') +
        '<span class="sv7-sl">Выдаёт скидку</span><span class="n">проценты, срок и группы — в блоке «Скидка на выпуск»</span></div>'));
      const bnr = $('#fn-dev .fn-bnr');
      if (bnr) {
        $('b', bnr).textContent = 'Карта со скидкой ' + FILL['{скидка}'];
        $('i', bnr).textContent = FILL['{цена_со_скидкой}'] + ' вместо 10' + NB + '$ · ' + FILL['{срок}'];
      }
    }
    const orig = fnStepPaint;
    fnStepPaint = function () { const r = orig.apply(this, arguments); try { decorate(); } catch (e) { console.error(e); } return r; };
    const so = fnStepOpen;
    fnStepOpen = async function () { const r = await so.apply(this, arguments); fnS.open = 1; fnStepPaint(); return r; };
  }

  // ── карточка клиента: «Выдать скидку на выпуск» ───────────────────────────
  function cardOverlay() {
    const ACT = ST === 'act';
    // Цены клиента — его (личная по ссылке канала на онлайн-карту: 5 $, наценки нет).
    const KT = [
      { nm: 'Универсальная', full: 40, mk: 15, p: ERR ? 45 : 30 },
      { nm: 'Онлайн', full: 5, mk: 0, p: 0, note: 'личная цена по ссылке канала — наценки бренда нет' },
      { nm: 'Пластик с доставкой', full: 130, mk: 30, p: 15 },
    ];
    KT.forEach(t => { t.cap = t.mk ? cap(t.mk, t.full) : 0; });

    function offerRow() {
      const v = ACT
        ? '<span class="v">20' + NB + '% на универсальную, 10' + NB + '% на пластик · до 9 декабря, 14:20 <span class="lock">общая · сообщение 2</span></span>'
        : '<span class="v none">нет</span>';
      return '<div class="row" data-sv7row><span class="k">Скидка на выпуск</span>' + v + '</div>';
    }
    const op = paintUser;
    paintUser = function (u) {
      const r = op.apply(this, arguments);
      try {
        const b = $$('#v-user .block').find(x => { const h = $('.bh h2', x); return h && h.textContent === 'Карта'; });
        if (b && can('fees')) {
          $('.bh', b).append(el('<span class="sp"></span>'), el('<button class="edit" type="button" data-sv7g>' + icon('tag', 15) + 'Выдать скидку на выпуск</button>'));
          const er = $('.emptyrow i', b);
          if (er && ACT) er.textContent = 'Выпуск — 32' + NB + '$ со скидкой вместо 40' + NB + '$, спишется с баланса, когда клиент закажет';
          b.append(el(offerRow()));
        }
      } catch (e) { console.error(e); }
      return r;
    };
    document.addEventListener('click', e => { if (e.target.closest('[data-sv7g]')) grant(); });

    function grant() {
      const scrim = document.createElement('div');
      scrim.className = 'scrim';
      const rows = KT.map((t, i) => {
        if (!t.mk) return '<div class="sv7-kt off"><div class="nm"><b>' + t.nm + '</b><i>' + t.note + '</i></div>' +
          '<span class="sv6-in"><input class="fn-num" value="—" disabled aria-label="' + t.nm + ', %"><span class="unit">%</span></span><span class="c sv7-sum">' + usd(t.full) + '<i>скидки нет</i></span></div>';
        const d = disc(t.full, t.p), over = d > t.mk;
        return '<div class="sv7-kt' + (over ? ' bad' : '') + '"><div class="nm"><b>' + t.nm + '</b><i>' + usd(t.full) + ' · предел ' + pct(t.cap) + '</i></div>' +
          '<span class="sv6-in"><input class="fn-num' + (over ? ' fn-bad' : '') + '" id="sv7-p' + i + '" value="' + t.p + '" inputmode="numeric" aria-label="' + t.nm + ', %"><span class="unit">%</span></span>' +
          '<span class="c sv7-sum' + (over ? ' bad' : '') + '">' + (over ? 'предел ' + pct(t.cap) : usd(t.full - d) + '<i>−' + usd(d) + '</i>') + '</span></div>';
      }).join('');
      // Подстановки письма — как их заполнит сервер: «до N %» по картам со скидкой, самая дешёвая из них.
      const top = Math.max(...KT.filter(t => t.mk).map(t => t.p));
      const low = Math.min(...KT.filter(t => t.mk).map(t => t.full - disc(t.full, t.p)));
      scrim.innerHTML =
        '<div class="modal wide sv7-m" role="dialog" aria-modal="true" aria-labelledby="sv7-h">' +
        '<h3 id="sv7-h">Скидка на выпуск</h3>' +
        '<p class="lead">Клиент получит её сразу: уйдёт сообщение шага «Выпустить карту». Срок — с этой минуты по часам сервера. ' +
        'Личная скидка главнее групповой и общей; со скидкой по приглашению действует большая.</p>' +
        (ACT ? '<div class="sv7-now">' + icon('clock', 16) + '<span>Сейчас действует общая скидка 20' + NB + '% до 9 декабря, 14:20. Новая заменит её: прежняя закроется с пометкой «заменена».</span></div>' : '') +
        '<div class="f"><label>Процент по картам клиента</label><div class="sv7-kg">' + rows + '</div>' +
        (ERR ? '<div class="f-err">' + icon('warn', 14) + '<span>Универсальная: 45' + NB + '% — 18' + NB + '$, а наценка бренда 15' + NB + '$. Не больше 37' + NB + '%.</span></div>' : '') + '</div>' +
        '<div class="f"><label>Срок</label>' + seg(['24 часа', '3 дня', '5 дней', 'Месяц', 'Своё'], '5 дней') +
        '<div class="hint">до 11 декабря, 16:05 по времени сервера</div></div>' +
        '<div class="f"><label for="sv7-why">Причина</label><select id="sv7-why"><option>компенсация</option><option>промо</option><option>партнёр</option><option>сотрудник</option><option>тест</option></select></div>' +
        '<div class="f"><label for="sv7-txt">Своими словами</label><textarea id="sv7-txt" placeholder="почему этому клиенту и почему столько">Ждала карту 3 дня из-за сбоя проверки, обращение № 4127</textarea></div>' +
        '<div class="f"><label>Уйдёт сразу · Telegram</label><div class="sv7-msg">Только для вас — скидка до ' + pct(top) + ' на выпуск карты APRIORI. Карта обойдётся в ' + usd(low) + ' вместо 40' + NB + '$. Предложение действует до 11 декабря.</div>' +
        '<div class="hint">Сообщение 2 шага, числа — этого клиента. Запись — в журнал «Команды».</div></div>' +
        '<div class="acts"><span class="sp"></span><button class="btn quiet" type="button" data-x="no">Отмена</button>' +
        '<button class="btn go" type="button" data-x="yes"' + (ERR ? ' disabled' : '') + '>Выдать и отправить</button></div></div>';
      document.body.appendChild(scrim);
      scrim.addEventListener('click', e => { const x = e.target.closest('[data-x]'); if (x && x.dataset.x === 'no') scrim.remove(); });
    }

    let n = 0;
    const go = () => {
      if (typeof me === 'undefined' || !me || !me.id || typeof openUser !== 'function') { if (n++ < 100) setTimeout(go, 50); return; }
      openUser('5d1e0c4a-7b2f-4e61-9a3c-0f8e2b6d4c11').then(() => { if (Q.get('m') === '1') grant(); });
    };
    go();
  }
})();
