
const S=2,W=844;
let base;try{base=await readImage('art/level1-base-nopark.webp')}catch(e){base=await readImage('art/level1-v2.webp');const b=createCanvas(base.width,base.height);b.getContext('2d').drawImage(base,0,0);await saveFile('art/level1-base-nopark.webp',await toWebp(b))}
const cv=createCanvas(base.width,base.height),x=cv.getContext('2d');x.drawImage(base,0,0);
// top of the upper sidewalk
const col=x.getImageData(60*S,0,1,base.height).data;let top=0;
for(let y=4;y<base.height;y++){const i=y*4,R=col[i],G=col[i+1],B=col[i+2];if(!(G>R+10&&G>B+10)){top=y/S;break}}
const LIM=top-10; // keep a strip of grass above the sidewalk
x.scale(S,S);
const L=async n=>await readImage('art/park/'+n+'.png');
const P={};for(const n of ['pond','bridge','gazebo','fountain','tree1','tree2','tree3','pine','bench','flowers','lamp','hedge'])P[n]=await L(n);
const pv=await readImage('art/tiles/tex-paver.png');const pt=createCanvas(28*S,28*S);pt.getContext('2d').drawImage(pv,0,0,28*S,28*S);
const pvp=x.createPattern(pt,'repeat');pvp.setTransform(new DOMMatrix().scale(1/S));
const sh=(cx,cy,rx,ry,a)=>{x.fillStyle='rgba(30,48,18,'+(a||.26)+')';x.beginPath();x.ellipse(cx,cy,rx,ry,0,0,7);x.fill()};
const put=(n,cx,cy,w,shadow)=>{const im=P[n],h=w*im.height/im.width;if(shadow!==false)sh(cx+w*.12,cy+h*.18,w*.5,h*.42);x.drawImage(im,cx-w/2,cy-h/2,w,h)};
// paths: edge stroke then paver fill
const path=(pts,w)=>{for(const [lw,st] of [[w+3,'#b4a27a'],[w,pvp]]){x.lineWidth=lw;x.strokeStyle=st;x.lineCap='round';x.lineJoin='round';x.beginPath();x.moveTo(...pts[0]);
 for(let i=1;i<pts.length-1;i++){const m=[(pts[i][0]+pts[i+1][0])/2,(pts[i][1]+pts[i+1][1])/2];x.quadraticCurveTo(pts[i][0],pts[i][1],m[0],m[1])}x.lineTo(...pts[pts.length-1]);x.stroke()}};
const M=Math.min(LIM-8,150);
path([[-10,M-18],[90,M-30],[170,M-52],[250,M-40],[330,M-62],[399,M-72]],9);       // west path -> bridge
path([[461,M-72],[540,M-62],[600,M-46],[660,M-58],[760,M-30],[860,M-20]],9);       // bridge -> east path
path([[250,M-40],[256,M-78]],7);                                                    // to gazebo
path([[660,M-58],[662,M-82]],7);                                                    // to fountain
path([[300,M-48],[300,LIM+6]],7);path([[600,M-46],[600,LIM+6]],7);                  // links to the sidewalk
// fountain plaza
x.fillStyle='#b4a27a';x.beginPath();x.arc(662,M-104,36,0,7);x.fill();x.fillStyle=pvp;x.beginPath();x.arc(662,M-104,34,0,7);x.fill();
// pond + bridge
sh(434,M-68,66,36,.2);put('pond',430,M-72,128,false);
put('bridge',430,M-72,62,false);
// gazebo, fountain
put('gazebo',256,M-104,50);put('fountain',662,M-104,50,false);
// benches + lamps + flowers along the paths
put('bench',236,M-36,26);put('bench',560,M-38,26);put('bench',610,M-128,20);
for(const [lx,ly] of [[128,M-34],[332,M-48],[536,M-48],[742,M-24]])put('lamp',lx,ly-10,6,false);
for(const [fx,fy,w] of [[96,M-70,30],[380,M-118,26],[520,M-118,26],[760,M-72,30]])put('flowers',fx,fy,w);
// trees and pines framing the park (kept off paths and the sidewalk strip)
const T=[['tree3',30,M-108,40],['tree1',72,M-130,34],['pine',112,M-108,26],['tree2',178,M-112,38],['tree3',290,M-96,30],['pine',318,M-132,24],
 ['tree1',540,M-104,30],['tree2',590,M-128,36],['pine',612,M-96,24],['tree3',730,M-112,34],['tree1',790,M-128,38],['pine',824,M-92,24],
 ['tree2',40,M-56,28],['tree1',820,M-56,28]];
T.sort((a,b)=>a[2]-b[2]).forEach(t=>put(...t));
for(const [hx,hy,w] of [[350,M-30,30],[512,M-28,30],[150,M-10,26],[700,M-6,26]])put('hedge',hx,hy,w);
await saveFile('art/level1-v2.webp',await toWebp(cv));
const p=createCanvas(844,390);p.getContext('2d').drawImage(cv,0,0,844,390);await saveFile('art/_pk.png',p);
log('sidewalk top '+top+' lim '+LIM+' M '+M);
