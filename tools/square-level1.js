
const S=2;
const base=await readImage('art/level1-v2.webp');
const cv=createCanvas(base.width,base.height),x=cv.getContext('2d');x.drawImage(base,0,0);
// lower sidewalk bottom edge at x=760
const col=x.getImageData(760*S,0,1,base.height).data;let y0=0;
for(let y=Math.round(300*S);y>Math.round(240*S);y--){const i=y*4,R=col[i],G=col[i+1],B=col[i+2];if(!(G>R+10&&G>B+10)){y0=y/S;break}}
x.scale(S,S);
const P={};for(const n of ['tree1','tree2','tree3','pine','bench','flowers','lamp','hedge'])P[n]=await readImage('art/park/'+n+'.png');
const pv=await readImage('art/tiles/tex-paver.png');const pt=createCanvas(28*S,28*S);pt.getContext('2d').drawImage(pv,0,0,28*S,28*S);
const pvp=x.createPattern(pt,'repeat');pvp.setTransform(new DOMMatrix().scale(1/S));
const sh=(cx,cy,rx,ry)=>{x.fillStyle='rgba(30,48,18,.26)';x.beginPath();x.ellipse(cx,cy,rx,ry,0,0,7);x.fill()};
const put=(n,cx,cy,w,shadow)=>{const im=P[n],h=w*im.height/im.width;if(shadow!==false)sh(cx+w*.12,cy+h*.18,w*.5,h*.42);x.drawImage(im,cx-w/2,cy-h/2,w,h)};
// square: right of the playground, below the sidewalk
const X0=372,X1=836,AY=y0+40;
// paved alley along the square + two links up to the sidewalk
for(const [lw,st] of [[11,'#b4a27a'],[8,pvp]]){x.lineWidth=lw;x.strokeStyle=st;x.lineCap='round';x.beginPath();x.moveTo(X0,AY);x.lineTo(X1,AY);x.stroke();
 for(const lx of [470,690]){x.beginPath();x.moveTo(lx,AY);x.lineTo(lx,y0+1);x.stroke()}}
// alley trees above and below the path, evenly spaced
const kinds=['tree1','tree2','tree3'];let k=0;
for(let tx=392;tx<=820;tx+=44){put(kinds[k%3],tx,AY-17,24);put(kinds[(k+1)%3],tx+22,AY+19,24);k++}
// benches facing the alley, lamps between, flower beds at the ends and at the links
for(const bx of [430,580,750])put('bench',bx,AY-6,20,false);
for(const lx of [508,648,786])put('lamp',lx,AY-12,5,false);
for(const [fx,fy] of [[470,AY],[690,AY]]){x.fillStyle='#b4a27a';x.beginPath();x.arc(fx,fy,11,0,7);x.fill();put('flowers',fx,fy,18,false)}
put('hedge',X0+6,AY,18);put('hedge',X1-6,AY,18);
await saveFile('art/level1-v2.webp',await toWebp(cv));
const p=createCanvas(844,390);p.getContext('2d').drawImage(cv,0,0,844,390);await saveFile('art/_sq.png',p);
log('sidewalk bottom '+y0+' alley y '+AY);
