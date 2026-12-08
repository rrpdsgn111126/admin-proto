// «Покупки FX» — кадры. ?f=<кадр>&w=1440|1024&dark=1&en=1
(function(){
const q=new URLSearchParams(location.search),F=q.get('f')||'two',EN=q.get('en')==='1';
document.documentElement.classList.toggle('dark',q.get('dark')==='1');
document.body.classList.toggle('w1024',(q.get('w')||'1440')==='1024');
const D={'Сводка':'Overview','Клиенты':'Clients','Транзакции':'Transactions','Воронка':'Funnel','Маркетинг':'Marketing','Команда':'Team','Финансы':'Finance','Что нового':"What's new",
'админка · владелец':'admin · owner','Все бренды':'All brands','изменения сохраняются сразу':'changes save instantly',
'Бренд':'Brand','Интеграция':'Integration','Оформление':'Design','Продукт':'Product','Партнёрка':'Affiliates','Проверка личности':'ID check','Каналы':'Channels','Запуск':'Launch',
'Наш слой':'Our layer','доход alt.vu · бренд его не видит · пусто — как у всех':'alt.vu revenue · brand can’t see it · empty — default',
'Слой бренда':'Brand layer','пусто — 0 %; ставка фиксируется на операции; у включённого бренда — после вопроса':'empty — 0%; rate is fixed per transaction; for a live brand — after confirmation',
'Пополнение':'Deposit','Вывод':'Withdrawal','Перевод':'Transfer','Покупки FX':'FX purchases','Курс СБП':'SBP rate','Выпуск универсальной':'Universal card issue','Выпуск онлайн-карты':'Online card issue','Выпуск пластиковой':'Plastic card issue',
'с суммы пополнения, удерживается при зачислении':'of the deposit, held on crediting','сверх суммы вывода, вдобавок к комиссии сети':'on top of the withdrawal, plus network fee','сверх суммы перевода, платит отправитель':'on top of the transfer, sender pays',
'с каждой покупки, поверх нашей комиссии':'on every purchase, on top of ours','доход бренда · клиент видит итоговый курс:':'brand revenue · client sees the final rate:','курс банка + 2 %':'bank rate + 2%',
'Одна ставка':'One rate','По номеру покупки':'By purchase number','Первые покупки':'First purchases','С какой покупки':'From purchase','Дальше всегда':'Then always',
'-й покупки':'th purchase','от 2 до 20':'2 to 20','с этой покупки и на все следующие':'from this purchase on, for good',
'1-я и 2-я покупка':'1st and 2nd purchase','клиент платит':'client pays','наши':'ours','бренд':'brand','и дальше':'and on','навсегда':'for good',
'Сохранить':'Save','Сохраняем…':'Saving…','Изменений нет':'No changes','Изменится:':'Changes:','со следующей покупки':'from the next purchase',
'Номер покупки считаем с момента, когда включили «По номеру покупки», — по всем картам клиента в этом бренде; покупки до включения не в счёт, возврат номер не уменьшает. Смена ставок или номера отсчёт не сбрасывает. Ставка группы и личная ставка в карточке клиента важнее этой. Прошлые операции не пересчитываются.':'Purchases are counted from the moment “By purchase number” is switched on, across all the client’s cards in this brand; earlier purchases don’t count, refunds don’t lower the number. Changing the rates or the number doesn’t restart the count. Group and personal rates in the client card take priority. Past transactions are never recalculated.',
'От 0 до 10 % с шагом 0,1 %':'0 to 10% in 0.1% steps','От 2 до 20 — с 1-й это одна ставка':'2 to 20 — from the 1st it’s just one rate',
};
const t=s=>EN&&D[s]!==undefined?D[s]:s;
const P={grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.3-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.8c2 .7 3.2 2.4 3.5 5.2"/>',swap:'<path d="M4 8h15l-4-4M20 16H5l4 4"/>',funnel:'<path d="M3 4h18l-7 8.5V20l-4-2v-5.5z"/>',chart:'<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>',
box:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M8 4v5"/>',team:'<circle cx="12" cy="8" r="3.5"/><path d="M5 20c.7-3.7 3.5-5.7 7-5.7s6.3 2 7 5.7"/>',shield:'<path d="M12 3l8 3v6c0 4.5-3.4 7.9-8 9-4.6-1.1-8-4.5-8-9V6z"/>',
dollar:'<path d="M12 3v18M16.5 7.5C16 6 14.3 5 12 5c-2.7 0-4.5 1.3-4.5 3.3 0 4.6 9.2 2.5 9.2 7.2 0 2-1.9 3.5-4.7 3.5-2.4 0-4.2-1-4.8-2.7"/>',file:'<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
refresh:'<path d="M20 12a8 8 0 1 1-2.3-5.7L20 8.6M20 3.5v5.1h-5.1"/>',out:'<path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4M15 8l-4 4 4 4M11 12h10"/>',check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',left:'<path d="M15 6l-6 6 6 6"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.5"/>'};
const I=(n,c='')=>`<svg class="i ${c}" viewBox="0 0 24 24">${P[n]}</svg>`;
const pc=v=>EN?String(v):String(v).replace('.',',');
const ord=n=>EN?`${n}${n===1?'st':n===2?'nd':n===3?'rd':'th'}`:`${n}-я`;

function header(cab){
 if(cab) return `<div class="hd-glow"></div><div class="hd"><div class="logo"><span class="mk" style="background:#e30611;color:#fff">m</span><div><b>mts</b><small>${EN?'cabinet · brand owner':'кабинет · владелец бренда'}</small></div></div>
  <nav class="tabs">${['Сводка','Клиенты','Транзакции','Финансы','Маркетинг','Команда','Что нового'].map(x=>`<a class="${x==='Финансы'?'on':''}">${t(x)}</a>`).join('')}</nav>
  <div class="hd-ic"><span>${I('file')}</span><span>${EN?'EN':'RU'}</span><span>${I('out')}</span></div></div>`;
 const tabs=[['Сводка','grid'],['Клиенты','users'],['Транзакции','swap'],['Воронка','funnel'],['Маркетинг','chart'],['WL','box'],['Команда','team']];
 return `<div class="hd-glow"></div><div class="hd"><div class="logo"><span class="mk">A</span><div><b>alt.vu</b><small>${t('админка · владелец')}</small></div></div>
 <nav class="tabs">${tabs.map(([x,i])=>`<a class="${x==='WL'?'on':''}">${I(i)}${t(x)}</a>`).join('')}</nav>
 <div class="hd-ic"><span>${I('shield')}</span><span>${I('dollar')}</span><span>${I('file')}</span><span>${I('refresh')}</span><span>${EN?'EN':'RU'}</span><span>${I('out')}</span></div></div>`;
}
const fld=(v,bad,k,foc)=>`<div class="in sm ${bad?'bad':''} ${foc?'focus':''}" ${k?`data-k="${k}"`:''}>${v===''||v==null?(foc?'':'<span class="ph">0</span>'):pc(v)}${foc?'<i class="caret"></i>':''}</div>`;
const rowS=(k,v,u,note,sub)=>`<div class="row"><span class="k">${t(k)}${sub?`<small>${t(sub)}</small>`:''}</span><div class="v ln">${fld(v)}<span class="unit">${u}</span><span class="note">${note}</span></div></div>`;

// состояние «Покупки FX»
const S={on:{mode:2,a:0,n:3,b:2,on:1},one:{mode:1,rate:2},two:{mode:2,a:0,n:3,b:2},saving:{mode:2,a:0,n:3,b:2,saving:1},err:{mode:2,a:12,n:1,b:2,errA:1,errN:1},five:{mode:2,a:1,n:5,b:2.5},b:{mode:'b',a:0,n:3,b:2}};
const OUR=1;

function lane(s){
 const first=[],then=[];
 for(let i=1;i<s.n;i++) first.push(i);
 for(let i=s.n;i<s.n+3;i++) then.push(i);
 const shown=first.length>3?[first[0],first[1],'…',first[first.length-1]]:first;
 const P=(n,v)=>n==='…'?`<div class="fx-p more"><b>…</b></div>`:`<div class="fx-p"><small>${ord(n)}</small><b>${pc(+(v+OUR).toFixed(1))} %</b></div>`;
 return `<div class="fx-lane">
  <div class="fx-grp"><div class="cap">${t('клиент платит')} <b>${pc(+(s.a+OUR).toFixed(1))} %</b> · ${t('наши')} ${OUR} % + ${t('бренд')} ${pc(s.a)} %</div><div class="ch">${shown.map(n=>P(n,s.a)).join('')}</div></div>
  <div class="fx-sep"></div>
  <div class="fx-grp then"><div class="cap">${t('клиент платит')} <b>${pc(+(s.b+OUR).toFixed(1))} %</b> · ${t('наши')} ${OUR} % + ${t('бренд')} ${pc(s.b)} % — ${t('навсегда')}</div><div class="ch">${then.map(n=>P(n,s.b)).join('')}<div class="fx-p more"><b>${t('и дальше')}</b></div></div></div>
 </div>`;
}
function fxRow(s){
 const k=`<span class="k">${t('Покупки FX')}<small>${t('с каждой покупки, поверх нашей комиссии')}</small></span>`;
 const since=s.on?`<span class="note">${EN?'counting since 02.12.2026, 15:30 — earlier purchases don’t count':'считаем с 02.12.2026, 15:30 — покупки до этого не в счёт'}</span>`:'';
 const seg=`<span class="fx-segl"><span class="seg"><span class="${s.mode===1?'on':''}">${t('Одна ставка')}</span><span class="${s.mode===2?'on':''}" data-k="seg-steps">${t('По номеру покупки')}</span></span>${since}</span>`;
 if(s.mode===1) return `<div class="row tall">${k}<div class="v fx">${seg}<div class="ln" style="display:flex;align-items:center;gap:12px">${fld(s.rate)}<span class="unit">%</span><span class="note">${t('клиент платит')} <b>${pc(s.rate+OUR)} %</b>: ${t('наши')} ${OUR} % + ${t('бренд')} ${pc(s.rate)} %</span></div></div></div>`;
 if(s.mode==='b'){
  const firstTxt=EN?`on the first ${s.n-1} purchases, then`:`на первые ${s.n-1} покупки, затем`;
  return `<div class="row tall">${k}<div class="v fx"><div class="fx-sent">${fld(s.a)}<span>%</span><span>${firstTxt}</span>${fld(s.b)}<span>%</span><span>${EN?'on all the following':'на все следующие'}</span></div>
   <div class="note">${t('клиент платит')} <b>${pc(s.a+OUR)} %</b> ${EN?`on purchases 1–${s.n-1}, from the ${ord(s.n)} —`:`на 1–${s.n-1}-ю, с ${s.n}-й —`} <b>${pc(s.b+OUR)} %</b>. ${EN?'Leave the first field empty for one rate.':'Первое поле пусто — одна ставка.'}</div></div></div>`;
 }
 const nA=s.errA?`<span class="note bad">! ${t('От 0 до 10 % с шагом 0,1 %')}</span>`:`<span class="note">${s.n-1===1?(EN?'1st purchase':'1-я покупка'):(EN?`purchases 1–${s.n-1}`:`с 1-й по ${s.n-1}-ю покупку`)}</span>`;
 const nN=s.errN?`<span class="note bad">! ${t('От 2 до 20 — с 1-й это одна ставка')}</span>`:`<span class="note">${t('от 2 до 20')}</span>`;
 return `<div class="row tall">${k}<div class="v fx">${seg}
  <div class="fx-grid">
   <span class="l">${t('Первые покупки')}</span><span class="c">${fld(s.aShow!==undefined?s.aShow:s.a,s.errA,'f-a',s.focus==='a')}<span class="unit">%</span>${nA}</span>
   <span class="l">${t('С какой покупки')}</span><span class="c"><span class="fx-step ${s.errN?'bad':''}"><span data-k="minus">−</span><b>${s.n}</b><span data-k="plus">+</span></span><span class="fx-suf">${EN?ord(s.n)+' purchase':'-я покупка'}</span>${nN}</span>
   <span class="l">${t('Дальше всегда')}</span><span class="c">${fld(s.b)}<span class="unit">%</span><span class="note">${t('с этой покупки и на все следующие')}</span></span>
  </div>${s.errA||s.errN?'':lane(s)}</div></div>`;
}
function foot(s,base){
 let st,btn='btn',dis='';
 if(s.errA||s.errN){st=EN?'Fix “First purchases” and “From purchase” first':'Сначала исправьте поля «Первые покупки» и «С какой покупки»';dis='disabled';}
 else if(s.mode===1||s.on){st=t('Изменений нет');}
 else {btn='btn go';st=`${t('Изменится:')} ${t('Покупки FX')} ${pc(base)} % → <b>${pc(s.a)} % ${EN?`on purchases 1–${s.n-1}, from the ${ord(s.n)} — ${pc(s.b)}%`:`на 1–${s.n-1}-ю, с ${s.n}-й — ${pc(s.b)} %`}</b> — ${t('со следующей покупки')}`;}
 if(s.saving) btn='btn go wait';
 const impact=s.mode===2&&!s.errA&&!s.errN&&!s.on?`<div class="fx-impact al">${I('info')}<span>${EN?`Counting starts on saving: for all <b>2,140 mts clients</b> the next purchase is the 1st — ${pc(s.a+OUR)}% until the ${ord(s.n)}, then ${pc(s.b+OUR)}%. New clients — the same.`:`Отсчёт начнётся с сохранения: у всех <b>2 140 клиентов mts</b> следующая покупка — 1-я, им ${pc(s.a+OUR)}\u00a0% до ${s.n}-й, дальше ${pc(s.b+OUR)}\u00a0%. У новых клиентов — так же.`}</span></div>`:'';
 return `<div class="fx-foot"><span class="sp"></span><span class="${btn}" ${dis} data-k="save">${s.saving?t('Сохраняем…'):t('Сохранить')}</span><span class="st">${st}</span></div>${impact}
 <div class="fx-rules">${t('Номер покупки считаем с момента, когда включили «По номеру покупки», — по всем картам клиента в этом бренде; покупки до включения не в счёт, возврат номер не уменьшает. Смена ставок или номера отсчёт не сбрасывает. Ставка группы и личная ставка в карточке клиента важнее этой. Прошлые операции не пересчитываются.')}</div>`;
}
function brandLayer(s,title){
 return `<div class="block"><div class="block-h"><h3>${t(title||'Слой бренда')}</h3><span class="sp"></span><span class="note">${t('пусто — 0 %; ставка фиксируется на операции; у включённого бренда — после вопроса')}</span></div>
 ${rowS('Пополнение',0,'%',t('с суммы пополнения, удерживается при зачислении'))}
 ${rowS('Вывод',0,'%',t('сверх суммы вывода, вдобавок к комиссии сети'))}
 ${rowS('Перевод',0,'%',t('сверх суммы перевода, платит отправитель'))}
 ${fxRow(s)}
 ${title?'':rowS('Выпуск универсальной',9,'$',EN?'issue <b>34.00 $</b>: ours 25.00 $ + brand 9.00 $':'выпуск <b>34.00 $</b>: наши 25.00 $ + бренд 9.00 $')}
 ${rowS('Курс СБП',1,'%',`${t('доход бренда · клиент видит итоговый курс:')} <b>${t('курс банка + 2 %')}</b>`)}
 ${foot(s,2)}</div>`;
}
function ourLayer(){
 const r=(k,v,u,n)=>rowS(k,v,u,EN?`alt.vu revenue · client sees total: <b>${n}</b>`:`доход alt.vu · клиент видит итог: <b>${n}</b>`);
 return `<div class="block"><div class="block-h"><h3>${t('Наш слой')}</h3><span class="sp"></span><span class="note">${t('доход alt.vu · бренд его не видит · пусто — как у всех')}</span></div>
 ${r('Пополнение',0,'%','0 %')}${r('Вывод',0,'%','0 %')}${r('Перевод',0,'%','0 %')}${r('Покупки FX',1,'%',EN?'issuer amount + 3%':'сумма эмитента + 3 %')}${r('Выпуск универсальной',25,'$','34.00 $')}${r('Курс СБП',1,'%',t('курс банка + 2 %'))}</div>`;
}
function wizard(key,full){
 const s=typeof key==='object'?key:S[key];
 const steps=['Бренд','Интеграция','Оформление','Продукт','Партнёрка','Проверка личности','Каналы','Команда','Запуск'];
 return `${header()}<div class="pg"><div class="back">${I('left')}<b>${t('Все бренды')}</b><span>${t('изменения сохраняются сразу')}</span></div><div class="h1">mts</div>
 <div class="steps">${steps.map((x,i)=>`<span class="${i===3?'on':''}">${I('check')}${t(x)}</span>`).join('')}</div>
 ${full?ourLayer():''}${brandLayer(s)}</div>`;
}
function cab(st){
 return `${header(1)}<div class="pg"><div class="top"><span class="h1">${t('Финансы')}</span><span class="sp"></span><span class="seg"><span>${EN?'Payouts':'Выводы'}</span><span>${EN?'Report':'Отчёт'}</span><span class="on">${EN?'Pricing':'Тарифы'}</span></span></div>
 ${brandLayer(st||S.on,EN?'Pricing':'Тарифы')}</div>`;
}
const R={on:()=>wizard('on'),one:()=>wizard('one'),two:()=>wizard('two'),'two-full':()=>wizard('two',1),saving:()=>wizard('saving'),err:()=>wizard('err'),five:()=>wizard('five'),b:()=>wizard('b'),cab};
window.FXR={wizard,cab,S};
if(!window.FXFILM) document.getElementById('app').innerHTML=R[F]();
})();
