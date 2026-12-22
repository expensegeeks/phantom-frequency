'use strict';
let state=null,mode='home',ctx,muted=false,until=0,keys={},readout='',last=0,skyFrame=0,nextNote=0,beat=0;
const dialog=$('modal'),held=new Map();
function audio(){
 if(muted)return;
 try{if(!ctx)ctx=new AudioContext();if(ctx.state==='suspended')ctx.resume()}catch{}
}
function tone(freq,duration=.11,wait=0,type='square',vol=.035){
 if(!ctx||muted)return;
 const o=ctx.createOscillator(),v=ctx.createGain(),t=ctx.currentTime+wait;
 o.type=type;o.frequency.value=freq;v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(vol,t+.012);v.gain.exponentialRampToValueAtTime(.0001,t+duration);o.connect(v);v.connect(ctx.destination);o.start(t);o.stop(t+duration+.02)
}
function tune(...notes){notes.forEach((n,i)=>tone(n,.19,.1*i))}
function music(){
 if(!ctx||muted||ctx.currentTime<nextNote)return;
 const seq=[220,329.63,440,493.88,523.25,493.88,329.63,0,196,293.66,392,440,493.88,392,293.66,0];
 if(seq[beat])tone(seq[beat],.4,0,'triangle',.045);
 if(!(beat%4))tone([110,130.81,98,146.83][beat>>2],1.2,0,'triangle',.06);
 beat=(beat+1)%16;nextNote=ctx.currentTime+.31
}
function sound(){
 muted=!muted;
 try{localStorage.setItem('phantomMuted',muted?'1':'0')}catch{}
 if(muted)ctx?.suspend();else{audio();tune(330,660)}
 $('audio').title=(muted?'Enable':'Mute')+' sound (M)';$('audio').innerHTML=icon(muted?'mute':'sound');$('audio').setAttribute('aria-label',muted?'Enable sound':'Mute sound');
}
$('audio').onclick=sound;
try{if(localStorage.getItem('phantomMuted')==='1')sound()}catch{}
async function full(){
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{panel('info','Full screen','<p>Full screen is unavailable in this browser. Open the game in a separate tab for more space.</p>',[['Back',home]])}
}
document.onfullscreenchange=()=>{$('full').innerHTML=icon(document.fullscreenElement?'exit':'full');$('full').setAttribute('aria-label',document.fullscreenElement?'Exit full screen':'Full screen')};
$('full').onclick=full;if(!document.fullscreenEnabled)$('full').hidden=true;
const mobile=matchMedia('(pointer: coarse), (max-width: 760px), (max-height: 540px)');
let finger=null;
function cancelRoute(){finger=null;if(state)state.goal=null}
function clearHeld(){cancelRoute();keys={};held.clear();document.querySelectorAll('.held').forEach(b=>b.classList.remove('held'))}
function change(next){
 mode=next;clearHeld();
 if(dialog.open)dialog.close();
 $('home').hidden=$('tools').hidden=!!state;
 $('game').hidden=!state;
 document.body.classList.toggle('inCase',!!state)
}
function home(){
 state=null;updateCases();change('home');nextNote=0;skyFrame=0;until=0;
 $('toast').replaceChildren();dialog.replaceChildren();
 $('start').focus({preventScroll:true})
}
function play(){change('play');$('toast').textContent='';last=performance.now();$('field').focus({preventScroll:true})}
function btn(title,action,cls=''){
 const el=document.createElement('button');el.className=cls;el.textContent=title;el.onclick=()=>{audio();tone(495);action()};return el
}
function panel(next,title,content,actions,back){
 change(next);
 dialog.dataset.view=next;
 dialog.className=next==='book'?'wide':'';
 const symbol={pause:'pause',quit:'home',help:'book',book:'book',quiz:'tape',clue:'tape',retry:'tape',tune:'tower',confirm:'tower',end:'tower',challenge:'clock'}[next];
 dialog.innerHTML='<div class="dialogTop">'+(symbol?'<i>'+icon(symbol)+'</i>':'')+'<h2 id="heading">'+title+'</h2></div><div class="sheet">'+content+'</div>';
 if(back){const b=btn('',back,'square');b.innerHTML=icon('close');b.setAttribute('aria-label','Close');dialog.querySelector('.dialogTop').append(b)}
 const stack=document.createElement('div');stack.className='stack';
 for(const [label,fn,cl] of actions){
  const el=btn(label,fn,cl);
  if(fn===home||fn===openQuit)el.insertAdjacentHTML('afterbegin','<i>'+icon('home')+'</i>');
  stack.append(el)
 }
 dialog.querySelector('.sheet').append(stack);
 dialog.showModal();
 const first=stack.querySelector('button');if(first)first.focus({preventScroll:true});
 dialog.querySelector('.sheet').scrollTop=0
}
function toast(msg,d=3){const el=$('toast');delete el.dataset.objective;el.textContent=msg;until=state.elapsed+d}
let storyMask=readWins();
function caseTitle(){
 return state.hard?'Night Shift':state.episode?.title||'Free play'
}
function tapeRow(){
 return '<div class="tapeRow" aria-hidden="true">'+state.tapes.map(t=>'<i class="'+(t.solved?'found':'')+'">'+icon('tape')+'</i>').join('')+'</div>'
}
function start(hard=false,index=nextStory(storyMask)){
 audio();state=hard?newCase(Math.random,true):broadcastCase(index);readout='';tune(330,494,660,880);play();hud();render(state,0);
 toast(hard?'Night Shift / 4 tapes, 6 photos, 75 seconds':caseTitle()+' / '+(mobile.matches?'Tap a gold tape or Find tape.':'Read a gold tape.'),4)
}
$('start').onclick=()=>start();
const filesButton=btn('Cases',()=>caseFiles(home),'big');
filesButton.id='caseList';
$('how').before(filesButton);
function updateCases(){
 filesButton.textContent='Cases '+solvedCount(storyMask)+'/'+broadcasts.length
}
updateCases();
function caseFiles(back=help){
 const options=broadcasts.map((story,i)=>[(i+1)+". "+story.title,()=>start(false,i),i===nextStory(storyMask)?'primary':'']);
 options.push(['Free play',()=>start(false,broadcasts.length),nextStory(storyMask)===broadcasts.length?'primary':'']);
 panel('cases','Case files','<p>Stories solved '+solvedCount(storyMask)+' of '+broadcasts.length+'. Free play mixes the original tapes.</p>',options,back);
 dialog.querySelectorAll('.stack button').forEach((b,i)=>{
  if(i<broadcasts.length&&(storyMask&(1<<i))){
   b.insertAdjacentHTML('afterbegin','<i aria-hidden="true">'+icon('tape')+'</i>');
   b.setAttribute('aria-label',broadcasts[i].title+', solved')
  }
 })
}
function challenge(){
 panel('challenge','Night Shift','<p>You have <strong>75 seconds</strong>. Collect all four tapes and photograph all six ghosts. The phantoms move faster, and you’ll need to interpret the clues.</p><p>The clock still pauses while you read. One final guess decides the case.</p>',[['Start Night Shift',()=>start(true),'primary'],['Home Screen',home]],home)
}
function help(){
 audio();tone(550);
 const tip=(n,str)=>'<li><i>'+icon(n)+'</i><span>'+str+'</span></li>';
 const touch=mobile.matches;
 const move=touch?'Tap to walk, hold either side to keep moving, or tap the map to travel. Swipe up or tap <strong>Jump</strong> to dodge pink static.':'Hold <strong>W</strong> to walk. Steer with <strong>A / D</strong> or <strong>← / →</strong>. Press <strong>Space</strong> to jump over pink static.';
 const costs=rules(state?.hard);
 const goal=state?.hard?'You have 75 seconds to solve four tapes and photograph all six ghosts.':'You have four minutes to solve 4 tapes and photograph the ghost that matches the clues. Extra photos earn bonus points.';
 panel('help','How to play','<p>'+goal+'</p><ul class="tips">'+
 tip('right',move+' Each hit costs '+costs.hit+' seconds.')+
 tip('tape','Find two tapes per floor. '+(touch?'Tap a tape to read it. '+(state?.hard?'Tap the lift doors or the blue map arrow to change floors.':'Find tape walks you to the next one. Tap Lift to switch floors.'):'Press <strong>Enter</strong> at a tape or the center lift.')+' A wrong answer costs '+costs.wrong+' seconds.')+
 tip('camera',touch?'Tap a ghost to photograph it. '+(state?.hard?'Tap Photo when white corners appear.':'Photo follows the nearest ghost. After four clues, Find takes you to the right section.'):'When white corners frame a ghost, press <strong>F</strong> to capture it and stop its static.')+
 tip('book',(touch?'Tap the <strong>book</strong>':'Press <strong>C</strong>')+' to compare photos with the clues. Choose the ghost and its FM station. '+(state?.hard||state?.retries===0?'You get one guess.':'You get a second try with a hint.'))+
 '</ul><p>Reading pauses the clock. '+(touch?'Tap the house to quit.':'Press <strong>Esc</strong> for the pause menu.')+'</p>',[[state?'Resume':'Start Game',state?play:start,'primary'],...(!state?[['Case files',caseFiles],['Night Shift',challenge]]:[])],state?pause:home)
}
$('how').onclick=help;
function confirmQuit(back=play){
 if(!state)return;
 panel('quit','Leave this case?','<p>Quitting clears this case’s clues, photos and score. Your best score stays saved.</p>',
  [['Keep playing',play,'primary'],['Quit to Home Screen',home,'leave']],back)
}
function openQuit(){confirmQuit(pause)}
$('quit').onclick=()=>confirmQuit();
function pause(){
 if(!state)return;
 const bonus=!state.errors&&!state.misses&&!state.hits?'+300 available':'Lost';
 const status='<div class="statusLine"><h3>'+caseTitle()+'</h3><span class="pixel">'+$('time').textContent+'</span></div>';
 const stats='<div class="caseStats"><span>Score <b>'+state.score+'</b></span><span>Clean case <b>'+bonus+'</b></span></div>';
 panel('pause','Paused',status+'<p>'+objective()+'</p>'+stats,[['Resume',play,'primary'],['How to play',help],[muted?'Enable sound':'Mute sound',()=>{sound();pause();dialog.querySelector(".sound").focus()},'sound'],['Quit to Home Screen',openQuit,'leave']],play)
}
$('pause').onclick=pause;
function objective(){
 const floor=state.tapes.filter(t=>!t.solved&&t.deck===state.deck);
 if(!ready(state)){
  if(!floor.length)return 'Use the center lift to reach the '+decks[1-state.deck]+'.';
  return 'Read the '+(floor[0].x<lift?'west':'east')+' tape in the '+decks[state.deck]+'.'
 }
 if(state.hard){
  if(completion(state))return 'Open the casebook and identify the ghost.';
  const g=state.ghosts.find(g=>!g.photo&&g.deck===state.deck);
  return !g?'Use the lift to find more ghosts.':'Photograph the ghost in the '+['west','center','east'][g.index%3]+' section.'
 }
 const target=state.ghosts[state.target];
 if(target.photo)return 'Open the casebook to match the ghost and FM station.';
 if(target.deck!==state.deck)return 'Take the lift to the '+decks[target.deck]+' for the missing photo.';
 return 'Photograph the matching ghost in the '+['west','center','east'][target.index%3]+' section.'
}
function read(){
 const n=near(state);
 if(n==='lift'){
 if(!ride(state))return;
 clearHeld();hud();tune(262,393,524);
 toast(decks[state.deck]+' / '+objective(),3);return
 }
 if(!n&&liftAvailable(state,viewWidth())){
  clearHeld();state.goal={kind:'read',x:lift};
  toast('Going to the '+decks[1-state.deck],1.5);return
 }
 if(!n){toast('Move closer to a tape or the lift.');return}
 if(n.solved){book();return}
 const q=n.question;
 panel('quiz',q[0],'<div class="passage"><h3>'+decks[n.deck]+' / Tape '+(1+state.tapes.indexOf(n))+'</h3><p>'+q[1]+'</p><strong>'+q[2]+'</strong></div>',[],play);
 const stack=dialog.querySelector('.stack');
 n.order.forEach((i,j)=>{
 const b=btn(q[3+i],()=>{
 const ok=answer(state,n,i);hud();
 if(ok===undefined)return;
 if(!ok){
 if(!state.time){finish(false,true);return}
 tone(135,.4);panel('retry','Signal lost','<p>That answer cost '+rules(state.hard).wrong+' seconds. Read the passage again for the detail you missed.</p>',[['Try again',read,'primary'],['Back to station',play]],play);return
 }
 tune(440,554,660,880);
 panel('clue','Clue recovered',tapeRow()+'<h3>'+caseTitle()+' / '+clues(state)+' of 4</h3><p><strong>'+n.hint+'</strong></p><p>'+objective()+'</p>',[['Continue',()=>{play();guide()},'primary'],['Casebook',book]],play)
 },'answer');
 const span=document.createElement('span');span.textContent=j+1;b.prepend(span);stack.append(b)
 });
 stack.firstChild.focus({preventScroll:true})
}
function guide(){toast(objective(),3)}
function snap(){
 if(state.cool>0)return;
 if(mobile.matches&&!state.hard&&!targetInFrame(state)){
  const ghost=state.ghosts.filter(g=>!g.photo&&g.deck===state.deck).sort((a,b)=>Math.abs(a.x-state.x)-Math.abs(b.x-state.x))[0];
  if(ghost){state.goal={kind:'photo',ghost};toast('Following the nearest ghost',1.4);return}
 }
 if(shots(state)===6){guide();return}
 if(state.ghosts.every(g=>g.deck!==state.deck||g.photo)){toast('No ghosts here. Take the center lift.');return}
 const g=photograph(state);
 state.shotAt=state.elapsed;
 state.shotDirection=g?Math.sign(g.x-state.x)||state.face:state.face;
 tone(990,.055);tone(110,.095,.055);
 if(g){
  develop(state,g);tune(392,659);
  toast(g.name+'  +150'+(completion(state)?' / Casebook':''),2);
  $('toast').prepend(portrait(g));hud()
 }else toast('Missed! Wait for white corners.',1.35)
}
function evidence(){
 return '<div class="evidence">'+state.tapes.map((t,i)=>'<div class="'+(t.solved?'':'lost')+'"><i>'+icon('tape')+'</i>'+(t.solved?t.hint.replace(/(\d+\.\d) FM/g,'$1&nbsp;FM'):'Tape '+(i+1)+' / '+decks[t.deck]+' / '+(t.x<lift?'West':'East'))+'</div>').join('')+'</div>'
}
function book(selected=null){
 const can=completion(state)&&shots(state)>0;
 panel('book','Casebook','<div class="notes">'+evidence()+'<p>'+(can?'Match a ghost to the first three clues.'+(!state.hard&&!state.ghosts[state.target].photo?' '+objective():''):objective())+'</p></div><div class="suspects"></div>',[['Back to station',play,'primary']],play);
 for(const g of state.ghosts){
 const el=btn(g.photo?g.name:'?',()=>choose(g));el.disabled=!g.photo||!can;
 if(g.photo)el.prepend(portrait(g));
 const s=document.createElement('small');
 const lines=g.photo?traits(g.code):[decks[g.deck],['West','Center','East'][g.index%3]];
 for(const text of lines){const row=document.createElement('span');row.textContent=text;s.append(row)}
 el.append(s);dialog.querySelector('.suspects').append(el);
 }
 const pick=selected?dialog.querySelectorAll('.suspects button')[selected.index]:dialog.querySelector('.suspects button:enabled');
 if(pick)pick.focus({preventScroll:!selected})
}
function choose(g){
 const review=()=>book(g);
 panel('tune','Tune the radio','<div class="center"><h3>'+g.name+'</h3><span>'+traits(g.code).join(' · ')+'</span></div>'+evidence()+'<p>Which FM station should you tune to?</p><div class="radios"></div>',[['Back to casebook',review]],review);
 dialog.querySelector('.center').prepend(portrait(g));
 for(const f of stations)dialog.querySelector('.radios').append(btn(f,()=>{
 const retry=state.retries>0;
 panel('confirm',retry?'Check signal':'Final guess','<p>Tune out <strong>'+g.name+'</strong> on <strong>'+f+' FM</strong>? '+(retry?'You have one retry.':'This is your last guess.')+'</p>',[['Lock in guess',()=>{
  const outcome=submitGuess(state,g,f);
  if(outcome==='win'||outcome==='loss')return finish(outcome==='win');
  if(outcome==='incomplete')return review();
  tone(220,.15);
  panel('retry','One more try','<p>'+outcome+'</p><p>You kept your photos and clues. You have one guess left.</p>',[['Review clues',review,'primary'],['Back to station',play]],review)
 },'primary'],['Review clues',review]],review)
 }))
 dialog.querySelector('.radios button').focus({preventScroll:true})
}
function plural(n,word){return n+' '+word+(n===1?'':'s')}
function finish(win,timeout=false){
 const g=state.ghosts[state.target],{total,timeBonus,accuracyBonus}=result(state,win);
 const key=state.hard?'phantomNightBest':'phantomBest';
 let best=0;try{
  best=Number(localStorage.getItem(key))||0;
  if(win&&total>best){best=total;localStorage.setItem(key,String(total))}
 }catch{best=win?total:0}
 if(win)tune(330,440,554,660,880,1108,1320);else tune(330,294,220,165);
 const episode=broadcasts.indexOf(state.episode);
 if(win&&episode>=0){
  storyMask=storyMask|readWins()|(1<<episode);
  try{localStorage.setItem('phantomSolvedStories',String(storyMask))}catch{}
 }
 const next=state.episode?(win?(nextStory(storyMask)<broadcasts.length?'Next case':'Free play'):'Retry case'):'New case';
 const actions=[[next,()=>start(state.hard,win&&state.episode?nextStory(storyMask):episode),'primary']];
 if(!state.hard)actions.push(['Night Shift',challenge]);
 actions.push(['Quit to Home Screen',home]);
 const breakdown='<div class="breakdown"><span>Evidence <b>'+state.score+'</b></span><span>Time <b>+'+timeBonus+'</b></span><span>Clean case <b>+'+accuracyBonus+'</b></span></div>';
 const review=win&&state.episode?state.episode.ending:win?(accuracyBonus?'Perfect run. No misses, wrong answers or static hits.':'The midnight show is back on the air.'):timeout?'Time ran out before the broadcast.':'That guess missed the phantom.';
 panel('end',win&&state.episode?'Solved '+solvedCount(storyMask)+' of '+broadcasts.length:win?'Signal restored':timeout?'Midnight!':'Wrong signal','<div class="center result"><div><h3>'+g.name+' / '+state.station+' FM</h3><p>'+review+'</p></div></div>'+breakdown+'<p class="pixel">Score '+total+' / Best '+best+'</p><small class="record">'+[plural(state.errors,'wrong answer'),plural(state.misses,'missed shot'),plural(state.hits,'hit'),plural(state.dodges,'dodge')].map(str=>'<span>'+str+'</span>').join('')+'</small>',actions);
 dialog.querySelector('.center').prepend(portrait(g))
}
function hud(){
 const s=state,n=near(s),t=Math.ceil(s.time);
 const update=[decks[s.deck],String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0'),clues(s)+'/4',s.hard?shots(s)+'/6':String(shots(s)),mobile.matches&&!s.hard?guideAction(s).label:liftAvailable(s,viewWidth())?'Lift':n?.solved?'Log':'Read'];
 if(readout!==update.join()){
 ['place','time','nT','nG','read'].forEach((id,i)=>$(id).textContent=update[i]);$('clock').style.color=t<30?'#ff7884':'';const photoLabel=s.hard?'Ghost photos: '+shots(s)+' of 6 required':'Ghost photos: '+shots(s)+' captured (matching ghost required)';$('nG').parentElement.title=photoLabel;$('nG').parentElement.setAttribute('aria-label',photoLabel);readout=update.join()
 }
 $('reload').style.width=(s.cool/s.charge*100)+'%';
 $('snap').classList.toggle('locked',!!targetInFrame(s));
 $('snap').classList.toggle('charging',s.cool>0);
 if($('snapText').textContent!==(s.cool>0?'Wait':'Photo'))$('snapText').textContent=s.cool>0?'Wait':'Photo';
 $('bookBtn').classList.toggle('locked',completion(s)&&shots(s)>0);
 $('inspect').classList.toggle('locked',!!n&&!n.solved);
 if(s.elapsed>=until){
  const el=$('toast'),next=objective();
  if(el.textContent!==next||!el.hasAttribute('data-objective')){el.textContent=next;el.dataset.objective='true'}
 }
}
// Resolve taps against the scene at press time, before the camera scrolls.
const field=$('field');
field.onpointerdown=e=>{
 if(mode!=='play'||finger||e.button!==0)return;
 e.preventDefault();audio();field.setPointerCapture(e.pointerId);
 const rect=field.getBoundingClientRect(),w=viewWidth();
 const u=(e.clientX-rect.left)*w/rect.width,y=(e.clientY-rect.top)*220/rect.height;
 const goal=tapGoal(state,w,u,y);
 finger={id:e.pointerId,x:e.clientX,y:e.clientY,start:performance.now(),goal,
  side:e.clientX<rect.left+rect.width/2?-1:1,holdable:y<199&&goal.kind==='walk'};
};
field.onpointermove=e=>{
 if(!finger||finger.id!==e.pointerId)return;
 if(finger.y-e.clientY>32 && finger.y-e.clientY>Math.abs(e.clientX-finger.x)){
  if(finger.holding)state.goal=null;
  finger=null;act('jump');return
 }
 if(finger.holdable){
  const r=field.getBoundingClientRect();
  finger.side=e.clientX<r.left+r.width/2?-1:1
 }
};
field.onpointerup=e=>{
 if(!finger||finger.id!==e.pointerId||mode!=='play')return;
 const goal=finger.holding?null:finger.goal;finger=null;
 if(goal?.kind==='read'&&goal.x===lift){
  clearHeld();
  if(near(state)==='lift'){read();return}
  toast('Going to the '+decks[1-state.deck],1.5)
 }
 state.goal=goal;
};
field.onpointercancel=field.onlostpointercapture=e=>{
 if(finger?.id===e.pointerId)cancelRoute()
};
field.oncontextmenu=e=>e.preventDefault();
function arrive(){
 const goal=state.goal;
 if(!goal||approach(state,goal))return;
 if(goal.kind==='photo'&&!goal.ghost.photo){
  if(state.cool>0)return;
  state.goal=null;snap()
 }else{
  state.goal=null;
  if(goal.kind==='read')read();
  else if(goal.guided)toast('Tap a ghost or press Photo.',3)
 }
}
function act(a){
 if(mode!=='play')return;audio();
 if(a!=='jump')cancelRoute();
 if(a==='jump'&&jump(state)){tone(400);tone(600,.07,.055)}
 if(a==='snap')snap();
 if(a==='read'){
  if(!mobile.matches||state.hard||keys.Enter==='read')return read();
  const goal=guideAction(state);
  if(goal.kind==='book')return book();
  if(goal.label==='Read'||(goal.x===lift&&near(state)==='lift'))return read();
  state.goal=goal;
  toast(goal.x===lift?'Going to the '+decks[1-state.deck]:goal.kind==='walk'?'Tap the ghost to take a photo.':'Walking to the tape',1.6)
 }
 if(a==='book')book()
}
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey)return;
 if(e.repeat&&['Space','Enter','Escape','KeyP'].includes(e.code)){e.preventDefault();return}
 if(e.code==='KeyM'&&!e.repeat){sound();if(mode==='pause')dialog.querySelector('.sound').textContent=muted?'Enable sound':'Mute sound';return}
 if(document.fullscreenEnabled&&e.code==='KeyF'&&mode==='home'&&!e.repeat){full();return}
 if(dialog.open){

 if(mode==='quiz'&&['1','2','3'].includes(e.key)&&!e.repeat){dialog.querySelectorAll('.answer')[+e.key-1].click();return}
 if(['ArrowDown','ArrowUp','ArrowLeft','ArrowRight'].includes(e.code)){
  const options=[...dialog.querySelectorAll('button:not(:disabled):not(.square)')];
  if(options.length){
   const delta=['ArrowDown','ArrowRight'].includes(e.code)?1:-1;
   const pos=options.indexOf(document.activeElement);
   if(mode==='book'&&pos>=0&&document.activeElement.closest('.suspects')&&['ArrowDown','ArrowUp'].includes(e.code)){
    const cards=[...dialog.querySelectorAll('.suspects button')];
    const cols=getComputedStyle(dialog.querySelector('.suspects')).gridTemplateColumns.split(' ').length;
    const start=cards.indexOf(document.activeElement);
    let next=start+cols*delta;
    while(cards[next]?.disabled)next+=cols*delta;
    (cards[next]||dialog.querySelector('.stack button')).focus();e.preventDefault();return
   }
   const index=pos<0?(delta>0?0:options.length-1):(pos+delta+options.length)%options.length;
   options[index].focus();e.preventDefault()
  }
 }
 if(mode==='book'&&e.code==='KeyC'&&!e.repeat)play();
 return
 }
 if(mode==='home'){
 if(['ArrowDown','ArrowUp','KeyW','KeyS'].includes(e.code)){
  e.preventDefault();
  const down=e.code==='ArrowDown'||e.code==='KeyS';
  const focus=document.activeElement;
  const list=[$('start'),filesButton,$('how')],i=list.indexOf(focus);
  const next=list[i<0?(down?0:2):(i+(down?1:2))%3];
  if(!e.repeat)next.focus({preventScroll:true});
  return
 }
 if(e.code==='Enter'&&!e.repeat&&e.target.tagName!=='BUTTON')start();return
 }
 if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();if(!e.repeat)pause();return}
 let a=mapping[e.code];if(!a)return;
 if(e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible')&&e.code==='Enter'&&!e.repeat)return;
 if(['left','right','forward'].includes(a))cancelRoute();
 e.preventDefault();keys[e.code]=a;if(!e.repeat)act(a)
});
document.addEventListener('keyup',e=>delete keys[e.code]);
dialog.oncancel=e=>{e.preventDefault();if(mode==='end'){home();return}dialog.querySelector('.square')?.click()};
for(const el of document.querySelectorAll('[data-action]')){
 const a=el.dataset.action;
 el.addEventListener('pointerdown',e=>{
 e.preventDefault();el.setPointerCapture(e.pointerId);held.set(e.pointerId,a);el.classList.add('held');act(a)
 });
 const release=e=>{held.delete(e.pointerId);el.classList.remove('held')};
 el.onlostpointercapture=el.onpointerup=el.onpointercancel=release;
 el.onclick=e=>{if(e.detail===0)act(a)}
}
window.addEventListener('blur',()=>{clearHeld();if(mode==='play')pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play')pause()});
function frame(now){
 const dt=Math.max(0,(now-last)/1000);last=now;
 if(!state){if(!skyFrame||(!reduce&&now-skyFrame>49)){night(now/1000);skyFrame=now}}
 else if(mode==='play'){
 const moves=[...Object.values(keys),...held.values()];const manual=walkDirection(state,moves);
 if(manual)cancelRoute();
 if(finger?.holdable&&now-finger.start>=235){
  finger.holding=true;state.goal={kind:'walk',x:finger.side<0?24:876}
 }
 if(dt>2){pause();requestAnimationFrame(frame);return}
 const wasAirborne=state.y>0;
 const prev=state.dodges,windup=state.ghosts.some(g=>g.warning>0);
 let hit=false;
 for(let remaining=dt;remaining>0&&state.time>0;remaining-=1/90){
  const dir=state.goal?approach(state,state.goal):manual;
  if(tick(state,Math.min(1/90,remaining),dir))hit=true
 }
 if(wasAirborne&&!state.y){state.landedAt=state.elapsed;state.landedX=state.x;tone(96,.075,0,'triangle',.045)}
 if(hit){toast('Static hit!  -'+rules(state.hard).hit+' seconds',1.5);tone(123,.3,0,'sawtooth')}
 else if(prev!==state.dodges){toast('Dodged!',.8);tone(774,.09)}
 else if(!windup&&state.ghosts.some(g=>g.warning>0)){tone(195,.11);tone(175,.12,.13)}
 if(state.time)arrive();
 if(mode==='play')music();
 hud();render(state,state.elapsed);if(!state.time)finish(false,true)
 }
 requestAnimationFrame(frame)
}
window.addEventListener('resize',()=>{skyFrame=0;if(finger)cancelRoute();if(state)render(state,state.elapsed)});
requestAnimationFrame(frame)
