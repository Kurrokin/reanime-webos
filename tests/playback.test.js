'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const vm=require('node:vm');

// Load the packaged application without starting webOS or requesting a stream.
function harness(){
  const source=readFileSync(join(__dirname,'../app/tv.js'),'utf8');
  const listeners={},commands=[],values={},bar={
    getBoundingClientRect:()=>({left:100,width:1000}),
    classList:{add(){},remove(){}},style:{setProperty(){}},
    setAttribute(k,v){values[k]=v},querySelector(){return {textContent:''}}
  };
  const frame={contentWindow:{postMessage:(d,origin)=>commands.push([d.command,d.value,origin])}};
  const node={style:{},querySelector:s=>s==='iframe'?frame:s==='.track'?bar:null,addEventListener(){}};
  const context=vm.createContext({
    document:{querySelector:s=>s==='.track'?bar:node,addEventListener:(k,f)=>listeners[k]=f},
    history:{state:{tvControls:true}},window:{addEventListener(){}},addEventListener(){},
    localStorage:{getItem(){return null}},console
  });
  const run=expr=>vm.runInContext(expr,context);
  run(source.slice(0,source.lastIndexOf("navigate('Home',{},'root');")));
  run("watch={time:50,durationSec:1000,row:'timeline'};showControls=()=>{}");
  return {run,commands,values,bar,context,listeners};
}
test('pointer uses the full timeline hit area and clamps both ends',()=>{
  const {run,bar,context,commands,values}=harness();
  for(const [x,expected] of [[0,0],[470,370],[600,500],[1200,999.9]]){
    context.event={target:{closest:()=>bar},clientX:x};
    run('jump(pointerTime(event))');
    assert.deepEqual(commands.at(-1),['seek',expected,'https://flixcloud.cc']);
    assert.equal(values['aria-valuenow'],Math.floor(expected));
  }
});
test('seek actions stay on the timeline and reject invalid times',()=>{
  const {run,commands}=harness();
  run("action('forward');action('rewind');jump(NaN);jump(Infinity)");
  assert.deepEqual(commands.map(x=>x[1]),[60,50]);
  assert.equal(run('watch.row'),'timeline');
});
test('all six layout choices, three themes and independent playback preferences',()=>{
  const {run}=harness();
  assert.equal(run('choices.layout.length'),6);
  assert.equal(run('choices.theme.length'),3);
  assert.equal(run('cfg.autoplay=false;cfg.auto'),true);
  assert.equal(run("header().includes('class=\"brand\"')"),false);
});
test('next episode skips unavailable items and starts continuously',()=>{
  const {run}=harness();
  run('watch.n=2;state.data={episodes:[{n:3,play:false},{n:4,play:true}]};startEpisode=(n,continuous)=>{watch.n=n;watch.continuous=continuous};advance()');
  assert.equal(run('watch.n'),4);assert.equal(run('watch.continuous'),true);
});

test('one TV toolbar has one timeline and one settings control',()=>{
  const {run}=harness();
  const toolbar=run("watch.a={title:{english:'Series'}};watch.n=1;controls()");
  assert.equal(toolbar.match(/data-action="timeline"/g).length,1);
  assert.equal(toolbar.match(/data-action="playerSettings"/g).length,1);
  const skips=Array.from(toolbar.matchAll(/data-action="(rewind|forward|skipAhead)"[^>]*>([^<]+)</g),m=>[m[1],m[2]]);
  assert.deepEqual(skips,[['rewind','−10s'],['forward','+10s'],['skipAhead','+30s']]);
  assert.doesNotMatch(toolbar,/quality|captions|\+85s|playerBrowser|provider|returnTV|screenshot|picture.in.picture|fullscreen/i);
});
test('Open in browser appears once and last in playback settings for both server states',()=>{
  const {run}=harness();
  for(const alternate of [true,false]){
    const html=run("watch.lang='dub';watch.source={name:'HD-2'};watch.alternate="+alternate+";playerSettingsContent()");
    const actions=Array.from(html.matchAll(/data-action="([^"]+)"/g),m=>m[1]);
    assert.equal(actions.at(-1),'playerBrowser');
    assert.equal(actions.filter(id=>id==='playerBrowser').length,1);
    assert.equal(actions.includes('server'),alternate);
    assert.ok(actions.includes('applyQuality')&&actions.includes('playerLang'));
    assert.match(html,/Video server<.*HD-2/);
    assert.doesNotMatch(html,/screenshot|picture.in.picture|fullscreen/i);
  }
});

test('only the forward skip button changes the timeline by 30 seconds',()=>{
  const {run,commands}=harness();
  run("action('skipAhead');action('forward');action('rewind')");
  assert.deepEqual(commands.map(x=>x[1]),[80,90,80]);
});
test('bar visibility does not remove options from player settings',()=>{
  const {run}=harness();
  run("watch.a={title:{english:'Test'}};watch.lang='sub';watch.source={name:'HD-1'};watch.alternate=true");
  assert.equal(run('cfg.bar'),'Server & soundtrack');
  for(const [i,server,audio] of [[0,true,true],[1,true,false],[2,false,true],[3,false,false]]){
    const html=run('cfg.bar=choices.bar['+i+'];controls()');
    assert.equal(html.includes('data-action="server"'),server);
    assert.equal(html.includes('data-action="playerLang"'),audio);
    assert.match(run('playerSettingsContent()'),/playerLang.*Original.*server.*HD-1.*playerBrowser/);
  }
});
test('episode layouts share audio preference, availability fallback and four-digit numbers',()=>{
  const {run}=harness();
  assert.equal(run('cfg.episodeLayout'),'Classic');
  assert.equal(run('choices.episodeLayout.join()'),'Classic,List,Grid');
  run("const ep={n:1164,t:'A & B',s:true,d:true,play:true}");
  assert.match(run('episodeButton(ep)'),/<b>1164<\/b><span>A &amp; B<\/span><small>Dub<\/small>/);
  assert.match(run("cfg.lang='sub';episodeButton(ep)"),/<small>Sub<\/small>/);
  assert.match(run("episodeButton({...ep,s:false})"),/<small>Dub<\/small>/);
  assert.match(run("cfg.lang='dub';episodeButton({...ep,d:false,filler:true})"),/<small>Filler · Sub<\/small>/);
});

test('local Library and website remain available without an account prompt',()=>{
  const {run}=harness();
  const header=run('header()');
  assert.match(header,/page:Library/);
  assert.match(header,/data-action="web"/);
  const more=run("watch=null;state.page='More';content()");
  const settings=run("sheet=(_,body)=>body;settings()");
  assert.doesNotMatch(header+more+settings,/account|sign[ -]?in|signedHome|profile/i);
});
