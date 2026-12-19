'use strict';
const mapping=Object.freeze({
 ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',KeyW:'forward',
 Space:'jump',ArrowUp:'jump',KeyF:'snap',
 KeyE:'read',Enter:'read',ArrowDown:'read',KeyC:'book',KeyB:'book'
});
function walkDirection(s,moves){
 const left=moves.includes('left'),right=moves.includes('right');
 if(left||right)return Number(right)-Number(left);
 return moves.includes('forward')?s.face:0
}
function jump(s){
 if(s.y||s.vy)return false;
 s.vy=215;return true
}
const TAPES=[
[
['The night shift','At ten, June locked the lobby. She spent the next hour repairing the roof antenna. When she came back down, the lobby door was still locked, but a wet footprint marked the inside of the glass.','What makes the footprint suspicious?','It appeared inside a locked lobby.','June was repairing the antenna.','The door was open.'],
['Weather report','The forecast promised clear skies, so Cal left his raincoat in the van. By the time he reached the tower, he could barely hear the broadcast over the drumming on the tin roof. His shirt was soaked.','What happened on the way to the tower?','It started raining.','Cal fell into the river.','The broadcast ended.'],
['The second voice','I was alone in the booth. Before I could say the last line of the weather report, a voice on my headphones read it aloud. It even stumbled over the same town name I always get wrong.','What surprised the announcer?','Another voice read the line first.','The weather had changed.','The headphones were missing.']
],[
['Tape delay','The studio clock runs five minutes fast. The archive clock keeps perfect time. When the studio clock struck eleven, Rosa checked the archive clock and wrote down the time.','What time did Rosa write down?','10:55','11:05','11:00'],
['The missing song','We played three tracks in a row. Blue Pines came after Last Ferry. Night Swim was the last song before the news. Nobody spoke between tracks.','Which track played second?','Blue Pines','Night Swim','Last Ferry'],
['Cut to static','The storm knocked out the power just after the weather report. The backup generator took thirty seconds to start. The news theme began the moment power returned.','What happened immediately before the power failed?','The weather report finished.','The news theme began.','The generator started.']
],[
['A peculiar library','Someone has put the records away by the first letter of the album title. I found Mountain Lights between Lake Effect and Northbound. The whistling started when I reached the next shelf.','Which title belongs after Northbound?','Ocean Drive','Midnight Sun','Lake House'],
['A message in chalk','On the shelf, a chalk arrow pointed to a stack of tapes. The label read, “Keep the newest recording on top.” Pat carefully followed the rule, stacking a tape from March, one from May and one from April, all from this year.','Which tape is in the middle?','April','March','May'],
['The spare reel','All the tapes in the red box are blank. The blue box contains live concerts. A third box, green with a torn lid, holds only interviews. Someone needs a fresh tape to record tonight’s show.','Which box should they open?','Red','Blue','Green']
],[
['Last call','The caller whispered, “Read the first letter of each word.” Then the line went quiet. A moment later three words crawled across the screen. Silver. Old. Sun.','What message did the caller leave?','SOS','SOL','SUN'],
['A ghost on the line','Every time the caller laughed, the needle on the meter jumped. When she whispered, it barely moved. The technician asked her to shout, and the needle swung all the way to the right.','What was the meter measuring?','How loud the caller was','How long she spoke','How far away she was'],
['Lost and found','The note said, “Look for the place where a needle follows a groove, a black circle spins, and a voice from years ago comes back to life.”','What was the note describing?','A record player','A wall clock','A telephone']
]];
// The four recordings can be found in any order. Each contains its own answer.
const broadcasts=[
 {title:'The Last Train',ending:'The phantom train whistles twice. A little voice says, “Thanks for the ride, Dad.” Then the platform falls quiet.',tapes:[
 ['Platform nine','The last train left years ago. Tonight the studio microphone picked up a whistle, a rush of steam and a conductor calling “All aboard!”','What did the microphone pick up?','A train','A motorboat','A thunderstorm'],
 ['Two tickets','The ticket window was shut. Under the glass lay two fresh tickets, one for an adult and one for a child. Both had the same destination printed in blue.','Who could travel together?','An adult and a child','Two adults','Three children'],
 ['The station bell','A note beside the bell reads, “Ring once for arrivals and twice for departures.” The recording ends with two clear rings.','What was the train about to do?','Leave the station','Arrive at the station','Stay overnight'],
 ['The lost scarf','A little girl on the recording says, “Dad, I left my scarf where we sat.” A porter found it on a wooden bench under the station clock.','Where did the porter find the scarf?','On the bench','Inside the ticket booth','On the train']
 ]},
 {title:'The Moonlight Show',ending:'The missing lullaby plays all the way through. Across the valley, a hundred bedside radios click off together.',tapes:[
 ['The quiet request','A caller asks for a song to help her baby sleep. She says the drums on the last record woke him up.','Which song would suit her best?','A gentle lullaby','A drum solo','A loud march'],
 ['The silent singer','The singer took a breath and began. The studio audience heard every word, but the radio audience heard nothing. The microphone switch was off.','Why was the radio silent?','The microphone was off','The singer forgot the words','The audience left'],
 ['A familiar tune','Sam found a reel with no label. Before the first verse ended, he was singing every word. His mother used to sing it to him at bedtime.','How did Sam know the song?','His mother sang it to him','He read the label','He wrote it at work'],
 ['The broken reel','The last line of the lullaby was missing. Jo found a loose strip of tape on the floor. She joined it to the end of the reel and pressed play. The final line rang out.','What was on the loose strip?','The end of the song','The weather report','An empty recording']
 ]},
 {title:'Light in the Fog',ending:'Three bells answer the broadcast. The mail boat pulls safely into port with a sack of letters for the night crew.',tapes:[
 ['A call at sea','A voice crackled through the radio. “We have the mail on board, but the fog is so thick we cannot see the harbor.”','What blocked the crew’s view?','Fog','A stack of letters','A broken radio'],
 ['The harbor signal','The captain keeps a card by the wheel. One bell means stop. Three bells mean the dock is clear. The crew heard three bells.','What did the signal mean?','The dock was clear','The boat had to stop','The radio was off'],
 ['The old beacon','The keeper polished a huge glass lens at the top of the tower. When he switched on the lamp, a bright beam swept across the sea.','Where was the keeper working?','A lighthouse','A railway tunnel','A post office'],
 ['Letters from home','Every envelope in the gray sack had the same return address. The letters came from the island school, and each one thanked the night crew for reading stories on the air.','Who sent the letters?','The island school','The harbor crew','The weather station']
 ]},
 {title:"The Rooftop Cat",ending:"A tiny paw hits the ON AIR switch. For the next ten minutes, the whole city listens to a cat purr.",tapes:[
 ["Open mic", "Someone left a microphone on the roof. Between gusts of wind, the engineer heard a soft meow.", "What made the little cry?", "A cat", "A crow", "A dog"],
 ["A trail in flour", "The baker found white paw prints on the fire escape. They went up past her window to the roof.", "Which way did the paws go?", "Up", "Down", "Into the bakery"],
 ["A tin for two", "A note on the studio fridge says “Save the tuna for Pepper.” Someone drew whiskers under the name.", "What is the pet called?", "Pepper", "Tuna", "Whiskers"],
 ["The warm spot", "It rained all night. A dry patch of orange fur lay under the only covered bench on the roof.", "What kept the fur dry?", "The covered bench", "The rain", "An open window"]
 ]},
 {title:"The Silent Band",ending:"The drummer taps four beats. The empty chairs fill with ghosts and the band plays its first gig in fifty years.",tapes:[
 ["Dance hall", "A poster shows a band in silver suits. Under the photo it says “One night only at the Star Ballroom.”", "Where will the band play?", "Star Ballroom", "City Hall", "The pier"],
 ["The count", "Before every tune the drummer clicks her sticks four times. Tonight you hear click, click, click, click.", "Who starts the tune?", "The drummer", "The singer", "The pianist"],
 ["A missing pair", "The drummer left two wooden sticks behind. The cleaner put them in the red umbrella stand by the stage.", "Where are the sticks?", "In the red stand", "In a piano", "Under a chair"],
 ["Sound check", "The band played a whole song, but the radio was silent. The sound engineer spotted the MUTE light glowing.", "Why was the radio silent?", "The sound was muted", "Nobody played", "The song was short"]
 ]},
 {title:"Snow in July",ending:"The summer snow melts into music. A little glass globe on the DJ’s desk holds the whole town inside.",tapes:[
 ["The forecast", "The weather report promised sunshine. At noon, white flakes fell inside the studio and melted on the hot lamps.", "What fell inside?", "Snow", "Sand", "Leaves"],
 ["Tiny streets", "Inside a round glass globe sat a tiny copy of our town. Even the cracked clock face was there.", "What did the globe contain?", "A tiny town", "A toy ship", "A goldfish"],
 ["A little shake", "The DJ shook the globe and snow swirled around the tiny houses. He held it still and the flakes settled.", "What made the snow swirl?", "Shaking the globe", "Holding it still", "Turning on a fan"],
 ["A cold clue", "The hallway was warm. The studio was icy. The kitchen was warmer still because the oven was on.", "Which room was coldest?", "The studio", "The kitchen", "The hallway"]
 ]},
 {title:"The Lost Reel",ending:"A beam lights up the old cinema. On screen, a little ghost in a bow tie takes a very big bow.",tapes:[
 ["Ticket stub", "A torn ticket reads “Row B, seat 6.” The usher remembers a tiny guest who sat there every Saturday.", "Which row did the guest sit in?", "Row B", "Row A", "Row C"],
 ["Silver can", "The projectionist kept cartoons in blue cans and comedies in silver cans. The missing reel came in a silver can.", "What kind of film was it?", "A comedy", "A cartoon", "A news report"],
 ["The booth", "Light from a machine in the booth cast moving pictures onto a white screen. A reel spun above its lens.", "What was the machine?", "A projector", "A radio", "A typewriter"],
 ["Opening night", "The star wore a bow tie so big it covered his chin. The audience laughed each time it spun around.", "What made the crowd laugh?", "A spinning bow tie", "A tall hat", "A squeaky shoe"]
 ]},
 {title:"Whale Radio",ending:"A low note rolls across the bay. A calf answers, and two tails slip beneath the waves together.",tapes:[
 ["Deep listening", "The crew lowered a waterproof microphone over the side of their boat. A long, low song came up through the cable.", "Where was the microphone?", "Underwater", "On the mast", "In the cabin"],
 ["A small shadow", "The captain saw a baby whale alone by the buoy. Her notebook says a baby whale is called a calf.", "What did the captain spot?", "A calf", "A seal", "A shark"],
 ["Across the bay", "A whale sang beside the red buoy. A softer voice answered from the green buoy near the beach.", "Where did the softer call come from?", "The green buoy", "The red buoy", "The lighthouse"],
 ["Tail prints", "A photo shows a white crescent on the mother’s tail. Only one whale in the bay has that little moon.", "Which mark identifies the mother?", "A white crescent", "Two black dots", "A red stripe"]
 ]},
 {title:"The First Signal",ending:"You play the station’s first recording. Every ghost joins the chorus, and a familiar voice whispers “Good morning, night crew.”",tapes:[
 ["The first day", "The oldest tape has a date in faded ink. Below it someone wrote “Our first day on air. Please keep this tape forever.”", "What does the tape mark?", "Opening day", "A holiday", "The final show"],
 ["A secret drawer", "A brass key was taped under the desk. It fit the little drawer marked ORIGINALS. Inside sat a single recording.", "Where was the key hidden?", "Under the desk", "In the drawer", "On the roof"],
 ["Dawn chorus", "The host recorded the opening song just as the sun rose. Birds sang along outside the window.", "When was the song recorded?", "At sunrise", "At midnight", "At sunset"],
 ["Signing off", "The founder always ended the show with four words. The tape crackles and a voice says “Good morning, night crew.”", "Who did the founder greet?", "The night crew", "The mail carrier", "The band"]
 ]}
];
function nextStory(mask){
 const i=broadcasts.findIndex((story,index)=>!(mask&(1<<index)));
 return i<0?broadcasts.length:i
}
function solvedCount(mask){return broadcasts.filter((story,index)=>mask&(1<<index)).length}
function broadcastCase(index,r=Math.random){
 const s=newCase(r);
 s.episode=broadcasts[index]||null;
 if(s.episode)s.tapes.forEach((t,i)=>{t.question=s.episode.tapes[i]});
 return s
}
function readWins(){
 try{
  const value=Number(localStorage.getItem('phantomSolvedStories'));
  return Number.isSafeInteger(value)&&value>0&&value<(1<<broadcasts.length)?value:0
 }catch{return 0}
}
const names=['Echo','Jinx','Nova','Fizz','Pip','Lux'];
const stations=['88.3','94.7','103.1'];
const decks=['Studio','Archive'];
const lift=450;
const traits=id=>[id&1?'Two eyes':'One eye',id&2?'A crown':'Headphones',id&4?'Heart badge':'Star badge'];
function shuffle(arr,r=Math.random){
 const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a
}
// A single reach in world units keeps timing consistent at all resolutions.
const reach=63;
const standardRules=Object.freeze({hit:4,wrong:5,warning:1.5,repeat:7,speed:65,miss:1.1,first:6});
const nightRules=Object.freeze({hit:8,wrong:10,warning:.62,repeat:2.9,speed:107,miss:1.4,first:.6});
const rules=hard=>hard?nightRules:standardRules;
function challengeHints(code,station){
 return [
  code&1?'Each side of its face has an eye.':'Its only pupil is right in the middle.',
  code&2?'Its headgear belongs on a royal throne.':'It listens through its headgear.',
  code&4?'Its badge has a pulse.':'Its badge has five points.',
  ['Tune 6.4 MHz below 94.7 FM.','Tune halfway between 90.7 and 98.7 FM.','Tune 8.4 MHz above 94.7 FM.'][stations.indexOf(station)]
 ]
}
function newCase(r=Math.random,hard=false){
 const pick=arr=>arr[Math.floor(r()*arr.length)];
 const codes=shuffle([0,1,2,3,4,5,6,7],r), target=Math.floor(r()*6), station=pick(stations);
 const hints=hard?challengeHints(codes[target],station):[...traits(codes[target]),station+' FM'];
 const tapes=[129,735,230,795].map((x,i)=>({x,deck:i>>1,question:pick(TAPES[i]),order:shuffle([0,1,2],r),hint:hints[i],solved:false}));
 const ghosts=names.map((name,i)=>({name,code:codes[i],index:i,x:[250,500,810,75,380,655][i],deck:Math.floor(i/3),lo:[58,340,625][i%3],hi:[300,570,850][i%3],direction:i%2?1:-1,warning:0,delay:rules(hard).first+r()*1.5,photo:false}));
 return {ghosts,tapes,target,station,hard,retries:hard?0:1,time:hard?75:240,misses:0,errors:0,hits:0,dodges:0,charge:1,x:70,y:0,vy:0,deck:0,face:1,steps:0,moving:false,flash:0,cool:0,safe:1,orbs:[],elapsed:0,score:0}
}
const ready=s=>s.tapes.every(t=>t.solved);
const clues=s=>s.tapes.filter(t=>t.solved).length;
const shots=s=>s.ghosts.filter(g=>g.photo).length;
function near(s){
 if(Math.abs(s.x-lift)<49)return 'lift';
 return s.tapes.find(t=>t.deck===s.deck && Math.abs(t.x-s.x)<55)
}
function targetInFrame(s,range=reach){
 if(s.cool>0)return;
 let closest;
 for(const g of s.ghosts){
  if(g.deck!==s.deck||g.photo)continue;
  const dx=Math.abs(g.x-s.x);
  if(dx<range){closest=g;range=dx}
 }
 return closest
}
function photograph(s,range=reach){
 if(s.cool>0||shots(s)===6)return;
 const g=targetInFrame(s,range);
 s.cool=s.charge=g ? .85 : rules(s.hard).miss;s.flash=g ? .19 : 0;
 if(g){
  g.photo=true;g.warning=0;
  s.orbs=s.orbs.filter(o=>o.source!==g.index);
  s.score+=150;
 }else s.misses++;
 return g
}
function ride(s){
 if(near(s)!=='lift'||s.elapsed<s.liftReadyAt)return false;
 // Ignore the second tap of a double tap on the new floor.
 s.liftReadyAt=s.elapsed+.65;
 s.x=lift;s.moving=false;s.goal=null;
 s.deck=1-s.deck;s.orbs=[];s.safe=1.5;
 s.vy=0;s.y=0;
 for(const g of s.ghosts)g.warning=0;
 return true
}
function answer(s,t,i){
 if(!s.time||t.solved||near(s)!==t)return;
 if(i!==0){s.errors++;s.time=Math.max(0,s.time-rules(s.hard).wrong);return false}
 t.solved=true;s.score+=250;return true
}
function completion(s){return ready(s)&&(!s.hard||shots(s)===6)}
function result(s,win){
 const timeBonus=win?Math.ceil(s.time)*10:0;
 const accuracyBonus=win&&!s.errors&&!s.misses&&!s.hits?300:0;
 return {timeBonus,accuracyBonus,total:s.score+timeBonus+accuracyBonus}
}
function tick(s,dt,move){
 s.time=Math.max(0,s.time-dt);s.elapsed+=dt;s.cool=Math.max(0,s.cool-dt);s.flash=Math.max(0,s.flash-dt);s.safe=Math.max(0,s.safe-dt);
 const prev=s.x;s.x=Math.max(24,Math.min(876,s.x+move*dt*112));s.moving=s.x!==prev;
 if(move)s.face=move;
 if(s.moving)s.steps+=dt*12;
 s.vy-=dt*470;s.y=Math.max(0,s.y+s.vy*dt);if(!s.y)s.vy=0;
 for(const g of s.ghosts){
  if(g.deck!==s.deck||g.photo)continue;
  g.x+=dt*g.direction*(25+g.index*2)*(s.hard?1.35:1);
  if(g.x<g.lo||g.x>g.hi){g.direction*=-1;g.x=Math.max(g.lo,Math.min(g.hi,g.x))}
  g.delay-=dt;
  const distance=Math.abs(s.x-g.x);
  if(g.warning>0){
   g.warning=Math.max(0,g.warning-dt);
   if(!g.warning){
    if(distance>42&&distance<220){
     s.orbs.push({x:g.x,dx:Math.sign(s.x-g.x)*rules(s.hard).speed,source:g.index,life:3})
    }
    g.delay=rules(s.hard).repeat
   }
  }else if(g.delay<=0&&distance<175&&distance>54&&!s.orbs.length&&!s.ghosts.some(h=>h.warning>0)){
   g.warning=rules(s.hard).warning
  }
 }
 let hit=false;
 for(const o of s.orbs){
  o.x+=o.dx*dt;o.life-=dt;
  if(!o.dodged&&Math.abs(o.x-s.x)<10&&s.y>=16){
   o.dodged=true;s.dodges++;
  }
  if(!s.safe&&Math.abs(o.x-s.x)<14&&s.y<16){s.hits++;s.safe=2;s.time=Math.max(0,s.time-rules(s.hard).hit);hit=true;o.life=0}
 }
 s.orbs=s.orbs.filter(o=>o.life>0);return hit
}
function verdict(s,g,f){return s.time>0&&completion(s)&&g.photo&&s.target===g.index&&s.station===f}
function submitGuess(s,g,f){
 if(!s.time||!completion(s)||!g.photo)return 'incomplete';
 if(verdict(s,g,f))return 'win';
 if(!s.retries)return 'loss';
 s.retries--;s.errors++;
 if(s.target===g.index)return 'Check the FM station on tape 4.';
 const mismatch=traits(g.code).findIndex((trait,i)=>trait!==s.tapes[i].hint);
 return 'Check tape '+(mismatch+1)+'. Look for '+s.tapes[mismatch].hint.toLowerCase()+'.'
}
if(typeof module!=='undefined')module.exports={broadcasts,broadcastCase,nextStory,solvedCount,readWins,submitGuess,rules,mapping,walkDirection,jump,reach,result,completion,answer,ride,targetInFrame,newCase,traits,ready,clues,shots,near,photograph,tick,verdict,stations,TAPES}

// Use the same world coordinates for drawing and for pointer input.
function cameraX(s,w){return Math.round(Math.max(0,Math.min(s.x-w/2,900-w)))}
function mapWidth(w){return Math.min(w-28,235)}
function ghostHeight(s,g){
 const gap=Math.abs(g.x-s.x);
 return 143+Math.round(9*Math.sin(s.elapsed*2.5+g.index)-Math.max(0,1-gap/55)*27)
}
function promptX(n,cam,w){
 const pad=n==='lift'?33:49;
 return Math.max(cam+pad,Math.min(cam+w-pad,n==='lift'?lift:n.x))
}
function tapGoal(s,w,u,y){
 const cam=cameraX(s,w),x=u+cam,n=near(s),bar=mapWidth(w);
 const walk=to=>({kind:'walk',x:Math.max(24,Math.min(876,to))});
 if(y>=199 && Math.abs(u-w/2)<=bar/2+7){
  if(Math.abs(u-w/2)<=Math.max(8,bar*.055))return {kind:'read',x:lift};
  return walk(450+900*(u-w/2)/bar)
 }
 // The door, call panel and sill stay usable when a ghost passes in front.
 if(Math.abs(x-lift)<=46&&y>=22&&y<=186)return {kind:'read',x:lift};
 if(n && Math.abs(y-74)<=15 && Math.abs(x-promptX(n,cam,w))<=(n==='lift'?35:50))
  return {kind:'read',x:n==='lift'?lift:n.x};
 for(const t of s.tapes)if(t.deck===s.deck&&t!==n&&Math.abs(t.x-x)<=20&&y>=69&&y<=110)
  return {kind:'read',x:t.x};
 const ghost=s.ghosts.find(g=>g.deck===s.deck&&!g.photo&&Math.abs(g.x-x)<=23&&Math.abs(ghostHeight(s,g)-y)<=25);
 if(ghost)return {kind:'photo',ghost};
 return walk(x)
}
function liftAvailable(s,w){
 const n=near(s);
 if(n)return n==='lift';
 const cam=cameraX(s,w);
 return (lift>=cam&&lift<=cam+w)||s.tapes.every(t=>t.deck!==s.deck||t.solved)
}
function approach(s,goal){
 if(goal.kind==='photo'){
  if(goal.ghost.photo||goal.ghost.deck!==s.deck)return 0;
  const delta=goal.ghost.x-s.x;
  return Math.abs(delta)<reach?0:Math.sign(delta)
 }
 if(goal.kind==='read'&&goal.x!==lift){
  const n=near(s);
  if((n==='lift'?lift:n?.x)===goal.x)return 0
 }
 return Math.abs(goal.x-s.x)<=1?0:Math.sign(goal.x-s.x)
}
if(typeof module!=='undefined')Object.assign(module.exports,{tapGoal,approach,cameraX,ghostHeight,liftAvailable});

// Keep the thumb action useful even when its destination is off screen.
function guideAction(s){
 const next=s.tapes.find(t=>t.deck===s.deck&&!t.solved);
 if(next)return {label:near(s)===next?'Read':'Find tape',kind:'read',x:next.x};
 const ghost=s.ghosts[s.target];
 if(!ready(s)||(!ghost.photo&&ghost.deck!==s.deck))return {label:'Lift',kind:'read',x:lift};
 return ghost.photo?{label:'Clues',kind:'book'}:{label:'Find',kind:'walk',guided:true,x:[180,455,740][ghost.index%3]};
}
if(typeof module!=='undefined')module.exports.guideAction=guideAction;
