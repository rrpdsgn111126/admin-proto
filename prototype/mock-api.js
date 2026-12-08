/* UI demo only. Never contact an API or submit a real operation. */
(() => {
  const originalFetch = window.fetch.bind(window);
  const brands = [{code:'alt',name:'alt.vu',domain:'alt.vu',color:'#cbf14a',count:1240},{code:'apriori',name:'APRIORI',domain:'aprioricard.com',color:'#f26b3a',count:318}];
  const clients = ['Мария Соколова','Анна Иванова','Алексей Петров','Иван Смирнов'].map((name,i)=>({id:'demo-'+(i+1),name,contact:'demo'+(i+1)+'@example.com',email:'demo'+(i+1)+'@example.com',brand:'alt',brand_host:'alt.vu',kyc:i===2?'pending':'approved',cards:i!==2,card_state:'работает',in_minor:15000+i*12000,out_minor:i*2700,balance_minor:6200+i*1800,created_at:'2026-11-28T09:14:00Z',state:'active'}));
  const windows = (sum,count) => Object.fromEntries(['d1','d7','d30','d90'].map((k,i)=>[k,{sum:sum*[1,7,30,90][i],count:count*[1,7,30,90][i]}]));
  const dash = () => ({at:new Date().toISOString(),tz:'Asia/Dubai',users:{active_d1:124,active_d7:412,active_d30:1280,active_d90:2200,new_d1:18,new_d7:126,new_d30:510,kyc_d1:12,kyc_d7:84,kyc_d30:360},cards:{active:872,issued:1050,frozen:18,issued_d1:8,issued_d7:56,issued_d30:240},money:{liabilities:12485000,deposits:windows(248000,74),withdrawals:windows(165000,32),card_spend:windows(320000,125),transfers:windows(78000,23),revenue:windows(12500,18)},alerts:[],series:{days:Array.from({length:7},(_,i)=>'2026-12-0'+(i+1)),deposits:[180000,230000,140000,260000,210000,250000,248000],withdrawals:[95000,120000,80000,140000,100000,175000,165000],card_spend:[230000,290000,200000,280000,310000,240000,320000],card_ops:[85,101,73,95,112,93,125],cards_issued:[6,7,4,9,8,5,8],signups:[13,21,14,19,15,12,18]}});
  const perms=['session','search','clients.list','user.read','user.edit','fees','dashboard','dashboard.owner','ops.list','wl.admin','wl.settings','funnel','funnel.edit','changelog.feed','wl.groups'];
  const json = (data,status=200) => new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json'}});
  window.fetch = async (input,init) => {
    const u=new URL(typeof input==='string'?input:input.url||String(input),location.href), method=(init?.method||input.method||'GET').toUpperCase();
    if(u.origin!==location.origin) return json({message:'External connection disabled'},403);
    if(!u.pathname.startsWith('/api/')) {if(method==='GET' && /\.(json|css|js|woff2|svg|png|webp)$/.test(u.pathname)) return originalFetch(input,init);return json({message:'Only local assets allowed'},403);}
    const p=u.pathname.replace(/^\/api\/admin\/v1/,'');
    if(method!=='GET') return json({error:'demo_only',message:'Тестовый режим: операция не выполняется'},501);
    if(p==='/cabinet')return json({});
    if(p==='/me')return json({user:{id:1,email:'owner@example.com',name:'Демо',role:'owner',wl:'',lang:'ru'},perms,csrf:'demo',expires_at:new Date(Date.now()+86400000).toISOString(),lang:'ru'});
    if(p==='/dashboard')return json(dash());
    if(p==='/clients')return json({rows:clients.filter(c=>!u.searchParams.get('brand')||c.brand===u.searchParams.get('brand')),total:clients.length,brands,groups:[]});
    if(p==='/operations')return json({rows:[],total:0,summary:{},brands});
    if(p==='/wl/brands')return json({brands,entities:[]});
    if(p==='/wl/erasures')return json({erasures:[]});
    if(p==='/funnel')return json({brand:brands[0],mode:'own',can_chain:true,days:30,settings:{back_days:30,chain_on:true,holdout_pct:10},steps:[['start',798,702],['kyc',702,640],['topup',640,512],['issue',512,226],['first',226,171]].map(([key,from,to])=>({key,main:true,from,to,stuck:from-to,with:64,without:49,banner_on:true,msgs_on:true,msgs:2})),banners:[],reg:798,contact:702,card_with:31,card_without:24});
    if(p==='/changelog/feed/unread')return json({n:0,ideas:0,bugs:0});
    return json({error:'demo_missing',message:'Для этого экрана пока нет тестовых данных'},501);
  };
  window.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(a&&new URL(a.href,location.href).origin!==location.origin)e.preventDefault();},true);
  window.open=()=>null;
})();
