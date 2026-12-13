'use strict';
const $=id=>document.getElementById(id);
const paths={
home:'M7 1h3v2h2v2h2v2h2v2h-2v7h-4v-5H7v5H3V9H1V7h2V5h2V3h2z',
play:'M4 1h3v2h3v2h3v2h3v3h-3v2h-3v2H7v2H4z',
book:'M0 2h7v1h3V2h7v13h-6v1H6v-1H0zm2 2v9h5V5H6V4zm8 1v8h5V4h-4v1z',
sound:'M1 6h3V4h2V2h3v13H6v-2H4v-2H1zm10 0h2v5h-2zm2-3h2v2h-2zm2 2h2v7h-2zm-2 7h2v2h-2z',
mute:'M1 6h3V4h2V2h3v13H6v-2H4v-2H1zm10 0h2v2h-2zm4 0h2v2h-2zm-2 2h2v2h-2zm-2 2h2v2h-2zm4 0h2v2h-2z',
full:'M1 1h6v2H3v4H1zm9 0h6v6h-2V3h-4zM1 10h2v4h4v2H1zm13 0h2v6h-6v-2h4z',
exit:'M5 1h2v6H1V5h4zm5 0h2v4h4v2h-6zM1 10h6v6H5v-4H1zm9 0h6v2h-4v4h-2z',
pause:'M3 2h4v13H3zm7 0h4v13h-4z',
left:'M1 7h2V5h2V3h2V1h2v6h7v3H9v6H7v-2H5v-2H3v-2H1z',
right:'M16 7h-2V5h-2V3h-2V1H8v6H1v3h7v6h2v-2h2v-2h2v-2h2z',
jump:'M7 1h3v2h2v2h2v2h2v2h-6v7H7V9H1V7h2V5h2V3h2z',
tape:'M0 2h17v13H0zm2 2v6h13V4zm2 8v1h9v-1zm0-6h2v2H4zm7 0h2v2h-2z',
camera:'M0 4h5V2h7v2h5v11H0zm5 3v5h7V7zm2 1h3v3H7z',
clock:'M4 1h9v2h2v2h2v7h-2v2h-2v2H4v-2H2v-2H0V5h2V3h2zm0 4H2v7h2v2h9v-2h2V5h-2V3H4zm3 0h2v4h3v2H7z',
tower:'M7 4h3v4H7zm-3 0h2v4H4zm7 0h2v4h-2zM2 1h2v2H2zM0 3h2v6H0zm2 6h2v2H2zm11-8h2v2h-2zm2 2h2v6h-2zm-2 6h2v2h-2zm-6 0h3v2h1v2h1v3h-2v-2H7v2H5v-3h1v-2h1z',
close:'M2 2h3v2h2v2h3V4h2V2h3v3h-2v2h-2v3h2v2h2v3h-3v-2h-2v-2H7v2H5v2H2v-3h2v-2h2V7H4V5H2z'
};
function icon(n){return '<svg aria-hidden="true" viewBox="0 0 17 17"><path fill-rule="evenodd" fill="currentColor" d="'+paths[n]+'"/></svg>'}
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
const box=(c,color,...args)=>{c.fillStyle=color;c.fillRect(...args)};
const dark='#050b29',gold='#ffcc48',ice='#95fcff';
function logo(){
 const c=$('logo').getContext('2d');
 const chars={
 P:[126,127,99,99,127,126,96,96,96],
 H:[99,99,99,99,127,127,99,99,99],
 A:[62,127,99,99,127,127,99,99,99],
 N:[99,115,123,123,111,111,103,99,99],
 T:[255,255,24,24,24,24,24,24,24],
 O:[62,127,99,99,99,99,99,127,62],
 M:[387,455,495,511,443,403,387,387,387],
 F:[127,127,96,96,126,126,96,96,96],
 R:[126,127,99,99,127,126,110,103,99],
 E:[127,127,96,96,126,126,96,127,127],
 Q:[62,127,99,99,99,107,103,127,62,7],
 U:[99,99,99,99,99,99,99,127,62],
 C:[63,127,96,96,96,96,96,127,63],
 Y:[99,99,99,119,62,28,28,28,28]
 };
 const line=(str,y,w,h,colors)=>{
 const cells=[];let x=0;
 for(const ch of str){
 const b=ch==='M'?9:ch==='T'?8:7;
 chars[ch].forEach((n,j)=>{for(let i=0;i<b;i++)if((n>>(b-1-i))&1)cells.push([x+i*w,j*h])});x+=(b+1)*w
 }
 const start=Math.floor((360-x+w)/2);
 const paint=(col,pad,dy)=>{for(const [u,v] of cells)box(c,col,start+u-pad,y+v-pad+dy,w+2*pad,h+2*pad)};
 paint('#060c2d',5,7);paint('#060c2d',5,0);
 paint(colors[5],2,6);paint(colors[4],2,4);paint(colors[4],2,0);
 paint(colors[3],0,2);
 for(const [u,v] of cells){
 let i=v<h*3?0:v<h*5?1:v<h*7?2:3;
 box(c,colors[i],start+u,y+v,w,h);
 if(!cells.some(([a,b])=>a===u&&b===v-h))box(c,'#ffffff',start+u,y+v,w,1);
 if(!cells.some(([a,b])=>a===u-w&&b===v))box(c,'#ffffff80',start+u,y+v,1,h);
 if(!cells.some(([a,b])=>a===u+w&&b===v))box(c,'#29084344',start+u+w-1,y+v,1,h);
 }
 };
 line('PHANTOM',6,5,5,['#f4ffff','#aeffff','#61eafa','#29b6f7','#265dae','#262562']);
 line('FREQUENCY',62,4,5,['#fff782','#ffce35','#ff9822','#ff6836','#b42e40','#601b43'])
}
const colors=[['#92fff7','#44dbe9','#2691d9'],['#ffacd9','#ed6dc4','#a13e9b'],['#daabff','#ac77ff','#6e52dc'],['#ceff99','#74e89b','#23a999'],['#ffdfa6','#ff9667','#e35961'],['#a2d5ff','#6c9afd','#5652d6']];
function ghost(c,id,code,x,y,size,phase=0,title=false){
 c.save();c.translate(Math.round(x),Math.round(y));c.scale(size,size);
 const [a,b,d]=colors[id],r=(color,...q)=>box(c,color,...q);
 const body=(col,k)=>{r(col,-6-k,-8-k,12+2*k,15+2*k);r(col,-8-k,-6-k,16+2*k,14+2*k);r(col,-4-k,-9-k,8+2*k,2+k);
 for(let j=0;j<4;j++)r(col,-8+j*4-k,6,3+k*2,3+k+((j+phase)%2))};
 body(dark,1);body(d,0);
 r(b,-8,-5,15,11);r(b,-6,-7,12,12);r(a,-7,-5,13,9);r(a,-5,-8,10,12);r(a,-3,-9,6,2);
 for(const j of [-1,1]){
 const x=j*8-2,dy=title?4:3+(j===1?phase:1-phase);
 r(dark,x,dy,4,4);r(b,x+1,dy+1,2,2);r(a,x+1,dy+1,2,1)
 }
 r('#ffffff',-5,-6,4,1);r('#ffffff',-6,-5,2,2);
 if(code&2){
 r(dark,-6,-13,12,6);r(gold,-5,-12,2,5);r(gold,3,-12,2,5);r(gold,-1,-13,2,5);r(gold,-4,-10,8,3);r('#ec663e',-1,-9,2,2);r('#fff6ac',-5,-12,2,1);r('#fff6ac',3,-12,2,1);r('#fff6ac',-1,-13,2,1);
 }else{
 r(dark,-5,-11,10,2);
 for(const j of [-1,1]){
 r(dark,j*6-1,-10,2,3);r(dark,j*8-1,-8,2,6);r(dark,j*9-2,-4,4,8);r('#ff8421',j*9-1,-3,2,6);r(gold,j*9-1,-3,2,3)
 }}
 if(code&1){for(const ex of [-4,2]){r(dark,ex,-3,2,4);r('#fff',ex,-3,1,1)}}
 else {r('white',-4,-4,8,5);r(dark,-2,-4,4,5);r('white',-1,-3,1,1)}
 r(dark,-2,2,4,1);r(dark,-1,3,2,1);
 if(title){r('#f47997',-6,1,2,1);r('#f47997',4,1,2,1)}
 else{
 r(dark,-3,4,6,5);r(dark,-4,5,8,2);
 if(code&4){r('#ff5464',-3,5,2,2);r('#ff5464',1,5,2,2);r('#ff5464',-2,6,4,2);r('#ff5464',-1,7,2,2)}
 else {r('#fff267',-3,6,6,1);r('#fff267',-1,4,2,4);r(gold,-2,7,1,2);r(gold,1,7,1,2)}
 }
 c.restore()
}
function mascot(t){
 const c=$('mascot').getContext('2d');c.clearRect(0,0,124,36);ghost(c,0,1,62,18,1.45,Math.floor(t*2)%2,true);
 for(let j of [-1,1])for(let i=0;i<11;i++){const h=Math.round((.78+.22*Math.sin(i+t*5))*[3,6,10,7,4,6,3,2,1,1,1][i]);box(c,i<7?'#5ef9fb':'#32bde7',61+j*(22+3*i),17-h,2,h*2)}
}
function portrait(g){
 const k=document.createElement('canvas');k.width=k.height=120;
 const c=k.getContext('2d');c.imageSmoothingEnabled=false;
 if(g.print)c.drawImage(g.print,0,0);
 else ghost(c,g.index,g.code,60,64,4);
 return k
}
const rooms=['studio','archive'].map(name=>{const im=new Image();im.src=name+'.png';return im});
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

function viewWidth(){return Math.min(900,Math.max(148,Math.round(220*$('field').clientWidth/($('field').clientHeight||1))))}
function label(c,text,x,y,tint=ice,size=8){
 c.font=size+'px Pixel';c.textAlign='center';c.textBaseline='middle';let w=Math.ceil(c.measureText(text).width)+12;
 box(c,dark,x-w/2,y-size/2-4,w,size+8);box(c,tint,x-w/2,y-size/2-4,w,1);c.fillStyle=tint;c.fillText(text,x+1,y+.5)
}
function liftArt(c,deck){
 const r=(col,x,y,w,h)=>box(c,col,x+lift,y,w,h);
 r('#080a22',-44,25,88,159);r('#435c85',-41,28,82,151);r('#121a3d',-37,31,74,147);
 for(const x of [-33,1]){
 r('#455886',x,58,32,118);r('#2c3e66',x+2,61,28,113);r('#3a4c72',x+4,61,5,112);r('#536694',x,60,1,115)
 }
 r('#12132a',-37,174,74,4);r('#738fb1',-39,178,78,2);label(c,'LIFT '+(deck?'1F':'2F'),lift,43,ice,9);
 r(dark,34,105,9,17);r('#63f4f4',36,109,5,5)
}
function cassette(c,x,y,solved){
 const r=(col,...a)=>box(c,col,...a);
 c.save();c.translate(x,y);if(solved)c.globalAlpha=.6;
 r(dark,-14,-10,28,20);r(solved?'#67799a':gold,-12,-8,24,16);r(solved?'#34426a':'#ff843a',-12,3,24,5);r('#fff8bf',-11,-7,22,6);r(dark,-9,-5,18,7);r('#8cb4dc',-7,-3,3,3);r('#8cb4dc',4,-3,3,3);r(dark,-7,5,14,3);
 if(!solved){r(gold,-5,-21,10,2);r(gold,-3,-19,6,2);r(gold,-1,-17,2,2)}c.restore()
}
function drawRoom(c,deck){
 const room=rooms[deck];
 box(c,'#0e1a42',0,0,900,220);
 if(room.naturalWidth){
 c.drawImage(room,0,0,Math.round(room.naturalWidth*.68),room.naturalHeight,0,0,450,220);
 c.save();c.translate(900,0);c.scale(-1,1);c.drawImage(room,Math.round(room.naturalWidth*.32),0,Math.round(room.naturalWidth*.68),room.naturalHeight,0,0,450,220);c.restore()
 }
 box(c,'#02083438',0,0,900,220);liftArt(c,deck);
}
function ghostHeight(s,g){
 const gap=Math.abs(g.x-s.x);
 return 143+Math.round(9*Math.sin(s.elapsed*2.5+g.index)-Math.max(0,1-gap/55)*27)
}
function develop(s,g){
 // Compose the shot in world space so neither the reticle nor the player can hide a clue.
 const image=document.createElement('canvas');image.width=image.height=120;
 const c=image.getContext('2d'),x=Math.round(g.x),y=ghostHeight(s,g);
 c.imageSmoothingEnabled=false;
 c.setTransform(2,0,0,2,60-x*2,66-y*2);
 drawRoom(c,g.deck);
 box(c,'#04103c8a',x-30,y-33,60,60);
 ghost(c,g.index,g.code,x,y,2,Math.floor(s.elapsed*3)%2);
 g.print=image;
 s.capture={x,y,deck:g.deck,id:g.index,time:s.elapsed};
}
function captureBurst(c,s){
 const a=s.capture;
 if(reduce||!a||a.deck!==s.deck)return;
 const u=(s.elapsed-a.time)/.58;
 if(u>=1)return;
 c.save();c.globalAlpha=1-u*u;
 for(let i=0;i<16;i++){
  const angle=i*Math.PI/8,r=8+(i%3+2)*10*(1-(1-u)**3);
  const x=Math.round(a.x+Math.sin(angle)*r),y=Math.round(a.y+Math.cos(angle)*r-u*10);
  box(c,i%2?'#fffad9':colors[a.id][0],x-1,y,3,1);
  if(i%3===0)box(c,'white',x,y-2,1,5)
 }
 c.restore()
}
function footprints(c,s){
 const dt=s.elapsed-(s.landedAt??-1);
 const x=Math.round(s.x),r=Math.round(18-s.y*.14);
 box(c,'#02062380',x-r+4,191,r*2-8,6);box(c,'#02062390',x-r,192,r*2,4);
 if(reduce||dt>.28)return;
 c.save();c.globalAlpha=.72*(1-dt/.28);
 for(const d of [-1,1])for(let i=0;i<4;i++){
  const dx=10+Math.round((28+i*15)*dt),dy=Math.round((5+i*2)*Math.sin(dt*10));
  box(c,'#acd8fa',s.landedX+d*dx,194-dy,4-i*.5,2)
 }
 c.restore()
}
function render(s,t){
 const k=$('field'),w=viewWidth(),scale=4;
 if(k.width!==w*scale||k.height!==220*scale){k.width=w*scale;k.height=220*scale}
 const c=k.getContext('2d'),cam=Math.round(Math.max(0,Math.min(s.x-w/2,900-w)));
 c.setTransform(scale,0,0,scale,-cam*scale,0);c.imageSmoothingEnabled=false;
 drawRoom(c,s.deck);
 const n=near(s);
 for(const tape of s.tapes)if(tape.deck===s.deck&&tape!==n){
 const y=94+Math.round(Math.sin(t*3)*3);
 c.shadowBlur=tape.solved?0:35;c.shadowColor='#ffb833';cassette(c,tape.x,y,tape.solved);c.shadowBlur=0
 }
 const target=targetInFrame(s);
 for(const g of s.ghosts)if(g.deck===s.deck&&!g.photo){
 const y=ghostHeight(s,g);
 const warning=g.warning>0;
 c.save();const gradient=c.createRadialGradient(g.x,y,0,g.x,y,38);gradient.addColorStop(0,warning?'#ff338acc':colors[g.index][1]+'aa');gradient.addColorStop(1,'transparent');box(c,gradient,g.x-38,y-38,76,76);
 ghost(c,g.index,g.code,g.x,y,1.8,Math.floor(t*3)%2);
 if(warning){
  const badge=Math.round(Math.max(cam+9,Math.min(cam+w-9,g.x+(g.x<s.x?30:-30))));
  label(c,'!',badge,y-5,'#ff84ae',12)
 }
 if(g===target){
 for(let dx of [-1,1])for(let dy of [-1,1]){
  const edge=Math.max(cam+1,Math.min(cam+w-2,Math.round(g.x)+dx*24));
  box(c,'#fff',edge,y+dy*25,-dx*6,1);box(c,'#fff',edge,y+dy*25,1,-dy*6)
 }
 }c.restore()
 }
 for(const o of s.orbs){
 let x=Math.round(o.x);
 if(x<cam+6||x>cam+w-6){
  if((s.x-o.x)*o.dx>0)label(c,'!',x<cam?cam+9:cam+w-9,180,'#ff76ab',12)
 }
 for(let i=1;i<4;i++)box(c,['','#ff539d','#e53290','#b72c84'][i],x-Math.sign(o.dx)*(6+i*4),181+i,3,5-i);
 box(c,'#fa3e85',x-5,178,10,10);box(c,'#fff',x-3,180,6,6);box(c,'#ff86c5',x-8,182,16,2)
 }
 footprints(c,s);boy(c,s,t);captureBurst(c,s);
 if(n==='lift')label(c,'USE LIFT',Math.max(cam+33,Math.min(cam+w-33,lift)),74,ice,8);
 else if(n){
  const x=Math.round(Math.max(cam+49,Math.min(cam+w-49,n.x)));
  label(c,n.solved?'LOGGED':'READ TAPE',x+10,73,gold,8);
  c.save();c.translate(x-33,73);c.scale(.8,.8);cassette(c,0,0,n.solved);c.restore()
 }
 if(s.flash>0&&!reduce){c.globalAlpha=s.flash*1.2;box(c,'#d1fcff',cam,0,w,220);c.globalAlpha=1}
 const bar=Math.min(w-28,235),u=cam+(w-bar)/2;
 box(c,'#030825dd',u-5,202,bar+10,13);box(c,'#40608a',u,208,bar,1);
 const px=x=>Math.round(u+bar*x/900);
 for(const o of s.tapes)if(o.deck===s.deck&&!o.solved)box(c,gold,px(o.x)-3,206,6,5);
 for(const g of s.ghosts)if(g.deck===s.deck&&!g.photo)box(c,colors[g.index][0],px(g.x)-1,207,3,3);
 box(c,ice,px(lift)-2,204,4,9);box(c,'white',px(s.x)-2,205,4,7);box(c,'white',px(s.x)-4,204,8,2)
}
logo();
