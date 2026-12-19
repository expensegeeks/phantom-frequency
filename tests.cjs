const {test}=require('node:test'), assert=require('node:assert/strict');
const {newCase,traits,ready,clues,shots,near,photograph,tick,verdict,stations,TAPES}=require('./dist/logic');
let seed=444;function rand(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
test('10,000 seeded cases each allow exactly one winning photo and station',()=>{
 const seen=new Set(),banks=new Set();
 for(let i=0;i<10000;i++){
 const s=newCase(rand);
 assert.equal(new Set(s.ghosts.map(g=>g.code)).size,6);
 assert(!ready(s));assert.equal(shots(s),0);
 const answers=s.ghosts.filter(g=>traits(g.code).every((v,j)=>s.tapes[j].hint===v));
 assert.equal(answers.length,1);
 const g=answers[0];assert.equal(s.tapes[3].hint,s.station+' FM');
 seen.add(g.index+' '+s.station);
 for(const t of s.tapes){assert.deepEqual(t.order.slice().sort(),[0,1,2]);banks.add(t.question[0]);t.solved=true}
 assert.equal(clues(s),4);assert(!verdict(s,g,s.station));g.photo=true;assert(verdict(s,g,s.station));
 s.tapes[2].solved=false;assert(!verdict(s,g,s.station));s.tapes[2].solved=true;
 let victories=0;for(const q of s.ghosts){q.photo=true;for(const f of stations)if(verdict(s,q,f))victories++}
 assert.equal(victories,1)
 }
 assert.equal(seen.size,18);assert.equal(banks.size,12)
});
test('all passages have 3 different answer choices',()=>{
 for(const q of TAPES.flat()){assert.equal(q.length,6);assert.equal(new Set(q.slice(3)).size,3)}
});
test('floor changes, tape positions, and movement bounds',()=>{
 const s=newCase(rand);
 for(const t of s.tapes){s.deck=t.deck;s.x=t.x;assert.equal(near(s),t);s.deck=1-s.deck;assert.notEqual(near(s),t);s.x=450;assert.equal(near(s),'lift')}
 for(let i=0;i<100;i++)tick(s,.1,-1);assert.equal(s.x,24);
 for(let i=0;i<100;i++)tick(s,.1,1);assert.equal(s.x,876)
});
test('camera respects range, floor, charge and duplicate scores',()=>{
 const s=newCase(rand);assert(!photograph(s,55));assert.equal(shots(s),0);
 s.x=250;assert(!photograph(s,90));
 for(let i=0;i<15;i++)tick(s,.1,0);
 s.orbs=[{source:0},{source:1}];assert.equal(photograph(s,90).index,0);assert.deepEqual(s.orbs,[{source:1}]);assert.equal(shots(s),1);
 s.cool=0;assert(!photograph(s,90));assert.equal(s.score,150)
});
test('static, jump immunity, and timer expiry',()=>{
 const s=newCase(rand);s.safe=0;s.orbs=[{x:s.x,dx:0,life:2}];assert(tick(s,.05,0));assert.equal(s.time,235.95);
 s.safe=0;s.vy=215;for(let i=0;i<4;i++) tick(s,.05,0);assert(s.y>16);s.orbs=[{x:s.x,dx:0,life:.01}];assert(!tick(s,.05,0));
 for(let i=0;i<20;i++)tick(s,.05,0);assert.equal(s.y,0);s.time=.03;tick(s,.1,0);assert.equal(s.time,0)
});
test('a moving player can catch each ghost at phone targeting distance',()=>{
 for(let i=0;i<100;i++){
 const s=newCase(rand);
 for(const d of [0,1]){
 s.deck=d;s.x=24;s.orbs=[];
 for(let j=0;j<600;j++){
 tick(s,1/60,1);
 if(s.ghosts.some(g=>g.deck===s.deck&&!g.photo&&Math.abs(g.x-s.x)<53))photograph(s,53)
 }
 }
 assert(s.time>0);assert.equal(shots(s),6)
 }
})
const {reach,result,completion,answer,ride,targetInFrame}=require('./dist/logic');
test('recharging removes focus, nearest reticle is the only photo, a miss costs longer',()=>{
 const s=newCase(rand);s.x=320;s.ghosts[0].x=292;s.ghosts[1].x=342;
 const focus=targetInFrame(s);
 assert.equal(focus,s.ghosts[1]);assert.equal(photograph(s),focus);assert.equal(shots(s),1);
 assert(!targetInFrame(s));const quick=s.cool;
 s.cool=0;s.x=600;assert(!photograph(s));assert.equal(s.misses,1);assert(s.cool>quick);
 assert(!result(s,true).accuracyBonus)
});
test('camera timing independent of viewport, spam misses, deliberate shots succeed',()=>{
 const run=(precise)=>{
 const s=newCase(()=>.5)
 for(const d of [0,1]){
  s.deck=d;s.orbs=[];s.x=24;
  for(let i=0;i<540;i++){
   tick(s,1/60,1);
   if(!precise||targetInFrame(s))photograph(s)
  }
 }
 return s};
 const clean=run(true),spam=run(false);
 assert.equal(shots(clean),6);assert.equal(clean.misses,0);
 assert(shots(spam)<shots(clean));assert(spam.misses>0)
});
test('warning precedes an attack, lift clears danger, wrong floor cannot answer',()=>{
 const s=newCase(rand);s.x=125;s.ghosts[0].delay=0;
 tick(s,.01,0);assert(s.ghosts[0].warning>0);assert(!s.orbs.length);assert(!ride(s));
 for(let i=0;i<89;i++)tick(s,1/60,0);assert.equal(s.orbs.length,0);
 tick(s,2/60,0);assert(s.orbs.length);
 s.x=450;assert(ride(s));assert.equal(s.deck,1);assert(!s.orbs.length);assert(s.ghosts.every(g=>g.warning===0));
 s.x=140;assert.equal(answer(s,s.tapes[0],0),undefined);assert(!clues(s))
});
test('failed answer, retry, duplicate protection and expiry',()=>{
 const s=newCase(rand);const t=s.tapes[0];s.x=t.x;
 assert.equal(answer(s,t,1),false);assert.equal(s.time,235);assert.equal(s.errors,1);
 assert(answer(s,t,0));assert(!answer(s,t,0));assert.equal(s.score,250);
 s.x=s.tapes[1].x;s.time=4;assert.equal(answer(s,s.tapes[1],2),false);assert.equal(s.time,0);assert(!answer(s,s.tapes[1],0));
 assert.equal(result(s,false).total,250);
 const clean=newCase(rand);assert.equal(clean.time,240);assert.equal(clean.errors+clean.score+shots(clean)+clues(clean),0)
});
test('Night Shift clues uniquely decode the target in 10,000 cases and require six photos',()=>{
 for(let i=0;i<10000;i++){
  const s=newCase(rand,true);assert.equal(s.time,75);
  for(let t of s.tapes)t.solved=true;
  const [eye,head,badge,radio]=s.tapes.map(t=>t.hint);
  const expected=Number(eye.includes('Each'))+2*head.includes('royal')+4*badge.includes('pulse');
  const station=radio.includes('below')?(94.7-6.4).toFixed(1):radio.includes('above')?(94.7+8.4).toFixed(1):((90.7+98.7)/2).toFixed(1);
  const chosen=s.ghosts.find(g=>g.code===expected);assert(chosen);chosen.photo=true;
  assert(!completion(s));assert(!verdict(s,chosen,station));
  for(const g of s.ghosts)g.photo=true;
  assert(completion(s));assert(verdict(s,chosen,station));
  assert(!verdict(s,chosen,stations.find(f=>f!==station)));
  assert(!verdict(s,s.ghosts.find(g=>g!==chosen),station));
  s.time=0;assert(!verdict(s,chosen,station))
 }
});
test('bonus requires a win with no mistakes and never applies to a loss',()=>{
 const s=newCase(rand);s.score=1900;s.time=15.1;
 assert.equal(result(s,true).total,2360);assert.equal(result(s,false).total,1900);
 for(const kind of ['errors','hits','misses'])assert.equal(result({...s,[kind]:1},true).total,2060)
});
test('timeout occurs even after all threats are cleared',()=>{
 const s=newCase(rand,true);s.ghosts.forEach(g=>g.photo=true);
 for(let i=0;i<4501;i++)tick(s,1/60,0);assert.equal(s.time,0);
 assert.equal(s.hits,0);assert.equal(s.orbs.length,0)
})
test('same intended movement and photo sequence on desktop and phone',()=>{
 const runs=[148,390,844].map(width=>{
  const s=newCase(()=>.4),timeline=[];
  for(let i=0;i<540;i++){
   tick(s,1/60,1);
   const g=targetInFrame(s);
   if(g){
    const cameraX=Math.round(Math.max(0,Math.min(s.x-width/2,900-width)));
    assert(g.x-cameraX>=0&&g.x-cameraX<width);
    timeline.push([i,photograph(s).name])
   }
  }
  return timeline
 });
 assert.equal(runs[0].length,3);assert.deepEqual(runs[0],runs[1]);assert.deepEqual(runs[1],runs[2])
})
const {mapping,walkDirection,jump}=require('./dist/logic');
test('W walks forward, Space jumps while walking, F takes photos',()=>{
 const s=newCase(rand);
 const step=(...codes)=>tick(s,1/60,walkDirection(s,codes.map(k=>mapping[k])));
 assert.equal(mapping.KeyW,'forward');assert.equal(mapping.Space,'jump');assert.equal(mapping.KeyF,'snap');
 const start=s.x;step('KeyW');assert(s.x>start);assert.equal(s.y,0);
 const x=s.x;assert(jump(s));step('KeyW','Space');assert(s.y>0&&s.x>x);
 assert(!jump(s));assert.equal(s.cool,0);assert.equal(s.misses,0);
 for(let i=0;i<60;i++)step('KeyW');
 assert.equal(s.y,0);assert(photograph(s));assert.equal(shots(s),1);
});
test('W follows turns, stops on release, and cannot double movement speed',()=>{
 const s=newCase(rand);
 assert.equal(walkDirection(s,[]),0);
 for(const k of ['KeyA','ArrowLeft','KeyD','ArrowRight']){
  const expected=k==='KeyA'||k==='ArrowLeft'?-1:1;
  const dir=walkDirection(s,[mapping.KeyW,mapping[k]]);
  assert.equal(dir,expected);tick(s,.05,dir);
  assert.equal(walkDirection(s,[mapping.KeyW]),expected)
 }
 assert.equal(walkDirection(s,['left','right','forward']),0);
});

const {tapGoal,approach,cameraX,ghostHeight}=require('./dist/logic');
function followTap(s,goal){
 for(let i=0;i<900;i++){
  const dir=approach(s,goal);
  if(!dir)return;
  tick(s,1/90,dir)
 }
 assert.fail('Destination never reached')
}
test('Floor taps use the scrolling camera and stop at the chosen spot',()=>{
 const s=newCase(rand);
 for(const width of [148,266,680,900]){
  s.x=470;
  const x=cameraX(s,width)+width*.7;
  const goal=tapGoal(s,width,width*.7,190);
  assert.equal(goal.kind,'walk');
  followTap(s,goal);assert(Math.abs(s.x-x)<=1);
 }
});
test('Map taps reach the center lift and clamp to the walls',()=>{
 for(const width of [148,660]){
  const s=newCase(rand),bar=Math.min(width-28,235);
  for(const [offset,dest] of [[-.5,24],[.5,876],[0,450]]){
   const goal=tapGoal(s,width,width/2+offset*bar,208);
   followTap(s,goal);assert(Math.abs(s.x-dest)<=1)
  }
  assert.equal(near(s),'lift')
 }
});
test('Tapping tapes and their repositioned prompts selects the correct clue',()=>{
 const s=newCase(rand);
 for(const tape of s.tapes){
  s.deck=tape.deck;s.x=tape.x-60;
  const cam=cameraX(s,148),goal=tapGoal(s,148,tape.x-cam,94);
  assert.equal(goal.kind,'read');followTap(s,goal);
  assert.equal(near(s),tape);
  assert.deepEqual(tapGoal(s,148,99,74),goal)
 }
});
test('A distant lift tap reaches the lift and enables a floor change',()=>{
 const s=newCase(rand),goal=tapGoal(s,680,450,45);
 assert.equal(goal.kind,'read');followTap(s,goal);
 assert.equal(near(s),'lift');assert(require('./dist/logic').ride(s));assert.equal(s.deck,1)
});
test('Tapping a moving ghost follows it to camera range without a missed shot',()=>{
 for(const hard of [true,false]){
  const s=newCase(rand,hard),g=s.ghosts[0];
  const goal=tapGoal(s,680,g.x,ghostHeight(s,g));
  assert.equal(goal.ghost,g);followTap(s,goal);
  assert.equal(photograph(s),g);assert.equal(s.misses,0);
  assert.equal(tapGoal(s,680,g.x,ghostHeight(s,g)).kind,'walk')
 }
});

const {submitGuess,rules}=require('./dist/logic');
function finalCase(hard=false){
 const s=newCase(rand,hard);
 for(const t of s.tapes)t.solved=true;
 for(const g of s.ghosts)g.photo=true;
 return s
}
test('A wrong photo points to a mismatched clue, preserves evidence and allows a win',()=>{
 const s=finalCase(),other=s.ghosts.find(g=>g.index!==s.target);
 const clue=traits(other.code).findIndex((v,i)=>v!==s.tapes[i].hint);
 assert.match(submitGuess(s,other,s.station),new RegExp('tape '+(clue+1)));
 assert.equal(s.retries,0);assert.equal(shots(s),6);assert.equal(clues(s),4);
 assert.equal(submitGuess(s,s.ghosts[s.target],s.station),'win');
 assert.equal(result(s,true).accuracyBonus,0)
});
test('A wrong frequency gets one hint in Standard and no retry in Night Shift',()=>{
 for(const hard of [false,true]){
  const s=finalCase(hard),g=s.ghosts[s.target],wrong=stations.find(f=>f!==s.station);
  if(!hard)assert.match(submitGuess(s,g,wrong),/tape 4/);
  assert.equal(submitGuess(s,g,wrong),'loss')
 }
});
test('Night Shift retains original attack timing, camera cooldown and penalties',()=>{
 assert.deepEqual(rules(true),{hit:8,wrong:10,warning:.62,repeat:2.9,speed:107,miss:1.4,first:.6});
 const s=newCase(rand,true);s.x=s.tapes[0].x;
 answer(s,s.tapes[0],2);assert.equal(s.time,65);
 s.safe=0;s.orbs=[{x:s.x,dx:0,life:2}];tick(s,.5,0);assert.equal(s.time,56.5)
});
test('Standard gives players six seconds to explore before any warning',()=>{
 const s=newCase(()=>0);s.x=145;
 for(let i=0;i<359;i++)tick(s,1/60,0);
 assert(s.ghosts.every(g=>!g.warning));assert.equal(s.orbs.length,0);
 s.x=24;assert(!photograph(s,1));assert.equal(s.cool,1.1)
});

test('Lift doors and threshold take priority over a passing ghost',()=>{
 const s=newCase(rand);s.x=450;s.ghosts[1].x=450;
 for(const y of [43,74,ghostHeight(s,s.ghosts[1]),181])
  assert.deepEqual(tapGoal(s,148,74,y),{kind:'read',x:450})
});
test('Map lift works both ways and ignores accidental double taps',()=>{
 for(const width of [148,680,900]){
  const s=newCase(rand);
  for(const deck of [1,0]){
   const goal=tapGoal(s,width,width/2+5,208);
   assert.deepEqual(goal,{kind:'read',x:450});followTap(s,goal);
   assert(ride(s));assert.equal(s.deck,deck);assert.equal(s.x,450);
   assert(!ride(s));assert.equal(s.deck,deck);
   for(let i=0;i<60;i++)tick(s,1/60,0)
  }
 }
});
test('Lift shortcut keeps tape interactions available',()=>{
 const {liftAvailable}=require('./dist/logic'),s=newCase(rand);
 assert(liftAvailable(s,680));assert(!liftAvailable(s,148));
 s.tapes[0].solved=s.tapes[1].solved=true;
 assert(liftAvailable(s,148));s.x=129;assert(!liftAvailable(s,680))
});

const {broadcasts,broadcastCase,nextStory,solvedCount,readWins}=require('./dist/logic');
test('All story recordings have distinct answers and independent short passages',()=>{
 const tapes=broadcasts.flatMap(b=>b.tapes);
 assert.equal(broadcasts.length,9);assert.equal(tapes.length,36);
 assert.equal(new Set([...TAPES.flat(),...tapes].map(q=>q[0])).size,48);
 for(const q of tapes){
  assert.equal(q.length,6);assert.equal(new Set(q.slice(3)).size,3);
  assert(q[1].length<220);assert(q[2].endsWith('?'))
 }
});
test('All nine stories preserve Standard gameplay and have a single solution',()=>{
 for(let i=0;i<broadcasts.length;i++)for(let j=0;j<500;j++){
  const s=broadcastCase(i,rand);
  assert.equal(s.time,240);assert.equal(s.retries,1);assert.equal(s.hard,false);
  assert.equal(s.episode,broadcasts[i]);
  for(const k of [1,0,3,2]){
   const t=s.tapes[k];assert.equal(t.question,broadcasts[i].tapes[k]);
   if(s.deck!==t.deck){s.x=450;assert(ride(s))}
   s.x=t.x;assert(answer(s,t,t.order[t.order.indexOf(0)]))
  }
  assert.equal(clues(s),4);
  const candidates=s.ghosts.filter(g=>traits(g.code).every((v,k)=>s.tapes[k].hint===v));
  assert.equal(candidates.length,1);
  const g=candidates[0];s.x=g.x;s.deck=g.deck;assert.equal(photograph(s),g);
  assert.equal(submitGuess(s,g,s.tapes[3].hint.split(' ')[0]),'win')
 }
});
test('Out-of-order wins and replays skip solved stories and lead to Free play',()=>{
 let mask=0;
 for(const [i,count,next] of [[2,1,0],[2,1,0],[0,2,1],[1,3,3],[8,4,3],[3,5,4],[4,6,5],[5,7,6],[6,8,7],[7,9,9]]){
  mask|=1<<i;assert.equal(solvedCount(mask),count);assert.equal(nextStory(mask),next)
 }
 const s=broadcastCase(nextStory(mask),rand);
 assert.equal(s.episode,null);s.tapes.forEach((t,i)=>assert(TAPES[i].includes(t.question)))
});
test('Progress survives reloads and blocked or malformed storage falls back safely',()=>{
 const previous=global.localStorage;
 try{
  for(const [value,want] of [['5',5],['7',7],['junk',0],['-1',0],['8',8],['511',511],['512',0],[null,0]]){
   global.localStorage={getItem:key=>key==='phantomSolvedStories'?value:null};assert.equal(readWins(),want)
  }
  global.localStorage={getItem(){throw Error('blocked')}};assert.equal(readWins(),0)
 }finally{if(previous===undefined)delete global.localStorage;else global.localStorage=previous}
});
test('Phone action routes all nine stories through both floors and back to the casebook',()=>{
 const {guideAction}=require('./dist/logic');
 for(let i=0;i<9;i++)for(let j=0;j<100;j++){
  const s=broadcastCase(i,rand);
  for(const t of s.tapes){
   if(t.deck!==s.deck){assert.equal(guideAction(s).label,'Lift');s.x=450;assert(ride(s))}
   assert.equal(guideAction(s).x,t.x);s.x=t.x;
   assert.equal(guideAction(s).label,'Read');assert(answer(s,t,0))
  }
  const g=s.ghosts[s.target];
  if(g.deck!==s.deck){assert.equal(guideAction(s).label,'Lift');s.elapsed++;s.x=450;assert(ride(s))}
  assert.equal(guideAction(s).label,'Find');s.x=g.x;assert.equal(photograph(s),g);
  assert.equal(guideAction(s).kind,'book')
 }
});
