'use strict';
const $=s=>document.querySelector(s);
const app=$('#app'), overlay=$('#overlay'), player=$('#player');
const repo='https://github.com/Kurrokin/reanime-webos', version='1.0.5';
const domains=['reanime.cz','reanime.bz','reanime.wtf','reanime.to'];
const paths={
  episodes:'M4 5h16v11H4zM7 20h10',previous:'M5 5v14m14-14-11 7 11 7z',skip:'M19 5v14M5 5l11 7-11 7z',
  mute:'M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6',
  gear:'M9 3l.6-1h4.8l.6 2 2.1.9 1.9-.6 2 3.5-1.5 1.5.5 2.1 2 1v3.2l-2.3.7-1 1.6.4 2-3.4 2-1.6-1.5-2.1.4-1.4 1.2-3.5-1.7.1-2.3-1.7-1.5-2.4-.2-1-4 2-1.2.6-2.1-1.1-1.7 2.5-3.1 2 .6L9 3M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0',
  refresh:'M20 10a8 8 0 1 0-1.7 7M20 4v6h-6',play:'M6 4v16L20 12z',pause:'M8 5v14M16 5v14',search:'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0m-2 6 6 6',
  plus:'M12 4v16M4 12h16',check:'M4 12l5 5L20 6',back:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',
  close:'M5 5l14 14M5 19L19 5',globe:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M2 12h20M12 2c-5 5-5 15 0 20 5-5 5-15 0-20',
  settings:'M4 6h10m4 0h2M4 12h2m4 0h10M4 18h10m4 0h2M18 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0M10 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0M18 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  trend:'M2 18l7-7 4 4 9-10M15 5h7v7',external:'M14 3h7v7m0-7L10 14M9 5H4v15h15v-5',
  sound:'M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14',
  info:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 11v6m0-10v.4'
};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(k==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>';

const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clean=x=>String(x||'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
function load(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{notify('TV storage is full')}}
const cfg=Object.assign({theme:'Midnight',layout:'Cinema',episodeLayout:'Classic',bar:'Server & soundtrack',host:domains[0],lang:'dub',size:50,auto:true,autoplay:true,skip:false,titles:'English'},load('preferences',{}));
let refreshTask,foregroundTimer,scanGeneration=0;
let updatesList=load('newTitles',[]),lastSync=load('lastSync',0);
let host=cfg.host, saved=load('saved',[]), historyList=load('recent',[]);
let state={page:'Home'},stack=[],homeData,serial=0,timer,sheetFocus,watch,controlsTimer,ticker;
const pending=new Set();
function notify(msg){clearTimeout(timer);$('#notice').textContent=msg;timer=setTimeout(()=>$('#notice').textContent='',3700)}
function bridge(uri,payload){
  return new Promise((resolve,reject)=>{
    const Bridge=window.PalmServiceBridge||window.WebOSServiceBridge;
    if(!Bridge){reject(Error('Open this package on webOS'));return}
    const b=new Bridge();
    pending.add(b);
    const timeout=setTimeout(()=>{pending.delete(b);b.cancel();reject(Error('Connection timed out'))},40000);
    b.onservicecallback=value=>{
      clearTimeout(timeout);pending.delete(b);
      try{const r=JSON.parse(value);if(!r.returnValue)throw Error(r.errorText||'Service unavailable');resolve(r)}
      catch(e){reject(e)}
    };
    b.call(uri,JSON.stringify(payload));
  });
}
async function read(params){
  let result;
  for(let attempt=0;attempt<2;attempt++){
    try{({result}=await bridge('luna://io.github.kurrokin.reanime.service/read',{host,...params}));break}
    catch(e){if(attempt||!/service.*(down|stop|exist|disconnect)|not running|unavailable/i.test(e.message))throw e}
  }
  if(result.host&&result.host!==host&&domains.includes(result.host)){
    host=result.host;notify('Connected to '+host);
  }
  return result;
}
function launch(id,params){return bridge('luna://com.webos.applicationManager/launch',{id,params})}
async function browser(path){
  const url=path.startsWith(repo+'/')?path:'https://'+host+path;
  try{await launch('com.webos.app.browser',{target:url})}
  catch{try{await launch('com.webos.app.browser',{url,target:url})}catch{notify('TV browser unavailable. Open '+url)}}
}
const title=a=>((cfg.titles==='Romaji'&&a.title?.romaji)||a.title?.english||a.title?.romaji||a.title?.native||a.english||'Untitled');
const img=(url,cls='',lazy=false)=>/^https:\/\//.test(url||'')?'<img alt="" class="'+cls+'" '+(lazy?'loading="lazy" ':'')+'src="'+esc(url.replace('/t/p/original/','/t/p/w1280/'))+'">':'';
const cover=a=>a.cover_image?.extra_large||a.cover_image?.large||a.cover||'';
const banner=a=>a.banner_image||a.banner||a.episode?.thumbnail||cover(a);
const epPath=(a,n)=>'/watch/'+a.anime_id+'?ep='+n+'&lang='+cfg.lang;
const btn=(action,label,cls='btn',aria='')=>'<button data-action="'+esc(action)+'" class="'+cls+'" '+(aria?'aria-label="'+esc(aria)+'"':'')+'>'+label+'</button>';
const round=(a,k,l)=>btn(a,icon(k),'round',l);
const setting=(a,k,v='')=>btn(a,esc(k)+'<small>'+esc(v)+'</small>'+icon('next'),'setting');
const head=t=>'<div class="kicker">'+esc(t)+'</div>';
const empty=(h,t)=>'<div class="empty"><h2>'+esc(h)+'</h2><p>'+esc(t)+'</p></div>';
const chosen=(a,label,on)=>btn(a,esc(label),'btn chip '+(on?'selected':''));
function header(clear=false){
  return '<header class="'+(clear?'':'solid')+'"><nav>'+['Home','Discover','Schedule','Library','More'].map(p=>btn('page:'+p,p,state.page===p?'active':'')).join('')+'</nav><div class="tools">'+round('search','search','Search')+round('refresh','refresh','Refresh catalog and episodes')+round('web','globe','Open ReAnime website')+round('settings','settings','Settings')+'</div></header>';
}
function reduceAnime(a){const {anime_id,title,cover_image,banner_image,season_year,format,average_score,subbed,dubbed,anilist_id,mal_id,episode}=a;return {anime_id,title,cover_image,banner_image,season_year,format,average_score,subbed,dubbed,anilist_id,mal_id,episode}}
function toggle(a){
  const i=saved.findIndex(o=>o.anime_id===a.anime_id);
  if(i<0)saved.unshift(reduceAnime(a));else saved.splice(i,1);
  save('saved',saved);notify(i<0?'Added to My list':'Removed from My list');
  const b=$('[data-action="save"]');if(b)b.innerHTML=saveLabel(a);
}
const saveLabel=a=>saved.some(o=>o.anime_id===a.anime_id)?icon('check')+' In my list':icon('plus')+' My list';
const meta=a=>'<div class="meta">'+[a.average_score?'<b>★ '+(a.average_score/10).toFixed(1)+'</b>':'',esc(a.season_year),esc(a.format),esc((a.genres||[]).slice(0,3).join(' / ')),a.dubbed?'<span class="tag">DUB</span>':''].filter(Boolean).join('<i></i>')+'</div>';
function hero(a,detail=false){
  const name=title(a),resume=historyList.find(o=>o.anime_id===a.anime_id&&!state.ep);
  let desc=clean(a.description);
  if(!detail&&desc.length>160)desc=desc.slice(0,158).replace(/\s+\S*$/,'')+'…';
  const playable=detail?state.data.episodes.some(e=>e.play):a.can_watch;
  return '<section class="hero">'+img(banner(a),'art')+'<div class="shade"></div><div class="copy"><div class="kicker">'+(detail?esc(a.status||'Series'):icon('trend')+' Trending now')+'</div><h1 class="clamp '+(name.length>25?'long':'')+'">'+esc(name)+'</h1>'+meta(a)+'<p class="desc">'+esc(desc)+'</p><div class="actions">'+
  (playable?btn('watch',icon('play')+(resume?' Resume E'+resume.n:state.ep?' Watch E'+state.ep:' Watch now'),'btn primary'):'')+btn('save',saveLabel(a))+ (detail?'':btn('details',icon('info')+' Details'))+'</div></div>'+
  (detail?'':'<div class="pips">'+homeData.trending.slice(0,5).map((x,i)=>btn('slide:'+i,'',i===(state.slide||0)?'on':'',title(x))).join('')+'</div>')+'</section>';
}
function card(a,wide=false){
  const n=a.n||a.episode?.episode_number;
  return btn('detail:'+a.anime_id,'<div class="pic">'+img(wide?(a.episode?.thumbnail||banner(a)):cover(a),'',true)+(n?'<span class="ep">EP '+esc(n)+'</span>':'')+(a.durationSec?'<div class="progress" style="width:'+Math.min(100,a.time*100/a.durationSec)+'%"></div>':'')+'</div><strong>'+esc(title(a))+'</strong><small>'+esc(a.slot||(state.page==='Library'&&a.subbed?'E'+a.subbed+' available':'')||[a.format,a.season_year,a.dubbed?'Sub + Dub':a.subbed?'Sub':''].filter(Boolean).join('  ·  '))+'</small>','card'+(wide?' wide':''));
}
const rail=(label,items,wide=false)=>!items?.length?'':'<section class="shelf"><div class="shelf-head"><h2>'+esc(label)+'</h2><small>'+items.length+(items.length===1?' title':' titles')+'</small></div><div class="rail">'+items.map(x=>card(x,wide)).join('')+'</div></section>';
const grid=items=>'<div class="grid">'+items.map(x=>card(x)).join('')+'</div>';
function current(){return state.page==='Detail'?state.data.anime:homeData?.trending[state.slide||0]}
function home(){
  const d=homeData;
  if(['Netflix','Prime Video','Apple TV'].includes(cfg.layout))return streamingHome(d);
  if(cfg.layout==='Gallery'){
    const names=['Trending','Latest episodes','New arrivals','Coming soon'],tab=state.tab||0;
    return header()+'<main class="wrap"><h1>Browse anime</h1><div class="actions">'+names.map((t,i)=>chosen('tab:'+i,t,i===tab)).join('')+'</div>'+grid([d.trending,d.latest_aired,d.new_on_site,d.upcoming][tab])+'</main>';
  }
  if(cfg.layout==='Spotlight'){
    const items=[...d.trending,...d.latest_aired,...d.new_on_site,...d.upcoming],a=items[state.preview||0];
    return header()+'<div class="split"><section id="preview">'+preview(a)+'</section><section class="list">'+items.map((x,i)=>btn('detail:'+x.anime_id,img(x.episode?.thumbnail||banner(x),'',true)+'<span><b class="clamp">'+esc(title(x))+'</b><small>'+esc(x.episode?'Episode '+x.episode.episode_number:(x.genres||[]).join(' · '))+'</small></span>'+icon('next'),'line preview-'+i)).join('')+'</section></div>';
  }
  return header(true)+'<main>'+hero(current())+rail('Continue watching',historyList,true)+rail('New since your last visit',updatesList,true)+rail('Latest episodes',d.latest_aired,true)+rail('Trending now',d.trending)+rail('New arrivals',d.new_on_site)+rail('Coming soon',d.upcoming)+'</main>';
}
function streamingHome(d){
  const heroView=hero(current()),recent=rail('Continue watching',historyList,true),fresh=rail('New releases',updatesList,true);
  const ranked=()=>'<section class="shelf"><div class="shelf-head"><h2>Top 10 today</h2></div><div class="rail ranked">'+d.trending.slice(0,10).map((x,i)=>'<div class="rankItem"><b>'+(i+1)+'</b>'+card(x)+'</div>').join('')+'</div></section>';
  if(cfg.layout==='Netflix')return header(true)+'<main>'+heroView+recent+ranked()+fresh+rail('Just added',d.new_on_site)+rail('Latest episodes',d.latest_aired,true)+rail('Worth the wait',d.upcoming)+'</main>';
  if(cfg.layout==='Prime Video'){
    const tabs=['For you','TV series','Movies','English dub','New releases'];
    return header()+'<main class="hub"><div class="channels">'+tabs.map((t,i)=>chosen('channel:'+i,t,i===0)).join('')+'</div>'+heroView+recent+fresh+rail('Latest episodes',d.latest_aired,true)+rail('Popular series',d.trending,true)+rail('Recently added',d.new_on_site)+rail('Coming soon',d.upcoming)+'</main>';
  }
  return '<div class="sideHome">'+header(true)+'<main>'+heroView+rail(historyList.length?'Up next':'Up next · Latest episodes',historyList.length?historyList:d.latest_aired,true)+fresh+rail('Top picks',d.trending,true)+rail('New series',d.new_on_site)+rail('Coming soon',d.upcoming)+'</main></div>';
}
const preview=a=>img(cover(a),'poster')+'<h2 class="clamp">'+esc(title(a))+'</h2>'+meta(a)+'<p class="clamp">'+esc(clean(a.description))+'</p>';
function episodeButton(e){
  const audio=e.d&&(cfg.lang==='dub'||!e.s)?'Dub':e.s?'Sub':'';
  const tag=[e.filler?'Filler':'',audio].filter(Boolean).join(' · ');
  const number=esc(e.n),name=e.t||'Episode '+e.n;
  return btn('episode:'+e.n,'<b>'+number+'</b><span>'+esc(name)+'</span><small>'+esc(tag)+'</small>'+icon(e.play?'play':'external'),'line',['Episode '+e.n,e.t,tag].filter(Boolean).join(' · '));
}
function details(){
  const {anime:a,episodes:eps}=state.data, start=state.start||0;
  const groups=eps.length>24?'<div class="actions">'+btn('chunk:-1',icon('back'),'round','Previous episodes')+btn('ranges',(start+1)+' – '+Math.min(start+24,eps.length),'btn chip')+btn('chunk:1',icon('next'),'round','Next episodes')+'</div>':'';
  return header(true)+'<main class="detail">'+hero(a,true)+'<section class="episodes"><div class="row"><h2>Episodes <small> &nbsp;'+eps.length+'</small></h2>'+groups+btn('audio',cfg.lang==='dub'?'English dub':'Original audio','btn chip')+'</div>'+
    (eps.length?'<div class="list episode'+esc(cfg.episodeLayout)+'">'+eps.slice(start,start+24).map(episodeButton).join('')+'</div>':'<p>Check the website for release dates and availability.</p>')+'</section>'+rail('Related titles',a.relations?.filter(o=>o.anime_id))+'</main>';
}
function discover(){
  const f=state.filters||{},d=state.data,offset=state.offset||0;
  return '<h1>Discover</h1><div class="actions"><input id="query" maxlength="90" type="search" placeholder="Search anime" aria-label="Search anime" value="'+esc(f.q||'')+'">'+btn('submit',icon('search')+' Search','btn primary')+btn('filters',icon('settings')+' Filters')+btn('random','Surprise me')+btn('reset','Reset')+'</div>'+
    (d?'<p>'+d.total+' results &nbsp; '+esc(Object.values(f).filter(Boolean).join(' · '))+'</p>'+grid(d.results)+'<div class="actions">'+(offset?btn('prev','Previous'):'')+(d.total>offset+d.results.length?btn('next','Next page'):'')+'</div>':'');
}
const links=[['Full website','home'],['Watch2gether','watch2gether'],['Leaderboard','leaderboard'],['Requests','requests'],['Guides','guides'],['Support','support'],['Random anime','random']];
function content(){
  const p=state.page,d=state.data;
  if(p==='Home')return home();
  if(p==='Detail')return details();
  let body='<h1>'+p+'</h1>';
  if(p==='Discover')body=discover();
  if(p==='Schedule')body+='<div class="row"><p>ReAnime release times '+esc(d.date||'')+'</p>&nbsp;'+btn('open:schedule','Weekly schedule '+icon('external'),'btn chip')+'</div>'+grid(d.items);
  if(p==='Library')body+='<div class="actions">'+chosen('tab:0','My list',!state.tab)+chosen('tab:1','Recently watched',state.tab===1)+chosen('tab:2','New releases',state.tab===2)+(state.tab===1&&historyList.length?btn('clear','Clear history','btn chip'):'')+'</div>'+(state.tab===2?(updatesList.length?grid(updatesList):empty('You’re up to date','New titles and episodes will appear here after a refresh.')):(state.tab?historyList:saved).length?grid(state.tab?historyList:saved):empty(state.tab?'No episodes yet':'Save a series for later',state.tab?'Episodes you play on this TV will appear here.':'Choose “My list” on a title to find it here.'));
  if(p==='More')body+='<section class="list">'+setting('page:News','News')+setting('page:Community','Community')+links.map(([name,url])=>setting('open:'+url,name,'Website')).join('')+setting('settings','Settings')+'</section>';
  if(p==='News'||p==='Community')body+='<div class="list">'+setting('open:'+p.toLowerCase(),'Open '+p+' on ReAnime','Website')+d.items.map(x=>btn('open:'+p.toLowerCase()+'/'+encodeURIComponent(x.slug||''),img(x.image_url||x.author_avatar,'',true)+'<span><b class="clamp">'+esc(x.title)+'</b><small>'+esc(x.excerpt||x.author||'')+'</small></span>'+icon('external'),'line')).join('')+'</div>';
  return header()+'<main class="wrap">'+body+'</main>';
}
function focus(el,scroll=true){
  if(!el)return;
  el.focus({preventScroll:true});
  if(!scroll)return;
  const r=el.getBoundingClientRect(),m=el.closest('main'),rail=el.closest('.rail');
  if(rail){const side=innerWidth*.046,left=rail.getBoundingClientRect().left+side;if(r.left<left)rail.scrollLeft+=r.left-left;if(r.right>innerWidth-side)rail.scrollLeft+=r.right-innerWidth+side}
  if(m){
    if(el.closest('.hero'))m.scrollTop=0;
    else if(el.closest('.episodes .row'))m.scrollTop=Math.max(0,m.scrollTop+r.top-innerHeight*.22);
    else if(el.closest('.episodes .list')){
      const row=$('.episodes .row'),top=$('header').offsetHeight+row.offsetHeight+innerWidth*.006;
      if(r.top<top||r.bottom>innerHeight*.96){
        // Align the first visible row under the pinned range and audio controls.
        let first=el;
        while(first.previousElementSibling&&r.bottom-first.previousElementSibling.getBoundingClientRect().top<innerHeight*.73-top)first=first.previousElementSibling;
        m.scrollTop+=first.getBoundingClientRect().top-top;
      }
    }
    else if(r.bottom>innerHeight*.95||r.top<innerHeight*.13)m.scrollTop+=r.top+r.height/2-innerHeight*.54;
  }else if(!el.closest('header'))el.scrollIntoView({block:'nearest',inline:'nearest'});
  if(el.closest('header')&&$('main'))$('main').scrollTop=0;
}
function render(target){
  document.body.className=(cfg.theme==='Aurora Liquid Glass'?'glass aurora':cfg.theme==='Liquid Glass'?'glass':'')+' '+({Netflix:'theater','Prime Video':'prime','Apple TV':'lounge'}[cfg.layout]||'');
  app.innerHTML=content();
  const detail=$('main.detail');
  if(detail){
    const nav=$('header'),episodes=$('.episodes');
    detail.addEventListener('scroll',()=>nav.classList.toggle('solid',episodes.getBoundingClientRect().top<=nav.offsetHeight+1),{passive:true});
  }
  const sel=target&&Array.from(app.querySelectorAll('button')).find(b=>b.dataset.action===target);
  focus(sel||app.querySelector('main .primary,main button,.split button,main input')||app.querySelector('button'),!!sel);
}
function acceptCatalog(data){
  const prior=homeData||load('catalog',null);
  updatesList=[];
  if(prior){
    const known=new Set([...(prior.latest_aired||[]),...(prior.new_on_site||[])].map(a=>a.anime_id+'@'+(a.episode?.episode_number||0)));
    for(const a of [...(data.latest_aired||[]),...(data.new_on_site||[])]){
      if(!known.has(a.anime_id+'@'+(a.episode?.episode_number||0))&&!updatesList.some(x=>x.anime_id===a.anime_id))updatesList.push(a);
    }
  }
  homeData=data;lastSync=Date.now();
  save('catalog',data);save('lastSync',lastSync);save('newTitles',updatesList);
}
function rerenderPreservingFocus(){
  if(watch||overlay.innerHTML||!state.ready||document.activeElement?.tagName==='INPUT')return;
  const main=$('main'),top=main?.scrollTop||0,active=document.activeElement?.dataset.action;
  render(active);
  if(!active&&$('main'))$('main').scrollTop=top;
}
async function scanLibrary(){
  const generation=++scanGeneration;
  const items=[...new Map([...saved,...historyList].map(x=>[x.anime_id,x])).values()];
  let changed=false;
  // One request at a time so playback and navigation retain priority.
  for(const item of items){
    if(generation!==scanGeneration||document.hidden)break;
    try{
      const fresh=await read({kind:'counts',id:item.anime_id,single:true});
      if(generation!==scanGeneration)return;
      if(fresh.subbed>item.subbed||fresh.dubbed>item.dubbed){
        if(!updatesList.some(x=>x.anime_id===item.anime_id))updatesList.push({...item,...fresh,episode:{episode_number:fresh.subbed>item.subbed?fresh.subbed:fresh.dubbed}});
        changed=true;
      }
      for(const a of [...saved,...historyList])if(a.anime_id===item.anime_id){
        a.subbed=fresh.subbed??a.subbed;a.dubbed=fresh.dubbed??a.dubbed;
      }
    }catch{/* An unavailable title never erases the saved entry. */}
  }
  if(generation!==scanGeneration)return;
  save('saved',saved);save('recent',historyList);save('newTitles',updatesList);
  if(changed&&['Home','Library'].includes(state.page))rerenderPreservingFocus();
}
async function refreshCatalog(manual=false){
  if(refreshTask)return refreshTask;
  if(!state.ready)return navigate('Home',{refresh:true},'root');
  const before=state,at=serial;
  if(manual)notify('Checking for new titles and episodes…');
  const refreshButton=app.querySelector('[data-action="refresh"]');
  refreshButton?.classList.add('busy');
  refreshTask=(async()=>{
    try{
      const data=await read({kind:'home'});
      if(at!==serial&&state.page==='Home'&&state!==before)return;
      acceptCatalog(data);
      const scan=scanLibrary();
      if(before===state){
        const p=state.page;
        const q=p==='Detail'?{kind:'detail',id:state.id,lang:cfg.lang}:p==='Discover'?{kind:'search',...state.filters,offset:state.offset||0}:['Schedule','Community','News'].includes(p)?{kind:p.toLowerCase()}:null;
        if(q){
          const live=await read(q);
          if(state===before)state.data=live;
        }
        if(before===state)rerenderPreservingFocus();
      }
      await scan;
      if(manual||updatesList.length)notify(updatesList.length?updatesList.length+' new or updated in Library':'Catalog and episodes refreshed');
    }catch(e){notify('Refresh incomplete. Keeping the last available titles.')}
    finally{refreshButton?.classList.remove('busy');refreshTask=null}
  })();
  return refreshTask;
}
function onForeground(){
  if(watch)showControls();
  clearTimeout(foregroundTimer);
  foregroundTimer=setTimeout(()=>{if(!document.hidden&&state.ready)refreshCatalog()},250);
}
function loading(){
  const startup=state.page==='Home'&&!homeData;
  const spinner='<div class="spinner" role="status" aria-label="Loading"></div>';
  app.innerHTML=(startup?'':header())+'<div class="center">'+spinner+
    (startup?'':'<p>Connecting to '+esc(host)+'</p>')+'</div>';
  if(!startup)focus(app.querySelector('.active')||app.querySelector('button'));
}
async function navigate(page,extra={},mode='push'){
  closeSheet();
  if(mode==='push'&&state.ready){state.focus=document.activeElement?.dataset.action;stack.push(state);if(stack.length>15)stack.shift()}
  if(mode==='root')stack=[];
  const id=++serial;
  state={page,...extra};
  try{
    let q;
    if(page==='Home'&&(!homeData||extra.refresh))q={kind:'home'};
    if(page==='Detail')q={kind:'detail',id:extra.id,lang:cfg.lang};
    if(page==='Discover')q={kind:'search',...(extra.filters||{}),offset:extra.offset||0};
    if(['News','Community','Schedule'].includes(page))q={kind:page.toLowerCase()};
    if(q){
      loading();
      const data=await read(q);
      if(id!==serial)return;
      if(page==='Home'){acceptCatalog(data);scanLibrary()}
      else state.data=data;
      if(page==='Detail'){
        const n=extra.ep||historyList.find(x=>x.anime_id===extra.id)?.n||1;
        state.start=Math.max(0,Math.floor(data.episodes.findIndex(e=>e.n===n)/24)*24);
      }
    }
    state.ready=true;render();
    if(extra.search)focus($('#query'));
    if(extra.play)startEpisode(extra.ep||resumeNumber());
  }catch(e){
    if(id!==serial)return;
    if(page==='Home'&&(homeData=load('catalog',null))){state.ready=true;render();notify('Showing saved titles. Check your connection.');return}
    app.innerHTML=header()+'<div class="center"><h2>Couldn’t load '+esc(page)+'</h2><p>'+esc(e.message)+'</p><div class="actions">'+btn('retry','Try again','btn primary')+btn('domains','Change site')+btn('web','Open in browser')+'</div></div>';
    focus(app.querySelector('.primary'));
  }
}


function sheet(name,html,focusAction){
  if(!overlay.innerHTML)sheetFocus=document.activeElement;
  overlay.innerHTML='<section class="sheet" role="dialog" aria-label="'+esc(name)+'"><div class="row"><h1>'+esc(name)+'</h1>'+round('close','close','Close')+'</div>'+html+'</section>';
  focus([...overlay.querySelectorAll('button')].find(b=>b.dataset.action===focusAction)||overlay.querySelector('.setting')||overlay.querySelector('button'));
}
function closeSheet(){
  if(!overlay.innerHTML)return;
  overlay.innerHTML='';if(sheetFocus?.isConnected)focus(sheetFocus);sheetFocus=null;
}
let expanded='';
function settings(sel,open){
  expanded=open??(sel?expanded:'');
  const toggleLabel=k=>cfg[k]?'On':'Off';
  const groups=[
    ['Appearance',cfg.layout+' · '+cfg.theme,setting('layout','Home layout',cfg.layout)+setting('episodeLayout','Episode layout',cfg.episodeLayout)+setting('bar','Playback bar',cfg.bar)+setting('theme','Theme',cfg.theme)+setting('titles','Title language',cfg.titles)],
    ['Playback',cfg.lang==='dub'?'English dub':'Original audio',setting('audio','Soundtrack',cfg.lang==='dub'?'English':'Original')+setting('size','Subtitle size','50% setup')+setting('autoplay','Auto play',toggleLabel('autoplay'))+setting('auto','Auto next episode',toggleLabel('auto'))+setting('skip','Skip intro & outro',toggleLabel('skip'))],
    ['Connection',host,setting('domains','ReAnime domain',host)+setting('refresh','Refresh catalog',lastSync?new Date(lastSync).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}):'')+setting('web','Open website')],
    ['About','Version '+version,setting('updates','Check for updates')+setting('report','Report a bug')+'<p>Unofficial TV client. Your local list and viewing history stay on this TV.</p>']
  ];
  const items=groups.map(([name,summary,content])=>{
    const on=expanded===name;
    return '<div class="group '+(on?'expanded':'')+'"><button aria-expanded="'+on+'" class="setting category" data-action="section:'+name+'"><span>'+name+'<small>'+esc(summary)+'</small></span>'+icon('next')+'</button>'+(on?'<div class="subSettings">'+content+'</div>':'')+'</div>';
  }).join('');
  sheet('Settings',items,sel||'section:'+(open||'Appearance'));
}
function options(name,key,items,value){
  sheet(name,items.map((v,i)=>btn(key+':'+i,esc(v||'Any')+(value===v?icon('check'):''),'setting '+(value===v?'selected':''))).join(''),key+':'+Math.max(0,items.indexOf(value)));
}
const choices={episodeLayout:['Classic','List','Grid'],bar:['Server & soundtrack','Server only','Soundtrack only','Hide both'],layout:['Cinema','Gallery','Spotlight','Netflix','Prime Video','Apple TV'],theme:['Midnight','Liquid Glass','Aurora Liquid Glass'],titles:['English','Romaji'],lang:['English dub','Original audio'],size:[50,75,90,100,110,125,150,175,200]};
const filters={genre:['','Action','Adventure','Comedy','Drama','Fantasy','Horror','Mystery','Romance','Sci-Fi','Slice of Life','Sports','Supernatural','Thriller'],format:['','TV','MOVIE','OVA','ONA','SPECIAL'],season:['','WINTER','SPRING','SUMMER','FALL'],year:['',...Array.from({length:65},(_,i)=>String(new Date().getFullYear()+1-i))],audio:['','dub','sub'],status:['','RELEASING','FINISHED','NOT_YET_RELEASED']};
function filterSheet(){
  state.filters={...state.filters,q:$('#query').value.trim()};
  sheet('Filters',Object.keys(filters).map(k=>setting('filter:'+k,k[0].toUpperCase()+k.slice(1),state.filters[k]||'Any')).join('')+'<div class="actions">'+btn('submit','Show results','btn primary')+btn('reset','Reset')+'</div>');
}
async function updates(){
  sheet('App updates','<p>Checking for a newer version…</p>'+setting('releases','GitHub releases'));
  let msg;
  try{
    const latest=(await read({kind:'version'})).version;
    msg=latest.localeCompare(version,undefined,{numeric:true})>0?'Version '+latest+' is available.':'You have the latest version.';
  }catch{msg='Couldn’t reach the release feed. Check GitHub for updates.'}
  if(overlay.querySelector('[aria-label="App updates"]'))sheet('App updates',head('Installed · '+version)+'<p>'+esc(msg)+'</p>'+setting('brew','Update via Homebrew Channel')+setting('releases','GitHub releases')+'<p>Confirm the repository in Homebrew Channel once, then select ReAnime to install available updates. You can also install the IPK with webOS Dev Manager.</p>');
}
function report(){
  const url=repo+'/issues/new?template=bug.yml&app-version='+version+'&actual='+encodeURIComponent('Domain '+host+' · '+cfg.layout+' · '+cfg.theme+'\n\n');
  sheet('Report a bug','<p>Open a draft on GitHub and describe what went wrong. Review it before posting. Issues are public.</p>'+head('Included in draft')+'<p>'+esc('Version '+version+' · '+host+' · '+cfg.layout+' · '+cfg.theme)+'</p>'+setting('draft','Open GitHub draft')+'<p>github.com/Kurrokin/reanime-webos/issues</p>');
  overlay.querySelector('[data-action="draft"]').onclick=()=>browser(url);
}
const stamp=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0');
function resumeNumber(){
  const a=current();
  return state.ep||historyList.find(x=>x.anime_id===a.anime_id)?.n||state.data?.episodes?.find(e=>e.play)?.n||1;
}
function send(command,value){
  const frame=player.querySelector('iframe');
  if(frame)frame.contentWindow.postMessage({command,value},'https://flixcloud.cc');
}
function storeProgress(){
  if(!watch||watch.reloading||!(watch.time>0))return;
  state.ep=null;
  const {a,n,time,durationSec}=watch;
  historyList=[{...reduceAnime(a),n,time,durationSec},...historyList.filter(x=>x.anime_id!==a.anime_id)].slice(0,36);
  save('recent',historyList);
}
function disposePlayer(){
  ++serial;storeProgress();clearTimeout(controlsTimer);clearInterval(ticker);watch=null;
  player.className='';player.innerHTML='';
}
function endPlayer(){
  const number=watch?.n;
  disposePlayer();
  if(state.page==='Detail'&&state.ready){
    const index=state.data.episodes.findIndex(e=>e.n===number);
    state.start=Math.max(0,Math.floor(index/24)*24);
    render('episode:'+number);
    app.classList.add('returned');setTimeout(()=>app.classList.remove('returned'),320);
  }
}
function confirmStop(){
  if(!watch||watch.closing)return;
  if(!player.querySelector('iframe')||player.querySelector('.transitionView:not(.leaving)'))return endPlayer();
  watch.closing={play:watch.playing};
  send('pause');clearTimeout(controlsTimer);
  player.insertAdjacentHTML('beforeend','<div class="confirmPlayer"><section role="dialog" aria-label="Leave episode"><h2>Leave this episode?</h2><p>Episode '+watch.n+' · '+stamp(watch.time)+' watched</p><div class="actions">'+btn('stay',icon('play')+' Stay','btn primary')+btn('leave','Back to episodes')+'</div></section></div>');
  focus(player.querySelector('[data-action="stay"]'),false);
}
function stay(){
  const resume=watch.closing.play;
  watch.closing=null;$('.confirmPlayer')?.remove();
  if(resume)send('play');
  focusTimeline();showControls();
}
function focusTimeline(){
  if(watch){watch.row='timeline';focus(player.querySelector('.track'),false)}
}
function showControls(){
  const c=player.querySelector('.controls');
  if(!watch||!c||watch.quality||watch.closing)return;
  c.classList.remove('hide');player.classList.remove('quiet');
  if(!player.contains(document.activeElement)||document.activeElement.tagName==='IFRAME')focusTimeline();
  clearTimeout(controlsTimer);
  controlsTimer=setTimeout(()=>{
    if(watch?.playing&&!watch.quality&&!watch.closing){
      c.classList.add('hide');player.classList.add('quiet');clearPreview();focusTimeline();
    }
  },4700);
}
function timeline(){
  return '<button type="button" class="track" data-action="timeline" role="slider" aria-label="Seek through episode" aria-valuemin="0" aria-valuemax="0" aria-valuenow="0" aria-disabled="true">'+
    '<span class="groove"><span id="elapsed"></span><span class="hoverLine"></span></span><span class="timeTip"></span></button>';
}
function drawTime(seconds){
  const bar=player.querySelector('.track');
  if(!bar||!watch?.durationSec)return;
  const total=watch.durationSec;
  $('#clock').textContent=stamp(seconds)+' / '+stamp(total);
  $('#elapsed').style.width=Math.min(100,100*seconds/total)+'%';
  bar.setAttribute('aria-disabled','false');
  bar.setAttribute('aria-valuemax',Math.floor(total));
  bar.setAttribute('aria-valuenow',Math.floor(seconds));
  bar.setAttribute('aria-valuetext',stamp(seconds)+' of '+stamp(total));
}
function jump(target){
  if(!watch?.durationSec||!Number.isFinite(target)||watch.reloading)return;
  const seconds=Math.min(watch.durationSec-.1,Math.max(0,target));
  watch.seek=0;
  watch.time=seconds;
  send('seek',seconds);
  drawTime(seconds);
  showControls();
}
function pointerTime(event){
  const bar=event.target.closest('.track');
  if(!bar||!watch?.durationSec)return;
  const r=bar.getBoundingClientRect();
  const ratio=Math.max(0,Math.min(1,(event.clientX-r.left)/r.width));
  const time=ratio*watch.durationSec;
  bar.style.setProperty('--hover',ratio*100+'%');
  bar.querySelector('.timeTip').textContent=stamp(time);
  bar.classList.add('previewing');
  watch.previewTime=time;
  return time;
}
function clearPreview(){
  if(watch)watch.previewTime=undefined;
  player.querySelector('.track')?.classList.remove('previewing');
}
function controls(){
  const w=watch;
  const compact=(a,k,name)=>btn(a,icon(k),'compact',name);
  const toggle=(k,name)=>btn('quick:'+k,'<span></span>'+name,'quick '+(cfg[k]?'enabled':''),name);
  return '<div class="topControls"><div class="row">'+compact('stop','back','Back to episodes')+'<div class="nowPlaying"><h2>'+esc(title(w.a))+'</h2><small>Episode '+w.n+' &nbsp; '+esc(w.label)+'</small></div>'+
    toggle('autoplay','Auto play')+toggle('auto','Auto next')+toggle('skip','Auto skip')+'</div></div>'+
    '<div class="controls">'+timeline()+
    '<div class="actions">'+compact('previousEpisode','previous','Previous episode')+compact('toggle','play','Play or pause')+compact('nextEpisode','skip','Next episode')+
    compact('sound','sound','Mute or unmute')+'<small id="clock">Loading…</small><div class="gap"></div>'+
    btn('rewind','−10s','compact textControl')+btn('forward','+10s','compact textControl')+btn('skipAhead','+30s','compact textControl')+
    (w.alternate&&['Server & soundtrack','Server only'].includes(cfg.bar)?btn('server',esc(w.source.name),'compact textControl','Switch video server'):'')+
    (['Server & soundtrack','Soundtrack only'].includes(cfg.bar)?btn('playerLang',w.lang==='dub'?'English':'Original','compact textControl'):'')+
    compact('playerSettings','gear','Player settings')+'</div>'+
    '<div class="hint" aria-live="polite"></div></div><div class="upNext" hidden></div>';
}
function playbackRow(row){
  if(!watch)return;
  if(row==='top'&&$('.upNext')&&!$('.upNext').hidden)row='next';
  watch.row=row;
  const target=row==='next'?'.upNext [data-action="cancelNext"]':row==='top'?'[data-action="stop"]':row==='bottom'?'[data-action="toggle"]':'.track';
  focus(player.querySelector(target),false);
}
function playerSettingsContent(){
  const w=watch;
  const entry=(key,label,value)=>btn(key,'<span>'+esc(label)+'</span><small>'+esc(value)+'</small>'+icon('next'),'playOption');
  return '<section class="qualityPanel" role="dialog" aria-label="Player settings">'+
    '<div class="qualityCopy"><h2>Player settings</h2>'+
    '<p>Use the pointer on the gear for quality, subtitles and playback speed.</p>'+
    btn('applyQuality','Apply & return'+icon('check'),'playOption')+
    entry('playerLang','Soundtrack',w.lang==='dub'?'English':'Original')+
    (w.alternate?entry('server','Video server',w.source.name):'<div class="playOption">Video server<small>'+esc(w.source.name)+'</small></div>')+
    btn('playerBrowser','<span>Open in browser</span>'+icon('external'),'playOption browserLink')+
    '</div><div class="gearGuide">Player settings '+icon('next')+'</div></section>';
}
function menuKeys(event){
  const k=event.keyCode;
  event.preventDefault();
  if(k===13){if(!event.repeat)document.activeElement?.click();return}
  const list=Array.from(player.querySelectorAll('.qualityPanel button'));
  const i=list.indexOf(document.activeElement);
  if(k===38||k===40)focus(list[Math.max(0,Math.min(list.length-1,i+(k===40?1:-1)))],false);
}
function transitionView(a,e){
  return '<div class="transitionView">'+img(banner(a),'transitionArt')+'<div class="transitionCopy">'+head('Episode '+e.n)+'<h2>'+esc(title(a))+'</h2><p>'+esc(e.t||'')+'</p><div class="actions"><div class="spinner"></div>'+btn('stop','Cancel','btn chip')+'</div></div></div>';
}
function revealEpisode(){
  const cover=player.querySelector('.transitionView');
  if(!cover||cover.classList.contains('leaving'))return;
  cover.classList.add('leaving');setTimeout(()=>cover.remove(),320);
  focusTimeline();showControls();
}
function checkNext(){
  if(!watch||watch.closing||watch.quality||watch.reloading||!watch.durationSec)return;
  const pane=player.querySelector('.upNext'),left=watch.durationSec-watch.time;
  if(!pane)return;
  if(left>12){pane.hidden=true;watch.nextCanceled=false;if(watch.row==='next')focusTimeline();return}
  const next=state.data.episodes.find(e=>e.n>watch.n&&e.play);
  if(!next||watch.nextCanceled||!cfg.auto){pane.hidden=true;if(watch.row==='next')focusTimeline();return}
  if(pane.hidden){
    pane.innerHTML='<small></small><strong>'+esc(next.t||'Episode '+next.n)+'</strong><div class="actions">'+btn('nextEpisode',icon('play')+' Play next','btn chip primary')+btn('cancelNext','Cancel','btn chip')+'</div>';
    pane.hidden=false;
  }
  pane.querySelector('small').textContent='Up next · Episode '+next.n+' in '+Math.max(0,Math.ceil(left))+'s';
  if(left<=.5&&watch.playing)advance();
}
// A pointer can click the provider's own gear through the TV bar. Its
// cross-origin menu stays in the frame, next to the TV-specific controls.
function openPlayerSettings(){
  if(!watch||watch.quality||watch.closing)return;
  if(!watch.durationSec||watch.reloading){notify('Wait for the episode to load');return}
  watch.quality={time:watch.time,playing:watch.playing};
  clearPreview();clearTimeout(controlsTimer);
  send('pause');
  player.classList.add('choosing');
  player.insertAdjacentHTML('beforeend',playerSettingsContent());
  focus(player.querySelector('[data-action="applyQuality"]'),false);
}
function closePlayerSettings(){
  const position=watch.quality;
  player.querySelector('.qualityPanel')?.remove();
  player.classList.remove('choosing');
  watch.quality=null;
  return position;
}
function finishQuality(){
  const position=closePlayerSettings();
  // A fresh frame applies the player's saved preference and discards buffered video.
  loadRendition(position.time,position.playing,true);
}
function streamURL(source,autoPlay){
  const version=source.name==='HD-1'?'1':'2';
  return source.url+'?v='+version+'&autoPlay='+autoPlay+'&skI='+cfg.skip+'&skO='+cfg.skip+'&a='+(source.lang==='dub'?1:0);
}
function loadRendition(time,play,retry){
  const old=player.querySelector('iframe');
  if(!old)return;
  const fresh=old.cloneNode(false);
  fresh.src=streamURL(watch.source,true);
  watch.seek=time;
  watch.pauseAfterSeek=!play;
  watch.playing=false;
  watch.reloading=true;
  watch.pausedStart=false;
  old.replaceWith(fresh);
  player.classList.add('restoring');
  focusTimeline();showControls();
  const active=watch;
  setTimeout(()=>{
    if(watch!==active||!watch.reloading||!fresh.isConnected)return;
    if(retry&&watch.alternate){
      switchServer(true);
    }else{
      watch.reloading=false;player.classList.remove('restoring');showControls();
      notify('Unable to resume. Try Play or use Open in browser in Player settings.');
    }
  },13000);
}
function switchServer(recover=false){
  if(!watch.alternate)return;
  const {source,alternate}=watch;
  watch.source=alternate;watch.alternate=source;
  const selector=player.querySelector('[data-action="server"]');
  if(selector)selector.textContent=alternate.name;
  const play=watch.reloading?!watch.pauseAfterSeek:watch.playing||(!watch.durationSec&&!watch.pausedStart);
  loadRendition(watch.time||watch.seek||0,play,false);
  notify((recover?'Stream unavailable. Trying ':'Switching to ')+alternate.name);
}

async function startEpisode(n,continuous=false){
  const muted=watch?.muted||false;
  if(watch)disposePlayer();
  const a=current(),e=state.data.episodes.find(o=>o.n===n);
  if(!e||!e.play){notify('This episode is unavailable.');return}
  const id=++serial;
  watch={a,n,time:0,durationSec:0,playing:false,muted,label:e.t||'',row:'timeline',pausedStart:!cfg.autoplay&&!continuous};
  player.innerHTML=transitionView(a,e);focus(player.querySelector('button'));
  try{
    const {servers}=await read({kind:'embed',anilist:a.anilist_id||a.anilist,mal:a.mal_id||a.mal,ep:n});
    if(id!==serial||!watch)return;
    const server=servers.find(s=>s.lang===cfg.lang&&s.name==='HD-2')||servers.find(s=>s.lang===cfg.lang)||servers[0];
    if(!server||!/^https:\/\/flixcloud\.cc\/e\/[a-z0-9]+$/i.test(server.url))throw Error('Use the website for this episode');
    const lang=watch.lang=server.lang;
    watch.source=server;
    watch.alternate=servers.find(s=>s.lang===lang&&s.name!==server.name&&/^HD-[12]$/.test(s.name)&&/^https:\/\/flixcloud\.cc\/e\/[a-z0-9]+$/i.test(s.url));
    if(lang!==cfg.lang)notify('Selected audio unavailable. Playing available track.');
    const resume=historyList.find(o=>o.anime_id===a.anime_id&&o.n===n);
    watch.seek=resume&&resume.time<resume.durationSec-20?resume.time:0;
    const src=streamURL(server,!watch.pausedStart);
    player.insertAdjacentHTML('beforeend','<div class="reveal" aria-hidden="true"></div><iframe title="Episode player" tabindex="-1" allow="autoplay; fullscreen \'none\'; picture-in-picture \'none\'; display-capture \'none\'" sandbox="allow-scripts allow-same-origin allow-presentation" src="'+esc(src)+'"></iframe>'+controls());
    showControls();
    let ticks=0;
    ticker=setInterval(()=>{
      if(!watch||watch.quality||watch.closing)return;
      send('getTime');send('getStatus');ticks++;
      if(ticks===10)revealEpisode();
      if(ticks%8===0)storeProgress();
      if(ticks===13&&!watch.reloading&&!watch.durationSec&&watch.alternate)switchServer(true);
      if(ticks===28&&!watch.time&&!watch.pausedStart&&!watch.durationSec){showControls();notify('Stream stalled. Open playback settings for browser playback.')}
    },1000);
  }catch(err){
    if(id!==serial)return;
    player.innerHTML='<div class="center"><h2>Episode unavailable</h2><p>Try another episode or open the site.</p><div class="actions">'+btn('stop','Back to episodes','btn primary')+btn('playerBrowser','Open in browser '+icon('external'))+'</div></div>';focus(player.querySelector('button'));
  }
}
function advance(){
  const next=state.data.episodes.find(e=>e.n>watch.n&&e.play);
  if(next)startEpisode(next.n,true);else notify('No later episode available');
}
addEventListener('message',ev=>{
  if(!watch||watch.quality||ev.origin!=='https://flixcloud.cc'||ev.source!==player.querySelector('iframe')?.contentWindow)return;
  const d=ev.data;if(!d)return;
  if(d.playerStatus){
    if(d.playerStatus==='Playing'&&!watch.playing){
      watch.playing=true;if(!watch.closing)revealEpisode();showControls();send(watch.muted?'mute':'unmute');
      if(watch.closing||watch.pausedStart||document.hidden){send('pause');watch.pausedStart=false}
      if(watch.seek>0){send('seek',watch.seek);watch.seek=0}
      if(watch.reloading){
        watch.reloading=false;
        player.classList.remove('restoring');
        if(watch.pauseAfterSeek){watch.pauseAfterSeek=false;send('pause')}
      }
    }
    if(d.playerStatus==='Paused'||d.playerStatus==='Ended'){
      if(watch.playing)showControls();
      watch.playing=false;
    }
    const t=player.querySelector('[data-action="toggle"]');if(t)t.innerHTML=icon(watch.playing?'pause':'play');
    if(d.playerStatus==='Ended'&&cfg.auto&&!watch.nextCanceled&&watch.time>0&&!watch.closing)advance();
  }
  if(!watch.reloading&&Number.isFinite(d.currentTime)&&Number.isFinite(d.duration)&&d.duration>0&&$('#clock')){
    watch.time=d.currentTime;watch.durationSec=d.duration;
    if(watch.pausedStart&&!watch.playing){revealEpisode()}
    drawTime(watch.time);checkNext();
  }
});
function back(){
  if(overlay.innerHTML)return closeSheet();
  if(watch?.quality)return finishQuality();
  if(watch?.closing)return stay();
  if(watch)return confirmStop();
  if(document.activeElement?.id==='query'){document.activeElement.blur();focus($('[data-action="submit"]'));return}
  ++serial;
  if(stack.length){state=stack.pop();render(state.focus)}
  else if(state.page!=='Home')navigate('Home',{},'root');
  else if($('main')?.scrollTop>5){$('main').scrollTop=0;focus($('main button'))}
  else sheet('Exit ReAnime?','<p>You can resume your episodes from Library.</p>'+setting('close','Keep browsing')+setting('quitApp','Exit app'));
}
function action(key){
  const [a,v,w]=key.split(':');
  if(watch){
    if(watch.quality){
      if(a==='applyQuality')return finishQuality();
      if(a==='playerBrowser')return browser(epPath(watch.a,watch.n));
      if(a!=='playerLang'&&a!=='server')return;
      if(a==='server'&&!watch.alternate)return;
      closePlayerSettings();
    }
    if(watch.closing){if(a==='stay')stay();if(a==='leave')endPlayer();return}
    showControls();
    switch(a){
      case 'server':return switchServer();
      case 'playerSettings':return openPlayerSettings();
      case 'quick':{
        cfg[v]=!cfg[v];save('preferences',cfg);
        player.querySelector('[data-action="quick:'+v+'"]').classList.toggle('enabled',cfg[v]);
        if(v==='skip')send('updatePreferences',{skipIntro:cfg.skip,skipOutro:cfg.skip});
        checkNext();return
      }
      case 'previousEpisode':{
        const prev=state.data.episodes.filter(e=>e.n<watch.n&&e.play).pop();
        if(prev)startEpisode(prev.n,true);else notify('This is the first episode');return
      }
      case 'skipAhead':return jump(watch.time+30);
      case 'cancelNext':watch.nextCanceled=true;$('.upNext').hidden=true;focusTimeline();return;
      case 'timeline':return jump(watch.previewTime);
      case 'stop':return confirmStop();
      case 'toggle':watch.pausedStart=false;send(watch.playing?'pause':'play');return;
      case 'rewind':case 'forward':return jump(watch.time+(a==='rewind'?-10:10));
      case 'sound':watch.muted=!watch.muted;send(watch.muted?'mute':'unmute');player.querySelector('[data-action="sound"]').innerHTML=icon(watch.muted?'mute':'sound');return;
      case 'nextEpisode':return advance();
      case 'playerLang':cfg.lang=watch.lang==='dub'?'sub':'dub';save('preferences',cfg);return startEpisode(watch.n,true);
    }
    return;
  }
  switch(a){
    case 'page':return navigate(v,{refresh:v==='Home'},['News','Community'].includes(v)?'push':'root');
    case 'search':return navigate('Discover',{search:true});
    case 'retry':return navigate(state.page,{...state,ready:false},'replace');
    case 'web':return browser(state.page==='Detail'?epPath(current(),resumeNumber()):state.page==='Discover'?'/search?q='+encodeURIComponent($('#query')?.value||''):'/'+({News:'news',Community:'community',Schedule:'schedule'}[state.page]||'home'));
    case 'open':return browser('/'+v);
    case 'close':return closeSheet();
    case 'quitApp':return window.close();
    case 'settings':return settings();
    case 'section':return settings('section:'+v,expanded===v?'':v);
    case 'channel':if(v==='0')return navigate('Home',{},'root');return navigate('Discover',{filters:[{},{format:'TV'},{format:'MOVIE'},{audio:'dub'},{sort:'latest'}][+v]});
    case 'report':return report();
    case 'updates':return updates();
    case 'releases':return browser(repo+'/releases/latest');
    case 'brew':return launch('org.webosbrew.hbchannel',{launchMode:'addRepository',url:'https://raw.githubusercontent.com/Kurrokin/reanime-webos/main/repository.json'}).catch(()=>browser(repo+'/releases/latest'));
    case 'layout':case 'episodeLayout':case 'bar':case 'theme':case 'titles':return options(({layout:'Home layout',episodeLayout:'Episode layout',bar:'Playback bar',theme:'Theme',titles:'Title language'})[a],'set:'+a,choices[a],cfg[a]);
    case 'size':return sheet('Subtitle size','<p>The embedded player controls text size. Use its gear → Subtitle Size → 50% for the smallest captions. The player remembers your choice where storage is available.</p>'+setting('settings','Return to settings'));
    case 'audio':return options('Soundtrack','set:lang',choices.lang,choices.lang[cfg.lang==='dub'?0:1]);
    case 'set':
      cfg[v]=v==='lang'?(+w?'sub':'dub'):choices[v][+w];save('preferences',cfg);closeSheet();
      if(v==='layout')return navigate('Home',{},'root');
      if(state.ready)render(v==='lang'&&state.page==='Detail'?'audio':undefined);if(v!=='lang'||state.page!=='Detail')settings(v==='lang'?'audio':v);return;
    case 'autoplay':case 'auto':case 'skip':cfg[a]=!cfg[a];save('preferences',cfg);return settings(a);
    case 'domains':return options('ReAnime domain','host',domains,cfg.host);
    case 'host':host=cfg.host=domains[+v];save('preferences',cfg);return navigate('Home',{refresh:true},'root');
    case 'refresh':closeSheet();return refreshCatalog(true);
    case 'slide':state.slide=+v;return render(key);
    case 'tab':state.tab=+v;return render(key);
    case 'save':return toggle(current());
    case 'detail':case 'details':{
      const item=state.page==='Home'&&document.activeElement?.matches('.wide')&&!document.activeElement.querySelector('.progress')?homeData?.latest_aired?.find(o=>o.anime_id===v):null;
      return navigate('Detail',{id:v||current().anime_id,ep:item?.episode?.episode_number});
    }
    case 'watch':return state.page==='Detail'?startEpisode(resumeNumber()):navigate('Detail',{id:current().anime_id,play:true});

    case 'episode':return startEpisode(+v);
    case 'ranges':return options('Episode range','range',Array.from({length:Math.ceil(state.data.episodes.length/24)},(_,i)=>(24*i+1)+' – '+Math.min(24*i+24,state.data.episodes.length)),(state.start+1)+' – '+Math.min(state.start+24,state.data.episodes.length));
    case 'chunk':case 'range':closeSheet();state.start=Math.min(Math.floor((state.data.episodes.length-1)/24)*24,Math.max(0,a==='range'?+v*24:state.start+24*(+v)));return render(a==='range'?'ranges':key);
    case 'random':{const list=state.data.results;if(!list.length)return notify('No titles in this selection');return navigate('Detail',{id:list[Math.floor(Math.random()*list.length)].anime_id})}
    case 'filters':return filterSheet();
    case 'filter':return options(v[0].toUpperCase()+v.slice(1),'apply:'+v,filters[v],state.filters[v]||'');
    case 'apply':state.filters[v]=filters[v][+w];return filterSheet();
    case 'prev':case 'next':case 'submit':case 'reset':return navigate('Discover',{filters:a==='reset'?{}:{...state.filters,q:$('#query').value.trim()},offset:a==='next'?(state.offset||0)+state.data.results.length:a==='prev'?Math.max(0,state.offset-36):0},'replace');
    case 'clear':return sheet('Clear history?','<p>Remove playback progress from this TV?</p>'+setting('close','Keep history')+setting('confirm','Clear history'));
    case 'confirm':historyList=[];save('recent',[]);closeSheet();return render();
  }
}
function move(code){
  const root=watch?player:overlay.innerHTML?overlay:app;
  const el=document.activeElement;
  if(!root.contains(el))return focus(root.querySelector('button'));
  const r=el.getBoundingClientRect(),horizontal=code===37||code===39,sign=code===37||code===38?-1:1;
  // A pinned range selector can overlap earlier rows. Traverse the actual grid.
  if(!horizontal&&el.closest('.episodes .list')){
    const grid=el.parentElement,items=Array.from(grid.children);
    const columns=getComputedStyle(grid).gridTemplateColumns.split(' ').length;
    const i=items.indexOf(el),next=i+columns*sign;
    if(items[next])return focus(items[next]);
    if(next<0)return focus($('.episodes [data-action="ranges"]')||$('.episodes [data-action="audio"]'));
    if($('.detail .rail button'))return focus($('.detail .rail button'));
    return;
  }
  if(!horizontal&&el.closest('.episodes .row')){
    if(sign<0)return focus($('.detail .hero button'));
    if($('.episodes .line'))return focus($('.episodes .line'));
  }
  let best,score=Infinity;
  for(const x of root.querySelectorAll('button,input')){
    if(x===el)continue;
    const b=x.getBoundingClientRect(),dx=b.left+b.width/2-r.left-r.width/2,dy=b.top+b.height/2-r.top-r.height/2;
    const forward=sign*(horizontal?dx:dy),cross=Math.abs(horizontal?dy:dx);
    if(forward<3)continue;
    if(horizontal&&cross>(b.height+r.height)*.46)continue;
    if(!horizontal&&Math.abs(dy)<(b.height+r.height)*.35)continue;
    if(!horizontal&&el.closest('header')&&x.closest('header')&&!el.closest('.sideHome'))continue;
    if(el.closest('.sideHome header')&&horizontal&&sign===1&&el.closest('nav')&&x.closest('main')&&x.matches('.hero button.primary')){best=x;break}
    if(!horizontal&&el.closest('.sideHome header')&&!x.closest('header'))continue;
    if(!horizontal&&x.closest('.rail')&&(b.right<0||b.left>innerWidth))continue;
    const dist=forward+cross*(horizontal?1.8:1.15);
    if(dist<score){best=x;score=dist}
  }
  if(best)focus(best);
}
document.addEventListener('focusin',e=>{
  if(watch&&player.contains(e.target)&&$('.hint'))$('.hint').textContent=e.target.matches('.compact')?e.target.getAttribute('aria-label')||'':'';
  const m=String(e.target.className).match(/preview-(\d+)/);
  if(m&&$('#preview')){
    state.preview=+m[1];const d=homeData;
    $('#preview').innerHTML=preview([...d.trending,...d.latest_aired,...d.new_on_site,...d.upcoming][state.preview]);
  }
});
document.addEventListener('keydown',ev=>{
  const k=ev.keyCode;
  if(k===461||k===27||(k===8&&ev.target.tagName!=='INPUT')){ev.preventDefault();back();return}
  if(ev.target.id==='query'){
    if(k===13){ev.preventDefault();action('submit');return}
    if(k!==40&&k!==38&&!(k===39&&ev.target.selectionEnd===ev.target.value.length))return;
  }
  if(watch){
    if(watch.quality)return menuKeys(ev);
    if(watch.closing){
      ev.preventDefault();
      if(k===37||k===39)focus(player.querySelector(k===37?'[data-action="stay"]':'[data-action="leave"]'),false);
      if(k===13&&!ev.repeat)document.activeElement.click();
      return;
    }
    if(!$('.track')||player.querySelector('.transitionView:not(.leaving)')){
      if(k===13&&!ev.repeat)document.activeElement.click();
      if(k>=37&&k<=40)move(k);
      ev.preventDefault();return;
    }
    const hidden=$('.controls').classList.contains('hide');
    showControls();
    if([19,415,413,412,417,10252,32].includes(k)){
      ev.preventDefault();
      if(k===19||k===415){watch.pausedStart=false;send(k===19?'pause':'play')}
      else action(({413:'stop',412:'rewind',417:'skipAhead'})[k]||'toggle');
      return;
    }
    if(k>=37&&k<=40){
      ev.preventDefault();clearPreview();
      if(hidden)focusTimeline();
      if(k===38||k===40){
        if(watch.row==='timeline')playbackRow(k===38?'top':'bottom');
        else focusTimeline();
      }else if(watch.row==='timeline')action(k===37?'rewind':'forward');
      else{
        const row=watch.row==='next'?'.upNext button':watch.row==='top'?'.topControls button':'.controls .actions button';
        const items=Array.from(player.querySelectorAll(row)),idx=items.indexOf(document.activeElement);
        focus(items[Math.max(0,Math.min(items.length-1,idx+(k===37?-1:1)))],false);
      }
      return;
    }
    if(k===13){
      ev.preventDefault();if(ev.repeat)return;
      if(hidden)return action('toggle');
      if(ev.target.matches('.track'))return action(Number.isFinite(watch.previewTime)?'timeline':'toggle');
      document.activeElement.click();return;
    }
  }

  if(k>=37&&k<=40){ev.preventDefault();move(k)}
  if(k===13){ev.preventDefault();if(!ev.repeat)document.activeElement?.click()}
});
document.addEventListener('mousemove',e=>{
  if(!watch||watch.quality||watch.closing||!e.target.closest('.reveal,.controls,.topControls,.upNext'))return;
  showControls();if(e.target.closest('.track'))pointerTime(e);else clearPreview();
});
player.addEventListener('click',e=>{
  if(!watch||watch.quality||watch.closing)return;
  if(e.target.closest('.track')&&(e.detail||e.clientX)){
    e.stopPropagation();jump(pointerTime(e));
  }else if(e.target.closest('.reveal')){
    if($('.controls').classList.contains('hide'))showControls();else action('toggle');
  }
});
window.addEventListener('blur',()=>{
  const active=watch;
  if(!active)return;
  setTimeout(()=>{
    if(watch!==active||document.activeElement!==player.querySelector('iframe'))return;
    if(!watch.quality&&!player.classList.contains('quiet'))openPlayerSettings();
    if(watch.quality)focus(player.querySelector('[data-action="applyQuality"]'),false);
    else focusTimeline();
  },150);
});
// A stationary pointer must not steal D-pad focus when a grid scrolls or redraws.
document.addEventListener('mousemove',e=>{
  const b=e.target.closest('button');
  if(b&&!b.closest('.hide')&&b!==document.activeElement)focus(b,false);
});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(b)action(b.dataset.action);else if(e.target===overlay)closeSheet()});
document.addEventListener('wheel',e=>{const rail=e.target.closest('.rail');if(rail&&Math.abs(e.deltaY)>0){e.preventDefault();rail.scrollLeft+=Math.sign(e.deltaY)*innerWidth*.21}},{passive:false});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(watch){send('pause');storeProgress()}}else onForeground()});
// Route the platform Back button through the same confirmation and navigation as key events.
function armBack(){if(!history.state?.tvControls)history.pushState({tvControls:true},'')}
armBack();
window.addEventListener('popstate',()=>{armBack();back()});
window.addEventListener('pagehide',storeProgress);
window.addEventListener('webOSRelaunch',onForeground);
window.addEventListener('pageshow',event=>{if(event.persisted)onForeground()});
navigate('Home',{},'root');
