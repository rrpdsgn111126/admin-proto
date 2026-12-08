// «Воронка» — где и сколько клиентов теряем. Кадры: ?f=a|a-open|b|c|d&w=1440|1024&dark=1&en=1
(function(){
const q=new URLSearchParams(location.search),F=q.get('f')||'a',EN=q.get('en')==='1';
document.documentElement.classList.toggle('dark',q.get('dark')==='1');
document.body.classList.toggle('w1024',(q.get('w')||'1440')==='1024');
const D={'Сводка':'Overview','Клиенты':'Clients','Транзакции':'Transactions','Воронка':'Funnel','Маркетинг':'Marketing','Команда':'Team','админка · владелец':'admin · owner',
'Бренд':'Brand','7 дней':'7 days','30 дней':'30 days','90 дней':'90 days','Источник':'Source','все':'all','Обзор':'Overview','Касания':'Touches','Баннер на главной':'Home banner','Правила':'Rules','История':'History',
'Путь клиента':'Client path','Люди':'People','Проценты':'Percent',
'Нажали «Старт»':'Pressed “Start”','Оставили номер':'Shared phone','Начали проверку':'Started ID check','Прошли проверку':'Passed ID check','Пополнили счёт':'Topped up','Выпустили карту':'Issued a card','Первая покупка':'First purchase','Вторая покупка':'Second purchase',
'Telegram-бот или сайт':'Telegram bot or website','регистрация в кошельке':'wallet sign-up','документ и селфи':'document and selfie','решение проверки':'check decision','СБП, USDT, USDC':'SBP, USDT, USDC','любой тип':'any type','картой':'by card','за 30 дней после первой':'within 30 days of the first',
'не оставили номер':'didn’t share phone','не начали проверку':'didn’t start the check','не прошли проверку':'didn’t pass the check','не пополнили':'didn’t top up','не выпустили карту':'didn’t issue a card','не купили':'didn’t buy','не купили второй раз':'no second purchase',
'застряли':'stuck','ушли':'left','ещё в сроке':'still in time','больше всего людей':'most people','больше всего в %':'highest %','п. п.':'pp','как было':'as before','Открыть':'Open',
'дошли':'reached','застряли дольше срока шага':'stuck past the step deadline','ушли: заблокировали бота, отказ, удалили аккаунт':'left: blocked the bot, rejected, deleted account','ещё в сроке — потерей не считаем':'still in time — not counted as lost',
'Теряем = застряли + ушли. «Ещё в сроке» потерей не считаем. Проценты — от предыдущего шага, справа — от нажавших «Старт». Любое число открывает список людей.':'Lost = stuck + left. “Still in time” is not counted. Percent is from the previous step; on the right — from “Start”. Any number opens the list of people.',
};
const t=s=>EN&&D[s]!==undefined?D[s]:s;
const P={grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.3-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.8c2 .7 3.2 2.4 3.5 5.2"/>',swap:'<path d="M4 8h15l-4-4M20 16H5l4 4"/>',funnel:'<path d="M3 4h18l-7 8.5V20l-4-2v-5.5z"/>',chart:'<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>',
team:'<circle cx="12" cy="8" r="3.5"/><path d="M5 20c.7-3.7 3.5-5.7 7-5.7s6.3 2 7 5.7"/>',shield:'<path d="M12 3l8 3v6c0 4.5-3.4 7.9-8 9-4.6-1.1-8-4.5-8-9V6z"/>',dollar:'<path d="M12 3v18M16.5 7.5C16 6 14.3 5 12 5c-2.7 0-4.5 1.3-4.5 3.3 0 4.6 9.2 2.5 9.2 7.2 0 2-1.9 3.5-4.7 3.5-2.4 0-4.2-1-4.8-2.7"/>',
file:'<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',refresh:'<path d="M20 12a8 8 0 1 1-2.3-5.7L20 8.6M20 3.5v5.1h-5.1"/>',out:'<path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4M15 8l-4 4 4 4M11 12h10"/>',
down:'<path d="M6 9l6 6 6-6"/>',up:'<path d="M18 15l-6-6-6 6"/>',right:'<path d="M9 6l6 6-6 6"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.5"/>',msg:'<path d="M4 5h16v11H8l-4 4z"/>'};
const I=(n,c='')=>`<svg class="i ${c}" viewBox="0 0 24 24">${P[n]}</svg>`;
const nf=n=>EN?n.toLocaleString('en-US'):String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' ');
const pp=v=>`${v} %`;

// одна когорта: нажали «Старт» 07.11–06.12; потери = застряли + ушли; «ещё в сроке» — не потеря; tr — изменение потерь к прошлым 30 дням, п. п. (+ хуже)
const S=[
 {nm:'Нажали «Старт»',sub:'Telegram-бот или сайт',n:312},
 {nm:'Оставили номер',sub:'регистрация в кошельке',n:222,why:'не оставили номер',w:6,s:70,g:14,tr:3},
 {nm:'Начали проверку',sub:'документ и селфи',n:168,why:'не начали проверку',w:10,s:38,g:6,tr:-2},
 {nm:'Прошли проверку',sub:'решение проверки',n:136,why:'не прошли проверку',w:15,s:14,g:3,tr:-1},
 {nm:'Пополнили счёт',sub:'СБП, USDT, USDC',n:88,why:'не пополнили',w:6,s:37,g:5,tr:6},
 {nm:'Выпустили карту',sub:'любой тип',n:79,why:'не выпустили карту',w:2,s:6,g:1,tr:0},
 {nm:'Первая покупка',sub:'картой',n:52,why:'не купили',w:11,s:14,g:2,tr:-4},
 {nm:'Вторая покупка',sub:'за 30 дней после первой',n:31,why:'не купили второй раз',w:15,s:6,g:0,tr:1},
];
S.forEach((x,i)=>{if(i){x.prev=S[i-1].n;x.lost=x.s+x.g;x.lp=Math.round(x.lost/x.prev*100);}});
const L=S.slice(1);
const maxP=L.reduce((a,b)=>b.lost>a.lost?b:a), maxR=L.reduce((a,b)=>b.lp>a.lp?b:a);
const trend=v=>v>0?`<span class="vf-trend bad">▲ ${EN?'worse by':'хуже на'} ${v} ${t('п. п.')}</span>`:v<0?`<span class="vf-trend good">▼ ${EN?'better by':'лучше на'} ${-v} ${t('п. п.')}</span>`:`<span class="vf-trend eq">${t('как было')}</span>`;

function header(){
 const tabs=[['Сводка','grid'],['Клиенты','users'],['Транзакции','swap'],['Воронка','funnel'],['Маркетинг','chart'],['Команда','team']];
 return `<div class="hd-glow"></div><div class="hd"><div class="logo"><span class="mk">A</span><div><b>alt.vu</b><small>${t('админка · владелец')}</small></div></div>
 <nav class="tabs">${tabs.map(([x,i])=>`<a class="${x==='Воронка'?'on':''}">${I(i)}${t(x)}</a>`).join('')}</nav>
 <div class="hd-ic"><span>${I('shield')}</span><span>${I('dollar')}</span><span>${I('file')}</span><span>${I('refresh')}</span><span>${EN?'EN':'RU'}</span><span>${I('out')}</span></div></div>`;
}
function top(){
 return `<div class="vf-top"><span class="h1">${t('Воронка')}</span><span class="vf-sel">${t('Бренд')} <b>alt.vu</b>${I('down')}</span>
  <span class="seg"><span>${t('7 дней')}</span><span class="on">${t('30 дней')}</span><span>${t('90 дней')}</span></span>
  <span class="vf-sel">${t('Источник')} <b>${t('все')}</b>${I('down')}</span></div>
 <div class="vf-meta">${EN?'Clients who pressed “Start” <b>07.11–06.12</b> · <b>312</b> people · recalculated at 10:40 · compared with the previous 30 days':'Клиенты, нажавшие «Старт» <b>07.11–06.12</b> · <b>312</b> человек · пересчёт в 10:40 · сравнение с прошлыми 30 днями'}</div>
 <div class="vf-tabs">${['Обзор','Касания','Баннер на главной','Правила','История'].map((x,i)=>`<span class="${i===0?'on':''}">${t(x)}</span>`).join('')}</div>`;
}
const lead=()=>`<div class="vf-lead">${EN?`Of <b>312</b> who pressed “Start”, <b>52</b> made a first purchase — <b>17 %</b>. Most people are lost before the phone number (<b>84</b>), the highest share — between the ID check and the top-up (<b>31 %</b>).`:`Из <b>312</b> нажавших «Старт» до первой покупки дошли <b>52 — 17 %</b>. Больше всего людей теряем до номера телефона (<b>84</b>), больше всего в процентах — между проверкой и пополнением (<b>31 %</b>).`}</div>`;
const mix=x=>{const tot=x.s+x.g+x.w;return `<span class="vf-mix"><i class="s" style="width:${x.s/tot*100}%"></i><i class="g" style="width:${x.g/tot*100}%"></i><i class="w" style="width:${x.w/tot*100}%"></i></span>`;};
const legend=()=>`<div class="vf-legend"><span><i style="background:var(--vf-fill)"></i>${t('дошли')}</span><span><i style="background:var(--vf-stuck)"></i>${t('застряли дольше срока шага')}</span><span><i style="background:var(--vf-gone)"></i>${t('ушли: заблокировали бота, отказ, удалили аккаунт')}</span><span><i style="background:repeating-linear-gradient(135deg,var(--n150) 0 3px,transparent 3px 6px);border:1px solid var(--n150)"></i>${t('ещё в сроке — потерей не считаем')}</span></div>
 <div class="hint" style="padding:0 20px 16px;margin:0">${t('Теряем = застряли + ушли. «Ещё в сроке» потерей не считаем. Проценты — от предыдущего шага, справа — от нажавших «Старт». Любое число открывает список людей.')}</div>`;

/* ---------- А: лестница ---------- */
function A(open){
 const rows=S.map((x,i)=>{
  let h='';
  if(i){
   const tags=(x===maxP?`<span class="vf-tag">${t('больше всего людей')}</span>`:'')+(x===maxR?`<span class="vf-tag">${t('больше всего в %')}</span>`:'');
   h+=`<div class="vf-loss ${x===maxP||x===maxR?'hot':''}"><span class="arw">↓ ${t(x.why)}</span><span class="tx"><span class="big">−${x.lost} · ${pp(x.lp)}</span>${mix(x)}<span>${t('застряли')} ${x.s} · ${t('ушли')} ${x.g} · ${t('ещё в сроке')} ${x.w}</span>${trend(x.tr)}${tags}</span><span class="go">${t('Открыть')} ${x.lost+x.w} ›</span></div>`;
   if(open&&x===maxR) h+=openLoss(x);
  }
  h+=`<div class="vf-st"><span class="nm"><b>${t(x.nm)}</b><small>${t(x.sub)}</small></span><span class="vf-bar"><i style="width:${x.n/S[0].n*100}%"></i></span><span class="vf-n">${nf(x.n)}</span><span class="pc">${pp(Math.round(x.n/S[0].n*100))}</span></div>`;
  return h;}).join('');
 return `${header()}<div class="pg">${top()}<div class="block"><div class="block-h"><h3>${t('Путь клиента')}</h3><span class="sp"></span><span class="seg"><span class="on">${t('Люди')}</span><span>${t('Проценты')}</span></span></div>${lead()}${rows}${legend()}</div></div>`;
}
function openLoss(x){
 const c=(h,n,p)=>`<div class="c"><h4>${h}<span class="n">${n}</span></h4><p>${p}</p></div>`;
 return `<div class="vf-open"><div class="cols">
  ${c(EN?'Stuck longer than 14 days':'Застряли дольше 14 дней',37,EN?'All 3 “Top up” messages sent: opened <b>21</b>, tapped <b>6</b>. Banner shown to 30.':'Получили все 3 сообщения «Пополнить счёт»: открыли <b>21</b>, нажали <b>6</b>. Баннер видели 30.')}
  ${c(EN?'Left':'Ушли',5,EN?'Blocked the bot <b>4</b> — 3 of them after message 2. Deleted account <b>1</b>.':'Заблокировали бота <b>4</b> — трое после сообщения 2. Удалили аккаунт <b>1</b>.')}
  ${c(EN?'Still in time':'Ещё в сроке',6,EN?'Passed the check in the last 14 days — not counted as lost yet.':'Прошли проверку меньше 14 дней назад — пока не потеря.')}
 </div><div class="acts"><span class="btn">${I('users')}${EN?'Open 42 people':'Открыть 42 человека'}</span><span class="btn ghost">${I('msg')}${EN?'“Top up” messages':'Сообщения шага «Пополнить счёт»'} ›</span><span class="note">${EN?'Lost 31 % — previous 30 days 25 %. Changed on 29.11: message 2 text.':'Теряем 31 % — в прошлые 30 дней 25 %. 29.11 менялся текст сообщения 2.'}</span></div></div>`;
}

/* ---------- Б: столбцы ---------- */
function B(){
 const H=300,k=H/S[0].n;
 const cols=S.map((x,i)=>`<div class="vf-col">${i?`<div class="gh" style="height:${(x.prev-x.n)*k}px">−${x.prev-x.n}</div>`:''}<div class="bx" style="height:${x.n*k}px">${nf(x.n)}</div>${i<S.length-1?`<span class="cv ${S[i+1]===maxR?'bad':''}">${pp(Math.round(S[i+1].n/x.n*100))}</span>`:''}</div>`).join('');
 const names=S.map(x=>`<span><b>${t(x.nm)}</b>${t(x.sub)}</span>`).join('');
 return `${header()}<div class="pg">${top()}<div class="block"><div class="block-h"><h3>${t('Путь клиента')}</h3><span class="sp"></span><span class="note">${EN?'dashed — didn’t reach the step (incl. still in time) · chip — conversion to the next':'пунктир — не дошли до шага (с теми, кто ещё в сроке) · плашка — переход к следующему'}</span></div>${lead()}
 <div class="vf-cols">${cols}</div><div class="vf-names">${names}</div></div></div>`;
}

/* ---------- В: где теряем — рейтинг ---------- */
function C(){
 const kp=(a,b,c,d)=>`<div class="vf-kpi"><small>${a}</small><b>${b}${c?`<span>${c}</span>`:''}</b><p>${d}</p></div>`;
 const sorted=[...L].sort((a,b)=>b.lost-a.lost);
 const rows=sorted.map((x,i)=>{const pr=S[S.indexOf(x)-1];return `<div class="vf-rk"><span class="no">${i+1}</span>
  <span class="tr"><b>${t(pr.nm)} → ${t(x.nm)}</b><small>${t(x.why)}</small></span>
  <span class="lost"><b>${x.lost}</b><small>${pp(x.lp)} ${EN?'of':'из'} ${x.prev}</small></span>
  <span class="why"><span class="chip">${t('застряли')} ${x.s}</span><span class="chip">${t('ушли')} ${x.g}</span><span class="chip" style="color:var(--n500)">${t('ещё в сроке')} ${x.w}</span></span>
  <span class="trd">${trend(x.tr)}</span>
  <span class="acts"><span class="btn sm">${I('users')}${t('Открыть')}</span><span class="btn sm ghost">${I('msg')}${EN?'Messages':'Сообщения'}</span></span></div>`;}).join('');
 return `${header()}<div class="pg">${top()}
 <div class="vf-kpis">${kp(t('Нажали «Старт»'),'312','',EN?'previous 30 days — 287':'прошлые 30 дней — 287')}${kp(EN?'Reached a card':'Дошли до карты','79','25 %',EN?'previous — 27 %':'прошлые — 27 %')}${kp(t('Первая покупка'),'52','17 %',EN?'previous — 15 %':'прошлые — 15 %')}${kp(EN?'Lost before first purchase':'Потеряли до первой покупки','210','67 %',EN?'still in time — 50 more':'ещё в сроке — 50')}</div>
 <div class="block"><div class="block-h"><h3>${EN?'Where we lose people':'Где теряем людей'}</h3><span class="sp"></span><span class="seg"><span class="on">${EN?'By people':'По людям'}</span><span>${EN?'By %':'По %'}</span><span>${EN?'By trend':'По росту'}</span></span></div>${rows}${legend()}</div></div>`;
}

/* ---------- Г: недели ---------- */
function Dw(){
 const W=[['02.11–08.11',71,[69,52,43,29,27,19],0],['09.11–15.11',68,[68,51,42,27,24,17],0],['16.11–22.11',74,[70,54,45,30,26,15],0],['23.11–29.11',62,[71,55,44,26,23,10],2],['30.11–06.12',49,[78,57,36,18,14,4],4]];
 const head=['Оставили номер','Начали проверку','Прошли проверку','Пополнили счёт','Выпустили карту','Первая покупка'];
 const shade=v=>`background:color-mix(in srgb,var(--vf-fill) ${Math.round(18+v*1.0)}%,var(--n0))`;
 const rows=W.map(([w,n,v,part],ri)=>`<tr><td class="wk">${w}<small>${n} ${EN?'pressed “Start”':'нажали «Старт»'}</small></td>${v.map((x,ci)=>`<td class="${ci>=v.length-part?'part':''} ${ri===4&&ci===0?'ev':''}" style="${shade(x)}">${pp(x)}</td>`).join('')}</tr>`).join('');
 return `${header()}<div class="pg">${top()}<div class="block"><div class="block-h"><h3>${EN?'By week of “Start”':'По неделям «Старта»'}</h3><span class="sp"></span><span class="note">${EN?'last 5 weeks · share of the week who reached the step':'последние 5 недель · доля людей недели, дошедших до шага'}</span></div>
 <div style="padding:0 16px 8px"><table class="vf-hm"><thead><tr><th>${EN?'Week':'Неделя'}</th>${head.map(h=>`<th>${t(h)}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>
 <div class="vf-note">${I('info')}<span>${EN?'<b>From 30.11</b> the new “Welcome” (v1, 29.11): phone shared by <b>78 %</b> instead of ~69 %. Hatched — the week is still going, people are in time.':'<b>С 30.11</b> новое «Приветствие» (в1 от 29.11): номер оставляют <b>78 %</b> вместо ~69 %. Штриховка — неделя ещё идёт, люди в сроке.'}</span></div></div></div>`;
}
const R={a:()=>A(),'a-open':()=>A(1),b:B,c:C,d:Dw};
document.getElementById('app').innerHTML=R[F]();
document.documentElement.lang=EN?'en':'ru';
})();
