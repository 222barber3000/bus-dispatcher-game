# Горящие окна для ночных уровней: из картинок домов art/kit/house_*.webp делает
# art/kit/lit/house_*.png — тёплый свет только на стёклах окон (остальное прозрачное).
# Запуск: python3 tools/night-windows.py public/art/kit public/art/kit/lit
# Нужен Pillow (pip install pillow). Картинки рисует ui/scene/NightLights.jsx.
import sys
from PIL import Image, ImageFilter
names=['house_green','house_orange','house_red','house_yellow','house_blue','house_villa','house_shop','house_cafe']
src=sys.argv[1]; out=sys.argv[2]
outs=[]
for n in names:
    im=Image.open(f'{src}/{n}.webp').convert('RGBA'); W,H=im.size; px=im.load()
    k=W/112  # пороги ниже подобраны для картинок шириной 112 px; новые дома крупнее
    m=[[0]*W for _ in range(H)]
    for y in range(int(H*0.45),H):
        for x in range(W):
            r,g,b,a=px[x,y]
            if a<200: continue
            mx,mn=max(r,g,b),min(r,g,b)
            if mx<0xa8 and mx-mn<0x2c and b>=r-6 and mx>0x30: m[y][x]=1
    # connected components
    seen=[[0]*W for _ in range(H)]; keep=[]
    for y in range(H):
        for x in range(W):
            if m[y][x] and not seen[y][x]:
                st=[(x,y)]; seen[y][x]=1; comp=[]
                while st:
                    cx,cy=st.pop(); comp.append((cx,cy))
                    for dx,dy in((1,0),(-1,0),(0,1),(0,-1)):
                        nx,ny=cx+dx,cy+dy
                        if 0<=nx<W and 0<=ny<H and m[ny][nx] and not seen[ny][nx]: seen[ny][nx]=1; st.append((nx,ny))
                xs=[p[0] for p in comp]; ys=[p[1] for p in comp]
                w=max(xs)-min(xs)+1; h=max(ys)-min(ys)+1
                if 10*k*k<=len(comp)<=260*k*k and w<=26*k and h<=22*k and len(comp)>=0.35*w*h and h<=1.25*w and not (h>=14*k and h>0.95*w):
                    keep.append([(xx,yy) for xx in range(min(xs),max(xs)+1) for yy in range(min(ys),max(ys)+1)])
    if n in ('house_shop','house_cafe'):
        keep=[[(x,y) for y in range(int(H*0.5),H) for x in range(W) if px[x,y][3]>200 and px[x,y][0]>170 and px[x,y][1]>105 and px[x,y][2]<120 and px[x,y][0]-px[x,y][2]>80]]
    lit=Image.new('RGBA',(W,H),(0,0,0,0)); lp=lit.load()
    for comp in keep:
        for x,y in comp:
            r,g,b,a=px[x,y]; v=sum((r,g,b))/765
            lp[x,y]=(255,int(196+50*v),int(105+70*v),255)
    if n in ('house_shop','house_cafe'):
        a=lit.getchannel('A').filter(ImageFilter.GaussianBlur(0.7))
        a=a.point(lambda v: int(v*0.7))
        a=Image.composite(a, Image.new('L',a.size,0), im.getchannel('A').point(lambda v:255 if v>200 else 0))
        lit=Image.new('RGBA',(W,H),(255,214,130,255)); lit.putalpha(a)
    outs.append((n,lit,len(keep)))
    lit.save(f'{out}/{n}.png', optimize=True)
    print(n,len(keep))
