'use strict';
// Build the landscape once per viewport. All geometry rasterizes to whole pixels.
const valley=(()=>{
 const round=Math.round, sin=Math.sin, cos=Math.cos, abs=Math.abs;
 let w,h,c,seed,moon,base,far,front,lights,stars,water,beacon;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const n=k=>Math.floor(k*rand());
 const ink='#090e30',white='#fffdd3',sun='#ffd557',fire='#ff8351',mint='#70fcf0';
 function layer(width=w,height=h){
  const a=document.createElement('canvas');a.width=width;a.height=height;
  c=a.getContext('2d');c.imageSmoothingEnabled=false;return a
 }
 function r(color,x,y,b=1,d=1){c.fillStyle=color;c.fillRect(round(x),round(y),round(b),round(d))}
 function dot(color,x,y,a,b=a){
  for(let i=-b;i<=b;i++){
   const dx=round(a*Math.sqrt(1-i*i/((b+.25)*(b+.25))));
   r(color,x-dx,y+i,2*dx+1,1)
  }
 }
 function line(col,x,y,u,v,width=1){
  let len=Math.max(abs(u-x),abs(v-y),1);
  for(let i=0;i<=len;i++)r(col,x+i*(u-x)/len,y+i*(v-y)/len,width,width)
 }
 function glow(x,y,a,color){
  let g=c.createRadialGradient(x,y,0,x,y,a);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');r(g,x-a,y-a,2*a,2*a)
 }
 function ramp(start,end,steps){
  let g=c.createLinearGradient(0,start,0,end);
  steps.forEach((col,i)=>g.addColorStop(i/(steps.length-1),col));return g
 }
 function sky(portrait){
  r(ramp(0,base,['#060b32','#101750','#172b7b','#294fae','#5278de','#ac8adf','#ffad96']),0,0,w,h);
  const a=round(Math.min(w*.077,h*.112)),x=round(w*(portrait?.135:.15)),y=round(h*(portrait?.095:.225));
  moon={x,y,a};
  glow(x,y,a*2.7,'#339cffbf');glow(x,y,a*1.65,'#54efffc5');
  for(let i=0;i<w*base/365;i++){
   const u=n(w),v=n(base*.91);
   if(Math.hypot(x-u,y-v)<a+1)continue;
   if(i%6===0)stars.push([u,v,n(8)]);
   else r(['#737acd','#b7e5ff','#6384ce','#62b5f4','#fef5d6'][n(5)],u,v)
  }
  dot('#77e6ff',x,y,a+1);dot('#fffeda',x,y,a);
  for(let i=-a;i<=a;i++){
   const j=round(Math.sqrt((a+.15)**2-i*i));
   const l=round(Math.sqrt(Math.max(0,(a-.9)**2-(i+2)**2)));
   if(j>l)r('#f9d189',x-l,y+i, j+l+1,1);
   if(l>0&&j>0)r('#fff7b5',x-Math.min(j,l),y+i,2*Math.min(l,j)+1)
  }
  for(let i=-a+2;i<a-3;i++){
   const j=Math.sqrt((a-2)**2-i*i);
   r('#fffed8',x-round(j),y+i,round(j*1.62)+1)
  }
  for(const [u,v,k] of [[-.6,.31,.17],[-.5,.46,.09],[-.3,.39,.07],[.29,-.56,.15],[.46,-.43,.08],[.61,-.2,.06],[.34,.4,.15],[.22,.35,.09],[-.38,-.58,.06]]){
   const q=round(a*k);
   dot('#fffced',x+u*a,y+v*a+1,q);dot('#ffe7a1',x+u*a,y+v*a,q)
  }
 }
 function cloud(x,y,len,lit){
  const tones=lit?['#edabbd','#a47ed6','#886ed2']:['#64bfff','#4178d3','#304eac'];
  let edge=0;
  for(let i=0;i<len;i++){
   const t=i/len,b=Math.max(0,1-abs(t-.46)*2);
   edge=edge*.8+rand()-.46;
   const z=round((b*(.65+.3*sin(t*13)+.19*sin(t*29)))*len*.12+edge);
   if(z<1)continue;
   r(tones[0],x+i,y-z,1,z);
   if(z>1)r(tones[1],x+i,y-z+1,1,z-1);
   if(z>3)r(tones[2],x+i,y-round(z*.6),1,round(z*.6))
  }
  for(let i=0;i<6;i++)r(tones[1],x+n(len*.85),y+1+n(4),n(len*.25)+2)
 }
 function pine(x,y,size,shade,light,face=1){
  const top=y-size;
  r(shade,x,top,1,size);
  for(let j=1;j<=round(size/65);j++)r(shade,x-j,top+26*j,1+j*2,size-26*j+1);
  const step=Math.max(3,Math.min(14,round(size/8)));
  for(let j=size-step;j>0;j-=step){
   const width=round(1+j*.21);
   for(let k=0;k<width;k++){
    let dy=round(j-width*.56+k*.67)+n(2),d=Math.max(1,round((width-k)*.65))+n(2);
    r(shade,x-face*k,top+dy,1,d);
    r(shade,x+face*k,top+dy,1,d+n(2));
    if(light&&k>width*.28&&n(6))r(light,x+face*k,top+dy,1,1+n(2))
   }
  }
  if(light)r(light,x,top,1,Math.max(1,round(size*.06)))
 }
 function ridges(){
  const gap=round((h-base)*.375);
  // Snow and shadow break along different edges of each summit.
  for(let pass=0;pass<2;pass++){
   let x=-8;
   while(x<w+40){
    const height=round(gap*(.32+rand()*.55)),width=round(height*(1.25+rand()*.7)),top=base-height+pass*round(gap*.34);
    const a=pass?['#3c56ac','#222f7e','#7787d3','#4866b9']:['#656cc0','#464ba0','#ffcee2','#978adb'];
    let noise=0;
    for(let j=-width;j<=width;j++){
     noise=noise*.8+rand()*1.6-.8;
     const y=round(top+height*abs(j/width)+noise+sin(j*.42)),u=x+j;
     const v=round(top+abs(j)*2+sin(j*.58)*3);
     r(j<0?a[0]:a[1],u,y,1,h-y);
     if(j<0)r(a[1],u,Math.max(y,v),1,h);
     if(y<top+height*.37){
      const m=Math.max(1,round((height*.37+top-y)*(.58+.27*sin(j*.79))+(n(3)-1)));
      r(j<0?a[2]:a[3],u,y,1,m)
     }else if(j<0)r(a[3],u,y,1,1+n(2))
    }
    x+=round(width*(.86+rand()*.54))
   }
  }
  for(let p=0;p<3;p++){
   let col=['#2e459a','#1c337e','#101f55'][p];
   for(let x=0;x<w;x++){
    const y=round(base+gap*(.07+p*.31+sin(x*.035+p*3)*.16+sin(x*.081+p)*.06)-abs(x-w/2)*.1);
    r(col,x,y,1,h);if(!n(4))pine(x,y,3+n(3+p*3),col)
   }
  }
 }
 function woodland(y0){
  const trees=round((h-y0)*.27);
  for(let j=0;j<3;j++){
   const shade=['#182c69','#132357','#101b45'][j],lit=['#28438d','#1d3271','#182c5d'][j];

   for(let x=0;x<w;x++){
    const y=round(y0+trees*(.36+j*.83+.3*sin(x*.062+j)+.25*cos(x*.035+j))-.13*abs(x-w/2));
    r(shade,x,y,1,h-y);
    if(!n(3))pine(x,y,3+n(6+j*3),shade,lit)
   }
  }
 }
 function river(){
  const y0=round(base+(h-base)*.26),d=h-y0;
  woodland(y0);
  const flow=t=>round(w*(.49+.063*sin(t*11+.1)*(t+.38))+.04*w*t);
  const blue=ramp(y0,h,['#88d6ff','#4a88e7','#2451b9','#131f66']);
  for(let j=0;j<d;j++){
   const t=j/d,x=flow(t),y=y0+j,a=round(1+w*.077*t*t+2*t),shine=round(x+t*sin(j*.2)*a*.6);
   r('#3058a4',x-a-3,y,2*a+7);r(blue,x-a,y,2*a+1);
   r('#87f2ff',x-a+n(2),y,n(a)+1);
   r('#86c2ff',x+a-n(a),y,n(a*.6)+1);
   water.push([shine,y,Math.max(1,round(a*.45))]);
   if(j%3===0){
    for(const side of [-1,1]){
     let u=x+side*(a+n(16)+6);
     if(t<.7&&n(4)){
      r(ink,u-2,y-2,5,3);r('#473552',u-2,y-3,4);r(sun,u-1,y-1);r(fire,u+1,y-1);
      glow(u,y-1,4,'#ff944b67');lights.push([u,y-1])
     }else pine(u,y,4+n(7),ink)
    }
   }
  }
  const v=round(d*.58),x=flow(v/d),y=y0+v,len=round(w*.076);
  r(ink,x-len,y,len*2,3);r('#ff9c61',x-len,y,len*2,1);
  for(let i=-len+2;i<len;i+=7){
   r(ink,x+i,y-3,1,4);r(white,x+i,y-3);lights.push([x+i,y-3]);
   if(abs(i)<len*.5){r(ink,x+i,y+3,1,4);r('#ffbc6d',x+i+1,y+3,1,5)}
  }
 }
 // Radio house with a roof deck, a dish and a guyed lattice mast.
 function station(){
  let k=layer(112,134);
  const steel='#3e568a',steel2='#748ccd',lit='#b6eaff',navy='#202956',red='#ed354b';
  for(const sign of [-1,1]){
   line(navy,79,36,79+sign*33,125);
   line(ink,79,9,79+sign*13,129,2);
   for(let j=0;j<8;j++){
    const y=16+j*13,d=round(1+j*1.4);
    line(ink,79-sign*d,y,79+sign*(d+1),y+13);
    line(sign===1?red:lit,79+sign*d,y,79+sign*(d+1),y+12);
    r(ink,79-d,y+11,d*2+2,2);r(j%2?steel2:red,79-d,y+11,d*2+1)
   }
  }
  r(ink,78,5,3,16);r('#ff564e',79,6,1,13);
  for(let j=0;j<3;j++){
   let y=j*32+26,b=5+j*4;
   r(ink,79-b,y,b*2+2,3);r(steel2,79-b,y,b*2+2,1);
   for(let z of [-1,1]){
    r(ink,78+b*z,y-7,3,9);r(z<0?lit:red,79+b*z,y-6,1,6);r(fire,79+b*z,y-7)
   }
  }
  r(ink,77,4,5,5);r(red,78,4,3,4);r(white,79,4);
  // Dish points toward the valley.
  r(ink,29,77,5,16);line(steel2,32,81,37,89,2);
  for(let z=-13;z<=13;z++){
   let y=73-round(z*.68),a=round(9*(1-z*z/180));
   r(ink,29+z,y-1,1,a+3);r(steel,29+z,y,1,a+1);r(lit,29+z,y,1,2);
   if(z%6===0)r(steel2,29+z,y+2,1,a-1)
  }
  line(ink,17,80,22,63);line(ink,22,63,41,64);line(ink,23,64,29,73);
  r(ink,19,61,5,5);r(mint,20,62,3,2);
  for(let x of [48,51,59]){
   const y=65+x%7*2;r(ink,x,y,1,24);r(lit,x-1,y+5,3);r(ink,x-2,y+7,5);r(fire,x,y)
  }
  function house(x,y,b,d,side){
   r(ink,x-1,y,b+3,d+1);r(steel,x,y+2,b,d-4);r(navy,x+b-side,y+2,side,d-4);
   for(let j=0;j<d-6;j+=4)r('#10194155',x,y+4+j,b,1);
   r(lit,x,y+1,1,d-3);r(steel2,x+b-side-1,y+1,1,d-4);
   r(ink,x-3,y-2,b+6,5);r(steel2,x-2,y-1,b+4,2);r(lit,x-2,y-1,b-side+2);
   r(navy,x+b-side,y,side+2);r(ink,x,y-7,b,1);
   for(let i=0;i<b;i+=6)r(ink,x+i,y-7,1,5);
   for(let j=6;j<d-8;j+=12){
    for(let i=3;i<b-4;i+=6){
     if(abs(i-(b-side))<3)continue;
     const a=x+i,m=y+j;
     r(ink,a-1,m-1,7,9);r('#c83c36',a,m,5,6);r(fire,a,m,4,6);
     r(sun,a,m,4,4);r(white,a,m,4,2);r('#943350',a,m+2,5,1);r('#913755',a+2,m,1,6);
     r('#ff7654',a,m+7,4);glow(a+2,m+2,7,'#ff9f343b')
    }
   }
  }
  house(19,89,49,42,14);house(64,109,35,22,10);house(6,111,33,20,8);
  r(ink,41,114,12,17);r('#a13b38',42,115,10,15);r(sun,43,116,8,10);
  r(white,44,116,6,3);r(ink,46,115,1,12);
  for(let i=0;i<3;i++){r(ink,40-i,127+2*i,14+i*2,3);r(steel2,40-i,127+2*i,14+i*2)}
  r(ink,0,132,112,2);
  for(let i of [3,102]){r(ink,i,118,2,14);r(ink,i-1,116,4,6);r(sun,i,117,2,4);glow(i,119,7,'#ff96258e')}
  return k
 }
 function cliff(x,y,len,side,near){
  const light=near?'#5b6fa5':'#5264aa',mid=near?'#273662':'#293b7c',dark=near?ink:'#101c49';
  const grass=near?['#d0f671','#51c682','#198885','#114771']:['#71edd1','#339baf','#235491','#1b3666'];
  for(let i=0;i<len;i++){
   const u=x+side*i,v=y+round(2*sin(i*.09)+sin(i*.23));
   const drop=round((i+8)/len*14)+n(2);
   r(dark,u,v,1,h-v);
   for(let j=0;j<4;j++)r(grass[j],u,v-1+j*2,1,3+n(2));
   if(n(5)===0)line(grass[n(2)],u,v,u+n(5)-2,v-2-n(4));
   if(i%5===0)r(mid,u,v+10,1,drop)
  }
  // Broken basalt ledges.
  for(let i=-4;i<len;){
   const width=6+n(12),top=y+7+n(7),height=h-top+12;
   for(let k=0;k<width;k++){
    let v=top+round(abs(k-width*.35)*.44)+n(2);
    for(let j=0;j<height;j++){
     const u=round(j*.43+3*sin(.11*j+i)+.7*k);
     const col=k<2?dark:k<width*.33?(j<17+width?light:mid):k<width*.72+sin(u*.29)*2?mid:dark;
     r(col,x+side*(i+k-round((v+j-top)*.19)),v+j)
    }
    r(grass[2],x+side*(i+k),v-1,1,1+n(4))
   }
   i+=width
  }
 }
 function build(width,height){
  w=width;h=height;seed=107;stars=[];lights=[];water=[];
  const portrait=w/h<=1,sz=portrait?Math.min(.85,w/295,h/506):Math.min(.92,w/435);
  base=round(h-(portrait?Math.min(h*.31,w*.43):h*.395));
  far=layer();sky(portrait);
  front=layer();ridges();river();
  const a=round(w*(portrait?.604:.699)),b=round(portrait?h-.218*w:h*.60);
  const sw=round(112*sz),sh=round(134*sz),sx=round(w*(portrait?.8:.847)-sw/2),sy=b-sh;
  beacon={x:round(sx+79*sz),y:round(sy+5*sz)};
  for(let i=0;i<42;i++){
   const x=a+n(w-a),s=6+n(18);
   pine(x,b+4,s,ink,'#3a64a3',-1)
  }
  const house=station();c=front.getContext('2d');c.drawImage(house,sx,sy,sw,sh);
  cliff(a,b,w-a+2,1,false);
  // Wooded slopes descend from the station in overlapping layers.
  for(let j=0;j<3;j++){
   const col=['#1a3573','#122458',ink][j],light=['#2d599e','#23488b','#193668'][j];
   const slope=x=>round(b+(h-b)*(.25+.235*j+.78*(w-x)/(w*.35))+4*sin(x*.092+j*2)+3*cos(x*.17));
   for(let x=w;x>w*.56;x--)r(col,x,slope(x),1,h);
   for(let x=w+2;x>w*.56;x-=2+n(6)){
    const y=slope(x),s=Math.min(7+n(17+j*7),y-b-5);
    if(s>3&&y<h+25)pine(x,y+3,s,col,light,-1)
   }
  }
  if(!portrait){
   for(let j=0;j<2;j++){
    const size=round(w*.07),x0=a-6+j*round(w*.05),y0=b+round((h-b)*(.41+j*.19));
    for(let k=0;k<size;k++){
     const y=y0-round(k*.41+sin(k*.3)*1.5),x=x0+k;
     r('#243e76',x,y,1,round(sin(k*Math.PI/size)*9)+n(3));r('#3983a1',x,y);
     if(!n(5))pine(x,y+1,6+n(16),'#102052','#29559a',-1)
    }
   }
  }
  const floor=round(h*(portrait?.938:.891)),edge=round(w*(portrait?.436:.334));
  for(let x=0;x<edge+15;x+=3)pine(x,floor+6+n(15),10+n(33),ink,'#1b3d74');
  for(let x of [1,8,16,w-8,w-1]){
   const left=x<w/2;
   const y=left?floor:h;
   pine(x,y,round(left?(portrait?76:118)-3*x:(portrait?30:91)-2*(w-x)),ink,'#1b4276',left?1:-1)
  }
  if(!portrait){
   pine(3,floor+15,round(h*.73),ink,'#166094');
   // Moonlit boughs frame the upper left without covering the moon.
   for(const [x,y,len] of [[-4,-5,round(w*.08)],[-7,4,round(w*.062)],[-8,20,round(w*.049)]]){
    for(let i=0;i<len;i++){
     const v=y+round(i*.53+sin(i*.53)*1.5);
     const d=round((len-i)*.4)+n(4);
     r(ink,x+i,v,1,d);
     r('#204f8b',x+i,v+d,1,1+n(2));
     if(i%5===1)line(ink,x+i,v,x+i+4,v+8,2)
    }
   }
   pine(w-2,h+8,round(h*.45),ink,'#245085',-1);
   pine(w-28,h+7,round(h*.31),ink,'#163b70',-1)
  }
  cliff(edge,floor-1,edge+10,-1,true);
  // Small patches of clover and bell flowers mark the lip of the overlook.
  for(let i=0;i<48;i++){
   let u=n(edge),y=floor+n(10)-3;
   if(u>edge*.19&&u<edge*.79)continue;
   line('#197a74',u,y,u+1,y-5);
   line('#4ad38b',u,y,u-3,y-3);
   r('#aff464',u-3,y-3,2);
   if(!n(3)){r(n(2)?fire:'#b879ff',u,y-6,3,2);r(white,u+1,y-6)}
  }
  // Keep animated lights behind the foreground rocks and treetops.
  lights=lights.filter(([x,y])=>x>edge&&x<a);
  water=water.filter(([x,y,d])=>x-d>edge&&x+d<a);
  const boy=$('lookout');
  boy.style.left=(portrait?21:16.6)+'%';boy.style.bottom=(100-100*floor/h)+'%';
 }
 function frame(t){
  const k=$('sky');
  const unit=Math.max(.1,Math.min(innerWidth/236,innerHeight/286));
  const width=round(innerWidth/unit),height=round(innerHeight/unit);
  if(w!==width||h!==height){k.width=width;k.height=height;build(width,height)}
  c=k.getContext('2d');c.imageSmoothingEnabled=false;c.drawImage(far,0,0);
  for(const [x,y,j] of stars){
   const f=sin(t*2.5+j+x);
   c.globalAlpha=.63+.35*f;r(white,x,y);
   if(j<3&&f>.18){r('#90deff',x-1,y,3);r('#c4fbff',x,y-1,1,3);r(white,x,y)}
  }
  c.globalAlpha=1;
  const q=t%11-1;
  if(q>0&&q<1.1)for(let i=0;i<23;i++){
   c.globalAlpha=(1-i/23)*sin(q/1.1*Math.PI);
   r('#fffddc',w*(.75-q*.23)+i,h*.046+q*w*.09-i*.39,2,1)
  }
  c.globalAlpha=1;
  seed=41;
  const {x:mx,y:my,a}=moon;
  cloud(mx-a*2+sin(t*.09)*8,my+a*.64,a*3,false);
  cloud(mx+a*.4+sin(t*.13)*10,my+a*.87,a*2,false);
  for(let i=0;i<12;i++){
   const len=24+n(65),x=n(w+32)-45,y=base-n(47)-25;
   cloud(x+sin(t*.08+i)*11,y,len,y>base-58)
  }
  c.drawImage(front,0,0);
  for(const [x,y,d] of water){
   const v=sin(t*3+y*.64);if(v>.1)r(v>.8?white:'#5ad7f9',x-d/2+sin(t+y)*d*.42,y,d)
  }
  for(const [x,y] of lights){if(sin(t*2+x+y)>0)r(white,x,y)}
  const {x,y}=beacon,beat=t%3.6;
  if(beat<.35||beat>.53&&beat<.82){glow(x,y,9,'#ff2741ed');r('#ff4859',x-1,y-1,3,3);r(white,x,y)}
  if(beat<2.25){
   for(let j=0;j<3;j++){
    const d=round(beat*10)-5*j;
    if(d<5||d>17)continue;
    c.globalAlpha=(18-d)*.051;
    for(let i=-round(d*.59);i<=round(d*.59);i++){
     const dx=round(Math.sqrt(d*d-i*i));r(mint,x+dx,y+i);r(mint,x-dx,y+i)
    }
   }
   c.globalAlpha=1
  }
  for(let i=0;i<24;i++){
   const x=round(w*((i*137)%29)/29+cos(t+i)*4),y=round(h-3-(i*23)%46+sin(t*1.3+i)*3);
   const f=sin(t*2.1+i*8);if(f<0)continue;
   glow(x,y,4,'#ffa13188');r(sun,x,y);if(f>.84){r('#ffab36',x-1,y,3);r(white,x,y-1,1,3)}
  }
 }
 return {frame}
})();
function night(t){valley.frame(reduce?0:t);mascot(t);lookout(t)}
