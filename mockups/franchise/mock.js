// Менеджер франшизы — кадры макета. ?f=<кадр>&w=1440|1024&dark=1&en=1
(function(){
const q=new URLSearchParams(location.search), F=q.get('f')||'list-a', EN=q.get('en')==='1';
document.documentElement.classList.toggle('dark',q.get('dark')==='1');
document.body.classList.toggle('w1024',(q.get('w')||'1440')==='1024');

const D={ // рус → англ
'Сводка':'Overview','Клиенты':'Clients','Транзакции':'Transactions','Воронка':'Funnel','Маркетинг':'Marketing','Команда':'Team','Финансы':'Finance','Что нового':"What's new",
'админка · владелец':'admin · owner','кабинет · владелец бренда':'cabinet · brand owner',
'брендов':'brands','Выводы брендов':'Brand payouts','Терминалы СБП':'SBP terminals','Новый бренд':'New brand','Выбрать все':'Select all',
'Бренд':'Brand','Домен':'Domain','Менеджер':'Manager','Карты':'Cards','Доход':'Revenue','Готовность':'Readiness','Сайт':'Site',
'выложен':'live','текущая версия':'current version','из':'of','не назначен':'not assigned','Не назначен':'Not assigned','Версия кошелька — 01.12, 18:40':'Wallet version — 01.12, 18:40',
'Менеджер · все':'Manager · all','Выбрано':'Selected','Назначить менеджера':'Assign manager','Собрать заново':'Rebuild','Снять выбор':'Clear',
'Все менеджеры':'All managers','Мои бренды':'My brands','Без менеджера':'No manager',
'Все бренды':'All brands','изменения сохраняются сразу':'changes save instantly','Интеграция':'Integration','Оформление':'Design','Продукт':'Product','Партнёрка':'Affiliates','Проверка личности':'ID check','Каналы':'Channels','Запуск':'Launch',
'без этих полей бренда нет':'required to create a brand','Код бренда':'Brand code','Название':'Name','Юридическое лицо':'Legal entity','Как называть продукт':'Product name','Кошелёк':'Wallet',
'Латиница и цифры. Задаётся один раз — по нему бренд опознаётся во всех базах, менять его нельзя.':'Latin letters and digits. Set once — it identifies the brand in every database and can’t be changed.',
'Как увидят клиенты: в шапке, письмах и боте.':'What clients see in the header, emails and bot.',
'Без https и слешей. На нём поднимутся сайт, почта и сертификат.':'No https or slashes. Site, mail and certificate run on it.',
'Менеджер франшизы':'Franchise manager','Выберите сотрудника':'Choose a team member',
'Наш сотрудник, который ведёт бренд. Список — из «Команды»: роли «Владелец» и «Аккаунт-менеджер».':'Our team member who runs this brand. The list comes from Team: Owner and Account manager roles.',
'Смена сохраняется сразу и пишется в журнал бренда.':'Changes save instantly and are logged in the brand journal.',
'сохранено':'saved','Изменить':'Edit','Убрать':'Remove','Найти по имени или почте':'Search by name or email',
'Аккаунт-менеджер':'Account manager','Владелец':'Owner','бренд':'brand','бренда':'brands','ведёт':'runs','Сейчас ведёт':'Currently runs',
'Добавить в «Команду»':'Add to Team','только владельцы alt.vu':'alt.vu owners only','пока без брендов':'no brands yet',
'Без менеджера':'No manager','Документы':'Documents','Дальше':'Next','документы ATLAS PAY LIMITED':'ATLAS PAY LIMITED documents',
'Пользовательское соглашение':'User agreement','Политика конфиденциальности':'Privacy policy',
'Сотрудники':'Team members','Добавить сотрудника':'Add team member','не может войти':'can’t sign in',
'Имя и почта':'Name and email','Роль':'Role','Вход':'Sign-in','Ведёт брендов':'Brands','ключ':'key','ключ есть':'key set','ключа нет — войти не сможет, пока не привяжет':'no key — can’t sign in until they add one',
'Ещё ключ':'Add key','Ссылка на ключ':'Key link','Отключённые':'Disabled','Аналитик':'Analyst','Маркетолог':'Marketer','Админ':'Admin','Поддержка':'Support','Офис и склады':'Office & warehouses','Оператор':'Operator',
'Роли':'Roles','Новая роль':'New role','Людей':'People','WL':'WL','просмотр':'view','поиск':'search',
'все разделы, «WL» и «Команда»':'all sections, WL and Team','встроенная · ведёт бренды: «Сводка» и «WL» — только просмотр':'built-in · runs brands: Overview and WL, view only',
'встроенная · поиск, проверка пополнений, агенты':'built-in · search, deposit checks, agents','встроенная · поиск и ответы клиентам':'built-in · search and client replies',
'встроенная · только «Пластик», заводятся в «Пластике»':'built-in · Plastic only','встроенная · только заводит клиентов':'built-in · onboards clients only',
'Включённый раздел виден в меню, и в нём можно работать. Только у владельцев: «WL», «Команда», кошельки, откат выкатки. «Аккаунт-менеджер» видит бренды, но не меняет их.':'An enabled section is visible and usable. Owners only: WL, Team, wallets, rollback. Account manager sees brands but can’t change them.',
'Новый сотрудник':'New team member','письмо со входом уйдёт сразу':'sign-in email goes out at once','Имя':'Name','Почта':'Email',
'Как его увидят в брендах: в поле «Менеджер франшизы» и в списке «WL».':'How brands show them: in the Franchise manager field and the WL list.',
'Видит «Сводку» и «WL» без правки. Появится в списке менеджеров у каждого бренда.':'Sees Overview and WL without editing. Appears in every brand’s manager list.',
'Ключ':'Key','Отмена':'Cancel','Сохранить':'Save','Добавление — касанием вашего ключа.':'Adding needs a touch of your key.',
'Сотрудник':'Team member','Отключить':'Disable','Отключаем сотрудника':'Disabling a team member','Отключить и передать':'Disable and hand over',
'Илья ведёт':'Ilya runs','Без менеджера бренд останется с пометкой «не назначен» в списке «WL».':'Without a manager the brand shows “not assigned” in the WL list.',
'Кому передать':'Hand over to','Отключённый выходит сразу: сессии гаснут, ключ перестаёт открывать админку. Запись остаётся — в журнале и в «Отключённых».':'A disabled member is signed out at once; the key stops working. The record stays in the journal and under Disabled.',
'Менеджер alt.vu':'Your alt.vu manager','по договору, запуску и тарифам':'contract, launch and pricing','Написать':'Write',
'Суперадмин':'Super admin','клиентов':'clients','Нажмите на бренд — откроется карточка':'Click a brand to open it','Менеджер клиентов':'Client manager',
};
const t=s=>EN&&D[s]!==undefined?D[s]:s;
const plB=n=>EN?(n===1?'brand':'brands'):(n%10===1&&n%100!==11?'бренд':(n%10>=2&&n%10<=4&&(n%100<10||n%100>=20)?'бренда':'брендов'));

const P={grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.3-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.8c2 .7 3.2 2.4 3.5 5.2"/>',
swap:'<path d="M4 8h15l-4-4M20 16H5l4 4"/>',funnel:'<path d="M3 4h18l-7 8.5V20l-4-2v-5.5z"/>',chart:'<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>',
box:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M8 4v5"/>',team:'<circle cx="12" cy="8" r="3.5"/><path d="M5 20c.7-3.7 3.5-5.7 7-5.7s6.3 2 7 5.7"/>',
shield:'<path d="M12 3l8 3v6c0 4.5-3.4 7.9-8 9-4.6-1.1-8-4.5-8-9V6z"/>',dollar:'<path d="M12 3v18M16.5 7.5C16 6 14.3 5 12 5c-2.7 0-4.5 1.3-4.5 3.3 0 4.6 9.2 2.5 9.2 7.2 0 2-1.9 3.5-4.7 3.5-2.4 0-4.2-1-4.8-2.7"/>',
file:'<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',refresh:'<path d="M20 12a8 8 0 1 1-2.3-5.7L20 8.6M20 3.5v5.1h-5.1"/>',
out:'<path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4M15 8l-4 4 4 4M11 12h10"/>',check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',down:'<path d="M6 9l6 6 6-6"/>',left:'<path d="M15 6l-6 6 6 6"/>',right:'<path d="M9 6l6 6-6 6"/>',
pen:'<path d="M4 20l1-4L16 5l3 3L8 19z"/>',plus:'<path d="M12 5v14M5 12h14"/>',img:'<rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5L5 20"/>',
search:'<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',warn:'<path d="M12 8v5M12 16.5v.5"/>',mail:'<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M4 7l8 6 8-6"/>',
doc:'<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>'};
const I=(n,c='')=>`<svg class="i ${c}" viewBox="0 0 24 24">${P[n]}</svg>`;

// люди — выдуманные (кроме владельцев, они как на листах 13.11)
const ST=[
 {nm:'Ник',em:'nick@alt.vu',ro:'Владелец',br:0,own:1},
 {nm:'Соня',em:'sonya@alt.vu',ro:'Владелец',br:0,own:1},
 {nm:'Анна Королёва',ini:'АК',en:'Anna Koroleva',em:'a.koroleva@alt.vu',ro:'Аккаунт-менеджер',br:2},
 {nm:'Илья Седов',ini:'ИС',en:'Ilya Sedov',em:'i.sedov@alt.vu',ro:'Аккаунт-менеджер',br:1},
 {nm:'Алексей Марков',en:'Alexey Markov',em:'a.markov@alt.vu',ro:'Аналитик'},
 {nm:'',em:'e.kim@alt.vu',ro:'Маркетолог',nokey:1},
 {nm:'Дмитрий Петров',en:'Dmitry Petrov',em:'d.petrov@alt.vu',ro:'Админ'},
 {nm:'',em:'help@alt.vu',ro:'Поддержка'},
 {nm:'',em:'office@alt.vu',ro:'Офис и склады'},
 {nm:'',em:'ops@alt.vu',ro:'Оператор'},
];
const NM=p=>EN?(p.en||({'Ник':'Nick','Соня':'Sonya'})[p.nm]||p.nm):p.nm;
const INI=p=>{const n=NM(p);if(!n)return p.em[0].toUpperCase();const w=n.split(' ');return (w[0][0]+(w[1]?w[1][0]:'')).toUpperCase()};
const ANNA=ST[2], ILYA=ST[3], NICK=ST[0], SONYA=ST[1];
const BR=[
 {nm:'alt.vu',code:'alt',dom:'alt.vu',cl:'4 812',ca:'1 906',inc:'0.00 $',r:[1,1],alt:1,mg:null},
 {nm:'mts',code:'mts',dom:'mtscard.com',cl:'2 140',ca:'1 310',inc:'48 750 $',r:[9,9],mg:ANNA},
 {nm:'APRIORI',code:'apriori',dom:'aprioricard.com',cl:'860',ca:'512',inc:'19 300 $',r:[9,9],mg:ILYA},
 {nm:'МПО',en:'MPO',code:'mpocard',dom:'mpocard.com',cl:'312',ca:'190',inc:'4 120 $',r:[9,9],mg:ANNA},
 {nm:'Atlant',code:'atlant',dom:'atlant.club',cl:'41',ca:'22',inc:'98.00 $',r:[7,9],mg:false},
];
const nb=n=>`${n} ${plB(n)}`;

function header(cab){
 if(cab){
  const tabs=['Сводка','Клиенты','Транзакции','Финансы','Маркетинг','Команда','Что нового'];
  return `<div class="hd-glow"></div><div class="hd"><div class="logo"><span class="mk" style="background:#ff5a1f;color:#fff">A</span><div><b>APRIORI</b><small>${t('кабинет · владелец бренда')}</small></div></div>
  <nav class="tabs">${tabs.map(x=>`<a class="${x==='Команда'?'on':''}">${t(x)}</a>`).join('')}</nav>
  <div class="hd-ic"><span>${I('file')}</span><span>${EN?'EN':'RU'}</span><span>${I('out')}</span></div></div>`;
 }
 const tabs=[['Сводка','grid'],['Клиенты','users'],['Транзакции','swap'],['Воронка','funnel'],['Маркетинг','chart'],['WL','box'],['Команда','team']];
 const on=F.startsWith('komanda')?'Команда':'WL';
 return `<div class="hd-glow"></div><div class="hd"><div class="logo"><span class="mk">A</span><div><b>alt.vu</b><small>${t('админка · владелец')}</small></div></div>
 <nav class="tabs">${tabs.map(([x,i])=>`<a class="${x===on?'on':''}">${I(i)}${t(x)}</a>`).join('')}</nav>
 <div class="hd-ic"><span>${I('shield')}</span><span>${I('dollar')}</span><span>${I('file')}</span><span>${I('refresh')}</span><span>${EN?'EN':'RU'}</span><span>${I('out')}</span></div></div>`;
}

const person=(p,sub)=>p?`<span class="pp"><span class="av">${INI(p)}</span><span><span class="nm">${NM(p)}</span>${sub?`<span class="em">${sub}</span>`:''}</span></span>`:'';

/* ---------- список «WL» ---------- */
function list(v){
 const sel=v==='b'?['APRIORI','Atlant']:[];
 const rows=BR.map(b=>{
  const mg=b.mg===null?'<span class="mut">—</span>':b.mg===false?`<span class="pp none"><span class="av">${I('team')}</span><span class="nm">${t('не назначен')}</span></span>`:person(b.mg);
  const s=sel.includes(b.nm);
  return `<tr class="${s?'sel':''}"><td style="width:36px"><span class="cb ${b.alt?'dis':s?'on':''}">${s?I('check'):''}</span></td>
  <td><span class="brand"><span class="bm ${b.alt?'alt':''}">${b.alt?'A':I('img')}</span><span><span class="b5">${EN&&b.en?b.en:b.nm}</span><span class="sub">${b.code}</span></span></span></td>
  <td class="r b5">${b.dom}</td><td>${mg}</td>
  <td class="r b5 num">${b.cl}</td><td class="r b5 num">${b.ca}</td><td class="r b5 num">${b.inc}</td>
  <td><span class="bar"><i style="width:${b.r[0]/b.r[1]*100}%"></i></span><span class="mut num">${b.r[0]} ${t('из')} ${b.r[1]}</span></td>
  <td class="r"><span class="b5"><span class="dot"></span>${t('выложен')} 18:40</span><span class="sub">${t('текущая версия')}</span></td></tr>`;}).join('');
 const filt=v==='b'||v==='bf'?`<span class="chip">${I('team')}${t('Менеджер · все')}${I('down')}</span>`:'';
 const fdd=v==='bf'?`<div class="mf-dd" style="top:40px;left:96px;width:300px">
   <div class="it on"><span class="t"><b>${t('Все менеджеры')}</b></span>${I('check','ck')}</div>
   <div class="sep"></div>
   ${[ANNA,ILYA,NICK].map(p=>`<div class="it"><span class="av">${INI(p)}</span><span class="t"><b>${NM(p)}</b><small>${t(p.ro)}</small></span><span class="n num">${p.br}</span></div>`).join('')}
   <div class="sep"></div><div class="it"><span class="av">${I('team')}</span><span class="t"><b>${t('Без менеджера')}</b></span><span class="n num">1</span></div></div>`:'';
 return `${header()}<div class="pg ${v==='b'?'has-bulk':''}">
 <div class="top"><span class="h1">WL<small>${BR.length} ${t('брендов')}</small></span><span class="sp"></span>
  <span class="btn out">${I('dollar')}${t('Выводы брендов')} <span class="cnt">2</span></span><span class="btn out">${I('swap')}${t('Терминалы СБП')}</span><span class="btn go">${I('plus')}${t('Новый бренд')}</span></div>
 <div class="top" style="margin-bottom:12px;position:relative"><span class="chip">${t('Выбрать все')} <span class="mut">4</span></span>${filt}${fdd}<span class="sp"></span><span class="hint" style="margin:0">${t('Версия кошелька — 01.12, 18:40')}</span></div>
 <div class="block"><table class="tbl"><thead><tr><th><span class="cb"></span></th><th>${t('Бренд')}</th><th class="r">${t('Домен')}</th><th>${t('Менеджер')}</th><th class="r">${t('Клиенты')}</th><th class="r">${t('Карты')}</th><th class="r">${t('Доход')}</th><th>${t('Готовность')}</th><th class="r">${t('Сайт')}</th></tr></thead><tbody>${rows}</tbody></table></div>
 ${v==='b'?`<div class="mf-bulk"><span class="t">${t('Выбрано')} 2 <span>${t('из')} 4</span></span><span class="btn">${I('team')}${t('Назначить менеджера')}${I('down')}</span><span class="btn">${I('refresh')}${t('Собрать заново')}</span><span class="btn ghost">${I('x')}${t('Снять выбор')}</span></div>`:''}
 </div>`;
}

/* ---------- визард, шаг «Бренд» ---------- */
function wizard(st){
 const b=st==='empty'?BR[4]:BR[2];
 const steps=['Бренд','Оформление','Продукт','Маркетинг','Проверка личности','Каналы','Команда','Запуск'];
 let mv='';
 const hint=`<div class="hint">${t('Наш сотрудник, который ведёт бренд. Список — из «Команды»: роли «Владелец» и «Аккаунт-менеджер».')}</div>`;
 const item=(p,on,hov)=>`<div class="it ${on?'on':''} ${hov?'hov':''}"><span class="av">${INI(p)}</span><span class="t"><b>${NM(p)}</b><small>${p.em} · ${p.br?t('ведёт')+' '+nb(p.br):t('пока без брендов')}</small></span>${on?I('check','ck'):''}</div>`;
 if(st==='empty') mv=`<div class="in"><span class="av">${I('team')}</span><span class="ph">${t('Не назначен')}</span>${I('down','chev')}</div>${hint}`;
 if(st==='open') mv=`<div class="mf-wrap"><div class="in focus"><span class="av">${INI(ILYA)}</span>${NM(ILYA)}${I('down','chev')}</div>
   <div class="mf-dd"><div class="srch">${I('search')}${t('Найти по имени или почте')}</div>
   <div class="gh">${t('Аккаунт-менеджер')}</div>${item(ANNA,0,1)}${item(ILYA,1)}
   <div class="gh">${t('Владелец')}</div>${item(NICK)}${item(SONYA)}
   <div class="sep"></div><div class="none"><span class="av">${I('x')}</span>${t('Без менеджера')}</div>
   <div class="add">${I('plus')}${t('Добавить в «Команду»')}<small>${t('только владельцы alt.vu')}</small></div></div></div>
   <div style="height:388px"></div>`;
 if(st==='set') mv=`<div class="mf-line"><div class="in"><span class="av">${INI(ANNA)}</span>${NM(ANNA)}<span class="ph" style="margin-left:4px">· ${ANNA.em}</span>${I('down','chev')}</div><span class="chip ok">${I('check')}${t('сохранено')}</span></div>
   <div class="hint">${t('Смена сохраняется сразу и пишется в журнал бренда.')} ${t('Сейчас ведёт')} <b>${nb(ANNA.br+1)}</b>.</div>`;
 if(st==='b') mv=`<div class="mf-line">${person(ILYA,`${ILYA.em} · ${t('ведёт')} ${nb(1)}`)}<span class="sp"></span><span class="btn sm">${I('pen')}${t('Изменить')}</span></div>`;
 const kv=(k,v,h,mono)=>`<div class="row"><span class="k">${t(k)}</span><div class="v"><div class="in ${mono?'mono':''}">${v}${k.includes('лицо')||k.includes('продукт')?I('down','chev'):''}</div>${h?`<div class="hint">${h}</div>`:''}</div></div>`;
 return `${header()}<div class="pg">
 <div class="back">${I('left')}<b>${t('Все бренды')}</b><span>${t('изменения сохраняются сразу')}</span></div>
 <div class="h1">${EN&&b.en?b.en:b.nm}</div>
 <div class="steps">${steps.map((s,i)=>`<span class="${i===0?'on':''}">${i<(st==='empty'?6:9)?I('check'):''}${t(s)}</span>`).join('')}</div>
 <div class="block"><div class="block-h"><h3>${t('Бренд')}</h3><span class="sp"></span><span class="note">${t('без этих полей бренда нет')}</span></div>
 ${kv('Код бренда',b.code,t('Латиница и цифры. Задаётся один раз — по нему бренд опознаётся во всех базах, менять его нельзя.'),1)}
 ${kv('Название',EN&&b.en?b.en:b.nm,t('Как увидят клиенты: в шапке, письмах и боте.'))}
 ${kv('Домен',b.dom,t('Без https и слешей. На нём поднимутся сайт, почта и сертификат.'))}
 ${kv('Юридическое лицо','ATLAS PAY LIMITED')}
 ${kv('Как называть продукт',t('Кошелёк'))}
 <div class="row" style="${st==='b'?'':'align-items:flex-start'}"><span class="k" style="${st==='b'?'':'padding-top:10px'}">${t('Менеджер франшизы')}</span><div class="v">${mv}</div></div>
 </div>
 ${st==='open'?'':`<div class="block"><div class="block-h"><h3>${t('Документы')}</h3><span class="sp"></span><span class="chip ok">${I('check')}${t('документы ATLAS PAY LIMITED')}</span></div>
 <div class="row"><span class="k">${t('Пользовательское соглашение')}</span><div class="v"><div class="in">${I('doc')}${t('Пользовательское соглашение')}</div></div></div></div>
 <div class="foot"><span class="btn go">${t('Дальше')}</span></div>`}
 </div>`;
}

/* ---------- «Команда» alt.vu ---------- */
function pop(p){const bs=BR.filter(b=>b.mg===p);
 return `<div class="mf-pop"><div class="gh">${NM(p)} ${t('ведёт')} ${nb(bs.length)}</div>${bs.map(b=>`<div class="it"><span class="bm">${I('img')}</span><span class="t"><b>${EN&&b.en?b.en:b.nm}</b><small>${b.dom} · ${b.cl} ${t('клиентов')}</small></span>${I('right','go')}</div>`).join('')}<div class="ft">${t('Нажмите на бренд — откроется карточка')}</div></div>`;}
function staffRows(hl,hov){
 return ST.map(p=>{
  const ok=p.ro==='Владелец'||p.ro==='Аккаунт-менеджер';
  const sub=p.nokey?`<span class="sub warn">${t('ключа нет — войти не сможет, пока не привяжет')}</span>`:`<span class="sub">${p.nm?p.em+' · ':''}${t('ключ есть')}</span>`;
  return `<tr class="${hl&&p===hl?'sel':''}"><td><span class="pp"><span class="av">${INI(p)}</span><span><span class="b5">${NM(p)||p.em}</span>${sub}</span></span></td>
  <td class="${p.own?'mut':'b5'}">${t(p.ro)}</td><td class="mut">${t('ключ')}</td>
  <td class="num mf-brc">${ok?(p.br?`<span class="b5 mf-cnt ${hov===p?'on':''}">${nb(p.br)}</span>${hov===p?pop(p)+'<svg class="mf-cur" viewBox="0 0 22 30"><path d="M3 2v22l5.6-5.2 3.6 8.4 3.4-1.5-3.6-8.2H19z" fill="#111" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>':''}`:'<span class="mut">—</span>'):''}</td>
  <td>${p.own?'':`<span class="act"><span>${p.nokey?t('Ссылка на ключ'):t('Ещё ключ')}</span><span>${I('pen')}${t('Изменить')}</span></span>`}</td></tr>`;}).join('');
}
function staffBlock(hl,cut){
 return `<div class="block"><div class="block-h"><h3>${t('Сотрудники')}</h3><span class="sp"></span><span class="chip warn">! 1 ${t('не может войти')}</span><span class="btn">${I('plus')}${t('Добавить сотрудника')}</span></div>
 <table class="tbl"><thead><tr><th>${t('Имя и почта')}</th><th>${t('Роль')}</th><th>${t('Вход')}</th><th>${t('Ведёт брендов')}</th><th></th></tr></thead><tbody>${cut?staffRows(hl).split('</tr>').slice(0,cut).join('</tr>')+'</tr>':staffRows(hl,HOV)}</tbody></table>
 ${cut?'':`<div class="row" style="min-height:48px"><span class="b5" style="font-weight:500">${t('Отключённые')} <span class="mut">1</span></span><span style="flex:1"></span>${I('down')}</div>`}</div>`;
}
function roles(){
 const cols=['Сводка','Клиенты','Транзакции','Воронка','Маркетинг','WL'];
 const R=[['Владелец','все разделы, «WL» и «Команда»',[1,1,1,1,1,1],2,0],
  ['Аккаунт-менеджер','встроенная · ведёт бренды: «Сводка» и «WL» — только просмотр',[1,0,0,0,0,'просмотр'],2,0,1],
  ['Админ','встроенная · поиск, проверка пополнений, агенты',[0,'поиск',0,0,0,0],1],
  ['Поддержка','встроенная · поиск и ответы клиентам',[0,'поиск',0,0,0,0],1],
  ['Офис и склады','встроенная · только «Пластик», заводятся в «Пластике»',[0,0,0,0,0,0],1],
  ['Аналитик','',[1,0,1,0,1,0],1,1],['Маркетолог','',[0,0,0,1,1,0],1,1]];
 const cell=x=>x===1?I('check'):x===0?'<span class="mut">—</span>':`<span class="mut">${t(x)}</span>`;
 return `<div class="block"><div class="block-h"><h3>${t('Роли')}</h3><span class="sp"></span><span class="btn">${I('plus')}${t('Новая роль')}</span></div>
 <table class="tbl"><thead><tr><th>${t('Роль')}</th>${cols.map(c=>`<th class="c">${t(c)}</th>`).join('')}<th class="c">${t('Людей')}</th><th></th></tr></thead><tbody>
 ${R.map(([n,d,c,k,ed,nw])=>`<tr class="${nw?'sel':''}"><td><span class="b5">${t(n)}</span>${d?`<span class="sub">${t(d)}</span>`:''}</td>${c.map(x=>`<td class="c">${cell(x)}</td>`).join('')}<td class="c num">${k}</td><td>${ed?`<span class="act"><span>${I('pen')}${t('Изменить')}</span></span>`:''}</td></tr>`).join('')}
 </tbody></table><div class="hint" style="padding:12px 20px 16px;margin:0;border-top:1px solid var(--n150)">${t('Включённый раздел виден в меню, и в нём можно работать. Только у владельцев: «WL», «Команда», кошельки, откат выкатки. «Аккаунт-менеджер» видит бренды, но не меняет их.')}</div></div>`;
}
let HOV=null;
function komanda(st){ HOV=st==='hover'?ANNA:null; if(st==='hover')st='list';
 let top='';
 const fr=(k,v,h)=>`<div class="row"><span class="k">${t(k)}</span><div class="v">${v}${h?`<div class="hint">${h}</div>`:''}</div></div>`;
 if(st==='add') top=`<div class="block frm"><div class="block-h"><h3>${t('Новый сотрудник')}</h3><span class="sp"></span><span class="note">${t('письмо со входом уйдёт сразу')}</span></div>
  ${fr('Имя',`<div class="in focus">${EN?'Maria Lebedeva':'Мария Лебедева'}</div>`,t('Как его увидят в брендах: в поле «Менеджер франшизы» и в списке «WL».'))}
  ${fr('Почта',`<div class="in">m.lebedeva@alt.vu</div>`)}
  ${fr('Роль',`<div class="in">${t('Аккаунт-менеджер')}${I('down','chev')}</div>`,t('Видит «Сводку» и «WL» без правки. Появится в списке менеджеров у каждого бренда.'))}
  ${fr('Вход',`<span class="seg"><span class="on">${t('Ключ')}</span></span>`)}
  <div class="frm-f"><span class="note">${t('Добавление — касанием вашего ключа.')}</span><span class="sp"></span><span class="btn ghost">${t('Отмена')}</span><span class="btn go">${t('Добавить сотрудника')}</span></div></div>`;
 if(st==='off') top=`<div class="block frm"><div class="block-h"><h3>${t('Сотрудник')}</h3><span class="sp"></span><span class="note">${ILYA.em}</span></div>
  ${fr('Имя',`<div class="in">${NM(ILYA)}</div>`)}
  ${fr('Роль',`<div class="in">${t('Аккаунт-менеджер')}${I('down','chev')}</div>`)}
  <div class="mf-pass" style="margin-top:4px"><p class="mf-pt">${t('Отключаем сотрудника')}</p><p>${EN?'Ilya runs <b>1 brand</b>. Choose who takes it over — otherwise the brand shows “not assigned” in the WL list.':'Илья ведёт <b>1 бренд</b>. Выберите, кому его передать, — иначе у бренда в списке «WL» будет «не назначен».'}</p>
   <div class="brs"><span class="chip"><span class="bm" style="width:18px;height:18px">${I('img')}</span>APRIORI</span></div>
   <div class="ln"><span class="k">${t('Кому передать')}</span><div class="in"><span class="av">${INI(ANNA)}</span>${NM(ANNA)}<span class="ph" style="margin-left:4px">· ${t('ведёт')} ${nb(ANNA.br)}</span>${I('down','chev')}</div></div></div>
  <div class="frm-f"><span class="note" style="max-width:560px">${t('Отключённый выходит сразу: сессии гаснут, ключ перестаёт открывать админку. Запись остаётся — в журнале и в «Отключённых».')}</span><span class="sp"></span><span class="btn ghost">${t('Отмена')}</span><span class="btn go">${t('Отключить и передать')}</span></div></div>`;
 return `${header()}<div class="pg"><div class="top"><span class="h1">${t('Команда')}</span></div>${top}${staffBlock(HOV||(st==='off'?ILYA:null),st==='list'?0:st==='add'?5:5)}${st==='list'?roles():''}</div>`;
}

/* ---------- кабинет бренда: контакт менеджера ---------- */
function cab(){
 const rows=[['admin@aprioricard.com','Суперадмин','ключ'],['o.belova@aprioricard.com','Суперадмин','Telegram'],['k.lebedeva@aprioricard.com','Менеджер клиентов','ключ']];
 return `${header(1)}<div class="pg"><div class="top"><span class="h1">${t('Команда')}</span></div>
 <div class="block"><div class="row" style="border-top:0;min-height:72px"><div class="mf-contact"><span class="av lg">${INI(ILYA)}</span><div class="t"><b>${NM(ILYA)}</b><small>${t('Менеджер alt.vu')} — ${t('по договору, запуску и тарифам')}</small></div></div><span style="flex:1"></span><span class="mut" style="color:var(--n500)">${ILYA.em}</span><span class="btn sm">${I('mail')}${t('Написать')}</span></div></div>
 <div class="block"><div class="block-h"><h3>${t('Сотрудники')}</h3><span class="sp"></span><span class="btn">${I('plus')}${t('Добавить сотрудника')}</span></div>
 <table class="tbl"><thead><tr><th>${t('Почта')}</th><th>${t('Роль')}</th><th>${t('Вход')}</th><th></th></tr></thead><tbody>
 ${rows.map(([e,r,v],i)=>`<tr><td><span class="b5">${e}</span><span class="sub">${t('ключ есть')}</span></td><td class="${i<2?'mut':'b5'}">${t(r)}</td><td class="mut">${v==='ключ'?t('ключ'):v}</td><td>${i<2?'':`<span class="act"><span>${t('Ещё ключ')}</span><span>${I('pen')}${t('Изменить')}</span></span>`}</td></tr>`).join('')}
 </tbody></table></div></div>`;
}

const R={'list-a':()=>list('a'),'list-b':()=>list('b'),'list-bf':()=>list('bf'),
 'br-empty':()=>wizard('empty'),'br-open':()=>wizard('open'),'br-set':()=>wizard('set'),'br-b':()=>wizard('b'),
 'komanda':()=>komanda('list'),'komanda-add':()=>komanda('add'),'komanda-off':()=>komanda('off'),'komanda-hover':()=>komanda('hover'),'cab':cab};
document.getElementById('app').innerHTML=R[F]();
document.documentElement.lang=EN?'en':'ru';
})();
