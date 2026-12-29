/* 相棒の飾り。本体と対戦の両方で読む。線の道具(blob, paint, line, dot, oval, at)は、読みこむ側にあるものを使う */
var PARTS={};
try{const o=JSON.parse(localStorage.getItem("camp-note-1"));if(o&&o.wear)PARTS=o.wear}catch(e){}
const PART_NAME={sea:["帆立の貝がら","巻き貝","ひとで"],river:["つみ石","大きな丸石","石の尾"],lake:["うき草","がまの穂","水草"],forest:["きのこ","しだの葉","どんぐり"],high:["綿毛","綿の羽","綿のしっぽ"],grass:["花","草のたば","花の尾"]};
const daisy=(x,y,r,col="#FBF6EC")=>at(x,y,r,0,()=>{for(let i=0;i<7;i++){const a=i*.898;oval(Math.cos(a)*7,Math.sin(a)*7,5.4,3.6,col,1.1,a)}dot(0,0,4.2,"#E2A93B")});
const puff=(rx,ry,n,r,col,lw)=>{const q=[...Array(n)].map((_,i)=>{const a=i/n*6.283+.3;return [Math.cos(a)*rx,Math.sin(a)*ry]});for(const [x,y] of q)oval(x,y,r,r,null,lw*2);for(const [x,y] of q)dot(x,y,r,col);c.beginPath();c.ellipse(0,0,rx+1,ry+1,0,0,7);c.fillStyle=col;c.fill()};
const fluff=(x,y,r)=>at(x,y,r,0,()=>{puff(9.5,9.5,8,5.6,"#F6F1E4",2.1);for(let i=0;i<8;i++){const a=i*.785;line([[Math.cos(a)*3,Math.sin(a)*3],[Math.cos(a)*9,Math.sin(a)*9]],1,"#c9bfa8")}dot(0,0,2.2,"#a9966f")});
const PART={
  sea:{head:()=>at(-24,-84,.95,-.35,()=>{blob([[-3,4],[-17,-7],[-14,-20],[0,-26],[14,-20],[17,-7],[3,4]],.8,81);paint("#E9B9A0",2.2);for(const x of [-9,0,9])line([[0,1],[x,-20]],1.3,"#a5644e")}),
    back:()=>at(-42,-52,1.15,-.5,()=>{blob([[14,18],[-14,16],[-27,0],[-18,-18],[-4,-34],[8,-18],[20,-2]],1,82);paint("#D98F76",2.4);line([[-20,4],[-4,-6,13,2]],1.6,"#8f4a38");line([[-15,-11],[-3,-18,9,-11]],1.6,"#8f4a38")}),
    tail:()=>at(52,-14,.9,.3,()=>{const p=[];for(let i=0;i<10;i++){const a=i/10*6.283-1.57,q=i%2?8:19;p.push([Math.cos(a)*q,Math.sin(a)*q])}blob(p,.8,83);paint("#E08A4F",2.2);dot(0,0,1.6,"#8f4a38")})},
  river:{head:()=>{oval(-22,-86,15,8,"#8FA2A3",2.2,-.2);oval(-24,-98,10,6,"#B4BFB9",2.2,-.1);oval(-23,-107,6,4.4,"#D5D4C6",2)},
    back:()=>{oval(-46,-46,20,25,"#8FA2A3",2.4,.2);oval(-36,-76,13,11,"#B4BFB9",2.2);line([[-58,-50],[-50,-60,-42,-56]],1.4,"#eef0ea")},
    tail:()=>{oval(50,-12,13,10,"#8FA2A3",2.2);oval(64,-20,8,6.5,"#B4BFB9",2);oval(73,-28,5,4,"#D5D4C6",1.8)}},
  lake:{head:()=>at(-22,-86,1,-.25,()=>{c.beginPath();c.moveTo(0,0);c.ellipse(0,0,21,9,0,.5,6);c.closePath();paint("#5F8F63",2.2);line([[0,0],[-14,-3]],1.1,"#355a3b");dot(-4,-5,3.4,"#EBC2C2")}),
    back:()=>{for(const [x,h,r] of [[-50,62,-.22],[-38,74,-.1],[-58,46,-.36]])at(x,-34,1,r,()=>{line([[0,0],[0,-h]],2.4,"#56703f");oval(0,-h+4,4.6,12,"#7A5130",2)})},
    tail:()=>{const s=calm?0:Math.sin(T/500)*5;for(const [d,k] of [[0,"#4F7A55"],[7,"#77996a"],[-6,"#3f6548"]])line([[42,-12+d*.5],[60,-22+d+s,74,-8+d],[82,0+d,88,-10+d+s]],4.6,k)}},
  forest:{head:()=>at(-22,-83,.8,-.3,()=>{blob([[-6,3],[-5,-14],[6,-14],[7,3]],.7,84);paint("#EADFC6",2.4);blob([[-20,-12],[-12,-27],[4,-31],[17,-24],[21,-12],[0,-8]],1,85);paint("#B4492E",2.6);dot(-6,-20,2.6,"#F3E7CD");dot(7,-22,2.2,"#F3E7CD")}),
    back:()=>{for(const [r,l] of [[-1.05,44],[-.6,52],[-.18,42]])at(-34,-44,1,r,()=>{line([[0,0],[2,-l]],2.4,"#3f5a34");for(let i=1;i<6;i++){const y=-l*i/6,w=13-i*1.5;line([[1,y],[-w,y-6]],3.6,"#6C8C4C");line([[1,y],[w,y-6]],3.6,"#6C8C4C")}})},
    tail:()=>at(54,-14,1,.7,()=>{oval(0,5,9,12,"#C48A4C",2.2);blob([[-11,1],[-8,-9],[0,-12],[8,-9],[11,1],[0,3]],.7,86);paint("#6E4B2E",2.2);line([[0,-11],[2,-17]],2.4)})},
  high:{head:()=>fluff(-23,-94,.95,87),back:()=>{fluff(-50,-58,1.25,88);fluff(-42,-82,.9,89);fluff(-55,-34,.9,90)},tail:()=>fluff(56,-16,1.05,91)},
  grass:{head:()=>daisy(-23,-86,1.15),back:()=>{for(let i=0;i<7;i++){const a=-1.25+i*.17;line([[-34,-36],[-34+Math.sin(a)*30,-60,-34+Math.sin(a)*58,-40-Math.cos(a)*62]],3.6,i%2?"#8FA352":"#6B8544")}daisy(-72,-82,.7,"#F0C6B0")},
    tail:()=>{line([[42,-10],[56,-14,66,-24]],3,"#6B8544");daisy(68,-27,.95,"#F3D27A")}}
};
function drawParts(l){for(const k of l==="back"?["back","tail"]:["head"])if(PARTS[k]&&PART[PARTS[k]])PART[PARTS[k]][k]()}
