// «Что нового»: поиск, новая идея, файлы — наложение макета ALT UIX 03.12.2026 (mockups-admin-chto-novogo-0312).
// Поверх боевых chgFeedPaint / ixBrandPaint / bgBrandPaint / chgPaint / ixOursCardHtml: они рисуют как раньше,
// наложение дописывает своё. Приставка cn-. Вариант — из адреса: ?v=a (А, по умолчанию), ?v=bb (Б), ?v=vv (В).
'use strict';
(() => {
  const P = new URLSearchParams(location.search), V = P.get('v') || 'a', FILES = P.get('files') === '1';
  const cn = { q: '', f: 'all', res: null, t: 0, open: V !== 'bb', onew: false };
  window.cn = cn;

  // Английские пары — в словарь страницы (в задаче — в src/i18n_admin_en.py).
  const EN = {
    'Поиск по выпускам, идеям и ошибкам': 'Search updates, ideas and bug reports',
    'Поиск по журналу, идеям и ошибкам брендов': 'Search the log, brand ideas and bug reports',
    'Поиск по выпускам': 'Search updates',
    'Поиск': 'Search',
    'Журнал': 'Log', 'Идеи брендов': 'Brand ideas', 'Ошибки брендов': 'Brand bugs',
    'Найдено': 'Found',
    'ничего не нашлось': 'nothing found',
    'у брендов': 'with brands', 'только alt.vu': 'alt.vu only',
    'Ищем по выпускам, вашим идеям и сообщениям об ошибках. Попробуйте другое слово — например, раздел: «Карта», «Пополнение».':
      'We search updates, your ideas and bug reports. Try another word — a section name like “Card” or “Top-up”.',
    'Не нашли — предложите идею': 'Not here? Suggest an idea',
    'Похоже, это уже есть или уже предложено': 'This may already exist or be suggested',
    'Если это не то — просто отправьте идею.': 'If it is something else, just send your idea.',
    'или вставьте ⌘V · перетащите сюда': 'or paste with ⌘V · drop here',
    'Скриншоты и файлы': 'Screenshots and files',
    'Добавить скриншот или файл': 'Add a screenshot or file',
    'Картинки, PDF, XLSX, DOCX, CSV, TXT, MD, JSON — до 10 МБ': 'Images, PDF, XLSX, DOCX, CSV, TXT, MD, JSON — up to 10 MB',
    'Записать идею': 'Add an idea',
    'Идея со слов бренда': 'Idea in the brand’s words',
    'Бренд рассказал идею в чате или на звонке — запишите её здесь. Она появится у бренда в «Идеях» с пометкой «записали с ваших слов», ответить нужно так же — за 3 дня.':
      'A brand shared an idea in chat or on a call — write it down here. The brand sees it in Ideas marked “written from your words”; the 3-day answer rule applies.',
    'Бренд': 'Brand', 'Идея': 'Idea',
    'Бренд получит уведомление, как о нашем ответе': 'The brand gets a notification, as with our answers',
    'Файлы для установки': 'Files to install',
    'видите только вы': 'only you see this',
    'Патч и описание от разработчика — скачать и поставить. Бренд их не видит.':
      'Patch and notes from the developer — download and install. The brand does not see them.',
    'Скачать': 'Download', 'Приложить': 'Attach',
    'Добавить файлы': 'Add files',
    '.patch, .md, .zip — до 20 МБ': '.patch, .md, .zip — up to 20 MB',
    'PATCH · 38 КБ · 3 декабря, 10:12': 'PATCH · 38 KB · December 3, 10:12',
    'описание · 4 КБ · 3 декабря, 10:12': 'notes · 4 KB · December 3, 10:12',
    'выпуск · 2 декабря': 'update · December 2', 'выпуск · 28 ноября': 'update · November 28',
    'ваша идея · на рассмотрении': 'your idea · under review',
  };
  const tr = s => (lngEn() && EN[s]) || s;

  const e2 = s => esc(String(s == null ? '' : s));
  const re = ts => new RegExp('(' + ts.filter(Boolean).map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'gi');
  // Подсветка — по тем же словам, что нашёл сервер (с синонимами).
  const mark = (s, ts) => !ts || !ts.length ? e2(s) : e2(s).replace(re(ts.map(t => e2(t))), '<mark class="cn-m">$1</mark>');
  const dm = d => chgFmt(d, { day: 'numeric', month: 'short' }).replace('.', '');

  // ── строка поиска ───────────────────────────────────────────────────────────
  function qline(ph) {
    return '<div class="qwrap cn-qw"><span class="si">' + icon('search', 18) + '</span><input class="q" id="cn-q" type="search" autocomplete="off" spellcheck="false" placeholder="' +
      e2(tr(ph)) + '" aria-label="' + e2(tr(ph)) + '" value="' + e2(cn.q) + '"><span class="kbd"><b>/</b></span></div>';
  }
  function qbtn() {
    // Б: «Поиск» кнопкой в шапке; нажали — на её месте поле.
    return cn.open
      ? '<div class="cn-qx"><span class="si">' + icon('search', 16) + '</span><input class="q" id="cn-q" type="search" autocomplete="off" placeholder="' +
        e2(tr('Поиск по выпускам, идеям и ошибкам')) + '" value="' + e2(cn.q) + '"></div>'
      : '<button type="button" class="edit cn-qb" data-cn-open>' + icon('search', 16) + tr('Поиск') + '</button>';
  }

  function mount(box, ours) {
    if (!box || box.classList.contains('hidden')) return;
    if (typeof I18N_D !== 'undefined' && I18N_D.en && I18N_D.en.x) Object.assign(I18N_D.en.x, EN);
    const bar = $('.cbar', box);
    if (!bar) return;
    const had = document.activeElement && document.activeElement.id === 'cn-q';
    if (V === 'vv') return mountRail(box, had);
    if (V === 'bb' && !ours) {
      if (!$('.cn-qx, .cn-qb', bar)) $('.sp', bar).insertAdjacentHTML('afterend', qbtn());
    } else if (!$('.cn-qw', box)) {
      bar.insertAdjacentHTML('afterend', qline(ours ? 'Поиск по журналу, идеям и ошибкам брендов' : 'Поиск по выпускам, идеям и ошибкам'));
      bar.classList.add('cn-bar');
    }
    paintRes(box, ours);
    if (had) { const q = $('#cn-q'); q.focus(); q.setSelectionRange(q.value.length, q.value.length); }
  }

  async function run() {
    const q = cn.q.trim();
    if (!q) { cn.res = null; return; }
    try { cn.res = await api('GET', '/changelog/search?q=' + encodeURIComponent(q)); } catch (e) { cn.res = { err: errText(e) }; }
  }

  function paintRes(box, ours) {
    const old = $('.cn-res', box);
    if (old) old.remove();
    const on = !!cn.q.trim() && !!cn.res;
    box.classList.toggle('cn-on', on);
    if (!on) return;
    const anchor = $('.cn-qw', box) || $('.cbar', box);
    anchor.insertAdjacentHTML('afterend', resHtml(cn.res, ours));
    chgBars(box);
  }

  function resHtml(r, ours) {
    if (r.err) return '<div class="block cn-res"><div class="al crit"><span class="lv">' + icon('warn', 15) + '</span><div class="tt"><b>' + e2(r.err) + '</b></div></div></div>';
    const rel = r.rel || [], ideas = r.ideas || [], bugs = r.bugs || [], n = rel.length + ideas.length + bugs.length;
    const ts = r.terms || [r.q];
    const also = ts.slice(1, 4).map(t => '«' + e2(t) + '»').join(', ');
    if (!n) {
      return '<div class="block cn-res"><div class="cl-empty"><span class="lv">' + icon('search', 22) + '</span><b>«' + e2(r.q) + '» — ' + tr('ничего не нашлось') + '</b><p>' +
        e2(tr('Ищем по выпускам, вашим идеям и сообщениям об ошибках. Попробуйте другое слово — например, раздел: «Карта», «Пополнение».')) + '</p>' +
        (ours ? '' : '<button type="button" class="btn go ix-cta" data-cn-idea>' + icon('plus', 16) + tr('Не нашли — предложите идею') + '</button>') + '</div></div>';
    }
    const L = ours ? { rel: 'Журнал', ideas: 'Идеи брендов', bugs: 'Ошибки брендов' } : { rel: 'Выпуски', ideas: 'Идеи', bugs: 'Ошибки' };
    const chip = (k, t, c) => c || k === 'all' ? '<button type="button" class="cl-chip' + (cn.f === k ? ' on' : '') + '" data-cn-f="' + k + '">' + tr(t) + ' <em>' + c + '</em></button>' : '';
    let h = '<div class="block cl-rlz cn-res"><div class="cl-rh"><h2>' + tr('Найдено') + ' ' + n + '</h2><i>«' + e2(r.q) + '»' +
      (also ? (lngEn() ? ' · also ' : ' · и ') + also : '') + '</i></div>' +
      '<div class="cl-chips cn-chips">' + chip('all', 'Все', n) + chip('rel', L.rel, rel.length) + chip('ideas', L.ideas, ideas.length) + chip('bugs', L.bugs, bugs.length) + '</div>';
    const grp = (k, ic, list, row) => (cn.f === 'all' || cn.f === k) && list.length
      ? '<div class="cl-area"><span class="lv">' + icon(ic, 18) + '</span><b>' + tr(L[k]) + '</b><em>' + list.length + '</em></div>' + list.map(row).join('') : '';
    const brand = x => ours && x.brand ? '<span class="cn-br">' + ixBd(x.brand) + '<span translate="no">' + e2(x.brand.name) + '</span></span><span class="cn-sep">·</span>' : '';
    const sep = '<span class="cn-sep">·</span>';
    h += grp('rel', 'chg', rel, x => '<button type="button" class="cn-hit" data-cn-day="' + e2(x.day) + '"><span class="cn-d">' + e2(dm(x.day)) + '</span><span class="cn-t"><b translate="no">' +
      mark(x.title, ts) + '</b>' + (x.body ? '<p translate="no">' + mark(x.body, ts) + '</p>' : '') + '<span class="cn-mt"><span class="cn-ar">' + icon(x.icon || 'dot', 14) + '<span>' + e2(x.area) + '</span></span>' + sep +
      chgKind(x.kind) + (x.idea ? sep + '<span>по вашей идее</span>' : '') + (x.bug ? sep + '<span>по вашему сообщению</span>' : '') +
      (x.wl ? sep + '<span>' + tr(x.wl === 'alt_only' ? 'только alt.vu' : 'у брендов') + '</span>' : '') + '</span></span>' + icon('chev', 16) + '</button>');
    h += grp('ideas', 'spark', ideas, x => '<button type="button" class="cn-hit" data-cn-idea-open="' + x.id + '"><span class="cn-d">' + e2(dm((x.sent_at || x.state_at).slice(0, 10))) +
      '</span><span class="cn-t"><b translate="no">' + mark(x.title, ts) + '</b>' + (x.body ? '<p translate="no">' + mark(x.body.split('\n')[0], ts) + '</p>' : '') +
      '<span class="cn-mt">' + brand(x) + '<span class="cn-ar">' + ixStateLine(x) + '</span></span></span>' + icon('chev', 16) + '</button>');
    h += grp('bugs', 'bug', bugs, x => '<button type="button" class="cn-hit" data-cn-bug-open="' + x.id + '"><span class="cn-d">' + e2(dm((x.sent_at || x.state_at).slice(0, 10))) +
      '</span><span class="cn-t"><b translate="no">' + mark(x.title, ts) + '</b>' + (x.body ? '<p translate="no">' + mark(x.body, ts) + '</p>' : '') +
      '<span class="cn-mt">' + brand(x) + '<span class="cn-ar">' + icon((BG_ST[x.state] || BG_ST.wait)[0], 14) + '<span>' + e2((BG_ST[x.state] || BG_ST.wait)[1]) + '</span></span></span></span>' + icon('chev', 16) + '</button>');
    return h + '<div class="cl-endpad"></div></div>';
  }

  // ── В: поиск в рейке дней, только выпуски ──────────────────────────────────
  function mountRail(box, had) {
    const rail = $('.cl-rail', box);
    if (!rail || chg.ftab !== 'rel' || $('.cn-rq', rail)) return;
    $('h4', rail).insertAdjacentHTML('afterend', '<div class="cn-rq"><span class="si">' + icon('search', 16) + '</span><input class="q" id="cn-q" type="search" autocomplete="off" placeholder="' +
      e2(tr('Поиск по выпускам')) + '" value="' + e2(cn.q) + '"></div>');
    if (cn.q.trim() && cn.res) {
      const ts = cn.res.terms || [cn.q], rel = cn.res.rel || [];
      $$('.cl-day', rail).forEach(d => {
        const n = rel.filter(x => x.day === d.dataset.chgFday).length;
        if (!n) d.classList.add('hidden');
        else $('i', d).textContent = n + ' ' + chgPl(n, 'совпадение', 'совпадения', 'совпадений');
      });
      $$('.cl-ysep', rail).forEach(e => e.classList.add('hidden'));
      $$('.cl-rlz .cl-fi > b, .cl-rlz .cl-fi > p', box).forEach(e => { e.innerHTML = mark(e.textContent, ts); });
    }
    if (had) $('#cn-q').focus();
  }

  // ── обёртки боевых функций ──────────────────────────────────────────────────
  const wrap = (name, after) => {
    const f = window[name];
    window[name] = function () { const r = f.apply(this, arguments); after(); return r; };
  };
  const feed = () => mount($('#v-chgfeed'), false);
  ['chgFeedPaint', 'ixBrandPaint', 'bgBrandPaint'].forEach(n => wrap(n, feed));
  wrap('chgPaint', () => { mount($('#v-chg'), true); ours(); });

  function onInput(e) {
    cn.q = e.target.value;
    clearTimeout(cn.t);
    const box = e.target.closest('section');
    cn.t = setTimeout(async () => {
      await run();
      // В — только выпуски: выбранный день — первый с совпадением.
      if (V === 'vv') {
        const d = cn.res && (cn.res.rel || [])[0];
        if (d) chg.feedSel = d.day;
        return chgFeedPaint();
      }
      paintRes(box, box.id === 'v-chg');
    }, 150);
  }
  document.addEventListener('input', e => { if (e.target.id === 'cn-q') onInput(e); });
  document.addEventListener('keydown', e => {
    const q = $('#cn-q');
    if (e.key === '/' && q && q.offsetParent && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); q.focus(); }
    if (e.key === 'Escape' && e.target.id === 'cn-q') { e.target.value = ''; onInput(e); }
  });
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-cn-f],[data-cn-day],[data-cn-open],[data-cn-idea],[data-cn-idea-open],[data-cn-bug-open],[data-cn-onew]');
    if (!t) return;
    e.stopPropagation();
    const box = t.closest('section'), clear = () => { cn.q = ''; cn.res = null; const q = $('#cn-q'); if (q) q.value = ''; };
    if (t.dataset.cnF) { cn.f = t.dataset.cnF; return paintRes(box, box.id === 'v-chg'); }
    if (t.hasAttribute('data-cn-open')) { cn.open = true; t.outerHTML = qbtn(); return $('#cn-q').focus(); }
    if (t.dataset.cnDay) { clear(); chg.ftab = 'rel'; chg.feedSel = t.dataset.cnDay; return chgFeedPaint(true); }
    if (t.dataset.cnIdeaOpen) { clear(); chg.ftab = 'ideas'; ix.mode = ''; return ixBrandOpen(+t.dataset.cnIdeaOpen); }
    if (t.dataset.cnBugOpen) { clear(); chg.ftab = 'bugs'; bg.mode = ''; return bgBrandOpen(+t.dataset.cnBugOpen); }
    if (t.hasAttribute('data-cn-idea')) { clear(); chg.ftab = 'ideas'; ix.mode = 'new'; return ixBrandShow(false); }
    if (t.hasAttribute('data-cn-onew')) { cn.onew = !cn.onew; return chgPaint(); }
  }, true);

  // ── новая идея у бренда (решения Ника 03.12: п. 2 и файлы (б)) ─────────────
  // Одно место для вложений: скриншот и файл, кнопкой, вставкой ⌘V и перетаскиванием; «Похоже, это уже есть» —
  // под полем, когда в тексте 40 знаков и больше. ?files=1 — в кадре уже три вложения (скриншот, XLSX, TXT).
  const ATT = {
    shot: () => '<div class="ix-sc"><img src="/api/admin/v1/wl/ideas/files/1" alt="" width="600" height="360"><button type="button" class="ix-x" aria-label="Убрать скриншот" title="Убрать скриншот">' +
      icon('plus', 15) + '</button><textarea rows="2" maxlength="200" aria-label="Что на скриншоте" placeholder="Что на скриншоте">Выпуски: что уже есть по eSIM</textarea></div>',
    file: (name, meta) => '<div class="ix-file cn-files"><span class="lv">' + icon('chg', 18) + '</span><span><b translate="no">' + e2(name) + '</b><i>' + e2(meta) + '</i></span>' +
      '<button type="button" class="cn-fx" aria-label="Убрать файл" title="Убрать файл">' + icon('x', 15) + '</button></div>',
  };
  function attAdd(kind) {
    const f = $('#v-chgfeed .ix-new');
    if (!f) return false;
    const box = $('.ix-att', f);
    box.insertAdjacentHTML('beforeend', kind === 'shot' ? ATT.shot() : kind === 'xlsx' ? ATT.file('тарифы-esim-дубай.xlsx', 'XLSX · 48 КБ') : ATT.file('вопросы-поддержки-esim.txt', 'TXT · 3 КБ'));
    $('.ix-att > label em', f).textContent = $$('.ix-sc, .cn-files', box).length + ' из 10';
    return true;
  }
  window.cnAtt = attAdd;
  const LIKE = [
    ['chg', 'eSIM для Турции и ОАЭ', 'выпуск · 2 декабря'],
    ['chg', 'Остаток трафика eSIM — на главном', 'выпуск · 28 ноября'],
    ['spark', 'Продление пакета eSIM без новой покупки', 'ваша идея · на рассмотрении'],
  ];
  function likeSync(f) {
    const t = $('#ix-text', f), on = !!t && t.value.trim().length >= 40, was = $('.cn-like', f);
    if (on && !was) {
      $('.ix-nt', f).insertAdjacentHTML('afterend', '<div class="cn-like"><div class="cn-lh">' + icon('search', 15) + '<b>' + tr('Похоже, это уже есть или уже предложено') + '</b></div>' +
        LIKE.map(x => '<button type="button" class="cn-li">' + icon(x[0], 15) + '<span><b translate="no">' + e2(x[1]) + '</b><i>' + e2(tr(x[2])) + '</i></span>' + icon('chev', 15) + '</button>').join('') +
        '<small>' + tr('Если это не то — просто отправьте идею.') + '</small></div>');
    } else if (!on && was) was.remove();
  }
  document.addEventListener('input', e => { if (e.target.id === 'ix-text') likeSync(e.target.closest('.ix-new')); });
  window.cnLikeSync = () => { const f = $('#v-chgfeed .ix-new'); if (f) likeSync(f); };
  wrap('ixBrandPaint', () => {
    const f = $('#v-chgfeed .ix-new');
    if (!f || f.dataset.cn) return;
    f.dataset.cn = '1';
    const drop = $('.ix-drop', f);
    drop.classList.add('cn-drop');
    $('.ix-att > label', f).innerHTML = tr('Скриншоты и файлы') + '<em>0 из 10</em>';
    drop.innerHTML = icon('plus', 16) + '<span><b>' + tr('Добавить скриншот или файл') + '</b><i>' + tr('или вставьте ⌘V · перетащите сюда') + '</i><i>' +
      tr('Картинки, PDF, XLSX, DOCX, CSV, TXT, MD, JSON — до 10 МБ') + '</i></span>';
    if (FILES) ['shot', 'xlsx', 'txt'].forEach(attAdd);
    likeSync(f);
  });

  // ── у нас: «Записать идею» за бренд; «Файлы для установки» в карточке идеи (толкование а) ─────
  function ours() {
    const box = $('#v-chg');
    if (chg.tab !== 'ideas' || box.classList.contains('hidden')) return;
    const ibs = $('.cl-ibs', box);
    if (ibs && !$('[data-cn-onew]', ibs)) {
      ibs.insertAdjacentHTML('afterbegin', '<button type="button" class="edit' + (cn.onew ? ' on' : '') + '" data-cn-onew>' + icon('plus', 16) + tr('Записать идею') + '</button>');
    }
    if (cn.onew) {
      const card = $('.ix-card', box);
      if (card) card.outerHTML = onewHtml();
      chgBars(box);
    }
  }
  function onewHtml() {
    return '<div class="block ix-new cn-onew"><div class="ix-nh"><h2>' + tr('Идея со слов бренда') + '</h2><p>' +
      e2(tr('Бренд рассказал идею в чате или на звонке — запишите её здесь. Она появится у бренда в «Идеях» с пометкой «записали с ваших слов», ответить нужно так же — за 3 дня.')) + '</p></div>' +
      '<div class="ix-ng"><div class="ix-nc"><div class="f"><label for="cn-br">' + tr('Бренд') + '</label><select id="cn-br"><option>APRIORI · aprioricard.com</option><option>alt.vu</option></select></div>' +
      '<div class="f ix-nt"><label for="cn-it">' + tr('Идея') + '</label><textarea id="cn-it" rows="8" maxlength="8000" translate="no">' +
      'Со звонка 3 декабря: клиенты в поездке хотят видеть, на сколько дней хватит оставшегося трафика eSIM, — сейчас видят только гигабайты.\n\nПросят показывать «хватит примерно на 4 дня» рядом с остатком.</textarea></div></div>' +
      '<div class="ix-att"><label>Скриншоты<em>0 из 10</em></label><button type="button" class="ix-drop cn-drop">' + icon('plus', 16) + '<span><b>Добавить скриншот</b><i>' +
      tr('или вставьте ⌘V · перетащите сюда') + '</i></span></button></div></div>' +
      '<div class="ix-acts"><button type="button" class="btn go">' + tr('Записать идею') + '</button><small><span>' + tr('Бренд получит уведомление, как о нашем ответе') + '</span></small></div></div>';
  }

  window.ixOursCardHtml = (f => function (c) {
    const h = f.apply(this, arguments);
    if (!c || c.idea.state !== 'taken') return h;
    const at = h.indexOf('<div class="cl-area"><span class="lv">', h.indexOf('Наш ответ'));
    const block = '<div class="cn-inst">' + ixArea('chg', tr('Файлы для установки'), tr('видите только вы')) + '<div class="ix-body"><p>' +
      e2(tr('Патч и описание от разработчика — скачать и поставить. Бренд их не видит.')) + '</p>' +
      fileRow('povtor-perevoda.patch', 'PATCH · 38 КБ · 3 декабря, 10:12', 'Скачать', 'down') +
      fileRow('povtor-perevoda.md', 'описание · 4 КБ · 3 декабря, 10:12', 'Открыть', 'ext') +
      '<div class="ix-file ix-nofile"><span class="lv">' + icon('plus', 18) + '</span><span><b>' + tr('Добавить файлы') + '</b><i>' + tr('.patch, .md, .zip — до 20 МБ') + '</i></span>' +
      '<button type="button" class="edit">' + tr('Приложить') + '</button></div></div></div>';
    return at > 0 ? h.slice(0, at) + block + h.slice(at) : h;
  })(window.ixOursCardHtml);
  function fileRow(name, meta, act, ic) {
    return '<div class="ix-file"><span class="lv">' + icon('chg', 18) + '</span><span><b translate="no">' + e2(name) + '</b><i>' + e2(tr(meta)) + '</i></span>' +
      '<a class="edit" href="#" rel="noopener">' + icon(ic, 15) + tr(act) + '</a></div>';
  }
})();
