'use strict';
// One integer pixel grid for the lookout, walking, jumping and camera poses.
const explorer=(()=>{
 const tile=document.createElement('canvas');tile.width=72;tile.height=80;
 const p=tile.getContext('2d');
 const ink='#080e2c',deep='#161e46',navy='#263461',blue='#375692',sky='#5a95cd',
 cyan='#78eeff',white='#fff8da',yellow='#ffca25',sun='#fff178',amber='#ff9620',umber='#ab4923',
 red='#ed2948',ruby='#a31641',wine='#5d1c40',coral='#ff6445',
 skin='#ffb674',light='#ffda96',shade='#e87952',brown='#963943',hair='#321e3c';
 function rect(color,x,y,w=1,h=1){p.fillStyle=color;p.fillRect(x,y,w,h)}
 function shape(color,...coords){
  let low=90,high=-10;
  for(let i=1;i<coords.length;i+=2){low=Math.min(low,coords[i]);high=Math.max(high,coords[i])}
  for(let y=low;y<high;y++){
   const xs=[];
   for(let i=0;i<coords.length;i+=2){
    const j=(i+2)%coords.length,x=coords[i],a=coords[i+1],b=coords[j+1];
    if((a>y)!==(b>y))xs.push(Math.round(x+(y+.5-a)*(coords[j]-x)/(b-a)))
   }
   xs.sort((a,b)=>a-b);
   for(let k=0;k<xs.length;k+=2)rect(color,xs[k],y,xs[k+1]-xs[k])
  }
 }
 function round(color,x,y,w,h,r=1){
  rect(color,x+r,y,w-r*2,h);rect(color,x,y+r,w,h-r*2);
  if(r>1)rect(color,x+1,y+1,w-2,h-2)
 }
 function segment(color,x,y,a,b,width){
  const n=Math.max(1,Math.abs(x-a),Math.abs(y-b));
  for(let i=0;i<=n;i++){
   const dx=Math.round(x+(a-x)*i/n),dy=Math.round(y+(b-y)*i/n);
   rect(color,dx-width,dy-width,width*2+1,width*2+1)
  }
 }
 function shoe(x,y,front){
  p.save();p.translate(x,y);
  round(ink,-5,-7,10,7);round(ink,-5,-5,14,6);
  rect(front?red:ruby,-4,-6,8,5);rect(front?coral:red,2,-4,5,3);
  rect(wine,-4,-4,2,3);rect(white,1,-5,3,1);rect(white,3,-4,2,1);
  rect(front?white:sky,-4,-1,12,1);rect(amber,6,-3,1,1);p.restore()
 }
 function leg(j,phase,moving,air){
  const front=j===-1;
  const stride=air?j*9:moving?Math.round(j*Math.sin(phase)*10):j*6;
  const up=air?(front?6:10):moving?Math.round(7*Math.max(0,j*Math.cos(phase))):0;
  const ax=stride+(front?-1:0),ay=59-up;
  const kx=Math.round((stride+j*3)*.5)+(air?5:up),ky=52-Math.round(up*.55);
  for(const [col,w] of [[ink,5],[front?navy:deep,4]]){
   segment(col,j*3,46,kx,ky,w);segment(col,kx,ky,ax,ay,w-1)
  }
  segment(front?blue:navy,kx+2,ky,ax+2,ay,1);
  if(front){rect(deep,kx-4,ky-2,6,5);rect(blue,kx-3,ky-1,5,2);rect(sky,kx-3,ky-1,3)}
  rect(ink,ax-4,ay-1,9,2);rect(front?sky:blue,ax-3,ay,7);
  shoe(ax,ay+6,front)
 }
 function pack(t){
  // Short-wave aerial, leather straps and sleeping roll.
  rect(ink,-19,23,3,14);rect(sky,-18,24,1,10);
  round(ink,-20,21,5,5);rect(t%2.5<.35?white:red,-19,22,3,2);
  round(ink,-22,30,17,19,3);round(blue,-21,31,15,16,3);
  round(navy,-20,33,12,14,2);rect(sky,-19,31,9,2);rect(cyan,-19,31,6);
  round(ink,-23,36,11,10,2);round(blue,-22,37,9,8);
  rect(sky,-21,37,7,2);rect(deep,-22,40,9);rect(amber,-19,39,3,4);rect(sun,-19,39,3);
  rect(ink,-12,31,3,15);rect(sky,-11,34,1,9);rect(white,-11,34);
  round(ink,-21,45,15,7,2);round(ruby,-20,46,13,5);rect(coral,-19,46,10);
  for(let x of [-18,-11]){rect(ink,x,46,2,5);rect(amber,x,47,1,3)}
 }
 function jacket(){
  round(ink,-11,28,22,22,3);round(umber,-10,30,20,18,2);
  shape(amber,-8,31,8,30,9,47,-9,47);
  shape(yellow,-5,31,8,31,9,45,-6,46);rect(sun,8,34,2,11);
  rect(ink,5,34,1,14);rect(white,6,36,1,7);rect(umber,0,45,5,1);
  round(ink,-15,25,22,10,3);round(amber,-14,26,19,7,2);
  shape(yellow,-13,27,-3,26,6,30,5,33,-4,30,-11,31);
  rect(sun,-11,27,8);rect(umber,-12,31,5);
  shape(ink,-10,31,-6,29,0,35,3,42,1,46,-4,43);
  shape(blue,-8,31,-6,31,-2,35,0,40,-2,42);
  rect(sky,-7,31,2,3);rect(sun,4,32,2,2)
 }
 function head(blink){
  // Hair tufts and the warm shaded side of the face.
  shape(ink,-13,10,12,11,13,20,16,22,16,24,13,25,12,29,8,31,1,31,-6,28,-10,29,-10,26,-15,27,-13,23,-16,22,-13,18);
  shape(hair,-13,12,9,11,1,27,-7,26,-9,22,-13,24,-11,20,-14,19);
  shape('#522742',-12,15,0,14,-6,20,-6,17,-12,20);
  shape(shade,-4,18,5,13,11,15,12,21,15,23,12,24,11,28,8,30,1,29,-4,25);
  shape(skin,0,18,10,16,12,21,14,22,11,24,11,27,9,29,4,29,0,26);
  shape(light,3,18,11,17,12,21,14,22,11,24,7,23,3,23);
  rect(light,9,26,2,2);rect(brown,8,26,3);rect('#f48653',4,24,4,1);rect(brown,3,23);rect(brown,6,23);
  if(blink){rect(ink,7,21,4)}
  else {rect(white,7,18,4,5);round(ink,8,17,3,6);rect(white,9,18);rect(blue,9,22)}
  rect(brown,6,16,4);rect(hair,9,16,2);
  shape(ink,-7,12,13,12,11,16,6,15,3,20,2,16,-3,23,-5,17,-9,21);
  shape(hair,-6,14,4,13,0,17,0,15,-4,18);
  round(ink,-8,17,9,10,2);round(shade,-7,18,7,8,2);round(skin,-6,18,6,6,2);
  rect(brown,-5,20,3,1);rect(brown,-3,21,1,2);
  rect(blue,-9,16,2,6);round(ink,-10,19,7,7,2);round(sky,-9,20,5,5);
  rect(deep,-8,21,3,3);rect(cyan,-7,21,1,2);
  // Red cap with a lightning patch and the same blue rim light as the ghost.
  shape(ink,-15,16,-15,9,-12,5,-7,2,3,1,9,3,12,7,13,10,19,9,21,11,20,13,13,14,1,14,-8,17);
  round(ink,-6,0,7,4);rect(red,-5,1,5,1);
  shape(ruby,-14,15,-14,9,-10,5,-6,3,4,2,10,5,12,11,-5,15);
  shape(red,-12,10,-10,6,-6,3,4,2,9,5,11,10,0,12,-8,12);
  shape(coral,-7,4,2,2,8,4,10,8,6,5,0,4);
  shape(wine,-3,13,-2,7,2,3,0,7,-1,13);
  rect(coral,-10,7,2,1);rect(ruby,-9,9,2,2);rect(wine,-8,10);
  shape(red,0,12,9,10,19,10,19,12,11,13,1,13);
  rect('#ff9b63',12,10,7);rect(white,17,10,2);
  shape(white,6,4,9,4,7,7,10,7,5,11,6,8,4,8);
  rect('#ffb767',4,8,2,1)
 }
 function camera(x,y,flash){
  p.save();p.translate(x,y);
  round(ink,-8,-5,16,11,2);round(ink,-4,-7,7,4);
  rect(sky,-3,-6,5,2);rect(white,-2,-6,3);rect(navy,-7,-4,13,8);
  rect(sky,-7,-4,13,2);rect(white,-6,-4,7);rect(red,-6,-1,2,2);
  round(ink,0,-4,10,10,2);round(blue,1,-3,8,8,2);round(ink,2,-2,6,6,1);
  rect('#1688c6',4,-1,3,4);rect(cyan,4,-1,3,2);rect(white,5,-1,2,1);
  rect(sky,7,1,1,2);
  if(flash){rect(white,3,-2,5,6);rect(white,0,0,12,1);rect(white,5,-5,1,12)}
  p.restore()
 }
 function arm(raise,swing,flash){
  const ex=-3+swing,ey=41-Math.round(raise*4),hand=7+swing,hy=40-Math.round(raise*15);
  for(const [col,w] of [[ink,5],[umber,4],[amber,3]]){
   segment(col,-5,35,ex,ey,w);segment(col,ex,ey,hand-2,hy,w-1)
  }
  segment(yellow,-5,33,ex,ey-1,2);segment(yellow,ex,ey-1,hand-2,hy-1,2);
  rect(sun,-6,32,4);rect(sun,-4,33,2);rect(sun,ex,ey-3,3);
  camera(hand+6,hy-2,flash);
  round(ink,hand-3,hy-4,9,9,2);round(shade,hand-2,hy-3,7,7,2);
  round(skin,hand-2,hy-3,6,5);rect(light,hand-1,hy-3,4);rect(brown,hand+2,hy,2)
 }
 function paint(t,phase,walking,air,raise,still){
  p.setTransform(1,0,0,1,0,0);p.clearRect(0,0,72,80);p.translate(36,9);
  const bob=air?-1:walking?-Math.round(2*Math.abs(Math.sin(phase))):still?0:Math.round(.64*Math.sin(t*2.7));
  const swing=walking?Math.round(Math.sin(phase)*2):0;
  leg(1,phase,walking,air);leg(-1,phase,walking,air);
  p.translate(air?1:walking?2:0,bob);
  pack(t);jacket();
  p.save();p.translate(Math.round(raise*2),0);head(!still&&((t+1)%4.9<.13||(t+1)%7.5<.1));p.restore();
  arm(raise,swing,raise===1);
  return tile
 }
 return {paint}
})();
function boy(c,s,t){
 const x=Math.round(s.x),y=Math.round(194-s.y);
 const air=s.y>0,still=reduce;
 const elapsed=t-(s.shotAt??-1);
 const aiming=elapsed<.17?1:Math.max(0,1-(elapsed-.17)/.23);
 const sprite=explorer.paint(t,s.steps,s.moving,air,aiming,still);
 c.save();c.translate(x,y);c.scale(aiming&&!s.moving?s.shotDirection:s.face,1);
 if(s.safe>0&&s.elapsed>1)c.globalAlpha=.75;
 c.drawImage(sprite,-36,-75);
 c.restore()
}
function lookout(t){
 const k=$('lookout'),ctx=k.getContext('2d'),w=k.width,h=k.height;
 ctx.clearRect(0,0,w,h);ctx.imageSmoothingEnabled=false;
 const time=reduce?0:t,elapsed=time-lastPortrait;
 const raising=elapsed>=0&&elapsed<1.15,pose=raising?Math.min(1,elapsed*4,(1.15-elapsed)*4):0;

 const sprite=explorer.paint(time,0,false,false,pose,reduce);
 // The cool edge is a one-pixel silhouette, independent of the idle pose.
 ctx.drawImage(sprite,-1,0);ctx.drawImage(sprite,0,-1);
 ctx.globalCompositeOperation='source-in';ctx.fillStyle='#52e5fc';ctx.fillRect(0,0,w,h);
 ctx.globalCompositeOperation='destination-over';
 ctx.fillStyle='#03081eb5';ctx.beginPath();ctx.ellipse(36,75,20,2,0,0,Math.PI*2);ctx.fill();
 ctx.globalCompositeOperation='source-over';ctx.drawImage(sprite,0,0);
 if(raising&&elapsed>.3&&elapsed<.56){
  const a=Math.round(10*Math.sin((elapsed-.3)*Math.PI/.26));
  box(ctx,'#fffed4',54-a,32,2*a+1,1);box(ctx,'#fffed4',54,32-a,1,2*a+1)
 }
}
let lastPortrait=-10;
$('lookout').addEventListener('click',()=>{
 if(reduce)return;
 lastPortrait=performance.now()/1000;
 audio();tone(920,.05,.3);tone(155,.09,.36)
});
