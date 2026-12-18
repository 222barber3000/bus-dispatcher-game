
const S=2,W=844,H=390,T=78;
const cv=createCanvas(W*S,H*S),x=cv.getContext('2d');x.scale(S,S);
const g=await readImage('art/tiles/ground-grass.png');const gt=createCanvas(160*S,160*S);gt.getContext('2d').drawImage(g,0,0,160*S,160*S);
const gp=x.createPattern(gt,'repeat');gp.setTransform(new DOMMatrix().scale(1/S));x.fillStyle=gp;x.fillRect(0,0,W,H);
const tile={};for(const n of ['straight','corner','t','stopline','crosswalk','busstop'])tile[n]=await readImage('art/tiles/road-'+n+'.png');
// rot: quarter turns clockwise
const put=(n,c,r,rot)=>{x.save();x.translate(c*T+T/2,r*T+T/2);x.rotate((rot||0)*Math.PI/2);x.drawImage(tile[n],-T/2,-T/2,T,T);x.restore()};
const MAP=[
 '...........',
 '...........',
 'sssssssssss',
 '...........',
 '...........'];
const ROT={'1,3':3,'1,7':0,'3,3':2,'3,7':1,'2,3':1,'2,7':3};
// soft shadow under the road network

MAP.forEach((row,r)=>[...row].forEach((ch,c)=>{
 const rot=ROT[r+','+c]||0;
 if(ch==='s'||ch==='S')put('straight',c,r,0); if(ch==='x')put('stopline',c,r,0); if(ch==='Z')put('crosswalk',c,r,0);
 if(ch==='B')put('busstop',c,r,0); if(ch==='c')put('corner',c,r,rot); if(ch==='T')put('t',c,r,rot);}));
const swP=await readImage('art/tiles/tex-sidewalk.png');const swPt=createCanvas(40*S,40*S);swPt.getContext('2d').drawImage(swP,0,0,40*S,40*S);
const swpP=x.createPattern(swPt,'repeat');swpP.setTransform(new DOMMatrix().scale(1/S));
const SHIMG=await readImage('art/tiles/deco-shelter.png');
{const st=tile.straight,ap=createCanvas(512,90),apx=ap.getContext('2d');apx.drawImage(st,0,262,512,90,0,0,512,90);
 const app=x.createPattern(ap,'repeat');app.setTransform(new DOMMatrix().scale(T/512));
 const bay=[[332,212],[364,226],[494,226],[526,212]];
 const poly=(pts)=>{x.beginPath();pts.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.closePath()};
 x.fillStyle=app;poly(bay);x.fill();
 // curb around the bay
 x.strokeStyle='#cfc8b8';x.lineWidth=2.4;x.beginPath();x.moveTo(332,213.4);x.lineTo(364,227.2);x.lineTo(494,227.2);x.lineTo(526,213.4);x.stroke();
 x.strokeStyle='rgba(245,242,232,.9)';x.lineWidth=1;x.setLineDash([4,4]);x.beginPath();x.moveTo(350,211.6);x.lineTo(508,211.6);x.stroke();x.setLineDash([]);
 // platform
 x.fillStyle='rgba(30,45,20,.25)';x.fillRect(368,231,130,15);
 x.fillStyle=swpP;x.fillRect(364,228,132,15);x.fillStyle='#e8c24a';x.fillRect(364,228,132,2);
 x.fillStyle='rgba(0,0,0,.12)';x.fillRect(364,242,132,1);
 const SH=SHIMG,shw=96,shh=shw*SH.height/SH.width;
 x.fillStyle='rgba(30,45,20,.28)';x.fillRect(382,245,shw,shh);x.drawImage(SH,378,243,shw,shh);}
// long sidewalk across the bottom lawn, crossing the walkway to the stop
{const pv=await readImage('art/tiles/tex-paver.png');const pt=createCanvas(30*S,30*S);pt.getContext('2d').drawImage(pv,0,0,30*S,30*S);
 const pp=x.createPattern(pt,'repeat');pp.setTransform(new DOMMatrix().scale(1/S));const Y=286,HW=8;
 x.fillStyle='rgba(30,45,20,.22)';x.fillRect(0,Y-HW+2,W,HW*2+1);
 x.fillStyle='#b9a77f';x.fillRect(0,Y-HW-1,W,HW*2+2);x.fillStyle=pp;x.fillRect(0,Y-HW,W,HW*2);
 x.fillStyle='rgba(255,255,255,.35)';x.fillRect(0,Y-HW,W,1);}
// footpaths from spawn houses to the platforms
x.save();x.translate(860,0);x.scale(-1,1);
const sw0=await readImage('art/tiles/tex-paver.png');const sw0t=createCanvas(30*S,30*S);sw0t.getContext('2d').drawImage(sw0,0,0,30*S,30*S);
const swp0=x.createPattern(sw0t,'repeat');swp0.setTransform(new DOMMatrix().scale(1/S));
const fp=(pts)=>{for(const [w,c] of [[8,'#c9b183'],[6,'#e6d3a3']]){x.lineWidth=w;x.strokeStyle=c;x.lineCap='round';x.lineJoin='round';x.beginPath();pts.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.stroke()}};
{const P=[[509,236.5],[540,236.5],[540,312]];
 const line=(w,st)=>{x.lineWidth=w;x.strokeStyle=st;x.lineCap='round';x.lineJoin='round';x.beginPath();P.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.stroke()};
 line(17,'rgba(40,55,30,.22)');line(15,'#a99d84');line(12,swp0);
 line(1.2,'rgba(255,255,255,.25)');
 x.fillStyle='rgba(30,45,20,.22)';x.beginPath();x.roundRect(486,231,26,16,[0,8,8,0]);x.fill();
 x.fillStyle='#b9b2a2';x.beginPath();x.roundRect(484,227,28,18,[0,9,9,0]);x.fill();
 x.fillStyle=swpP;x.beginPath();x.roundRect(484,228,27,16,[0,8,8,0]);x.fill();
 x.fillStyle='#e8c24a';x.fillRect(484,228,12,2);
 for(let k=0;k<3;k++){const sx=498+k*4.5;
  x.fillStyle='rgba(30,40,25,.22)';x.fillRect(sx+3.6,230,1.2,13);
  x.fillStyle=['#d9d2c2','#cdc6b5','#c1b9a7'][k];x.fillRect(sx,230,4.5,13);
  x.fillStyle='rgba(255,255,255,.55)';x.fillRect(sx,230,0.9,13);
  x.fillStyle='rgba(0,0,0,.18)';x.fillRect(sx+3.8,230,0.7,13);}
 x.fillStyle='#7d7f82';x.fillRect(497,229.2,14,0.9);x.fillRect(497,242.6,14,0.9);
 x.fillStyle='#9a9ca0';for(const py of [229.2,242.6])for(let k=0;k<4;k++)x.fillRect(497+k*4.4,py-1.4,0.9,1.6);
 // low hedges, flower beds and a lamp along the walkway
 const DB=await readImage('art/tiles/deco-bush.png'),DF=await readImage('art/tiles/deco-flowers.png'),DL=await readImage('art/tiles/deco-lamp.png');
 const spr=(im,cx,cy,r)=>{x.fillStyle='rgba(30,45,20,.28)';x.beginPath();x.ellipse(cx+2,cy+3,r*1.02,r*.7,0,0,7);x.fill();x.drawImage(im,cx-r,cy-r,r*2,r*2)};
 const bush_=(bx,by,r)=>{x.fillStyle='rgba(30,45,20,.28)';x.beginPath();x.ellipse(bx+2,by+3,r*1.05,r*.7,0,0,7);x.fill();
  x.fillStyle='#4f8a34';x.beginPath();x.arc(bx,by,r,0,7);x.fill();x.fillStyle='#6fae45';x.beginPath();x.arc(bx-r*.25,by-r*.25,r*.72,0,7);x.fill();
  x.fillStyle='#93cc62';x.beginPath();x.arc(bx-r*.4,by-r*.42,r*.3,0,7);x.fill()};
 const flowers=(fx,fy)=>{for(const [dx,dy,c] of [[0,0,'#f06a8a'],[4,2,'#ffd35a'],[-3,3,'#ffffff'],[2,-3,'#c58bf0'],[-4,-2,'#ffd35a']]){x.fillStyle=c;x.beginPath();x.arc(fx+dx,fy+dy,1.4,0,7);x.fill()}};

 x.drawImage(DL,548,220,8,14);
 x.fillStyle='rgba(255,236,170,.25)';x.beginPath();x.arc(532,221,8,0,7);x.fill();}
x.restore();
// sprites
const clean=async(p)=>{const im=await readImage(p);const c=createCanvas(im.width,im.height),cx=c.getContext('2d');cx.drawImage(im,0,0);const d=cx.getImageData(0,0,c.width,c.height),a=d.data;
 for(let i=0;i<a.length;i+=4){const mx=Math.max(a[i],a[i+1],a[i+2]),mn=Math.min(a[i],a[i+1],a[i+2]);if(mx>232&&mx-mn<16)a[i+3]=0;}cx.putImageData(d,0,0);return {c,a,w:c.width,h:c.height}};
const trim=(s,x0,y0,x1,y1)=>{let a=1e9,b=1e9,c=-1,d=-1;for(let y=y0;y<y1;y++)for(let k=x0;k<x1;k++)if(s.a[(y*s.w+k)*4+3]>60){if(k<a)a=k;if(y<b)b=y;if(k>c)c=k;if(y>d)d=y}
 if(c<0)return null;const o=createCanvas(c-a+1,d-b+1);o.getContext('2d').drawImage(s.c,a,b,c-a+1,d-b+1,0,0,c-a+1,d-b+1);return o};
const ts=await clean('art/tiles/src-trees.png');const trees=[];for(let r=0;r<2;r++)for(let k=0;k<4;k++){const t=trim(ts,Math.floor(k*ts.w/4)+4,Math.floor(r*ts.h/2)+4,Math.floor((k+1)*ts.w/4)-4,Math.floor((r+1)*ts.h/2)-4);if(t)trees.push(t)}
const B=[];for(let i=0;i<13;i++)B.push(await readImage('art/b/b'+String(i).padStart(2,'0')+'.png'));
const items=[];
const bld=(i,bx,by,bw)=>{const im=B[i%B.length],bh=bw*im.height/im.width;items.push({z:by+bh,d:()=>{
 x.fillStyle='rgba(40,55,30,.22)';x.beginPath();x.ellipse(bx+bw/2+5,by+bh-3,bw*.52,bh*.16,0,0,7);x.fill();
 x.fillStyle='rgba(205,196,175,.9)';x.beginPath();x.roundRect(bx-3,by+bh*.55,bw+6,bh*.48,4);x.fill();
 x.drawImage(im,bx,by,bw,bh)}})};
const tree=(tx,ty,r,i)=>items.push({z:ty+r,d:()=>{x.fillStyle='rgba(30,45,20,.28)';x.beginPath();x.ellipse(tx+r*.6,ty+r*.6,r,r*.55,0,0,7);x.fill();x.drawImage(trees[i%trees.length],tx-r,ty-r*1.3,r*2,r*2)}});
// neighbourhoods: each is a shared paved courtyard joined to the street by a path
const sw=await readImage('art/tiles/tex-sidewalk.png');const swt=createCanvas(48*S,48*S);swt.getContext('2d').drawImage(sw,0,0,48*S,48*S);
const swp=x.createPattern(swt,'repeat');swp.setTransform(new DOMMatrix().scale(1/S));
const yard=(px,py,pw,ph,path)=>{
 // path to the street first (under the yard)
 x.fillStyle='rgba(40,55,30,.18)';x.fillRect(path[0]-6+2,Math.min(path[1],path[2])+2,12,Math.abs(path[2]-path[1]));
 x.fillStyle=swp;x.fillRect(path[0]-6,Math.min(path[1],path[2]),12,Math.abs(path[2]-path[1]));
 x.fillStyle='rgba(40,55,30,.22)';x.beginPath();x.roundRect(px+3,py+4,pw,ph,10);x.fill();
 x.fillStyle='#b9b2a2';x.beginPath();x.roundRect(px-1,py-1,pw+2,ph+2,11);x.fill();
 x.fillStyle=swp;x.beginPath();x.roundRect(px,py,pw,ph,10);x.fill();
 // little lawn + benches in the middle of the courtyard
 x.fillStyle='#8cc45a';x.beginPath();x.roundRect(px+12,py+ph-20,pw/2-26,12,6);x.fill();x.beginPath();x.roundRect(px+pw/2+14,py+ph-20,pw/2-26,12,6);x.fill();
 x.fillStyle='#7a5a3c';x.fillRect(px+pw/2-12,py+ph-18,24,4);};
// top-left / top-right blocks open down to the main street; bottom blocks open up to it
// ready-made neighbourhood blocks in the four corners; bottom ones turned to face the main street
const BL=[];for(let i=1;i<=3;i++)BL.push(await readImage('art/blocks/src-'+i+'.png'));
const block=(im,bx,by,bw,flip)=>{const bh=bw*im.height/im.width;
 x.save();x.shadowColor='rgba(30,45,20,.35)';x.shadowBlur=8;x.shadowOffsetX=3;x.shadowOffsetY=4;
 if(flip){x.translate(bx+bw,by+bh);x.rotate(Math.PI);x.drawImage(im,0,0,bw,bh)}else x.drawImage(im,bx,by,bw,bh);
 x.restore();};
const BW=210, BH=BW*BL[0].height/BL[0].width;
// trees along the edges and in the gaps between neighbourhoods
[[244,30,12],[270,46,10],[580,44,10],[606,26,11],
 [336,352,12],[390,370,10],[470,370,10],[522,352,12],[576,368,10],[606,352,12],
 [236,150,7],[614,150,7]].forEach((t,i)=>tree(...t,i));
// shop street along the sidewalk, fronts facing it: shop (left), cafe + bakery (right of the stop)
const SHOPS=[[9,198,48],[10,522,50],[2,592,46],[0,36,46],[3,110,46],[4,664,46],[1,736,48]].map(([i,bx,bw])=>{const im=B[i%B.length],bh=bw*im.height/im.width,by=264-bh;bld(i,bx,by,bw);return {door:bx+bw/2,bottom:by+bh}});
// life: paver paths from each shop door to the sidewalk, benches, a playground under the sidewalk
{const pv=await readImage('art/tiles/tex-paver.png');const pt=createCanvas(30*S,30*S);pt.getContext('2d').drawImage(pv,0,0,30*S,30*S);
 const pp=x.createPattern(pt,'repeat');pp.setTransform(new DOMMatrix().scale(1/S));
 const walk=(px,y0,y1,w)=>{x.fillStyle='#b9a77f';x.fillRect(px-w/2-1,y0,w+2,y1-y0);x.fillStyle=pp;x.fillRect(px-w/2,y0,w,y1-y0)};
 SHOPS.forEach(s=>{walk(s.door,s.bottom-6,279,9);x.fillStyle='#b9a77f';x.beginPath();x.moveTo(s.door-6,279);x.lineTo(s.door+6,279);x.lineTo(s.door+9,281);x.lineTo(s.door-9,281);x.closePath();x.fill();
  x.fillStyle=pp;x.beginPath();x.moveTo(s.door-5,279);x.lineTo(s.door+5,279);x.lineTo(s.door+8,280.5);x.lineTo(s.door-8,280.5);x.closePath();x.fill()});
 // shop-front planters and a bench by the cafe
 const bench=(bx,by)=>{x.fillStyle='rgba(30,45,20,.25)';x.fillRect(bx+1,by+2,14,5);x.fillStyle='#8a5a36';x.fillRect(bx,by,14,4);x.fillStyle='#5e3d24';x.fillRect(bx,by+1.6,14,.8)};
 bench(502,262);bench(252,262);
 // playground sprite (Higgsfield) on the lawn below the sidewalk
 const PG=await readImage('art/tiles/deco-playground.png'),PX=148,PY=314,PW=116,PH=PW*PG.height/PG.width;
 walk(205,294,PY+4,10);
 x.save();x.shadowColor='rgba(30,45,20,.35)';x.shadowBlur=6;x.shadowOffsetX=2;x.shadowOffsetY=3;x.drawImage(PG,PX,PY,PW,PH);x.restore();}
// spawn houses
{const src=B[5],c=createCanvas(src.width,src.height),cx=c.getContext('2d');cx.drawImage(src,0,0);
 const d=cx.getImageData(0,0,c.width,c.height),p=d.data,W0=c.width,roofH=Math.round(c.height*0.48);
 for(let y=0;y<roofH;y++)for(let x0=0;x0<W0;x0++){const i=(y*W0+x0)*4;if(p[i+3]<20)continue;const r=p[i],g=p[i+1],b=p[i+2];
  if(!(r>g+45&&r>b+55&&r>90))continue;
  const L=(0.3*r+0.59*g+0.11*b)/255,k=0.6+L*0.8;p[i]=Math.min(255,246*k);p[i+1]=Math.min(255,196*k);p[i+2]=Math.min(255,44*k);}
 cx.putImageData(d,0,0);B.push(c);bld(B.length-1,298,306,44);}
// park inside the loop
[[590,92,9],[476,302,9],[600,300,10],[470,348,9]].forEach((t,i)=>tree(...t,i+3));
items.sort((a,b)=>a.z-b.z).forEach(o=>o.d());
// plaza drawn last so nothing sits on top of it
// crossing of the sidewalk and the stop walkway: round paved plaza with corner planters
{const CX=320,CY=286,DB=await readImage('art/tiles/deco-bush.png'),DF=await readImage('art/tiles/deco-flowers.png'),DL=await readImage('art/tiles/deco-lamp.png');
 const pv=await readImage('art/tiles/tex-paver.png');const pvt=createCanvas(30*S,30*S);pvt.getContext('2d').drawImage(pv,0,0,30*S,30*S);
 const pvp=x.createPattern(pvt,'repeat');pvp.setTransform(new DOMMatrix().scale(1/S));
 x.fillStyle='rgba(30,45,20,.24)';x.beginPath();x.arc(CX+2,CY+3,20,0,7);x.fill();
 x.fillStyle='#b9a77f';x.beginPath();x.arc(CX,CY,19,0,7);x.fill();
 x.fillStyle=pvp;x.beginPath();x.arc(CX,CY,17.6,0,7);x.fill();
 x.strokeStyle='rgba(255,255,255,.3)';x.lineWidth=1;x.beginPath();x.arc(CX,CY,17,Math.PI*1.05,Math.PI*1.75);x.stroke();
 x.fillStyle='#d8cdb2';x.beginPath();x.arc(CX,CY,10.5,0,7);x.arc(CX,CY,7.5,0,7,true);x.fill('evenodd');
 x.strokeStyle='rgba(120,100,70,.45)';x.lineWidth=.6;
 for(let k=0;k<12;k++){const a=k*Math.PI/6;x.beginPath();x.moveTo(CX+Math.cos(a)*7.5,CY+Math.sin(a)*7.5);x.lineTo(CX+Math.cos(a)*10.5,CY+Math.sin(a)*10.5);x.stroke()}
 x.beginPath();x.arc(CX,CY,10.5,0,7);x.stroke();x.beginPath();x.arc(CX,CY,7.5,0,7);x.stroke();
 x.fillStyle='#c9a86a';x.beginPath();x.arc(CX,CY,4,0,7);x.fill();
 x.fillStyle='#e8c24a';for(let k=0;k<4;k++){const a=k*Math.PI/2+Math.PI/4;x.beginPath();x.ellipse(CX+Math.cos(a)*2.2,CY+Math.sin(a)*2.2,1.6,.8,a,0,7);x.fill()}
 x.fillStyle='#fff3c8';x.beginPath();x.arc(CX,CY,1,0,7);x.fill();
 const pot=(px,py,img)=>{x.fillStyle='rgba(30,45,20,.26)';x.beginPath();x.arc(px+1.5,py+2,6.4,0,7);x.fill();
  x.fillStyle='#9a8c72';x.beginPath();x.arc(px,py,6.2,0,7);x.fill();x.fillStyle='#c9bda3';x.beginPath();x.arc(px,py,5.4,0,7);x.fill();
  x.drawImage(img,px-5,py-5.6,10,10)};
 pot(CX-26,CY-15,DB);pot(CX+26,CY-15,DF);pot(CX-26,CY+15,DF);pot(CX+26,CY+15,DB);
 x.fillStyle='rgba(255,236,170,.22)';x.beginPath();x.arc(CX-44,CY-14,9,0,7);x.fill();
 x.drawImage(DL,CX-48,CY-23,8,14);}

x.fillStyle='rgba(255,220,160,.05)';x.fillRect(0,0,W,H);
await saveFile('art/level1-v2.webp',await cv.convertToBlob({type:'image/webp',quality:0.92}));

const p=createCanvas(W,H);p.getContext('2d').drawImage(cv,0,0,W,H);
