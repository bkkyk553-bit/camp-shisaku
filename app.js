"use strict";
/* キャンプアプリ(仮) 1泊の試作。記録は端末の中だけ。通信はしない */
const $=id=>document.getElementById(id),Q=new URLSearchParams(location.search);
const esc=s=>String(s??"").replace(/[&<>"']/g,x=>"&#"+x.charCodeAt(0)+";");
const PREF=("北海道,43.06,141.35 青森,40.82,140.74 岩手,39.7,141.15 宮城,38.27,140.87 秋田,39.72,140.1 山形,38.24,140.36 福島,37.75,140.47 茨城,36.34,140.45 栃木,36.57,139.88 群馬,36.39,139.06 埼玉,35.86,139.65 千葉,35.6,140.12 東京,35.69,139.69 神奈川,35.45,139.64 新潟,37.9,139.02 富山,36.7,137.21 石川,36.59,136.63 福井,36.07,136.22 山梨,35.66,138.57 長野,36.65,138.18 岐阜,35.39,136.72 静岡,34.98,138.38 愛知,35.18,136.91 三重,34.73,136.51 滋賀,35,135.87 京都,35.02,135.76 大阪,34.69,135.52 兵庫,34.69,135.18 奈良,34.69,135.83 和歌山,34.23,135.17 鳥取,35.5,134.24 島根,35.47,133.05 岡山,34.66,133.93 広島,34.4,132.46 山口,34.19,131.47 徳島,34.07,134.56 香川,34.34,134.04 愛媛,33.84,132.77 高知,33.56,133.53 福岡,33.61,130.42 佐賀,33.25,130.3 長崎,32.74,129.87 熊本,32.79,130.74 大分,33.24,131.61 宮崎,31.91,131.42 鹿児島,31.56,130.56 沖縄,26.21,127.68").split(" ").map(s=>{const [n,a,b]=s.split(",");return {n,a:+a,b:+b}});
const ymd=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const addDay=(s,n)=>{const [y,m,d]=s.split("-").map(Number);return ymd(new Date(y,m-1,d+n))};
const hm=m=>{m=Math.round(m);m=((m%1440)+1440)%1440;return Math.floor(m/60)+":"+String(m%60).padStart(2,"0")};
const mins=s=>{const [a,b]=s.split(":");return +a*60+ +b};
const clock=t=>{const d=new Date(t);return hm(d.getHours()*60+d.getMinutes())};
const jd=s=>{const [y,m,d]=s.split("-");return `${y}年${+m}月${+d}日`};
const now=()=>Date.now()+skew; let skew=0;
/* 日の出と日の入り(NOAA の式。県庁の場所で計算、日本時間の分) */
function sun(p,s){const {a,b}=PREF.find(x=>x.n===p),[y,m,d]=s.split("-").map(Number),N=Math.round((Date.UTC(y,m-1,d)-Date.UTC(y,0,0))/864e5),g=2*Math.PI/365*(N-1+(3-0)/24-.0),R=Math.PI/180;
  const eq=229.18*(.000075+.001868*Math.cos(g)-.032077*Math.sin(g)-.014615*Math.cos(2*g)-.040849*Math.sin(2*g)),de=.006918-.399912*Math.cos(g)+.070257*Math.sin(g)-.006758*Math.cos(2*g)+.000907*Math.sin(2*g)-.002697*Math.cos(3*g)+.00148*Math.sin(3*g);
  const ha=Math.acos(Math.cos(90.833*R)/(Math.cos(a*R)*Math.cos(de))-Math.tan(a*R)*Math.tan(de))/R;return {rise:720-4*(b+ha)-eq+540,set:720-4*(b-ha)-eq+540}}

/* ───────── 記録 ───────── */
const KEY="camp-note-1",MARGIN=30;
const ITEMS=[["ねる","テント,ペグとハンマー,寝袋,マット,まくら"],["すわる・食べる","椅子,テーブル,バーナー,鍋,皿とはし,水,食べ物"],["火とあかり","焚き火台,薪,着火剤,火ばさみ,消火用の水入れ,ランタン"],["着る・ほか","上着,雨具,タオル,常備薬,ごみ袋,電池"]];
const fresh=()=>({v:1,trip:null,trips:[],items:ITEMS.flatMap(([g,s])=>s.split(",").map(n=>({n,g,on:false,skip:0}))),wear:{},own:[],posts:[],clips:[],logs:0,pos:{}});
let S=fresh(),real=null,wipedT=0;
try{const o=JSON.parse(localStorage.getItem(KEY));if(o&&o.v===1)S={...fresh(),...o}}catch(e){}
function save(){if(real)return;try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast("この端末に保存できませんでした")}}
let DB=null;const mem={};
const db=()=>DB||(DB=new Promise(r=>{try{const q=indexedDB.open("camp-photo-1",1);q.onupgradeneeded=()=>q.result.createObjectStore("p");q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)}catch(e){r(null)}}));
async function putPhoto(k,v){mem[k]=v;const d=await db();if(d)await new Promise(r=>{const t=d.transaction("p","readwrite");t.objectStore("p").put(v,k);t.oncomplete=r;t.onerror=t.onabort=()=>{toast("写真を端末に残せませんでした");r()}})}
async function getPhoto(k){if(mem[k])return mem[k];const d=await db();if(!d)return "";return new Promise(r=>{const q=d.transaction("p").objectStore("p").get(k);q.onsuccess=()=>r(mem[k]=q.result||"");q.onerror=()=>r("")})}
async function delPhoto(k){delete mem[k];const d=await db();if(d)d.transaction("p","readwrite").objectStore("p").delete(k)}

/* ───────── 段取り ───────── */
const WHO={solo:"ひとり",group:"だれかと",kids:"子どもと"};
function tasks(o){const k=o.who==="kids",a=[["受付と荷下ろし",k?30:20],["テント",k?60:40]];if(o.tarp)a.push(["タープ",30]);a.push(["椅子とテーブル",15],["薪と火の準備",20]);return a.map(([n,m])=>({n,m,done:0}))}
function flow(t,from){ // 前から: 始める時刻 / 後ろから: おそくとも
  const s=sun(t.pref,t.date),goal=s.set-MARGIN,left=t.tasks.filter(x=>!x.done);let p=from;const rows=left.map(x=>{const r={n:x.n,at:p,m:x.m};p+=x.m;return r});let q=goal;for(let i=rows.length-1;i>=0;i--){q-=rows[i].m;rows[i].late=q}
  return {s,goal,rows,fire:p,slack:goal-p,late:q}}
function morning(t){const out=mins(t.out||"10:00"),L=[["出発",0],["忘れ物を見て回る",15],["テントを片づける",t.who==="kids"?60:45],["寝袋と荷物",30],["朝ごはん",45],["起きる",10]];let p=out;return L.map(([n,m])=>({n,at:p-=m})).reverse()}

/* ───────── 土地の子 ───────── */
const SYL=["もく","しず","こけ","ほた","つむ","なぎ","そよ","ころ","ぬく","すみ","ゆら","ひな","とろ","のの","ささ","まる"],SYL2=["り","る","た","","ん","の","は","め"];
const nameOf=t=>{const h=sid(t.pref+t.land+(t.name||t.date));return SYL[h%16]+(SYL2[(h>>4)%8]||"")};
const fireMin=t=>!t.fireAt?0:Math.min(300,((t.lastAt||now())-t.fireAt)/6e4+(t.plus||0));
const NEAR=[[0,"まだ、少しはなれている。"],[10,"半歩、近づいた。"],[30,"となりに来た。"],[60,"寄りかかっている。"]];
const near=m=>{let i=0;NEAR.forEach((x,j)=>{if(m>=x[0])i=j});return i};
const dur=m=>{m=Math.floor(m);return m<60?m+"分":Math.floor(m/60)+"時間"+(m%60?m%60+"分":"")};

/* ───────── 絵 ───────── */
const cv=$("cv"),ctx=cv.getContext("2d");let K=1,tab="now",G=null,tapped=false,A={};
function fit(){const r=$("stage").getBoundingClientRect(),d=Math.min(devicePixelRatio||1,3);H=r.height/r.width*W;cv.width=r.width*d;cv.height=r.height*d;K=cv.width/W}
addEventListener("resize",fit);
let sootA=0;try{sootA=JSON.parse(localStorage.getItem("camp-shoumonai-1")).soot.a||0}catch(e){}
const buddy=(x,y,s,o={})=>at(x,y,s,0,()=>who("a",{sootP:sootA,...o}));
function seatB(x,y,s,o){at(x,y,s*1.04,0,()=>chair("#7F8E63",true));buddy(x,y+2,s,o);at(x,y,s*1.04,0,()=>chair("#8E9D70",false))}
function scene(){
  c=ctx;c.setTransform(K,0,0,K,0,0);const t=S.trip,st=A.st||(t?t.st:"home"),full=A.full,low=st==="set"||st==="night",sh=$("sheet"),top=sh.classList.contains("short")?sh.offsetTop*W/$("stage").clientWidth-22:H,y=full?H*.72:Math.min(H*(low?.51:.385),top),g=full?H*.56:y-H*(low?.11:.085);
  if(st==="home"||st==="plan"){
    view("forest","night",g);tent(318,g+16,1.05,"#D8C49A");lantern(248,y+8,.95);seatB(118,y-10,1.12,{k:"calm",look:.5});
    if(t){sack(204,y+12,.72,S.items.filter(i=>i.on).length/Math.max(1,S.items.length));for(let i=0;i<5;i++)at(262+i*24,y+14-(i%2)*8,1,.5,()=>{oval(0,0,4,6,"#1b2a26aa")})}
  }else if(st==="camp"||st==="set"){
    const land=t.land||"grass",d=sun(t.pref,t.date),nw=new Date(now()),m=nw.getHours()*60+nw.getMinutes(),tod=m>d.set-45&&m<d.set+15?"dusk":"day";view(land,tod,g);
    if(st==="set"||t.tasks.some(x=>x.n==="テント"&&x.done))tent(300,g+18,1.2,"#D8C49A");else sack(286,y+4,.8,1);
    if(t.land)bush(st==="set"?206:362,g+(st==="set"?16:10),true);
    st==="set"?seatB(110,y-10,1.1,{k:"calm",look:.7}):buddy(118,y+4,1.12,{k:"calm",look:.8});
  }else if(st==="fire"||st==="last"||st==="night"){
    const m=A.near??near(fireMin(t)),last=st==="last",off=st==="night",amp=off?0:last?.45:1;view(t.land,"night",g);tent(330,g+14,1,"#D8C49A");
    if(!off)glow(236,y-14,270*amp,.55);
    const cx=A.cx??[352,338,190,176][m],sleepy=last||off;
    if(A.fire!==0){at(236,y+6,.78*(amp||.6),0,()=>{});if(off){oval(236,y+12,46,9,"#0f1413aa");at(224,y+8,.32,.18,log);at(248,y+7,.32,2.9,log)}else campfire(236,y+6,.78*(last?.72:1)*(A.fs||1),1);if(!off)sparks(236,y-46,.8*amp)}
    seatB(98,y-8,1.14,{k:A.bk||(sleepy?"relief":m>1?"relief":"calm"),look:.8});
    if(cx<420)at(cx,y+(m>2?2:10),.98,m>2&&A.cx==null?-.12:0,()=>child(t.land,{k:A.ck||(sleepy?"sleep":m>1?"relief":"calm"),look:cx>236?-1:.6}));
    if(!off)glow(236,y-10,230*amp,.2);
  }else if(st==="morning"){view(t.land,"dawn",g);tent(310,g+18,1.2,"#D8C49A");buddy(120,y+4,1.12,{k:"calm"});at(212,y+8,1.05,0,()=>child(t.land,{k:"calm"}));glow(300,g,200,.12)}
  else if(st==="back"){view("forest","dusk",g);tent(318,g+16,1.05,"#D8C49A");buddy(128,y+4,1.2,{k:"relief"});at(232,y+8,1.05,0,()=>child(t.land,{k:"calm",look:-.6}));}
  if(A.dark){c.fillStyle=`rgba(10,12,12,${A.dark})`;c.fillRect(0,0,W,H)}
}

/* ───────── 広場(見本) ───────── */
const MOOD={again:"また来たい",quiet:"静かだった",view:"景色がいい",star:"星がきれい",bath:"お風呂がいい",kids:"子連れで楽しい",wind:"風が強い",hard:"地面がかたい",crowd:"混んでいた"};
const SAMPLE=[["high","quiet","2026年の秋","solo","朝の霧がすごかった"],["forest","quiet","2026年の秋","solo",""],["high","star","2026年の夏","group","2時がいちばん見えた"],["grass","view","2026年の春","group","北側の区画が当たり"],["high","quiet","2026年の夏","kids","21時にはみんな寝てる"],["lake","bath","2026年の秋","group","歩いて5分に温泉"],["grass","kids","2026年の夏","kids","どんぐりが山ほど"],["high","wind","2026年の春","solo","夜中にタープをたたんだ"],["river","hard","2026年の秋","group","ペグは鍛造がいい"],["forest","again","2026年の秋","solo","炊事場のお湯が出る"],["high","quiet","2026年の冬","solo",""]].map(([land,m,when,who,text])=>({land,moods:[m],when,who,text}));
const SPOT=[[52,262],[128,214],[338,244],[318,170],[72,178],[252,206],[170,392],[338,330],[60,348],[262,308],[268,396],[120,300],[196,164],[352,410]];
let pf="all",sel=-1,hideText=false;
const folk=()=>[...S.posts.map(p=>({...p,me:true})),...SAMPLE].slice(0,14).map((p,i)=>({...p,i})).filter(p=>pf==="all"||p.who===pf);
function plaza(){const h=440;H=h;view("high","night",128);const f=folk();glow(196,262,240,.5);campfire(196,262,.62+Math.min(S.logs,8)*.045,2);sparks(196,226,.8);
  for(const p of f.slice().sort((a,b)=>SPOT[a.i][1]-SPOT[b.i][1])){const [x,y]=SPOT[p.i],m=p.moods[0],s=.72+(y-160)/900,o={id:p.i,look:x>196?-.7:.7,k:"calm"};
    if(sel===p.i){c.globalAlpha=.9;oval(x,y+2,40*s,9*s,"#F0BC7C66");c.globalAlpha=1}
    at(x,y,s,0,()=>{if(m==="quiet")child(p.land,{...o,k:"sleep"});else if(m==="again")child(p.land,{...o,k:"relief"});else if(m==="view")child(p.land,{...o,k:"gaze"});else if(m==="star")at(24,-14,1,-1.35,()=>child(p.land,{...o,k:"calm",look:0}));else if(m==="bath")child(p.land,{...o,k:"relief",towel:1});
      else if(m==="wind"){for(let i=0;i<3;i++){const u=calm?.5:(T/900+i*.3)%1;line([[-70+u*60,-58+i*16],[-50+u*60,-62+i*16,-34+u*60,-58+i*16]],2,"#EFE6D288")}child(p.land,{...o,k:"calm",hat:1,up:1})}
      else if(m==="hard")child(p.land,{...o,peg:1});else if(m==="kids"){child(p.land,{...o,k:"relief"});const j=calm?0:Math.abs(Math.sin(T/260))*9;at(38,2-j,.5,0,()=>child(p.land,{k:"relief",id:9}))}
      else if(m==="crowd")for(const d of [-1,1,0])at(d*24,d?-6:0,.8,0,()=>child(p.land,{...o,k:"calm"}))});
    if(p.text&&!hideText)at(x+20*s,y-(p.land==="high"||p.land==="grass"?92:80)*s,.8,0,()=>{c.beginPath();c.roundRect(-17,-13,34,21,10);paint("#FBF6EC",2);for(let i=-1;i<2;i++)dot(i*8,-2.5,2,INK)});
    if(p.me)at(x,y+15,1,0,()=>{c.beginPath();c.roundRect(-24,-8,48,17,8);c.fillStyle=EMBER;c.fill();txt("あなた",0,1,11,"#fff8ea",700)})}mailbox()}

/* ───────── 旅の便り(ブログのまとめ。見本。題名もブログ名も作り物) ───────── */
const MAIL=[["a","寝袋1枚では、足りなかった夜","ひとり火の番ノート","秋","solo","high","quiet"],["b","4歳と高原へ。21時に全員寝た","どんぐり四人家族","夏","kids","grass","kids"],["c","夜中の2時に、起きてよかった","星と湯気とねこ","夏","group","high","star"],["d","北側の区画から見えた朝","窓あけテント","春","group","lake","view"],["e","風の日に、タープをやめた話","風よけ係の記録","春","solo","high","wind"],["f","水がこおる朝の、一杯","白い息コーヒー","冬","solo","forest","again"]].map(([id,t,blog,sea,who,land,m])=>({id,t,blog,sea,who,land,m}));
let mail=false,ms="all",mw="all";
const BOX=[38,423];
function mailbox(){at(BOX[0],BOX[1],1,0,()=>{oval(0,1,24,5,"#0f141377");blob([[-4,0],[-4,-30],[4,-30],[4,0]],.5,71);paint("#8A6242",2.2);
  at(8,-58,1,.16,()=>{c.beginPath();c.rect(-12,-10,24,18);paint("#FBF6EC",2);line([[-12,-10],[0,0],[12,-10]],1.6)});
  c.beginPath();c.moveTo(-23,-27);c.lineTo(-23,-46);c.quadraticCurveTo(-23,-59,-9,-59);c.lineTo(9,-59);c.quadraticCurveTo(23,-59,23,-46);c.lineTo(23,-27);c.closePath();paint("#B9472F",2.6);line([[-12,-46],[12,-46]],3.4);
  txt(String(MAIL.length),0,-35,13,"#fff8ea");line([[23,-36],[31,-36],[31,-56]],2.4);c.beginPath();c.rect(31,-57,11,8);paint("#F0BC7C",1.8)})}
const mailHTML=(m,small)=>{const on=S.clips.includes(m.id);return `<article class="mail"><canvas data-ch="${m.land}" data-met="1" class="stamp" aria-hidden="true"></canvas><h3>${m.t}</h3><p class="sub">${m.blog}</p><p class="tag">${m.sea}　${WHO[m.who]}　${MOOD[m.m]}</p>${small?"":`<div class="two">${btn("read","ブログを読む","line")}${btn("clip",on?"はさんだ":"予定にはさむ","line",`data-v="${m.id}" aria-pressed="${on}"`)}</div>`}</article>`};
function clipsHTML(){const L=MAIL.filter(m=>S.clips.includes(m.id));return L.length?`<h2 style="margin-top:22px">はさんだ便り</h2><ul class="ls">${L.map(m=>`<li><button class="ck" data-a="read"><em>${m.t}<br><small>${m.blog}</small></em></button>${btn("clip","はずす","txt",`data-v="${m.id}" aria-label="${m.t}をはずす"`)}</li>`).join("")}</ul>`:""}

/* ───────── 道具の紹介(広告の見本。お店にはつながらない。「子どもと」の時は出さない) ───────── */
const GEAR=[["ペグ,ハンマー","鍛造(たんぞう)のペグ","地面がかたい所では、曲がりにくい物を。長さは30cmくらいが使いやすい。"],["軍手,手袋,グローブ","革の手袋","火のそばでは、溶ける化繊より革。手首まで隠れる長さを。"],["寝袋,シュラフ,毛布","寒い時期の寝袋","「快適温度」が、その夜の最低気温より低い物を選ぶ。"],["マット","厚手のマット","寒さは地面からも来る。寝袋を足す前に、下を厚くする。"],["まくら,枕","空気でふくらむまくら","たたむと小さい。空気を少し抜くと、頭がすべりにくい。"],["ランタン,ライト,あかり,懐中電灯","頭につけるライト","両手が空く。夜のトイレと、暗くなってからの片づけに。"],["氷,クーラー,保冷","保冷の箱","氷は、大きなかたまりほどゆっくり溶ける。ふたの閉まりのよい箱を。"],["椅子,イス,チェア","低い椅子","火に近い高さなら、足もとまで温かい。"],["着火剤,ライター,マッチ","着火剤","薪がしめっている日は、多めに。使いかけは、ふたの閉まる袋へ。"],["火ばさみ,トング","長い火ばさみ","先がかみ合う物なら、太い薪も落としにくい。"],["雨具,カッパ,かさ,傘","上下に分かれた雨具","両手が空く。冷たい風よけにもなる。"],["上着,ダウン,防寒","火の粉に強い上着","火のそばでは、綿の多い生地を。化繊は穴があきやすい。"]].map(([k,n,t])=>({k:k.split(","),n,t}));
const adsHTML=(s,who)=>who==="kids"?"":GEAR.filter(g=>g.k.some(k=>s.includes(k))).slice(0,2).map(g=>`<aside class="ad"><b class="pr">広告</b><h3>${g.n}</h3><p>${g.t}</p>${btn("shop","お店で見る","line")}</aside>`).join("");

/* ───────── 部品 ───────── */
const chips=(k,o,v)=>`<div class="chips">${Object.entries(o).map(([i,n])=>`<button data-a="set" data-k="${k}" data-v="${i}" aria-pressed="${Array.isArray(v)?v.includes(i):v===i}">${n}</button>`).join("")}</div>`;
const btn=(a,t,cls="big",x="")=>`<button class="${cls}" data-a="${a}" ${x}>${t}</button>`;
const prefSel=v=>`<select data-f="pref">${PREF.map(p=>`<option ${p.n===v?"selected":""}>${p.n}</option>`).join("")}</select>`;
let toastT=0;function toast(s){$("toast").textContent=s;$("toast").classList.remove("hide");clearTimeout(toastT);toastT=setTimeout(()=>$("toast").classList.add("hide"),2600)}
const narr=(...l)=>{$("narr").innerHTML=l.filter(Boolean).map(s=>`<p>${esc(s)}</p>`).join("")};
let F=null,sub="",pageId=null; // F=入力中の下書き、sub=「キャンプ」の中の画面

/* ───────── キャンプの画面 ───────── */
function rowsHTML(f,t){return `<ol class="tl num">${f.rows.map(r=>`<li><time>${hm(r.at)}</time><span>${r.n}</span><small>おそくとも ${hm(r.late)}</small></li>`).join("")}<li class="goal"><time>${hm(f.fire)}</time><span>火をつける</span><small>おそくとも ${hm(f.goal)}</small></li></ol>`}
function slackHTML(f,t){const n=-f.slack;return f.slack>=0?`<p class="say">明るいうちに火がつく。${dur(f.slack)}の余裕。</p>`:`<p class="say ng">暗くなるまでに ${dur(Math.ceil(n))}たりない。${t.tarp&&n<=30?"タープをやめると間に合う。":`${hm(f.late)} までに着けば間に合う。`}</p>`}
function planLive(){const t={...F,tasks:tasks(F)},f=flow(t,mins(F.arrive));$("live").innerHTML=`<div class="sun num"><span>日没</span><b>${hm(f.s.set)}</b></div>${slackHTML(f,t)}${rowsHTML(f,t)}<small>日没は目安。山あいは早く暗くなるので、日没の${MARGIN}分前に火がつくように組んでいる。</small>`}
const SH={
  home(){const n=S.trips.filter(t=>!t.past).length;return [`<b>${n?"火のにおいが、まだする。":"こんばんは。"}</b><span>${n?`次のキャンプは、まだ決まっていない`:"相棒は、どこかへ行きたそうだ"}</span>`,
    btn("plan","キャンプの予定を立てる")+`<a class="line" href="対戦/index.html">しょうもない対決をする</a>`+btn("past","過去のキャンプを足す","line")+`<p>${btn("demoOn","10回行った後の見本を見る","txt")}</p>`]},
  planForm(){return ["",`<h2>${S.trip?"予定を直す":"どこへ行く？"}</h2>
    <div class="two"><label class="f">場所${prefSel(F.pref)}</label><label class="f">日にち<input type="date" data-f="date" value="${F.date}"></label><label class="f">着く時刻<input type="time" data-f="arrive" value="${F.arrive}"></label><label class="f">翌朝の出発<input type="time" data-f="out" value="${F.out}"></label></div>
    <label class="f">だれと</label>${chips("who",WHO,F.who)}<label class="f">タープ</label>${chips("tarp",{1:"張る",0:"張らない"},F.tarp?"1":"0")}<div id="live"></div>${btn("planOk","これで行く")}${btn("cancel","やめておく","txt")}`]},
  plan(){const t=S.trip,f=flow(t,mins(t.arrive)),d=Math.round((new Date(t.date+"T00:00")-new Date(ymd()+"T00:00"))/864e5),on=S.items.filter(i=>i.on).length;return [`<b>${d>0?`あと${d}日`:d===0?"きょう":"出発の日を過ぎた"}</b><span>${t.pref}　${jd(t.date).slice(5)}　日没 ${hm(f.s.set)}</span>`,
    btn("arrive","着いた")+`<button class="line" data-a="pack">持ち物　${on} / ${S.items.length}</button><h2 style="margin-top:20px">当日の段取り</h2>${slackHTML(f,t)}${rowsHTML(f,t)}${clipsHTML()}<div class="two">${btn("replanForm","予定を直す","txt")}${btn("drop","やめる・中止","txt")}</div>`]},
  pack(){const back=S.items.filter(i=>i.skip>0),g=[...new Set(S.items.map(i=>i.g))];const li=i=>`<li><button class="ck" data-a="item" data-v="${esc(i.n)}" aria-pressed="${i.on}"><i>${i.on?"✓":""}</i><em>${esc(i.n)}</em>${i.miss?"<small>前回、足りなかった</small>":i.skip?`<small>前回、使わなかった</small>`:""}</button></li>`;
    return ["",`<h2>持ち物</h2>${g.map(x=>`<h3 style="margin-top:14px">${esc(x)}</h3><ul class="ls">${S.items.filter(i=>i.g===x).map(li).join("")}</ul>`).join("")}
    ${adsHTML(S.items.filter(i=>i.miss).map(i=>i.n).join("、"),S.trip.who)}<label class="f">足す<input type="text" id="newItem" maxlength="16" placeholder="例: コーヒーミル"></label>${btn("addItem","リストに足す","line")}${btn("subBack","もどる")}`]},
  camp(){const t=S.trip;if(!t.land)return [`<b>着いた。</b><span>まわりに、何が見える？</span>`,`<h2>まわりに見えるもの</h2><p class="sub">いちばん近いものを、ひとつ。</p>${chips("land",LAND,"")}`];
    const n=new Date(now()),m=n.getHours()*60+n.getMinutes(),f=flow(t,m),same=t.date===ymd(n);return [`<b>何か、いる。</b><span>火がつくのを、待っているらしい</span>`,
    `<div class="sun num"><span>日没 ${hm(f.s.set)}</span><b>${same?(f.s.set>m?"あと"+dur(f.s.set-m):"日は沈んだ"):""}</b></div>${same?slackHTML(f,t):""}<ul class="ls">${t.tasks.map((x,i)=>`<li><button class="ck" data-a="task" data-v="${i}" aria-pressed="${!!x.done}"><i>${x.done?"✓":""}</i><em>${x.n}</em><small class="num">${x.done?clock(x.done):x.m+"分くらい"}</small></button></li>`).join("")}</ul>${btn("setup","設営おわった")}<p class="sub">途中で押さなくてもいい。終わってから、まとめてで。</p>`]},
  set(){const t=S.trip,d=sun(t.pref,t.date).set,n=new Date(t.setupAt),m=n.getHours()*60+n.getMinutes(),q=ymd(n)===t.date&&m<d;return [`<b>設営、おわり。</b><span>${q?`日没まで ${dur(d-m)}。いい時間だ`:"おつかれさま"}</span>`,`<p>しげみの中で、何かがこちらを見ている。</p>${btn("ignite","火をつけた")}${btn("igniteL","焚き火のかわりに、ランタンをつけた","line")}`]},
  fire(){const t=S.trip,m=fireMin(t),i=near(m);return ["",`<p class="sub">${esc(t.child)}と、火のそばで</p><p class="num" style="font-size:34px;font-weight:900;line-height:1.3" id="ft">${dur(m)}</p><p class="mincho" style="font-size:18px" id="nr">${NEAR[i][1]}</p><p class="sub" style="margin-top:6px">画面を伏せて、テーブルの上へ。伏せている間も数えている。</p>${btn("last",t.lantern?"そろそろ、あかりを消す":"最後の薪をくべた")}${btn("skip","試作用: 30分すすめる","txt")}`]},
  last(){const t=S.trip,L=t.lantern?["あかりを消した","火の気がないか見た"]:["水をかけた","灰をまぜても、赤くない","燃えやすい物を、はなした"];t.off=t.off||[];return ["",`<h2>${esc(t.child)}が、うとうとしている。</h2><p class="sub">${t.lantern?"寝る前に。":"消えるまで見とどけたら、おやすみ。"}</p><ul class="ls">${L.map((x,i)=>`<li><button class="ck" data-a="off" data-v="${i}" aria-pressed="${t.off.includes(i)}"><i>${t.off.includes(i)?"✓":""}</i><em>${x}</em></button></li>`).join("")}</ul>${btn("sleep","おやすみ","big",t.off.length<L.length?"disabled":"")}`]},
  night(){return ["",`<p class="mincho" style="font-size:19px">おやすみ。</p><p class="sub">明日は ${morning(S.trip)[0].n} ${hm(morning(S.trip)[0].at)}、出発 ${S.trip.out}。</p>${btn("wake","朝になった","line")}`]},
  morning(){const t=S.trip;return [`<b>おはよう。</b><span>${esc(t.child)}が、荷物に入りこんでいる</span>`,`<h2>出発までの段取り</h2><ol class="tl num">${morning(t).map(r=>`<li class="${r.n==="出発"?"goal":""}"><time>${hm(r.at)}</time><span>${r.n}</span></li>`).join("")}</ol>${btn("home","家に帰ってきた")}`]},
  back(){const t=S.trip;t.un=t.un||[];const on=S.items.filter(i=>i.on);if(t.step===2)return [`<b>${LAND[t.land]}のものが、ついた。</b><span>相棒が、ちょっと変わった</span>`,partHTML(t)];
    return [`<b>おかえり。</b><span>${esc(t.child)}も、ついてきた</span>`,`<h2>忘れないうちに</h2>${on.length?`<label class="f">使わなかった物</label><div class="chips">${on.map(i=>`<button data-a="unused" data-v="${esc(i.n)}" aria-pressed="${t.un.includes(i.n)}">${esc(i.n)}</button>`).join("")}</div>`:""}<label class="f">足りなかった物<input type="text" id="miss" maxlength="30" value="${esc(t.missing||"")}" placeholder="例: 軍手、氷"></label><p class="sub">次の持ち物リストに反映する。</p><div id="ads">${adsHTML(t.missing||"",t.who)}</div>${btn("backNext","次へ")}`]}
};
const freeSlot=l=>["head","back","tail"].filter(s=>!S.own.includes(l+"-"+s));
const SL=["head","back","tail"],SN={head:"頭",back:"背中",tail:"しっぽ"},partN=(l,s)=>PART_NAME[l][SL.indexOf(s)];
function partHTML(t){return t.opts.length?`<h2>どこにつける？</h2>${t.opts.map(s=>`<button class="line" data-a="part" data-v="${s}" aria-pressed="${t.got===s}" ${t.got===s?'style="background:var(--moss);color:#fffaf0;border-color:var(--moss)"':""}>${SN[s]}に「${partN(t.land,s)}」</button>`).join("")}<p class="sub" style="margin-top:12px">あとから、付けかえられる。</p>${btn("finish","野帳を見る")}`:`<p>${LAND[t.land]}のものは、もう全部そろっている。</p>${btn("finish","野帳を見る")}`}

/* ───────── 野帳 ───────── */
const visits=t=>S.trips.filter(x=>x.pref===t.pref&&x.land===t.land&&(x.name||"")===(t.name||"")&&x.date<=t.date).length;
const title=t=>t.name||`${t.pref}の${LAND[t.land]}`;
const WE={hare:"晴れ",kumo:"くもり",ame:"雨",yuki:"雪"},CO={no:"ちょうどいい",chi:"ひんやり",sa:"寒かった",at:"暑かった"};
const SCN=["行きの道","設営","ごはん","火のそば","夜","朝"];
function sceneOf(t,ms){ // 撮った時刻と段取りの記録から
  if(!ms)return "";const c0=clock(ms),d=ymd(new Date(ms));if(t.past||!t.arriveAt)return d===t.date||d===addDay(t.date,1)?`${c0} ${d===t.date?"":"翌朝 "}`.trim():"";
  if(d!==t.date&&d!==addDay(t.date,1)&&d!==ymd(new Date(t.arriveAt)))return "";const M=x=>dur(Math.max(1,(ms-x)/6e4));
  if(ms<t.arriveAt)return c0+" 行きの道";if(!t.setupAt||ms<t.setupAt)return `${c0} 着いて${M(t.arriveAt)}、設営のとちゅう`;if(!t.fireAt||ms<t.fireAt)return `${c0} 設営がおわって${M(t.setupAt)}`;
  if(!t.lastAt||ms<t.lastAt)return `${c0} ${t.lantern?"あかり":"火"}をつけて${M(t.fireAt)}`;if(!t.wakeAt||ms<t.wakeAt)return new Date(ms).getHours()<5||d===ymd(new Date(t.lastAt))?`${c0} 火が消えたあと`:`${c0} 朝`;return `${c0} 朝`}
const PG={
  note(){if(pageId!=null){const t=S.trips.find(x=>x.id===pageId);if(t)return noteHTML(t);pageId=null}
    const L=S.trips.slice().sort((a,b)=>b.date<a.date?-1:b.date>a.date?1:b.id-a.id);return `<h1>野帳</h1>${L.length?`<p class="sub">${L.length}ページ</p>${L.map(t=>`<button class="pg" data-a="open" data-v="${t.id}"><canvas data-wp="${t.id}"></canvas><span><b>${esc(title(t))}</b><small>${jd(t.date)}${t.childName?`　${esc(t.childName)}に会った`:""}</small>${t.memo?`<span class="mincho" style="display:block">${esc(t.memo)}</span>`:""}</span></button>`).join("")}`:`<p style="margin:14px 0">まだ1ページもない。キャンプから帰ると、ここに1ページできる。</p>`}${btn("past","過去のキャンプを足す","line")}`},
  past(){return `<h1>過去のキャンプ</h1><p class="sub">ページとワッペンができる。土地の子には、現地でしか会えない。</p><div class="two"><label class="f">場所${prefSel(F.pref)}</label><label class="f">日にち<input type="date" data-f="date" max="${ymd()}" value="${F.date}"></label></div><label class="f">まわりに見えたもの</label>${chips("land",LAND,F.land)}<label class="f">キャンプ場の名前(なくてもいい)<input type="text" data-f="name" maxlength="9" value="${esc(F.name)}"></label>${btn("pastOk","ワッペンをもらう","big",F.land?"":"disabled")}${btn("pastNo","もどる","txt")}`},
  col(){const met=S.trips.filter(t=>t.childName),N={head:"頭",back:"背中",tail:"しっぽ"};return `<h1>あつめた物</h1><h2 style="margin-top:14px">ワッペン <small>${S.trips.length}枚</small></h2><div id="cloth">${S.trips.map(t=>`<canvas data-wp="${t.id}" data-drag="${t.id}" role="img" aria-label="${esc(title(t))}のワッペン"></canvas>`).join("")}</div><p class="sub">${S.trips.length?"指で動かして、好きに並べる。":"キャンプに行くと、1枚もらえる。"}</p>
    <h2 style="margin-top:24px">相棒</h2><canvas id="mir"></canvas>${["head","back","tail"].map(s=>{const o=S.own.filter(x=>x.endsWith("-"+s)).map(x=>x.split("-")[0]);return o.length?`<label class="f">${N[s]}</label>${chips("wear-"+s,Object.fromEntries([["","なし"],...o.map(l=>[l,PART_NAME[l][["head","back","tail"].indexOf(s)]])]),S.wear[s]||"")}`:""}).join("")||`<p class="sub" style="margin-top:8px">泊まった土地のものが、体につく。</p>`}
    <h2 style="margin-top:24px">土地の子 <small>${new Set(met.map(t=>t.land)).size} / 6</small></h2><div class="dex">${Object.keys(LAND).map(l=>{const m=met.filter(t=>t.land===l);return `<div><canvas data-ch="${l}" data-met="${m.length}"></canvas><b>${m.length?esc(m[m.length-1].childName):"？"}</b><small>${m.length?KIND[l]+(m.length>1?` ほか${m.length-1}`:""):LAND[l]+"のどこか"}</small></div>`}).join("")}</div>`},
  mail(){const L=MAIL.filter(m=>(ms==="all"||m.sea===ms)&&(mw==="all"||m.who===mw));return `${btn("mailBack","← 広場","txt")}<h1>旅の便り</h1><p class="sub">「ほしみ高原キャンプ場」に泊まった人のブログ。見本なので、題名もブログ名も作り物。</p>${chips("ms",{all:"いつでも",春:"春",夏:"夏",秋:"秋",冬:"冬"},ms)}${chips("mw",{all:"みんな",...WHO},mw)}${L.map(m=>mailHTML(m)).join("")||`<p style="margin:22px 0">この組み合わせの便りは、まだない。</p>`}
    <h2 style="margin-top:28px">ブログを書いている人へ</h2><p style="margin-top:6px">載せるのは、書いた本人が申しこんだブログだけ。出すのは題名とブログ名で、本文と写真は載せない。押した人は、あなたのブログへそのまま進む。取り下げは、いつでもできる。</p>`},
  plaza(){if(mail)return PG.mail();const f=folk(),cnt=Object.entries(MOOD).map(([k,n])=>[k,n,f.filter(p=>p.moods.includes(k)).length]).filter(x=>x[2]).sort((a,b)=>b[2]-a[2]),p=f.find(x=>x.i===sel),me=S.trips.filter(t=>t.childName&&!S.posts.some(x=>x.trip===t.id));
    return `<h1>みんなの広場</h1><p class="sub">見本の「ほしみ高原キャンプ場」。場所も投稿も、作り物。</p>${chips("pf",{all:"みんな",solo:"ひとり",group:"だれかと",kids:"子どもと"},pf)}<canvas id="plz" role="img" aria-label="泊まった人の子が、火のまわりで過ごしている"></canvas>
    <div id="bub">${p?`<b>${p.text&&!hideText?`「${esc(p.text)}」`:p.moods.map(m=>MOOD[m]).join("、")}</b><br><small>${p.when}　${WHO[p.who]}　${p.moods.map(m=>MOOD[m]).join("、")}</small>${p.me?`<br><button class="txt" data-a="unpost" data-v="${p.trip}" style="padding:4px 0">この子を連れて帰る</button>`:""}`:`<b>${f.length?"だれかを押すと、話が聞ける。":"まだ、だれもいない。"}</b><br><small>寝ている子が多い所は、静かな所。</small>`}</div>
    ${btn("mail",`旅の便りを読む　${MAIL.length}通`,"line")}<h2 style="margin:22px 0 6px">${f.length}組の様子</h2>${cnt.map(([k,n,v])=>`<div class="bar num"><span>${n}</span><i style="--w:${v/f.length*100}%"></i><span>${v}組</span></div>`).join("")}
    <div class="two">${btn("log","薪を1本くべる","line")}${btn("hideText",hideText?"文字を出す":"文字を隠す","line")}</div>
    ${F&&F.post?postHTML():me.length?btn("post",`${esc(me[me.length-1].childName)}を、ここに残す`):""}<p class="sub" style="margin-top:12px">試作なので、残した物はこの端末の中だけ。本物では、泊まったキャンプ場の広場に、帰った次の日から残せる。</p>`}
};
function postHTML(){return `<div style="border-top:2px solid var(--ink);margin-top:18px;padding-top:12px"><h2>どんな所だった？</h2><p class="sub">3つまで。はじめに選んだ様子で、広場にいる。</p>${chips("moods",MOOD,F.moods)}<label class="f">ひとこと(なくてもいい)<input type="text" data-f="text" maxlength="30" value="${esc(F.text)}" placeholder="例: 朝の霧がすごかった"></label><small class="num" id="cnt">${[...F.text].length} / 30</small>${btn("postOk","ここに残す","big",F.moods.length?"":"disabled")}${btn("postNo","やめておく","txt")}</div>`}
function noteHTML(t){const s=sun(t.pref,t.date),L=[["日にち",jd(t.date)],["場所",t.pref+"の"+LAND[t.land]],["日没",hm(s.set)]];if(t.setupAt)L.push(["設営",clock(t.setupAt)+" におわった"]);if(t.fireAt)L.push([t.lantern?"あかり":"火",`${clock(t.fireAt)} から ${dur(fireMin(t))}`]);if(t.childName)L.push(["会った子",`${esc(t.childName)}(${KIND[t.land]})`]);
  return `${btn("list","← 野帳","txt")}<div class="note num"><canvas class="wp" data-wp="${t.id}"></canvas><h2 style="padding-right:112px;min-height:68px">${esc(title(t))}</h2><dl>${L.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join("")}</dl>${t.memo?`<p class="mincho">${esc(t.memo)}</p>`:""}</div>
  <h2>写真</h2><p class="sub">選ぶと、撮った時刻からメモができる。6枚まで。</p><div>${(t.photos||[]).map(p=>`<div class="ph"><img data-ph="${p.id}" alt="${esc(p.memo||"写真")}"><div><input type="text" data-ph-memo="${p.id}" maxlength="40" value="${esc(p.memo)}" placeholder="メモ" aria-label="写真のメモ">${p.auto?"":`<small>撮った時刻が読めなかった。どの場面？</small><div class="chips">${SCN.map(x=>`<button data-a="scene" data-v="${p.id}|${x}">${x}</button>`).join("")}</div>`}<button class="txt" data-a="phDel" data-v="${p.id}">はずす</button></div></div>`).join("")}</div>
  ${(t.photos||[]).length<6?`<label class="line" style="cursor:pointer">写真を選ぶ<input type="file" id="pick" accept="image/*" multiple style="position:absolute;opacity:0;width:1px;height:1px"></label>`:""}
  <label class="f">天気</label>${chips("n-weather",WE,t.weather)}<label class="f">寒さ</label>${chips("n-cold",CO,t.cold)}<label class="f">また来たい</label>${chips("n-again",{y:"また来たい"},t.again)}
  <label class="f">キャンプ場の名前<input type="text" data-n="name" maxlength="9" value="${esc(t.name)}"></label><label class="f">ひとこと<input type="text" data-n="memo" maxlength="40" value="${esc(t.memo)}" placeholder="例: 朝の霧がすごかった"></label><label class="f">区画のメモ<input type="text" data-n="site" maxlength="40" value="${esc(t.site)}" placeholder="例: C-12、木陰、トイレ近い"></label>
  <p>${btn("pgDel",Date.now()-wipedT<4000?"もう一度押すと、消える":"このページを消す","txt")}</p>`}

/* ───────── 描きかえ ───────── */
function render(top=true){
  for(const b of $("tabs").children){const on=b.dataset.v===tab;on?b.setAttribute("aria-current","page"):b.removeAttribute("aria-current")}
  $("demo").classList.toggle("hide",!real);PARTS=S.wear;const isNow=tab==="now"&&sub!=="past",sh=$("sheet"),pg=$("page");
  $("cap").classList.toggle("hide",!isNow||!!G);sh.classList.toggle("hide",!isNow||!!G);pg.classList.toggle("hide",isNow);
  if(isNow){const st=sub&&SH[sub]?sub:S.trip?S.trip.st:"home",[cap,h]=SH[st]();$("cap").innerHTML=cap;const y=sh.scrollTop;sh.innerHTML=h;const dk=["fire","last","night"].includes(st);sh.classList.toggle("dark",dk);sh.classList.toggle("short",dk||st==="set");sh.style.top=st==="planForm"||st==="pack"?"26%":"";sh.scrollTop=top?0:y;if(st==="planForm")planLive()}
  else{const y=pg.scrollTop;pg.innerHTML=PG[sub==="past"?"past":tab]();pg.scrollTop=top?0:y;decorate()}
}
function decorate(){
  for(const e of document.querySelectorAll("[data-wp]")){const t=S.trips.find(x=>x.id==e.dataset.wp);if(t)pic(e,200,200,()=>badge(t,visits(t)))}
  for(const e of document.querySelectorAll("[data-ch]"))pic(e,120,120,()=>{at(56,106,1.02,0,()=>child(e.dataset.ch,{quiet:1}));if(e.dataset.met==="0"){c.globalCompositeOperation="source-in";c.fillStyle="#cdbf9f";c.fillRect(0,0,120,120)}});
  for(const e of document.querySelectorAll("[data-ph]"))getPhoto(e.dataset.ph).then(v=>{if(v)e.src=v});
  const cw=$("cloth");if(cw){const w=cw.clientWidth-104,h=cw.clientHeight-104,n=S.trips.length;[...cw.children].forEach((e,i)=>{const p=S.pos[e.dataset.drag]||[(i%3)/2*.86+.07+(hash(i)-.5)*.07,(Math.floor(i/3)%3)/2*.9+.04+(hash(i+9)-.5)*.05+(Math.floor(i/9)*.08)];e.style.left=cl(p[0])*w+"px";e.style.top=cl(p[1])*h+"px";e.style.rotate=(hash(+e.dataset.drag%997)-.5)*14+"deg"})}
}

/* ───────── 見せ場 ───────── */
function* w(ms){const s=T;tapped=false;while(T<s+ms){if(tapped&&T>s+500){tapped=false;return}yield}}
function* tw(ms,f){const s=T;while(T<s+ms){f((T-s)/ms);yield}f(1)}
const eo=t=>1-Math.pow(1-t,3),io=t=>t*t*(3-2*t);
function play(g){G=(function*(){yield* g;A={};narr();G=null;render()})();render()}
function* igniteScene(t){ // 火をつけると、その土地の子が来る。10秒ほど
  A={st:"fire",full:true,near:0,cx:440,fire:0,dark:.5,bk:"calm",ck:"calm"};yield* w(700);
  A.fire=1;yield* tw(900,u=>{A.fs=.25+.75*eo(u);A.dark=.5*(1-u)});yield* w(700);
  narr("足音がする。");yield* w(1000);yield* tw(2300,u=>{A.cx=lerp(440,344,io(u))+Math.abs(Math.sin(u*16))*-3});narr();yield* w(600);
  narr(`${LAND[t.land]}の子が、`,"火を見ている。");yield* w(1900);A.ck="relief";A.bk="relief";narr("顔が、ゆるんだ。");yield* w(1700);narr("名前は、",t.child+"。");yield* w(1900)}
function* lastScene(t){A={st:"last",full:true};narr("火が、","小さくなっていく。");yield* w(2300)}

/* ───────── 操作 ───────── */
const newTrip=()=>({pref:S.trips.length?S.trips[S.trips.length-1].pref:"東京",date:ymd(),arrive:"13:00",out:"10:00",who:"solo",tarp:false});
const go=(v,s="")=>{tab=v;sub=s;render()};
const cur=()=>S.trips.find(x=>x.id===pageId);
const DO={
  tab(v){F=null;pageId=null;sel=-1;mail=false;go(v)},
  plan(){F=newTrip();sub="planForm";render()},replanForm(){F={...S.trip};sub="planForm";render()},cancel(){F=null;sub="";render()},subBack(){sub="";render()},
  planOk(){const o=S.trip;S.trip={...F,id:o?o.id:Date.now(),st:"plan",tasks:tasks(F)};if(!o)S.items.forEach(i=>i.on=false);F=null;sub="";save();render()},
  drop(){if(Date.now()-wipedT<4000){S.trip=null;wipedT=0;save();render();toast("よく決めた。また行こう。")}else{wipedT=Date.now();toast("もう一度押すと、この予定をやめる")}},
  pack(){sub="pack";render()},item(v){const i=S.items.find(x=>x.n===v);i.on=!i.on;save();render(false)},
  addItem(){const n=$("newItem").value.trim();if(!n)return;if(S.items.some(i=>i.n===n))return toast("もう入っている");S.items.push({n,g:"自分で足した物",on:false,skip:0});save();render(false)},
  arrive(){const t=S.trip;t.st="camp";t.arriveAt=now();save();render()},
  task(v){const x=S.trip.tasks[v];x.done=x.done?0:now();save();render(false)},
  setup(){const t=S.trip;t.tasks.forEach(x=>x.done=x.done||now());t.st="set";t.setupAt=now();save();render()},
  ignite(v,e,l){const t=S.trip;t.lantern=!!l;t.child=nameOf(t);t.fireAt=now();t.st="fire";save();play(igniteScene(t))},igniteL(){DO.ignite(0,0,1)},
  skip(){S.trip.plus=(S.trip.plus||0)+30;save();render(false)},
  last(){const t=S.trip;t.lastAt=now();t.st="last";save();play(lastScene(t))},
  off(v){const o=S.trip.off,i=o.indexOf(+v);i<0?o.push(+v):o.splice(i,1);save();render(false)},
  sleep(){S.trip.st="night";save();render()},wake(){S.trip.st="morning";S.trip.wakeAt=now();save();render()},home(){S.trip.st="back";S.trip.step=1;save();render()},
  unused(v){const u=S.trip.un,i=u.indexOf(v);i<0?u.push(v):u.splice(i,1);S.trip.missing=$("miss").value;render(false)},
  backNext(){const t=S.trip;t.missing=$("miss").value;S.items.forEach(i=>{if(i.on)i.skip=t.un.includes(i.n)?1:0;i.miss=false});for(const n of t.missing.split(/[、,\s]+/).map(x=>x.trim()).filter(Boolean)){const f=S.items.find(i=>i.n===n);f?(f.miss=true,f.skip=0):S.items.push({n:n.slice(0,16),g:"自分で足した物",on:false,skip:0,miss:true})}
    t.step=2;t.opts=freeSlot(t.land);t.prev={...S.wear};t.got="";if(t.opts.length)putOn(t,t.opts[0]);save();render()},
  part(v){const t=S.trip;putOn(t,v);save();toast(`「${partN(t.land,v)}」がついた`);render(false)},
  finish(){const t=S.trip,k={id:t.id,pref:t.pref,land:t.land,date:t.date,who:t.who,name:"",memo:"",site:"",photos:[],childName:t.child};for(const x of ["arriveAt","setupAt","fireAt","lastAt","wakeAt","plus","lantern"])if(t[x])k[x]=t[x];S.trips.push(k);S.trip=null;S.items.forEach(i=>i.on=false);save();pageId=k.id;go("note");toast("1ページとワッペンができた")},
  past(){F={pref:"東京",date:addDay(ymd(),-30),land:"",name:""};sub="past";render()},pastNo(){F=null;sub="";render()},
  pastOk(){if(!F.land||!F.date)return;if(F.date>ymd())return toast("過去の日にちを選ぶ");const k={id:Date.now(),past:true,pref:F.pref,land:F.land,date:F.date,name:F.name.trim(),memo:"",site:"",photos:[]};S.trips.push(k);F=null;save();pageId=k.id;go("note");toast("ワッペンをもらった")},
  open(v){pageId=+v;render()},list(){pageId=null;render()},
  scene(v){const [i,s]=v.split("|"),p=cur().photos.find(x=>x.id===i);p.memo=s;p.auto=true;save();render(false)},
  phDel(v){const t=cur();t.photos=t.photos.filter(p=>p.id!==v);if(!real)delPhoto(v);save();render(false)},
  pgDel(){if(Date.now()-wipedT<4000){const t=cur();if(!real)(t.photos||[]).forEach(p=>delPhoto(p.id));S.trips=S.trips.filter(x=>x!==t);S.posts=S.posts.filter(p=>p.trip!==t.id);delete S.pos[t.id];pageId=null;wipedT=0;save();render()}else{wipedT=Date.now();render(false);setTimeout(()=>{if(pageId!=null&&tab==="note"&&!document.activeElement.matches("input"))render(false)},4100)}},
  mail(){mail=true;F=null;render()},mailBack(){mail=false;render()},read(){toast("見本なので、開くブログはない")},shop(){toast("見本なので、お店にはつながらない")},
  clip(v){const i=S.clips.indexOf(v);i<0?S.clips.push(v):S.clips.splice(i,1);save();render(false);if(mail)toast(i<0?"次の予定の画面に出る":"はずした")},
  log(){S.logs++;save();toast("火が、少し大きくなった")},hideText(){hideText=!hideText;render(false)},
  post(){const t=S.trips.filter(t=>t.childName&&!S.posts.some(x=>x.trip===t.id)).pop();F={post:true,trip:t.id,moods:[],text:""};render(false)},postNo(){F=null;render(false)},
  postOk(){const t=S.trips.find(x=>x.id===F.trip);S.posts.unshift({trip:t.id,land:t.land,moods:F.moods,text:[...F.text.trim()].slice(0,30).join(""),who:t.who,when:t.date.slice(0,4)+"年の"+season(t.date)});F=null;pf="all";sel=0;save();render()},
  unpost(v){S.posts=S.posts.filter(p=>p.trip!=v);sel=-1;save();render(false)},
  demoOn(){real=S;S=demo();F=null;mail=false;go("col")},demoOff(){S=real;real=null;F=null;pageId=null;go("now")},
  set(v,e){const k=e.dataset.k;
    if(k==="land"&&F===null){S.trip.land=v;save();return render()}
    if(k==="who"||k==="land")F[k]=v;else if(k==="tarp")F.tarp=v==="1";else if(k==="pf"){pf=v;sel=-1}else if(k==="ms")ms=v;else if(k==="mw")mw=v
    else if(k==="moods"){const i=F.moods.indexOf(v);i>=0?F.moods.splice(i,1):F.moods.length<3?F.moods.push(v):toast("3つまで")}
    else if(k.startsWith("wear-")){const s=k.slice(5);v?S.wear[s]=v:delete S.wear[s];save()}
    else if(k.startsWith("n-")){const t=cur(),n=k.slice(2);t[n]=t[n]===v?"":v;save()}
    render(false)}
};
function putOn(t,s){S.own=S.own.filter(x=>x!==t.land+"-"+t.got).concat(t.land+"-"+s);S.wear={...t.prev,[s]:t.land};t.got=s}
document.addEventListener("click",e=>{const b=e.target.closest("[data-a]");if(b&&!b.disabled)DO[b.dataset.a](b.dataset.v,b)});
$("cv").addEventListener("pointerdown",()=>tapped=true);
document.addEventListener("input",e=>{const d=e.target.dataset;
  if(d.f&&F){if((d.f==="date"||d.f==="arrive"||d.f==="out")&&!e.target.value)return;F[d.f]=e.target.value;if(sub==="planForm")planLive();if(d.f==="text")$("cnt").textContent=[...F.text].length+" / 30"}
  if(e.target.id==="miss"&&S.trip){S.trip.missing=e.target.value;save();const h=adsHTML(e.target.value,S.trip.who);if($("ads").innerHTML!==h)$("ads").innerHTML=h}
  if(d.n&&cur()){cur()[d.n]=e.target.value.trim();save()}
  if(d.phMemo){cur().photos.find(p=>p.id===d.phMemo).memo=e.target.value;save()}});
document.addEventListener("change",e=>{if(e.target.dataset.n)render(false);if(e.target.id==="pick")addPhotos([...e.target.files])});
/* 写真: 時刻(EXIF)を読み、小さくして端末に残す */
async function shotAt(f){try{const v=new DataView(await f.slice(0,262144).arrayBuffer());if(v.getUint16(0)!==0xFFD8)return 0;let o=2;while(o<v.byteLength-10){const m=v.getUint16(o),n=v.getUint16(o+2);if(m===0xFFE1&&v.getUint32(o+4)===0x45786966){const b=o+10,le=v.getUint16(b)===0x4949,u2=p=>v.getUint16(b+p,le),u4=p=>v.getUint32(b+p,le),find=(d,tag)=>{const k=u2(d);for(let i=0;i<k;i++)if(u2(d+2+i*12)===tag)return d+2+i*12;return 0};
      const ex=find(u4(4),0x8769);if(!ex)return 0;const dt=find(u4(ex+8),0x9003);if(!dt)return 0;let s="";for(let i=0;i<19;i++)s+=String.fromCharCode(v.getUint8(b+u4(dt+8)+i));const q=s.match(/(\d+):(\d+):(\d+) (\d+):(\d+):(\d+)/);return q?new Date(+q[1],q[2]-1,+q[3],+q[4],+q[5],+q[6]).getTime():0}
    if((m&0xFF00)!==0xFF00||m===0xFFDA)return 0;o+=2+n}}catch(e){}return 0}
async function addPhotos(fs){const t=cur(),room=6-t.photos.length;if(fs.length>room)toast(`6枚までなので、${room}枚だけ入れた`);const add=[];
  for(const f of fs.slice(0,room)){try{const ms=await shotAt(f),u=URL.createObjectURL(f),im=new Image();await new Promise((r,j)=>{im.onload=r;im.onerror=j;im.src=u});const k=Math.min(1,900/Math.max(im.width,im.height)),q=document.createElement("canvas");q.width=im.width*k;q.height=im.height*k;q.getContext("2d").drawImage(im,0,0,q.width,q.height);URL.revokeObjectURL(u);const id="p"+Date.now()+Math.random().toString(36).slice(2,7);real?mem[id]=q.toDataURL("image/jpeg",.8):await putPhoto(id,q.toDataURL("image/jpeg",.8));const m=sceneOf(t,ms);add.push({id,ms,memo:m,auto:!!m})}catch(e){toast("開けない写真があった")}}
  t.photos.push(...add);t.photos.sort((a,b)=>(a.ms||9e15)-(b.ms||9e15));save();render(false)}
/* ワッペンを動かす */
let dg=null;document.addEventListener("pointerdown",e=>{const d=e.target.dataset&&e.target.dataset.drag;if(d){dg={e:e.target,d,x:e.clientX-e.target.offsetLeft,y:e.clientY-e.target.offsetTop};e.target.setPointerCapture(e.pointerId);e.target.parentNode.append(e.target)}
  if(e.target.id==="plz"){const r=e.target.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*390,y=(e.clientY-r.top)/r.height*440;if(Math.hypot(x-BOX[0]-4,y-BOX[1]+34)<38)return DO.mail();let b=-1,m=46;for(const p of folk()){const [a,q]=SPOT[p.i],d=Math.hypot(a-x,q-26-y);if(d<m){m=d;b=p.i}}sel=b;render(false)}});
document.addEventListener("pointermove",e=>{if(!dg)return;const w=dg.e.parentNode.clientWidth-104,h=dg.e.parentNode.clientHeight-104,x=cl(e.clientX-dg.x,0,w),y=cl(e.clientY-dg.y,0,h);dg.e.style.left=x+"px";dg.e.style.top=y+"px";S.pos[dg.d]=[x/w,y/h]});
for(const n of ["pointerup","pointercancel"])document.addEventListener(n,()=>{if(dg){dg=null;save()}});

/* 10回行った後の見本 */
function demo(){const s=fresh(),L=[["長野","high","2025-05-03","ほしみ高原","風で帽子がとんだ"],["千葉","sea","2025-07-19","","砂が、まだ靴にいる"],["山梨","lake","2025-09-13","みずべの丘","朝の霧がすごかった"],["栃木","forest","2025-10-25","","薪を買いすぎた"],["長野","high","2026-02-14","ほしみ高原","水がこおった"],["岐阜","river","2026-05-02","","川の音で起きた"],["北海道","grass","2026-07-11","そよぎ牧場","ずっと明るかった"],["静岡","forest","2026-09-20","こかげの森","何もしなかった"],["三重","sea","2026-10-10","","星がこぼれそう"],["長野","high","2026-11-21","ほしみ高原","3回目。もう庭"]];
  s.trips=L.map(([pref,land,date,name,memo],i)=>{const t={id:i+1,pref,land,date,name,memo,site:"",photos:[],who:["solo","group","kids"][i%3],weather:"hare",cold:"chi",again:"y"},d=new Date(date+"T00:00").getTime(),f=sun(pref,date).set;t.childName=nameOf(t);t.arriveAt=d+13*36e5;t.setupAt=d+(f-60)*6e4;t.fireAt=d+(f-20)*6e4;t.lastAt=t.fireAt+(70+i*9)*6e4;t.wakeAt=d+30*36e5;return t});
  s.own=["high-head","sea-back","lake-tail","forest-head","high-back","river-tail","grass-head","forest-tail","sea-tail","high-tail"];s.wear={head:"forest",back:"sea",tail:"high"};s.logs=3;return s}

/* ───────── 時間 ───────── */
let prev=0,lastF=-1;
function step(dt){T+=dt;if(G)G.next()}
function draw(){if(tab==="now"&&sub!=="past")scene();else{const h=H;if($("plz"))pic($("plz"),390,440,plaza);if($("mir"))pic($("mir"),300,190,()=>{H=400;view("forest","day",112);buddy(150,166,1.35,{k:"calm",look:0})});H=h}}
function tick(){const t=S.trip;if(tab==="now"&&!sub&&!G&&t&&t.st==="fire"){const m=Math.floor(fireMin(t));if(m!==lastF&&$("ft")){lastF=m;$("ft").textContent=dur(m);$("nr").textContent=NEAR[near(m)][1]}}}
function loop(t){const dt=Math.min(50,t-prev||16);prev=t;step(dt);if(!document.hidden)draw();tick();requestAnimationFrame(loop)}
fit();render();if(!Q.has("still"))requestAnimationFrame(loop);
