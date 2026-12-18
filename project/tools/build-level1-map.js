
const S=2,W=844,H=390;
const sh=await readImage('art/tiles/src-objects.png');const SW=sh.width,SH=sh.height;
const sc=createCanvas(SW,SH),sx=sc.getContext('2d');sx.drawImage(sh,0,0);const sd=sx.getImageData(0,0,SW,SH),sa=sd.data;
for(let i=0;i<sa.length;i+=4){const mx=Math.max(sa[i],sa[i+1],sa[i+2]),mn=Math.min(sa[i],sa[i+1],sa[i+2]);if(mx>238&&mx-mn<14)sa[i+3]=0;}sx.putImageData(sd,0,0);
const k=4,mw=Math.ceil(SW/k),mh=Math.ceil(SH/k),m=new Uint8Array(mw*mh);
for(let y=0;y<SH;y++)for(let x0=0;x0<SW;x0++)if(sa[(y*SW+x0)*4+3]>40)m[((y/k)|0)*mw+((x0/k)|0)]=1;
const lab=new Int32Array(mw*mh).fill(-1),comps=[];
for(let i=0;i<m.length;i++){if(!m[i]||lab[i]>=0)continue;const st=[i];lab[i]=comps.length;let a=1e9,b=1e9,c=-1,d=-1,n=0;
 while(st.length){const p=st.pop(),px=p%mw,py=(p/mw)|0;n++;if(px<a)a=px;if(py<b)b=py;if(px>c)c=px;if(py>d)d=py;
  for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const qx=px+dx,qy=py+dy;if(qx<0||qy<0||qx>=mw||qy>=mh)continue;const q=qy*mw+qx;if(m[q]&&lab[q]<0){lab[q]=comps.length;st.push(q)}}}
 comps.push(n>40?[a*k,b*k,(c+1)*k,(d+1)*k]:null)}
let B=comps.filter(Boolean);B.sort((p,q)=>((p[1]+p[3])/2)-((q[1]+q[3])/2));
const rows=[];for(const bx of B){const cy=(bx[1]+bx[3])/2;const r=rows.find(r=>Math.abs(r.cy-cy)<90);if(r){r.items.push(bx);r.cy=(r.cy+cy)/2}else rows.push({cy,items:[bx]})}
B=[].concat(...rows.map(r=>r.items.sort((p,q)=>p[0]-q[0])));
const O=B.map(([a,b,c,d])=>{const o=createCanvas(c-a,d-b);o.getContext('2d').drawImage(sc,a,b,c-a,d-b,0,0,c-a,d-b);return o});
const silo=(img)=>{const c=createCanvas(img.width,img.height),cx=c.getContext('2d');cx.drawImage(img,0,0);cx.globalCompositeOperation='source-in';cx.fillStyle='#1c2614';cx.fillRect(0,0,c.width,c.height);return c};
const OS=O.map(silo);
const base=await readImage('art/level1-base.png');const cv=createCanvas(W*S,H*S),x=cv.getContext('2d');x.drawImage(base,0,0);x.scale(S,S);
const items=[];
const put=(i,lx,gy,w,sh2)=>{const img=O[i],h=w*img.height/img.width;items.push({z:gy,draw:()=>{
 x.save();x.globalAlpha=sh2??.26;x.translate(lx,gy);x.transform(1,0,-0.55,-0.3,0,0);x.drawImage(OS[i],0,-h,w,h);x.restore();
 const g=x.createLinearGradient(0,gy-3,0,gy+3);g.addColorStop(0,'rgba(20,26,14,0)');g.addColorStop(1,'rgba(20,26,14,.35)');x.fillStyle=g;x.fillRect(lx+w*.12,gy-3,w*.76,5);
 x.drawImage(img,lx,gy-h,w,h)}})};
const H_=[0,1,2,3,4,5,6,7,13,14], APT=[8,9], SHOP=10, CAFE=11, FACT=12, TR=[15,16,17,18], BUSH=[19,20], BED=[21,22], LAMP=23, BENCH=24, FOUNT=25, POND=26, BSIGN=27, GIVE=28;
[[H_[0],8,72,50],[H_[2],66,72,48],[SHOP,122,74,52],[H_[3],184,72,48],[APT[0],14,146,40],[H_[5],70,146,48],[H_[8],130,146,46],
 [H_[1],610,72,50],[H_[4],668,72,46],[H_[6],724,72,52],[H_[7],786,74,52],[CAFE,606,146,56],[APT[1],680,146,40],[H_[9],738,146,46],
 [H_[2],8,268,48],[H_[6],62,268,52],[H_[0],122,268,48],[H_[4],182,268,46],[APT[0],14,384,42],[H_[7],70,384,52],[H_[3],136,384,48],[H_[5],190,384,46],
 [H_[1],262,386,46],[H_[9],318,386,44],[H_[8],372,386,44],[H_[2],426,386,44],[FACT,630,388,196]].forEach(a=>put(...a));
[[0,268,30,18],[2,320,26,16],[1,520,30,18],[3,570,26,16],[0,452,22,15],[1,44,104,15],[3,116,100,14],[2,212,104,14],
 [0,652,104,15],[1,722,102,14],[2,800,104,16],[0,40,226,15],[3,112,222,14],[1,214,226,14],[2,298,140,14],[0,540,150,14],
 [1,300,262,14],[3,540,262,14],[2,600,300,15],[0,232,340,14],[1,500,382,14]].forEach(([t,lx,gy,w])=>put(TR[t],lx,gy,w,.22));
put(FOUNT,316,142,34,.18);put(POND,384,250,76,.12);put(BENCH,358,262,18,.2);put(BENCH,468,262,18,.2);
put(BED[0],460,214,26,.15);put(BED[1],300,214,26,.15);put(BUSH[1],352,148,12,.2);put(BUSH[0],540,214,12,.2);
for(const lx of [36,120,200,628,760,826]) for(const gy of [153,194]) put(LAMP,lx-4,gy,8,.18);
put(H_[0],498,133,38);put(H_[3],547,346,38);put(BSIGN,354,104,9,.2);put(BSIGN,354,314,9,.2);put(GIVE,240,197,9,.2);put(GIVE,598,153,9,.2);
items.sort((a,b)=>a.z-b.z).forEach(o=>o.draw());
await saveFile('art/level1-map.png',cv);
const p=createCanvas(W,H);p.getContext('2d').drawImage(cv,0,0,W,H);
