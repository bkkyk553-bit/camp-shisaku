/* 絵の道具。対戦/index.html から切り出したもの + 1泊の試作で足したもの */
let c=null,T=0,H=844;const W=390,calm=matchMedia("(prefers-reduced-motion:reduce)").matches;
const hash=n=>{const x=Math.sin(n*127.1+11.7)*43758.5453;return x-Math.floor(x)};
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)), lerp=(a,b,t)=>a+(b-a)*t;
const INK="#2B221D",PAPER="#EFE6D2",MOSS="#7C8B5A",EMBER="#E0703A",BRICK="#8F3B26";
const V={};
/* ───────── 手描きの線 ───────── */
const boil=()=>calm?0:Math.floor(T/240)%7;
function blob(p,amp=1.2,id=1){
  const b=boil(),q=p.map((v,i)=>[v[0]+(hash(id*31+i*7+b*53)-.5)*amp,v[1]+(hash(id*17+i*11+b*41)-.5)*amp]),n=q.length;
  c.beginPath(); c.moveTo(...q[0]);
  for(let i=0;i<n;i++){const a=q[(i+n-1)%n],s=q[i],e=q[(i+1)%n],f=q[(i+2)%n];
    c.bezierCurveTo(s[0]+(e[0]-a[0])/6,s[1]+(e[1]-a[1])/6,e[0]-(f[0]-s[0])/6,e[1]-(f[1]-s[1])/6,e[0],e[1])}
  c.closePath();
}
function paint(fill,lw=2.4,st=INK){if(fill){c.fillStyle=fill;c.fill()} if(lw){c.strokeStyle=st;c.lineWidth=lw;c.lineJoin=c.lineCap="round";c.stroke()}}
function line(p,lw=2,st=INK){c.beginPath();c.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++){const m=p[i];m.length>2?c.quadraticCurveTo(m[0],m[1],m[2],m[3]):c.lineTo(m[0],m[1])}c.strokeStyle=st;c.lineWidth=lw;c.lineCap=c.lineJoin="round";c.stroke()}
function dot(x,y,r,f){c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=f;c.fill()}
function oval(x,y,a,b,f,lw=0,r=0){c.beginPath();c.ellipse(x,y,a,b,r,0,7);paint(f,lw)}
function at(x,y,s,r,fn){c.save();c.translate(x,y);if(r)c.rotate(r);if(typeof s==="number")c.scale(s,s);else c.scale(...s);fn();c.restore()}

/* ───────── 顔 ───────── */
function face(who,k,o){ // 中心(0,0)、目は左右15
  const n=who==="n", lk=(o.look||0);
  if(k==="gekiga"){
    for(const s of [-1,1]) at(s*15,0,[s,1],0,()=>{
      c.beginPath();c.moveTo(-10,2.5);c.quadraticCurveTo(-2,-5,11,-5);c.quadraticCurveTo(9,3.6,0,4.2);c.quadraticCurveTo(-6,4.4,-10,2.5);c.fillStyle="#FFF9EA";c.fill();
      c.save();c.clip();dot(lk*s*3.4+.5,-.8,4.4,"#241612");dot(lk*s*3.4+.5,-.8,2.2,"#6b2d18");dot(lk*s*3.4-1,-2.2,1.3,"#fff");c.restore();
      line([[-11,3],[-2,-5.6,12,-5.6]],2.1); line([[-8,4.4],[0,5.6,9,2.6]],.9);
      line([[-7,7.4],[0,9.4,8,6]],.8,"#2b221d99"); line([[-4,10],[2,11.4,7,9]],.7,"#2b221d77");
      c.beginPath();c.moveTo(-13,-3);c.lineTo(-11,-10.5);c.quadraticCurveTo(3,-15,17,-15.5);c.quadraticCurveTo(6,-10,-13,-3);c.fillStyle=n?"#4d5a3c":INK;c.fill();
      for(let i=0;i<4;i++)line([[20+i*2.6,8+i],[16+i*2.6,17+i]],.8,"#2b221d88");
    });
    line([[-3,-9],[-2,-3]],.9);line([[3,-9],[2,-3]],.9);
    line([[4,1],[7,10,5,13],[1,15,-2,13]],1.2);
    if(!n){line([[-9,22],[0,19.6,10,22.4]],2.2);line([[-4,26.5],[0,27.6,5,26.4]],.9)} else line([[-10,21],[0,18,10,21]],2.2);
  }else if(k==="shock"){
    for(const s of [-1,1]){oval(s*15,-1,8,9.5,"#FFF9EA",1.8);dot(s*15,-1,1.9,INK)}
    c.beginPath();c.moveTo(-9,18);c.quadraticCurveTo(-4,12,0,15);c.quadraticCurveTo(5,12,9,17);c.quadraticCurveTo(8,26,0,25);c.quadraticCurveTo(-8,26,-9,18);paint("#5b2a20",1.7);
    for(let i=0;i<6;i++)line([[-26+i*4.4,-20],[-26+i*4.4,-11+hash(i)*4]],.9,"#2b221daa");
    if(n)brows(-15);
  }else if(k==="relief"){
    for(const s of [-1,1])line([[s*15-6,1],[s*15,-6,s*15+6,1]],2.3);
    line([[-6,10],[0,15,6,10]],2.1); for(const s of [-1,1])oval(s*25,8,5,3,"#d9805a77"); if(n)brows(-12);
  }else{
    const bl=(T/1000+(n?1.7:0))%4.3<.13;
    for(const s of [-1,1]) bl?line([[s*15-4,0],[s*15+4,0]],2):dot(s*15+lk*3,0,3.7,INK);
    line([[-5+lk*2,11],[5+lk*2,11]],2.1); if(n)brows(-10);
  }
  function brows(y){for(const s of [-1,1]){blob([[s*7,y+3],[s*10,y-4],[s*18,y-6],[s*26,y-1],[s*20,y+3]],1,60+s);paint("#6F7F5C",1.6)}}
  if(o.sweat)for(let i=0;i<3;i++){const p=((T/1500+i*.37)%1),x=[-27,24,30][i],y=-20+p*34;c.globalAlpha=(1-p)*o.sweat;c.beginPath();c.moveTo(x,y-5);c.quadraticCurveTo(x+4,y+2,x,y+3);c.quadraticCurveTo(x-4,y+2,x,y-5);paint("#CFE3E2",1);c.globalAlpha=1}
  if(o.soot)soot(o.soot,n);
}
function soot(p,n){ // 炭の落書き 0〜1
  const col="#1d1715e0",w=3.1,seg=(i,k=7)=>cl(p*k-i);
  let s=seg(0); if(s){c.beginPath();c.arc(-15,0,10.5,-1.2,-1.2+6.5*s);c.strokeStyle=col;c.lineWidth=w;c.lineCap="round";c.stroke()}
  for(let i=0;i<3;i++){s=seg(1+i*.6);if(s){const y=7+i*5;line([[22,y],[22+15*s,y+(i-1)*3*s]],2.5,col);line([[-22,y+2],[-22-15*s,y+2+(i-1)*3*s]],2.5,col)}}
  s=seg(4);if(s)oval(0,6,4.6*s,3.8*s,col);
  s=seg(5);if(s){const y=n?-27:-21;c.beginPath();for(let i=0;i<=40*s;i++){const a=i*.36,r=.8+i*.2;c.lineTo(6+Math.cos(a)*r*1.15,y+Math.sin(a)*r)}c.strokeStyle=col;c.lineWidth=2.6;c.lineCap="round";c.stroke()}
}

/* ───────── 相棒とヌシ(足もと中央が 0,0) ───────── */
const BA=[[-46,-34],[-42,-60],[-24,-80],[4,-84],[30,-76],[46,-54],[47,-28],[34,-6],[6,0],[-26,-2],[-42,-14]];
const BN=[[-48,-3],[-53,-40],[-45,-82],[-35,-103],[0,-109],[35,-103],[46,-80],[53,-40],[48,-3],[20,2],[-20,2]];
function who(w,o={}){
  const n=w==="n",k=o.k||"calm",j=o.tremble&&!calm?Math.sin(T/22)*o.tremble:0;
  c.save();c.translate(j,0);
  if(!n&&typeof drawParts==="function")drawParts("back");
  if(!o.nofeet){oval(-18,1,11,6.5,n?"#6e5238":"#9c917a",2.2);oval(18,1,11,6.5,n?"#6e5238":"#9c917a",2.2)}
  blob(n?BN:BA,1.5,n?2:1);paint(n?"#94714F":"#C2B69D",2.6);
  c.save();c.clip();
  if(n){for(let i=0;i<9;i++){const x=-42+i*10.5;line([[x,-95],[x+(hash(i)*8-4),-50,x+2,-6]],1.2,"#5d432c66")}}
  else for(let i=0;i<20;i++)dot(-42+hash(i)*86,-70+hash(i+50)*68,.8+hash(i+9)*1.5,"#8d816866");
  c.fillStyle="#2b221d22";c.beginPath();c.ellipse(0,8,60,24,0,0,7);c.fill();
  if(k==="gekiga"){c.fillStyle="#20120c55";c.beginPath();c.moveTo(o.side<0?-60:60,-130);c.lineTo(o.side<0?-14:14,-130);c.lineTo(o.side<0?-27:27,-60);c.lineTo(o.side<0?-18:18,10);c.lineTo(o.side<0?-60:60,10);c.fill()}
  c.restore();
  if(n){
    oval(0,-104,35,9,"#D9BE93",2.4);oval(0,-104,21,5,null,1.2);oval(0,-104,9,2.2,null,1.1);
    at(-20,-108,1,-.16,()=>{blob([[-5,0],[-4,-16],[5,-16],[6,0]],.8,5);paint("#EADFC6",2);blob([[-19,-14],[-12,-28],[2,-33],[15,-26],[20,-14],[0,-11]],1,6);paint("#B4492E",2.3);dot(-6,-22,2.6,"#F3E7CD");dot(6,-25,2,"#F3E7CD");dot(9,-17,1.6,"#F3E7CD")});
    at(14,-107,.6,.2,()=>{blob([[-5,0],[-4,-14],[5,-14],[6,0]],.8,7);paint("#EADFC6",2.4);blob([[-15,-12],[-8,-24],[8,-24],[15,-12],[0,-10]],1,8);paint("#C46A3C",2.6)});
    if(k!=="shock"){blob([[-20,-46],[-8,-50],[8,-50],[20,-46],[17,-30],[8,-33],[2,-22],[-6,-32],[-16,-29]],1.4,9);paint("#6F7F5C",2.1)}
  }else{
    blob([[-46,-49],[-43,-71],[-24,-89],[4,-94],[31,-86],[48,-58],[41,-55],[33,-63],[23,-56],[11,-65],[-2,-59],[-13,-66],[-24,-57],[-35,-62]],1.5,3);paint(MOSS,2.5);
    for(let i=0;i<7;i++)line([[-30+i*10,-72-hash(i)*8],[-28+i*10,-77-hash(i)*8]],1.4,"#56633d");
    const sw=calm?0:Math.sin(T/700)*.09;
    at(4,-92,1,sw,()=>{line([[0,2],[-2,-8,1,-15]],2.6,"#4f5c38");blob([[1,-14],[8,-25],[21,-24],[14,-13]],.7,4);paint("#A9B06A",2);blob([[0,-14],[-6,-24],[-17,-21],[-11,-12]],.7,14);paint("#93A05C",2)});
  }
  if(!n&&typeof drawParts==="function")drawParts("head");
  for(const s of [-1,1]){const h=o.hold&&s===(o.holdS||1); at(s*(n?47:42),h?-30:-26,1,h?s*-1:s*.35,()=>{oval(0,5,7,11,n?"#7d5d3f":"#AFA389",2.2)})}
  at(0,n?-64:-39,1,0,()=>face(w,k,{...o,soot:o.sootP!=null?o.sootP:0}));
  c.restore();
}

/* ───────── 道具 ───────── */
function chair(col,back){
  if(back){line([[-40,40],[34,6]],4,"#3b332d");line([[40,40],[-34,6]],4,"#3b332d");blob([[-46,-62],[0,-68],[46,-62],[50,4],[-50,4]],1,20);paint(col,2.6)}
  else{blob([[-54,-1],[0,7],[54,-1],[51,13],[0,19],[-51,13]],1,21);paint(col,2.6);for(const s of [-1,1])line([[s*56,-24],[s*50,8]],4.5,"#3b332d")}
}
function log(){c.save();blob([[-95,-22],[60,-36],[92,-20],[92,22],[64,34],[-95,34],[-106,6]],2,30);paint("#8A6242",3);oval(82,0,22,33,"#E0C08E",3);oval(82,0,13,20,null,1.5);oval(82,0,5,8,null,1.4);for(let i=0;i<5;i++)line([[-84+i*28,-12+hash(i)*24],[-58+i*28,-14+hash(i)*24]],2,"#5a3d27");c.restore()}
const txt=(s,x,y,z,f,w=900,fam='"Hiragino Sans",sans-serif')=>{c.font=`${w} ${z}px ${fam}`;c.textAlign="center";c.textBaseline="middle";c.fillStyle=f;c.fillText(s,x,y)};
const PROP={
  log,
  phone(){at(calm?0:Math.sin(T/18)*4,0,1,.12,()=>{c.beginPath();c.roundRect(-52,-100,104,200,16);paint("#2f2a28",4);c.beginPath();c.roundRect(-43,-86,86,172,6);paint("#CFE0D2",0);txt("職場",0,-34,26,INK);dot(-20,42,15,"#b8412c");dot(20,42,15,"#5f8a4e")});for(const s of [-1,1])for(let i=0;i<2;i++)line([[s*(82+i*16),-46],[s*(94+i*16),0,s*(82+i*16),46]],5,PAPER)},
  sign(){line([[0,130],[0,-70]],15,"#6b4c32");blob([[-100,-80],[70,-84],[112,-46],[70,-10],[-100,-12]],2,31);paint("#D9BE93",4);txt("トイレ",-30,-46,32,INK);txt("四分",52,-46,20,BRICK)},
  chips(){at(0,0,1,-.12,()=>{blob([[-66,-90],[0,-84],[66,-90],[60,0],[70,88],[0,82],[-70,88],[-60,0]],2,32);paint("#C98A32",4);oval(0,8,42,34,"#F2D48A",3);txt("うすしお",0,-50,22,"#fff6df");line([[-30,8],[0,-8,30,8]],3,"#b07a2c")});for(let i=0;i<4;i++)oval(-96+i*62,110-hash(i)*14,17,11,"#F2D48A",2.5,hash(i)*2)},
  cups(){for(let i=0;i<3;i++)at(-78+i*78,i%2*16,1,0,()=>{c.beginPath();c.roundRect(-30,-34,60,68,9);paint(["#B9C2B4","#D8CDB4","#A9B4AE"][i],3.5);oval(0,-34,30,8,"#3d2719",3);line([[30,-18],[52,-14,48,8],[42,18,30,14]],6,"#3b332d");if(i==2&&!calm)for(let s=0;s<2;s++)line([[-8+s*16,-52],[-14+s*16+Math.sin(T/300+s)*5,-66,-8+s*16,-82]],3,"#efe6d288")})},
  leaflet(){at(0,0,1,-.07,()=>{c.beginPath();c.rect(-88,-112,176,224);paint("#F7F0DF",3.5);txt("取扱説明書",0,-84,18,INK,600);txt("かんたん!",0,-30,34,BRICK);for(let i=0;i<3;i++){c.beginPath();c.roundRect(-70+i*50,18,40,40,5);paint("#e3d8bd",2);txt(i+1+"",-50+i*50,38,20,INK)}for(let i=0;i<2;i++)line([[-68,78+i*14],[66-i*30,78+i*14]],3,"#b9ac90")})},
  pole(){at(0,0,1,-.5,()=>{line([[-150,0],[150,0]],9,"#5f6b6d");line([[-150,-2],[150,-2]],2.5,"#c3ccca");for(let i=-1;i<2;i++)line([[i*75-9,0],[i*75+9,0]],13,"#C9A24A")});txt("?",84,54,74,PAPER)},
  drop(){oval(0,52,140,22,"#3b2c21",0);for(let i=0;i<14;i++)dot(-116+hash(i)*232,42+hash(i+4)*22,2+hash(i+8)*3,"#6a503a");marsh(.4,1.7,0,14);for(let i=0;i<7;i++)dot(-30+hash(i+20)*60,-14+hash(i+30)*52,2.4,"#5a4230")}
};
const MC=[[0,"#FBF6EC"],[.35,"#F5E2B8"],[.6,"#DFAA5B"],[.8,"#A9682F"],[.94,"#5B331E"],[1,"#211714"]];
function mcol(d){d=cl(d);for(let i=1;i<MC.length;i++)if(d<=MC[i][0]){const a=MC[i-1],b=MC[i],t=(d-a[0])/(b[0]-a[0]),h=s=>[1,3,5].map(k=>parseInt(s.slice(k,k+2),16)),p=h(a[1]),q=h(b[1]);return `rgb(${p.map((v,j)=>Math.round(lerp(v,q[j],t))).join()})`}return MC[5][1]}
function marsh(d,s=1,x=0,y=0,burn=0){at(x,y,s,0,()=>{
  if(burn)flame(0,20,.55,3);
  blob([[-26,-24],[0,-29],[26,-24],[30,0],[26,24],[0,29],[-26,24],[-30,0]],1.6,40);c.save();c.fillStyle=mcol(d*.72);c.fill();c.clip();
  const g=c.createLinearGradient(0,30,0,-30);g.addColorStop(0,mcol(d));g.addColorStop(.55,mcol(d*.92));g.addColorStop(1,mcol(d*.62));c.fillStyle=g;c.fillRect(-40,-40,80,80);
  if(d>.5)for(let i=0;i<9;i++)oval(-22+hash(i+60)*44,-12+hash(i+70)*36,3+hash(i)*4,2+hash(i+3)*3,`rgba(45,24,14,${(d-.5)*.7})`);
  oval(-11,-14,8,4,"#ffffff66",0,-.3);c.restore();blob([[-26,-24],[0,-29],[26,-24],[30,0],[26,24],[0,29],[-26,24],[-30,0]],1.6,40);paint(null,2);
})}
function flame(x,y,s,id=1){at(x,y,s,0,()=>{const f=i=>calm?0:Math.sin(T/(90+i*23)+id*2+i)*7;
  for(const [w,h,col] of [[52,128,"#D9552B"],[37,94,"#F08A3C"],[21,58,"#FBD06B"]]){c.beginPath();c.moveTo(-w,0);c.quadraticCurveTo(-w-5+f(1)*.4,-h*.45,-w*.35+f(2),-h*.72);c.quadraticCurveTo(-w*.1,-h*.5,f(3)*1.3,-h+f(1));c.quadraticCurveTo(w*.35,-h*.62,w*.45+f(2)*.5,-h*.66);c.quadraticCurveTo(w+6,-h*.35,w,0);c.quadraticCurveTo(0,15,-w,0);c.fillStyle=col;c.fill()}})}
function campfire(x,y,s,id){at(x,y,s,0,()=>{oval(0,8,70,14,"#0f1413aa");at(-20,3,.52,.18,log);at(18,1,.52,Math.PI-.2,log);flame(0,-4,.86,id);for(let i=0;i<7;i++)oval(-60+i*20,14+Math.abs(3-i)*-1.6,11,7,"#6d6a62",2)})}
const SP=[...Array(26)].map((_,i)=>({s:i*77.7}));
function sparks(x,y,s){for(const p of SP){const u=((T/2600+hash(p.s))%1),a=(1-u)*.9;dot(x+(hash(p.s+1)-.5)*70*s+Math.sin(T/400+p.s)*14*u,y-u*230*s,(1.8-u)*s,`rgba(255,${150+hash(p.s+2)*80|0},80,${a})`)}}

/* ───────── 景色 ───────── */
function night(g1=H*.6){
  let g=c.createLinearGradient(0,0,0,H*.66);g.addColorStop(0,"#16232B");g.addColorStop(.7,"#2E4444");g.addColorStop(1,"#54614F");c.fillStyle=g;c.fillRect(-60,-60,W+120,H+120);
  for(let i=0;i<70;i++){const tw=calm?1:.6+.4*Math.sin(T/600+i);dot(hash(i+100)*W,hash(i+200)*H*.42,.5+hash(i+300)*1.1,`rgba(239,230,210,${.75*tw})`)}
  for(const [k,col,hh,step] of [[0,"#33494A",96,26],[1,"#22342F",150,38]])for(let i=-1;i<W/step+2;i++){const x=i*step+hash(i+k*50)*16,h=hh*(.6+hash(i*3+k*9)*.6),w=step*.72;c.beginPath();c.moveTo(x,g1-h);
    for(let q=1;q<=4;q++){const y=g1-h+h*q/4,ww=w*(.3+q*.2);c.quadraticCurveTo(x+ww*.45,y-h*.09,x+ww,y);if(q<4)c.lineTo(x+ww*.5,y-h*.02)}c.lineTo(x,g1+12);
    for(let q=4;q>=1;q--){const y=g1-h+h*q/4,ww=w*(.3+q*.2);c.lineTo(x-ww,y);c.quadraticCurveTo(x-ww*.45,y-h*.09,x-ww*.3*(q>1?1:0),y-h*.23)}c.closePath();c.fillStyle=col;c.fill()}
  g=c.createLinearGradient(0,g1-10,0,H);g.addColorStop(0,"#34402F");g.addColorStop(1,"#1B211B");c.fillStyle=g;c.fillRect(-60,g1-6,W+120,H-g1+80);
  tent(58,g1+24,.95,"#D8C49A");tent(338,g1+18,.8,"#A9694A");
}
function tent(x,y,s,col){at(x,y,s,0,()=>{blob([[-70,0],[-34,-46],[0,-78],[34,-46],[70,0]],1,50+x);paint(col,2.2);c.beginPath();c.moveTo(-20,0);c.lineTo(0,-54);c.lineTo(20,0);paint("#F6D58A",2);line([[0,-54],[0,0]],1.6)})}
function glow(x,y,r,a){const f=calm?1:.92+Math.sin(T/90)*.04+Math.sin(T/37)*.03,g=c.createRadialGradient(x,y,4,x,y,r*f);g.addColorStop(0,`rgba(255,160,70,${a})`);g.addColorStop(1,"rgba(255,120,40,0)");c.save();c.globalCompositeOperation="lighter";c.fillStyle=g;c.fillRect(x-r*1.1,y-r*1.1,r*2.2,r*2.2);c.restore()}
function rays(bg,ln,cx,cy,r0=170){
  c.fillStyle=bg;c.fillRect(-80,-80,W+160,H+160);const b=calm?0:Math.floor(T/110)%5;c.fillStyle=ln;
  for(let i=0;i<74;i++){const a=i/74*6.283+hash(i+b*9)*.07,r=r0*(1+hash(i*3+b*5)*.7),w=.006+hash(i*5+b)*.022;c.beginPath();c.moveTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r*1.25);c.lineTo(cx+Math.cos(a-w)*900,cy+Math.sin(a-w)*900);c.lineTo(cx+Math.cos(a+w)*900,cy+Math.sin(a+w)*900);c.fill()}
}

/* ───────── 土地の子(足もと中央が 0,0、高さ約70) ───────── */
const LAND={sea:"海",river:"川",lake:"湖",forest:"林",high:"高原",grass:"草原"};
const KIND={sea:"巻き貝の子",river:"つみ石の子",lake:"うき草の子",forest:"どんぐりの子",high:"綿毛の子",grass:"草たばの子"};
const KB={
 sea:["#EED9C3",[[-26,-3],[-30,-22],[-22,-42],[0,-48],[22,-42],[30,-22],[26,-3],[0,1]]],
 river:["#A9B7B4",[[-32,-4],[-37,-22],[-27,-41],[0,-46],[28,-41],[37,-22],[32,-4],[0,1]]],
 lake:["#A5C0AC",[[-24,-3],[-29,-22],[-22,-44],[0,-51],[22,-44],[29,-22],[24,-3],[0,1]]],
 forest:["#D2A468",[[-19,-4],[-28,-22],[-29,-40],[0,-50],[29,-40],[28,-22],[19,-4],[0,2]]],
 high:["#F5F0E3",[[-20,-2],[-35,-8],[-32,-20],[-39,-30],[-29,-39],[-29,-52],[-13,-53],[0,-62],[13,-53],[29,-52],[29,-39],[39,-30],[32,-20],[35,-8],[20,-2],[0,1]]],
 grass:["#D8CD93",[[-24,-3],[-29,-22],[-23,-42],[0,-48],[23,-42],[29,-22],[24,-3],[0,1]]]};
function child(land,o={}){
  const [col,pts]=KB[land],k=o.k||"calm",br=calm?0:Math.sin(T/(o.k==="sleep"?900:620)+(o.id||0))*.012;
  c.save();c.scale(1-br,1+br);
  if(land==="sea"){blob([[-4,-30],[2,-62],[22,-84],[46,-78],[56,-52],[46,-26],[22,-16]],1.2,101);paint("#D98F76",2.4);line([[24,-22],[50,-34,44,-60],[34,-76,22,-60],[18,-48,30,-46]],2.2,"#8f4a38")}
  if(land==="high"&&!o.hat){line([[0,-58],[-2,-70,1,-80]],2.2,"#8b8a5e");fluff(1,-88,.72,111)}
  if(land==="grass")for(let i=0;i<13;i++){const a=-1.15+i*.19,s=calm?0:Math.sin(T/800+i)*1.6;line([[Math.sin(a)*12,-38],[Math.sin(a)*26,-58,Math.sin(a)*38+s,-46-Math.cos(a)*(34+hash(i)*10)]],4,["#6B8544","#8FA352","#A9B06A"][i%3])}
  oval(-11,0,8,5,col,2);oval(11,0,8,5,col,2);
  if(land==="high")at(0,-29,1,0,()=>puff(24,19,11,10.5,col,2.4));else{blob(pts,1.3,100+land.length*7);paint(col,2.4)}
  if(land==="river"){oval(-2,-51,21,10,"#C3CCC4",2.3,-.06);if(!o.hat)oval(3,-65,12,7,"#DEDCCD",2.2,.08);line([[-28,-14],[-22,-20,-15,-17]],1.3,"#7f918f")}
  if(land==="forest"){blob([[-33,-37],[-30,-54],[-14,-66],[0,-69],[14,-66],[30,-54],[33,-37],[17,-34],[0,-38],[-17,-34]],1.1,102);paint("#7A5534",2.4);for(let i=0;i<8;i++)line([[-22+i*6,-44-hash(i)*12],[-18+i*6,-48-hash(i)*12]],1.4,"#4e3420");if(!o.hat)line([[0,-68],[3,-77]],3.6,"#4e3420")}
  if(land==="lake"&&!o.hat)at(0,-50,1,-.08,()=>{c.beginPath();c.moveTo(4,1);c.ellipse(0,0,33,11,0,.35,5.9);c.closePath();paint("#5F8F63",2.4);for(const x of [-22,-10,8])line([[2,0],[x,-6]],1.1,"#355a3b");blob([[-15,-6],[-17,-15],[-10,-11],[-7,-20],[-3,-11],[4,-15],[2,-6]],.6,103);paint("#EBC2C2",1.8)});
  if(land==="grass"){line([[-24,-40],[0,-47,24,-40]],4.4,"#B0573A");daisy(17,-47,.72)}
  if(land==="high"&&k!=="shock")for(const s of [-1,1])oval(s*17,-19,4,2.4,"#d9805a55");
  for(const s of [-1,1])at(s*(land==="river"?33:27),o.up?-38:-16,1,o.up?s*2.5:s*.4,()=>oval(0,4,5,8,col,2));
  at(0,land==="river"?-25:-27,.74,0,()=>{
    if(k==="sleep"){for(const s of [-1,1])line([[s*15-6,-2],[s*15,3,s*15+6,-2]],2.6);oval(0,11,3.4,2.6,"#5b2a20",1.6)}
    else if(k==="gaze"){for(const s of [-1,1]){dot(s*14+5,-3,3.7,INK);line([[s*14-1,-9],[s*14+5,-11,s*14+10,-8]],1.7)}line([[2,10],[9,10]],2.1)}
    else face("a",k,o)});
  if(o.towel)at(0,land==="high"?-60:land==="river"||land==="lake"?-58:-66,1,-.06,()=>{c.beginPath();c.roundRect(-16,-7,32,11,4);paint("#FBF8EF",2.2);line([[-14,-2],[14,-2]],1.4,"#7f9fae")});
  if(o.hat)at(0,land==="grass"?-58:-55,1,-.12,()=>{oval(0,0,34,8,"#DDBB72",2.3);blob([[-17,-1],[-14,-17],[0,-21],[14,-17],[17,-1],[0,2]],.8,104);paint("#DDBB72",2.3);line([[-16,-4],[0,-1,16,-4]],3.6,BRICK)});
  if(o.peg)at(30,-20,1,.35,()=>line([[0,12],[0,-8],[1,-18,11,-17],[18,-15,16,-8]],3.4,"#6b7577"));
  c.restore();
  if(k==="sleep"&&!calm&&!o.quiet)for(let i=0;i<2;i++){const u=(T/2600+i*.5+(o.id||0)*.3)%1;c.globalAlpha=Math.sin(u*3.14);txt("z",26+u*14,-52-u*24,11+u*7,PAPER,700);c.globalAlpha=1}
}
/* ───────── 景色(土地と時間) ───────── */
const SKY={day:["#9FC0C2","#D5DDC9","#F1E7CB"],dusk:["#4B5F72","#C98A6A","#F0BC7C"],night:["#16232B","#2E4444","#54614F"],dawn:["#A9BEC4","#E5D2BE","#F6E4C4"]};
function view(land,tod,g1=H*.42){
  const S=SKY[tod],n=tod==="night",dim=n?.36:tod==="dusk"?.72:1,mix=(h,k=dim)=>{const v=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),d=[24,40,42];return `rgb(${v.map((x,i)=>Math.round(lerp(d[i],x,k))).join()})`};
  let g=c.createLinearGradient(0,0,0,g1);g.addColorStop(0,S[0]);g.addColorStop(.65,S[1]);g.addColorStop(1,S[2]);c.fillStyle=g;c.fillRect(-60,-60,W+120,H+120);
  if(n)for(let i=0;i<70;i++){const tw=calm?1:.6+.4*Math.sin(T/600+i);dot(hash(i+100)*W,hash(i+200)*g1*.8,.5+hash(i+300)*1.1,`rgba(239,230,210,${.75*tw})`)}
  else{for(let i=0;i<3;i++){const x=((i*170+(calm?0:T/260))%560)-80,y=g1*(.28+i*.16);c.globalAlpha=.6;oval(x,y,46,9,"#F8F1DF");oval(x+22,y-7,24,10,"#F8F1DF");c.globalAlpha=1}
    if(tod==="dusk"){dot(300,g1*.8,30,"#F7D79A")}}
  const hills=(y,a,col,id)=>{c.beginPath();c.moveTo(-60,H);for(let x=-60;x<=W+60;x+=15)c.lineTo(x,y-Math.sin(x/71+id)*a-Math.sin(x/33+id*2)*a*.35);c.lineTo(W+60,H);c.fillStyle=col;c.fill()};
  const mount=(x,y,w,h,col,snow)=>{c.beginPath();c.moveTo(x-w,y);c.lineTo(x-w*.35,y-h*.66);c.lineTo(x,y-h);c.lineTo(x+w*.42,y-h*.55);c.lineTo(x+w,y);c.fillStyle=col;c.fill();if(snow){c.beginPath();c.moveTo(x-w*.18,y-h*.82);c.lineTo(x,y-h);c.lineTo(x+w*.2,y-h*.78);c.lineTo(x+w*.06,y-h*.72);c.lineTo(x-w*.04,y-h*.8);c.fillStyle=mix("#F7F2E6");c.fill()}};
  const trees=(y,col,hh,step,id)=>{for(let i=-1;i<W/step+2;i++){const x=i*step+hash(i+id)*16,h=hh*(.6+hash(i*3+id)*.6),w=step*.72;c.beginPath();c.moveTo(x,y-h);for(let q=1;q<=4;q++){const yy=y-h+h*q/4,ww=w*(.3+q*.2);c.quadraticCurveTo(x+ww*.45,yy-h*.09,x+ww,yy);if(q<4)c.lineTo(x+ww*.5,yy-h*.02)}c.lineTo(x,y+12);for(let q=4;q>=1;q--){const yy=y-h+h*q/4,ww=w*(.3+q*.2);c.lineTo(x-ww,yy);c.quadraticCurveTo(x-ww*.45,yy-h*.09,x-ww*.3*(q>1?1:0),yy-h*.23)}c.closePath();c.fillStyle=col;c.fill()}};
  const water=(y0,y1,col)=>{c.fillStyle=col;c.fillRect(-60,y0,W+120,y1-y0);for(let i=0;i<9;i++){const x=(hash(i)*W+(calm?0:Math.sin(T/900+i)*8)),y=y0+6+hash(i+5)*(y1-y0-10);line([[x,y],[x+16+hash(i)*22,y]],1.7,n?"#cfe0dc44":"#ffffff99")}};
  if(land==="sea"){water(g1-46,g1+4,mix("#6FA3A6"));line([[-60,g1-1],[80,g1+5,200,g1-1],[320,g1-5,460,g1+2]],5,mix("#F4EFE0"))}
  else if(land==="lake"){mount(90,g1-24,150,92,mix("#8FA2A0"),1);mount(290,g1-24,170,70,mix("#7F958F"));water(g1-26,g1+4,mix("#7DAAA8"))}
  else if(land==="river"){trees(g1-6,mix("#7F9A7C"),86,30,7);}
  else if(land==="high"){mount(250,g1,190,128,mix("#A5B1AE"),1);mount(70,g1,150,84,mix("#93A39C"));hills(g1-14,9,mix("#A9B983"),1)}
  else if(land==="grass"){hills(g1-30,14,mix("#B4C08D"),2);hills(g1-12,8,mix("#A3B377"),4);trees(g1-22,mix("#7F9A6C"),30,64,3)}
  else{trees(g1,mix("#8FA88A"),92,26,0);trees(g1,mix("#5F7F62"),140,38,50)}
  const gc={sea:"#E3D2A8",river:"#C9C4AC",grass:"#A9B871"}[land]||"#93A36B";g=c.createLinearGradient(0,g1,0,H);g.addColorStop(0,mix(gc));g.addColorStop(1,mix(gc,dim*.72));c.fillStyle=g;c.fillRect(-60,g1,W+120,H-g1+80);
  if(land==="river"){c.beginPath();c.moveTo(250,g1);c.bezierCurveTo(330,g1+30,240,g1+60,470,g1+120);c.lineTo(470,g1+50);c.bezierCurveTo(330,g1+36,350,g1+14,286,g1);c.fillStyle=mix("#7FAEB0");c.fill();for(let i=0;i<9;i++)oval(20+hash(i)*330,g1+10+hash(i+3)*90,6+hash(i)*7,4+hash(i)*3,mix("#A9B0A8"),1.4)}
  if(land==="grass")for(let i=0;i<14;i++)daisy(hash(i)*W,g1+8+hash(i+7)*110,.32+hash(i)*.2,n?"#8d9490":"#FBF6EC");
}
function bush(x,y,eyes){at(x,y,1,calm?0:Math.sin(T/160)*(Math.sin(T/1700)>.55?.05:0),()=>{blob([[-52,4],[-58,-20],[-40,-42],[-16,-50],[8,-56],[34,-44],[54,-24],[50,4]],1.6,120);paint("#5F7A4C",2.6);for(let i=0;i<8;i++)line([[-40+i*11,-12-hash(i)*20],[-36+i*11,-18-hash(i)*20]],2,"#3f5636");if(eyes&&(T/1000)%5>.16)for(const s of [-1,1]){oval(s*9,-24,5,6,"#FFF9EA",1.4);dot(s*9-1,-23,2.4,INK)}})}
function lantern(x,y,s=1){glow(x,y-24,120*s,.5);at(x,y,s,0,()=>{c.beginPath();c.roundRect(-14,-10,28,12,3);paint("#4b5b4a",2.4);c.beginPath();c.roundRect(-11,-40,22,30,7);paint("#FCE3A0",2.4);oval(0,-24,4,8,"#F08A3C");c.beginPath();c.roundRect(-13,-48,26,9,4);paint("#4b5b4a",2.4);line([[-11,-46],[0,-70,11,-46]],2.2)})}
function sack(x,y,s,fill){at(x,y,s,0,()=>{const h=44+fill*26;blob([[-30,0],[-34,-h*.5],[-26,-h],[0,-h-8],[26,-h],[34,-h*.5],[30,0],[0,3]],1.2,130);paint("#B0573A",2.6);blob([[-20,-4],[-22,-26],[0,-30],[22,-26],[20,-4],[0,0]],1,131);paint("#C97B52",2.2);line([[-27,-h+8],[0,-h+14,27,-h+8]],3);c.beginPath();c.roundRect(-26,-h-20,52,13,6);paint(MOSS,2.3)})}
/* ───────── ワッペン ───────── */
const sid=s=>{let h=7;for(const x of s)h=(h*31+x.codePointAt(0))%99991;return h};
const season=d=>["冬","冬","春","春","春","夏","夏","夏","秋","秋","秋","冬"][+d.slice(5,7)-1];
const WP={春:["#C9D3B0","#8FA66B","#C77F78"],夏:["#A9CBC6","#4F8372","#E0A03A"],秋:["#EBC98B","#A9603A","#7A3324"],冬:["#C4D0D6","#56707C","#EFE6D2"]};
function badge(t,visits=1){ // 200×200 の中
  const s=sid(t.pref+t.land+t.date+(t.name||"")),h=i=>hash(s+i),[bg,mid,ac]=WP[season(t.date)],sh=Math.floor(h(1)*5),thr=["#8F3B26","#3F4E3A","#2F4550","#6B4A2C"][Math.floor(h(2)*4)];
  const path=r=>{c.beginPath();if(sh===0)c.arc(0,0,r,0,7);else if(sh===1)c.roundRect(-r*.92,-r*.92,r*1.84,r*1.84,r*.3);else if(sh===2){for(let i=0;i<6;i++){const a=i/6*6.283+.5236;c.lineTo(Math.cos(a)*r*1.06,Math.sin(a)*r*1.06)}c.closePath()}else if(sh===3){c.moveTo(-r*.9,-r*.86);c.quadraticCurveTo(0,-r*1.08,r*.9,-r*.86);c.quadraticCurveTo(r*1.02,r*.35,0,r*1.05);c.quadraticCurveTo(-r*1.02,r*.35,-r*.9,-r*.86);c.closePath()}else{c.moveTo(-r*.95,r*.86);c.lineTo(-r*.95,-r*.1);c.quadraticCurveTo(-r*.9,-r,0,-r);c.quadraticCurveTo(r*.9,-r,r*.95,-r*.1);c.lineTo(r*.95,r*.86);c.closePath()}};
  c.save();c.translate(100,100);c.rotate((h(3)-.5)*.06);c.lineJoin=c.lineCap="round";
  path(90);c.fillStyle="#0003";c.save();c.translate(3,5);c.fill();c.restore();path(90);c.fillStyle=thr;c.fill();
  c.setLineDash([5,4]);path(85);c.strokeStyle="#ffffff40";c.lineWidth=3;c.stroke();c.setLineDash([]);
  path(77);c.fillStyle=bg;c.fill();c.save();c.clip();
  const m=h(4)<.5,sx=(h(5)-.5)*70,sy=-38+h(6)*12;dot(sx,sy,16+h(7)*7,m?"#FBF0CF":ac);if(m)dot(sx+8,sy-5,14+h(7)*5,bg);
  if(h(8)<.6)for(let i=0;i<7;i++)dot(-62+h(20+i)*124,-66+h(30+i)*46,1.8,"#FBF6EC");
  const tri=(x,y,w,q,f)=>{c.beginPath();c.moveTo(x-w,y);c.lineTo(x,y-q);c.lineTo(x+w,y);c.closePath();c.fillStyle=f;c.fill()};
  const dk="#33493C",L=t.land;
  if(L==="forest")for(let i=0;i<5;i++){const x=-60+i*30+h(40+i)*8,q=44+h(50+i)*34;for(let j=0;j<3;j++)tri(x,34-j*q*.24,19-j*4,q*.5,i%2?mid:dk)}
  if(L==="high"){tri(-26,34,62,66+h(41)*18,mid);tri(34,34,58,48+h(42)*22,dk);tri(-26,34-(66+h(41)*18)*.68,20,(66+h(41)*18)*.32,"#FBF6EC")}
  if(L==="lake"){tri(-20,8,60,48+h(41)*14,mid);tri(36,8,44,32,dk);c.fillStyle="#6F9FA3";c.fillRect(-90,8,180,60)}
  if(L==="sea"){c.fillStyle="#4F8A94";c.fillRect(-90,-6,180,90);for(let j=0;j<3;j++){c.beginPath();for(let x=-90;x<=90;x+=4)c.lineTo(x,2+j*13+Math.sin(x/9+j*2)*4);c.strokeStyle=j?"#A9D0CE":"#FBF6EC";c.lineWidth=4;c.stroke()}}
  if(L==="river"){for(let i=0;i<4;i++){const x=[-62,-42,44,64][i];for(let j=0;j<2;j++)tri(x,14-j*13,15-j*4,28,i%2?mid:dk)}c.beginPath();c.moveTo(-8,-6);c.bezierCurveTo(26,8,-34,20,-52,46);c.lineTo(44,46);c.bezierCurveTo(-2,24,44,6,4,-6);c.fillStyle="#6FA3A6";c.fill()}
  if(L==="grass"){c.fillStyle=mid;c.beginPath();c.ellipse(-30,56,90,46,0,0,7);c.fill();c.fillStyle=dk;c.beginPath();c.ellipse(50,66,80,46,0,0,7);c.fill();for(let i=0;i<5;i++)daisy(-50+i*24+h(60+i)*8,18+h(70+i)*14,.62)}
  if(L!=="grass"&&h(9)<.75){c.fillStyle=L==="sea"?"#E9D6A8":mid;c.fillRect(-90,32,180,60)}
  if(h(10)<.65)at((h(11)-.5)*50,38,.34+h(12)*.08,0,()=>{blob([[-70,0],[-34,-46],[0,-78],[34,-46],[70,0]],0,1);paint(ac==="#EFE6D2"?"#C46A3C":ac,6);c.beginPath();c.moveTo(-20,0);c.lineTo(0,-54);c.lineTo(20,0);paint("#F6D58A",5)});
  c.strokeStyle="#ffffff16";c.lineWidth=1;for(let i=-90;i<90;i+=3.4){c.beginPath();c.moveTo(i,-90);c.lineTo(i+22,90);c.stroke()}
  c.restore();path(77);c.strokeStyle=thr;c.lineWidth=2.5;c.stroke();
  for(let v=1;v<Math.min(visits,4);v++){path(77-v*5);c.strokeStyle=["#E2B04A","#E0703A","#FBF6EC"][v-1];c.lineWidth=2.6;c.stroke()}
  const nm=[...(t.name||t.pref)].slice(0,9).join(""),z=Math.min(19,128/[...nm].length);c.beginPath();c.roundRect(-74,42,148,30,5);c.fillStyle="#FBF4E2";c.fill();c.strokeStyle=thr;c.lineWidth=3;c.stroke();
  txt(nm,0,53,z,INK);txt(t.date.slice(0,7).replace("-","."),0,65.5,8.5,"#6a5a48",700);c.restore();
}
/* 小さな絵を1枚描く */
function pic(cv,w,h,fn){const d=Math.min(devicePixelRatio||1,3);cv.width=w*d;cv.height=h*d;const o=c;c=cv.getContext("2d");c.scale(d,d);fn();c=o}
