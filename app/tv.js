'use strict';
const $=s=>document.querySelector(s);
const app=$('#app'), overlay=$('#overlay'), player=$('#player');
const repo='https://github.com/Kurrokin/reanime-webos', version='1.0.0';
const domains=['reanime.cz','reanime.bz','reanime.wtf','reanime.to'];
const paths={
  refresh:'M20 10a8 8 0 1 0-1.7 7M20 4v6h-6',play:'M6 4v16L20 12z',pause:'M8 5v14M16 5v14',search:'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0m-2 6 6 6',
  plus:'M12 4v16M4 12h16',check:'M4 12l5 5L20 6',back:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',
  close:'M5 5l14 14M5 19L19 5',globe:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M2 12h20M12 2c-5 5-5 15 0 20 5-5 5-15 0-20',
  settings:'M4 6h10m4 0h2M4 12h2m4 0h10M4 18h10m4 0h2M18 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0M10 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0M18 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  trend:'M2 18l7-7 4 4 9-10M15 5h7v7',external:'M14 3h7v7m0-7L10 14M9 5H4v15h15v-5',
  sound:'M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14',
  info:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 11v6m0-10v.4'
};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(k==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>';
const logo='<div class="brand"><svg viewBox="0 0 48 48" fill="currentColor"><path d="M3 9Q3 3 9 6L37 21Q43 24 37 27L9 42Q3 45 3 39L3 31L18 24L3 17Z"/><path d="M22 5L44 17V10L34 5Z" opacity=".65"/></svg>ReAnime</div>';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clean=x=>String(x||'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
function load(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{notify('TV storage is full')}}
const cfg=Object.assign({theme:'Midnight',layout:'Cinema',host:domains[0],lang:'dub',size:50,auto:true,skip:false,titles:'English',embed:true},load('preferences',{}));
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
  return '<header class="'+(clear?'':'solid')+'">'+logo+'<nav>'+['Home','Discover','Schedule','Library','More'].map(p=>btn('page:'+p,p,state.page===p?'active':'')).join('')+'</nav><div class="tools">'+round('search','search','Search')+round('refresh','refresh','Refresh catalog and episodes')+round('web','globe','Open ReAnime website')+round('settings','settings','Settings')+'</div></header>';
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
  (playable?btn('watch',icon('play')+(resume?' Resume E'+resume.n:state.ep?' Watch E'+state.ep:' Watch now'),'btn primary'):'')+btn('save',saveLabel(a))+ (detail?btn('siteEpisode',icon('external')+' Browser'):btn('details',icon('info')+' Details'))+'</div></div>'+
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
const preview=a=>img(cover(a),'poster')+'<h2 class="clamp">'+esc(title(a))+'</h2>'+meta(a)+'<p class="clamp">'+esc(clean(a.description))+'</p>';
function details(){
  const {anime:a,episodes:eps}=state.data, start=state.start||0;
  const groups=eps.length>24?'<div class="actions">'+btn('chunk:-1',icon('back'),'round','Previous episodes')+btn('ranges',(start+1)+' – '+Math.min(start+24,eps.length),'btn chip')+btn('chunk:1',icon('next'),'round','Next episodes')+'</div>':'';
  return header(true)+'<main class="detail">'+hero(a,true)+'<section class="episodes"><div class="row"><h2>Episodes <small> &nbsp;'+eps.length+'</small></h2>'+groups+btn('audio',cfg.lang==='dub'?'English dub':'Original audio','btn chip')+'</div>'+
    (eps.length?'<div class="list">'+eps.slice(start,start+24).map(e=>btn('episode:'+e.n,'<b>'+esc(e.n)+'</b><span>'+esc(e.t||'Episode '+e.n)+'</span><small>'+(e.filler?'Filler · ':'')+(e.d?'Dub':'Sub')+'</small>'+icon(e.play?'play':'external'),'line')).join('')+'</div>':'<p>Check the website for release dates and availability.</p>')+'</section>'+rail('Related titles',a.relations?.filter(o=>o.anime_id))+'</main>';
}
function discover(){
  const f=state.filters||{},d=state.data,offset=state.offset||0;
  return '<h1>Discover</h1><div class="actions"><input id="query" maxlength="90" type="search" placeholder="Search anime" aria-label="Search anime" value="'+esc(f.q||'')+'">'+btn('submit',icon('search')+' Search','btn primary')+btn('filters',icon('settings')+' Filters')+btn('random','Surprise me')+btn('reset','Reset')+'</div>'+
    (d?'<p>'+d.total+' results &nbsp; '+esc(Object.values(f).filter(Boolean).join(' · '))+'</p>'+grid(d.results)+'<div class="actions">'+(offset?btn('prev','Previous'):'')+(d.total>offset+d.results.length?btn('next','Next page'):'')+'</div>':'');
}
const links=[['Full website','home'],['Sign in & account settings','profile/preferences'],['Watch2gether','watch2gether'],['Leaderboard','leaderboard'],['Requests','requests'],['Guides','guides'],['Support','support'],['Random anime','random']];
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
  if(rail){const side=innerWidth*.046;if(r.left<side)rail.scrollLeft+=r.left-side;if(r.right>innerWidth-side)rail.scrollLeft+=r.right-innerWidth+side}
  if(m){
    if(el.closest('.hero'))m.scrollTop=0;
    else if(r.bottom>innerHeight*.95||r.top<innerHeight*.13)m.scrollTop+=r.top+r.height/2-innerHeight*.54;
  }else if(!el.closest('header'))el.scrollIntoView({block:'nearest',inline:'nearest'});
  if(el.closest('header')&&$('main'))$('main').scrollTop=0;
}
function render(target){
  document.body.className=cfg.theme==='Liquid Glass'?'glass':'';
  app.innerHTML=content();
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
function loading(){app.innerHTML=header()+'<div class="center"><div class="spinner"></div><p>Connecting to '+esc(host)+'</p></div>';focus(app.querySelector('.active')||app.querySelector('button'))}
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
function settings(sel){
  sheet('Settings',head('Appearance')+setting('layout','Home layout',cfg.layout)+setting('theme','Theme',cfg.theme)+setting('titles','Title language',cfg.titles)+
  head('Playback')+setting('audio','Soundtrack',cfg.lang==='dub'?'English':'Original')+setting('size','Subtitle size','50% setup')+setting('auto','Play next episode',cfg.auto?'On':'Off')+setting('skip','Skip intro & outro',cfg.skip?'On':'Off')+setting('embed','Playback mode',cfg.embed?'Embedded':'Browser')+
  head('Connection')+setting('domains','ReAnime domain',host)+setting('refresh','Refresh catalog',lastSync?new Date(lastSync).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}):'')+setting('web','Open website')+
  head('ReAnime '+version)+setting('updates','Check for updates')+setting('report','Report a bug')+'<p>Unofficial TV client. My list and playback history are stored on this TV.</p>',sel);
}
function options(name,key,items,value){
  sheet(name,items.map((v,i)=>btn(key+':'+i,esc(v||'Any')+(value===v?icon('check'):''),'setting '+(value===v?'selected':''))).join(''),key+':'+Math.max(0,items.indexOf(value)));
}
const choices={layout:['Cinema','Gallery','Spotlight'],theme:['Midnight','Liquid Glass'],titles:['English','Romaji'],lang:['English dub','Original audio'],size:[50,75,90,100,110,125,150,175,200]};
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
  if(!watch||!(watch.time>0))return;
  state.ep=null;
  const {a,n,time,durationSec}=watch;
  historyList=[{...reduceAnime(a),n,time,durationSec},...historyList.filter(x=>x.anime_id!==a.anime_id)].slice(0,36);
  save('recent',historyList);
}
function endPlayer(){
  ++serial;storeProgress();clearTimeout(controlsTimer);clearInterval(ticker);watch=null;player.innerHTML='';
  if(state.page==='Detail'&&state.ready)render('watch');
}
function showControls(){
  if(!watch||!$('.controls'))return;
  const c=$('.controls');
  c.classList.remove('hide');
  if(!c.contains(document.activeElement))focus(c.querySelector('[data-action="toggle"]'),false);
  clearTimeout(controlsTimer);
  controlsTimer=setTimeout(()=>{if(watch?.playing)c.classList.add('hide')},4700);
}
function controls(){
  const w=watch;
  return '<div class="controls"><div class="row"><h2>'+esc(title(w.a))+' · E'+w.n+'</h2><small id="clock">Starting…</small></div><div class="track"><div id="elapsed" style="width:0"></div></div><div class="actions">'+btn('stop',icon('back')+' Episodes')+btn('rewind','−10s')+btn('toggle',icon('pause'),'btn primary','Play or pause')+btn('forward','+10s')+btn('nextEpisode','Next '+icon('next'))+btn('sound',icon('sound')+' Sound')+btn('playerLang',w.lang==='dub'?'English':'Original')+btn('playerBrowser',icon('external')+' Browser')+'</div></div>';
}
async function startEpisode(n){
  if(watch)endPlayer();
  const a=current(),e=state.data.episodes.find(o=>o.n===n);
  if(!e||!e.play||!cfg.embed)return browser(epPath(a,n));
  const id=++serial;
  watch={a,n,time:0,durationSec:0,playing:false};
  player.innerHTML='<div class="center"><div class="spinner"></div><p>Opening episode '+esc(n)+'</p>'+btn('stop','Cancel','btn')+'</div>';focus(player.querySelector('button'));
  try{
    const {servers}=await read({kind:'embed',anilist:a.anilist_id||a.anilist,mal:a.mal_id||a.mal,ep:n});
    if(id!==serial||!watch)return;
    const server=servers.find(s=>s.lang===cfg.lang)||servers[0];
    if(!server||!/^https:\/\/flixcloud\.cc\/e\/[a-z0-9]+$/i.test(server.url))throw Error('Use the website for this episode');
    const lang=watch.lang=server.lang;
    if(lang!==cfg.lang)notify('Selected audio unavailable. Playing available track.');
    const resume=historyList.find(o=>o.anime_id===a.anime_id&&o.n===n);
    watch.seek=resume&&resume.time<resume.durationSec-20?resume.time:0;
    const src=server.url+'?v=2&autoPlay=true&skI='+cfg.skip+'&skO='+cfg.skip+'&a='+(lang==='dub'?1:0);
    player.innerHTML='<div class="reveal" aria-hidden="true"></div><iframe title="Episode player" tabindex="-1" allow="autoplay; fullscreen" allowfullscreen sandbox="allow-scripts allow-same-origin allow-presentation" src="'+esc(src)+'"></iframe>'+controls();
    showControls();
    let ticks=0;
    ticker=setInterval(()=>{
      if(!watch)return;
      send('getTime');send('getStatus');ticks++;
      if(ticks%8===0)storeProgress();
      if(ticks===18&&!watch.time){showControls();notify('Stream stalled. Try Browser or another domain.')}
    },1000);
  }catch(err){
    if(id!==serial)return;
    player.innerHTML='<div class="center"><h2>Open this episode on ReAnime</h2><p>The embedded player is unavailable.</p><div class="actions">'+btn('playerBrowser',icon('external')+' Play in browser','btn primary')+btn('stop','Back to episodes')+'</div></div>';focus(player.querySelector('button'));
  }
}
function advance(){
  const next=state.data.episodes.find(e=>e.n>watch.n&&e.play);
  if(next)startEpisode(next.n);else notify('No later episode available');
}
addEventListener('message',ev=>{
  if(!watch||ev.origin!=='https://flixcloud.cc'||ev.source!==player.querySelector('iframe')?.contentWindow)return;
  const d=ev.data;if(!d)return;
  if(d.playerStatus){
    if(d.playerStatus==='Playing'&&!watch.playing){
      watch.playing=true;showControls();send('unmute');
      if(watch.seek>3){send('seek',watch.seek);watch.seek=0}
    }
    if(d.playerStatus==='Paused'||d.playerStatus==='Ended')watch.playing=false;
    const t=player.querySelector('[data-action="toggle"]');if(t)t.innerHTML=icon(watch.playing?'pause':'play');
    if(d.playerStatus==='Ended'&&cfg.auto&&watch.time>0)advance();
  }
  if(Number.isFinite(d.currentTime)&&d.duration>0&&$('#clock')){
    watch.time=d.currentTime;watch.durationSec=d.duration;
    $('#clock').textContent=stamp(watch.time)+' / '+stamp(d.duration);
    $('#elapsed').style.width=(100*watch.time/d.duration)+'%';
  }
});
function back(){
  if(overlay.innerHTML)return closeSheet();
  if(watch)return endPlayer();
  if(document.activeElement?.id==='query'){document.activeElement.blur();focus($('[data-action="submit"]'));return}
  ++serial;
  if(stack.length){state=stack.pop();render(state.focus)}
  else if(state.page!=='Home')navigate('Home',{},'root');
  else if($('main')?.scrollTop>5){$('main').scrollTop=0;focus($('main button'))}
  else if(window.webOS?.platformBack)window.webOS.platformBack();
  else window.close();
}
function action(key){
  const [a,v,w]=key.split(':');
  if(watch){
    showControls();
    switch(a){
      case 'stop':return endPlayer();
      case 'toggle':send(watch.playing?'pause':'play');return;
      case 'rewind':case 'forward':send('seek',Math.max(0,watch.time+(a==='rewind'?-10:10)));return;
      case 'sound':send('unmute');return;
      case 'nextEpisode':return advance();
      case 'playerLang':cfg.lang=watch.lang==='dub'?'sub':'dub';save('preferences',cfg);return startEpisode(watch.n);
      case 'playerBrowser':send('pause');return browser(epPath(watch.a,watch.n));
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
    case 'settings':return settings();
    case 'report':return report();
    case 'updates':return updates();
    case 'releases':return browser(repo+'/releases/latest');
    case 'brew':return launch('org.webosbrew.hbchannel',{launchMode:'addRepository',url:'https://raw.githubusercontent.com/Kurrokin/reanime-webos/main/repository.json'}).catch(()=>browser(repo+'/releases/latest'));
    case 'layout':case 'theme':case 'titles':return options(a==='layout'?'Home layout':a==='theme'?'Theme':'Title language','set:'+a,choices[a],cfg[a]);
    case 'size':return sheet('Subtitle size','<p>The embedded player controls text size. Use its gear → Subtitle Size → 50% for the smallest captions. The player remembers your choice where storage is available.</p>'+setting('settings','Return to settings'));
    case 'audio':return options('Soundtrack','set:lang',choices.lang,choices.lang[cfg.lang==='dub'?0:1]);
    case 'set':
      cfg[v]=v==='lang'?(+w?'sub':'dub'):choices[v][+w];save('preferences',cfg);closeSheet();
      if(v==='layout')return navigate('Home',{},'root');
      if(state.ready)render();if(v!=='lang'||state.page!=='Detail')settings(v==='lang'?'audio':v);return;
    case 'auto':case 'skip':case 'embed':cfg[a]=!cfg[a];save('preferences',cfg);return settings(a);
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
    case 'siteEpisode':return browser(epPath(current(),resumeNumber()));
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
  let best,score=Infinity;
  for(const x of root.querySelectorAll('button,input')){
    if(x===el)continue;
    const b=x.getBoundingClientRect(),dx=b.left+b.width/2-r.left-r.width/2,dy=b.top+b.height/2-r.top-r.height/2;
    const forward=sign*(horizontal?dx:dy),cross=Math.abs(horizontal?dy:dx);
    if(forward<3)continue;
    if(horizontal&&cross>(b.height+r.height)*.46)continue;
    if(!horizontal&&Math.abs(dy)<(b.height+r.height)*.35)continue;
    if(!horizontal&&el.closest('header')&&x.closest('header'))continue;
    if(!horizontal&&x.closest('.rail')&&(b.right<0||b.left>innerWidth))continue;
    const dist=forward+cross*(horizontal?1.8:1.15);
    if(dist<score){best=x;score=dist}
  }
  if(best)focus(best);
}
document.addEventListener('focusin',e=>{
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
    const hidden=$('.controls')?.classList.contains('hide');
    showControls();
    if([19,415,413,412,417,10252,32].includes(k)){
      ev.preventDefault();if(k===19||k===415)send(k===19?'pause':'play');else action(({413:'stop',412:'rewind',417:'forward'})[k]||'toggle');return;
    }
    if(hidden&&(k===37||k===39)){ev.preventDefault();action(k===37?'rewind':'forward');return}
  }
  if(k>=37&&k<=40){ev.preventDefault();move(k)}
  if(k===13){ev.preventDefault();if(!ev.repeat)document.activeElement?.click()}
});
document.addEventListener('mousemove',e=>{if(watch&&e.target.closest('.reveal,.controls'))showControls()});
window.addEventListener('blur',()=>{if(watch)setTimeout(()=>{if(watch&&document.activeElement?.tagName==='IFRAME')focus(player.querySelector('[data-action="toggle"]'),false)},150)});
document.addEventListener('mouseover',e=>{const b=e.target.closest('button');if(b&&!b.closest('.hide')&&b!==document.activeElement)focus(b,false)});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(b)action(b.dataset.action);else if(e.target===overlay)closeSheet()});
document.addEventListener('wheel',e=>{const rail=e.target.closest('.rail');if(rail&&Math.abs(e.deltaY)>0){e.preventDefault();rail.scrollLeft+=Math.sign(e.deltaY)*innerWidth*.21}},{passive:false});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(watch){send('pause');storeProgress()}}else onForeground()});
window.addEventListener('pagehide',storeProgress);
window.addEventListener('webOSRelaunch',onForeground);
window.addEventListener('pageshow',event=>{if(event.persisted)onForeground()});
navigate('Home',{},'root');
