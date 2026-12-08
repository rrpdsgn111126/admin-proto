'use strict';
// Наложение «Возврат FX при клиринге и доход после клиринга», вариант А (ALT UIX · админка, 03.12.2026).
//
// Поверх боевой atxPanel (src/admin.py): плита покупки картой, у которой есть уточнение суммы
// эмитентом (fee.corr). Только системные строки .at-kv (m, sub, wide) — нового вида нет.
//   1. В блоке «Разница курса при клиринге» FX, который вернул клиринг в USD (новое поле сервера
//      fee.corr_fx_back, строки clear:<token>:fxback), — своей строкой «FX вернули · клиринг в USD».
//      Остальная комиссия уточнения (доля TF и FX при меньшей сумме) — строкой «комиссия», как сейчас.
//   2. Под блоком — «Доход после клиринга»: вся комиссия, что осталась после уточнения, и под ней
//      «Наш слой» и «Слой бренда» (Ник 03.12). Числа — с сервера (fee.earn_platform, fee.earn_brand,
//      тем же правилом, что колонка «Доход», allOpsEarn), экран не считает, только складывает две
//      строки в итог. У клиента alt.vu слоя бренда нет — одна строка. Кабинету бренда наш слой не
//      показывается (как во всей плите): одна строка «Ваш доход после клиринга» = o.earn.
// В переносе в admin.py это просто ещё две ветки в atxPanel; разбор DOM здесь — только для макета.
(function () {
  const orig = window.atxPanel;
  if (typeof orig !== 'function') return;
  const en = () => typeof lngEn === 'function' && lngEn();
  const T = {
    back: ['FX вернули · клиринг в USD', 'FX returned · cleared in USD'],
    fee: ['комиссия', 'fee'],
    all: ['Доход после клиринга', 'Income after clearing'],
    ours: ['Наш слой', 'Our layer'],
    brand: ['Слой бренда', 'Brand layer'],
    yours: ['Ваш доход после клиринга', 'Your income after clearing'],
  };
  const t = k => T[k][en() ? 1 : 0];
  const kv = (k, v, x) => {
    const d = document.createElement('div');
    d.className = 'at-kv ' + x;
    const s = document.createElement('span'); s.textContent = k;
    const b = document.createElement('b'); b.className = 'r'; b.textContent = money(v);
    d.append(s, b);
    return d;
  };
  window.atxPanel = function (o, fee) {
    const r = orig.apply(this, arguments);
    try {
      const f = fee || {};
      // Не прошла (отказ, сторно) — дохода нет и подводить нечего.
      if (!o || o.kind !== 'card' || !f.corr || o.bucket === 'bad') return r;
      const grp = [...document.querySelectorAll('#a-sheet .at-grp')].pop();
      const head = grp && grp.querySelector('.at-kv.m.wide');
      if (!head) return r;
      // За строкой уточнения — «сумма эмитента» и «комиссия» (две .sub подряд).
      const issuerRow = head.nextElementSibling, feeRow = issuerRow && issuerRow.nextElementSibling;
      if (!feeRow || !feeRow.classList.contains('sub')) return r;
      const back = f.corr_fx_back || 0, rest = (f.corr_fee || 0) - back;
      let last = feeRow;
      if (back) {
        const bRow = kv(t('back'), back, 'sub wide');
        if (rest) { feeRow.lastElementChild.textContent = money(rest); feeRow.after(bRow); }
        else feeRow.replaceWith(bRow);
        last = bRow;
      }
      if (isWL()) { last.after(kv(t('yours'), o.earn || 0, 'm wide')); return r; }
      const ep = f.earn_platform || 0, eb = o.brand !== 'alt' ? (f.earn_brand || 0) : 0;
      const rows = [kv(t('all'), ep + eb, 'm wide')];
      if (o.brand !== 'alt') rows.push(kv(t('ours'), ep, 'sub'), kv(t('brand'), eb, 'sub'));
      last.after(...rows);
    } catch (e) { console.error(e); }
    return r;
  };
})();
