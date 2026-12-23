"""Пиксельная сцена военки: собирает из исходных спрайтов (src/) два маленьких файла техники и рисует поле с облаками.
Запуск из корня: python3 _src/pix/pix.py — печатает размеры кадров для VS_C и кладёт файлы в img/ и _src/pix/out/."""
import glob,hashlib,math,os,random,base64
from PIL import Image,ImageDraw,ImageEnhance
H=os.path.dirname(os.path.abspath(__file__));R=os.path.join(H,'..','..')
def src(n):return Image.open(glob.glob(f'{H}/src/{n}*.webp')[0]).convert('RGBA')
def hard(i,a=120):r,g,b,al=i.split();al=al.point(lambda v:255 if v>=a else 0);i=Image.merge('RGBA',(r,g,b,al));z=Image.new('RGBA',i.size,(0,0,0,0));z.paste(i,(0,0),al);return z
def lift(i,b,c=1.0,s=1.0):a=i.getchannel('A');j=ImageEnhance.Brightness(i.convert('RGB')).enhance(b);j=ImageEnhance.Contrast(j).enhance(c);j=ImageEnhance.Color(j).enhance(s).convert('RGBA');j.putalpha(a);return j
def line(i,c=(30,34,30,255)):
    """тёмный контур в один пиксель, как у котов"""
    w,h=i.size;o=Image.new('RGBA',(w+2,h+2),(0,0,0,0));a=i.getchannel('A')
    for d in((0,1),(2,1),(1,0),(1,2)):o.paste(Image.new('RGBA',i.size,c),d,a)
    o.paste(i,(1,1),a);return o
def frames(im,w,h,n):return[im.crop((k*w,0,k*w+w,h)) for k in range(n)]
def trim(fs):
    b=[f.getbbox() for f in fs];b=(min(x[0] for x in b),min(x[1] for x in b),max(x[2] for x in b),max(x[3] for x in b));return[f.crop(b) for f in fs]
def polish(fs,b=1.3,s=1.15):return trim([line(hard(lift(f,b,1.05,s))) for f in fs])
ars=polish(frames(src('vk_ars'),148,75,6))
tmt=src('vk_tmt').crop((0,0,160,88));tm=[]
for f in frames(src('vk_tmh'),160,88,6):
    g=Image.new('RGBA',f.size,(0,0,0,0));g.paste(f,(0,0),f);g.paste(tmt,(0,0),tmt);tm.append(g)
tms=polish(tm)
tol=src('vk_tol').crop((774,218,903,327));to=[]
for f in frames(src('vk_toh'),129,109,6):
    g=Image.new('RGBA',f.size,(0,0,0,0));g.paste(f,(0,0),f);g.paste(tol,(0,0),tol);to.append(g)
tos=polish(to,1.35)
def up(i,k):return i.resize((round(i.width*k),round(i.height*k)),0)
jet=polish([src('vk_jet1')],1.12,1.1);uav=polish([src('vk_uav1')],1.1,.25)
ship=polish([src('ship')],2.0,.3)
def fpv():
    """FPV-дрон: рама, четыре мотора, камера, антенна; винты мелькают в двух кадрах"""
    out=[]
    for k in(0,1):
        i=Image.new('RGBA',(58,26),(0,0,0,0));d=ImageDraw.Draw(i)
        for x in(4,40):
            for q,c in((0,(120,128,136,255)),):d.rectangle((x+5,8,x+8,13),fill=(70,76,84,255));d.rectangle((x+4,10,x+9,14),fill=(96,104,112,255))
            w=13 if k==0 else 7;d.line((x+6-w//1+(6 if k else 6)-6,6,x+6+w-1,6),fill=(196,206,214,255) if k==0 else (150,160,170,255))
        d.rectangle((8,14,49,16),fill=(52,58,66,255));d.rectangle((17,9,41,18),fill=(78,86,96,255));d.rectangle((19,10,36,12),fill=(112,122,134,255));d.rectangle((21,5,33,9),fill=(214,150,58,255));d.rectangle((21,5,33,6),fill=(240,186,96,255))
        d.rectangle((41,12,46,18),fill=(34,38,46,255));d.rectangle((45,14,46,16),fill=(120,200,230,255));d.line((14,12,9,3),fill=(40,44,52,255));d.rectangle((8,2,10,3),fill=(220,70,60,255));d.rectangle((13,17,15,22),fill=(52,58,66,255));d.rectangle((43,18,45,22),fill=(52,58,66,255));out.append(line(i))
    return trim(out)
fp=fpv()
def il76():
    """транспортный самолёт: рисуем крупно, уменьшаем — получается ровный пиксель"""
    K=6;w,h=176,60;i=Image.new('RGBA',(w*K,h*K),(0,0,0,0));d=ImageDraw.Draw(i);P=lambda p,c:d.polygon([(x*K,y*K) for x,y in p],fill=c)
    G,GL,GD,GX=(150,164,176,255),(190,203,213,255),(112,126,140,255),(84,96,110,255)
    P([(14,31),(4,6),(16,6),(38,27)],G);P([(4,6),(16,6),(18,9),(6,10)],GD);P([(-1,3),(26,3),(29,7),(2,7)],GL)
    P([(10,29),(40,25),(132,25),(150,28),(163,34),(166,38),(160,42),(140,45),(60,45),(34,38)],G)
    P([(40,25),(132,25),(150,28),(156,31),(40,30),(16,29)],GL);P([(34,38),(60,41),(150,41),(163,39),(160,42),(140,45),(60,45)],GD);P([(66,43),(112,43),(106,49),(74,49)],GD)
    P([(150,30),(158,33),(152,34),(147,33)],(44,62,84,255));P([(150,38),(163,38),(160,41),(152,41)],(52,70,92,255))
    P([(112,26),(94,26),(56,36),(48,41),(66,40),(104,33)],GX);P([(112,26),(94,26),(56,36),(50,40),(98,30)],(168,181,192,255))
    for x,y in((86,34),(70,38)):P([(x-4,y+1),(x+12,y),(x+14,y+2),(x+14,y+6),(x+11,y+8),(x-4,y+6)],GD);P([(x-4,y+1),(x+12,y),(x+14,y+2),(x-4,y+3)],GL);P([(x+12,y),(x+15,y+1),(x+15,y+7),(x+11,y+8)],(60,70,82,255))
    def star(cx,cy,r,c):P([(cx+math.sin(a*math.pi/5)*(r if a%2==0 else r*.42),cy-math.cos(a*math.pi/5)*(r if a%2==0 else r*.42)) for a in range(10)],c)
    star(16,16,5.4,(245,245,245,255));star(16,16,4,(214,40,44,255))
    for x in range(118,146,6):P([(x,31),(x+2,31),(x+2,33),(x,33)],(60,80,102,255))
    return trim([line(hard(i.resize((w,h),Image.BOX)))])
il=il76()
def sheet(L,name,col):
    w=max(sum(f.width for f in fs) for _,fs in L);h=sum(fs[0].height for _,fs in L);o=Image.new('RGBA',(w,h),(0,0,0,0));y=0
    for n,fs in L:
        for k,f in enumerate(fs):o.paste(f,(k*f.width,y))
        print(n,f'w:{fs[0].width},h:{fs[0].height},n:{len(fs)},y:{y}');y+=fs[0].height
    a=o.getchannel('A');q=o.convert('RGB').quantize(col,method=1,dither=0).convert('RGBA');q.putalpha(a);z=Image.new('RGBA',q.size,(0,0,0,0));z.paste(q,(0,0),a);save(z,name);return o
def save(i,name,keep=True):
    p=f'/tmp/{name}.webp';i.save(p,lossless=True,quality=100,method=6);b=open(p,'rb').read();f=f'{name}.{hashlib.sha1(b).hexdigest()[:6]}.webp'
    d=os.path.join(R,'img') if keep else f'{H}/out';os.makedirs(d,exist_ok=True)
    for x in glob.glob(f'{d}/{name}.*.webp'):os.remove(x)
    open(f'{d}/{f}','wb').write(b);print(f,i.size,len(b),'байт');return b
sheet([('tos',tos),('ars',ars),('tms',tms)],'px_rz',64);sheet([('jet',jet),('uav',uav),('il',il),('fpv',fp),('egg',ship)],'px_vks',64)
"""---------- облака и поле ----------"""
def cloud(w,h,seed):
    rnd=random.Random(seed);i=Image.new('RGBA',(w,h),(0,0,0,0));p=i.load();B=[]
    for k in range(int(w/9)):
        x=rnd.uniform(.1,.9)*w;m=1-abs(x/w-.5)*2;r=rnd.uniform(.22,.42)*h*(.45+.75*m);B.append((x,h-2-r*rnd.uniform(.5,1.0)-m*h*.18,r))
    for y in range(h):
        for x in range(w):
            if y>h-3 and not(w*.06+(h-y)*2<x<w*.94-(h-y)*2):continue
            v=max((1-math.hypot((x-a)/1.25,y-b)/r) for a,b,r in B)
            base=y>h*.66 and w*.05+(h-y)*1.5<x<w*.95-(h-y)*1.5
            if v<=0 and not base:continue
            up=max((1-math.hypot((x-a)/1.25,(y+4)-(b))/r*1.0) for a,b,r in B);t=y/h
            p[x,y]=(255,255,255,255) if (t<.5 or v>.42) and t<.72 else (226,238,248,255) if t<.86 else (196,216,236,255)
    return i
C=[cloud(92,30,5),cloud(64,20,11),cloud(120,36,23)];o=Image.new('RGBA',(120,86),(0,0,0,0));y=0
for c in C:o.paste(c,(0,y));print('облако',c.size,y);y+=c.height
cl=save(o,'px_cl',False)
def field(w=192,h=60):
    """полоса поля: дальний лес, луг полосами, дорога, трава; стык справа и слева совпадает"""
    rnd=random.Random(4);i=Image.new('RGBA',(w,h),(0,0,0,0));d=ImageDraw.Draw(i);p=i.load()
    def ridge(base,amp,c,cd,f):
        for x in range(w):
            t=x/w*2*math.pi;y=base-round(amp*(.5+.28*math.sin(f[0]*t+1)+.22*math.sin(f[1]*t+2)+.16*math.sin(f[2]*t)))
            d.line((x,y,x,h),fill=c);p[x,y]=cd
    ridge(12,8,(92,138,132,255),(116,160,150,255),(1,3,5));ridge(16,9,(58,104,78,255),(84,132,92,255),(2,7,19))
    for a,b,c in((16,22,(122,170,82,255)),(22,29,(108,156,72,255)),(29,32,(94,140,64,255)),(32,46,(150,134,96,255)),(46,60,(92,138,62,255))):d.rectangle((0,a,w,b-1),fill=c)
    d.line((0,32,w,32),fill=(118,104,74,255));d.line((0,45,w,45),fill=(122,108,78,255));d.line((0,46,w,46),fill=(70,110,50,255))
    for k in range(70):x,y=rnd.randrange(w-3),rnd.randrange(34,45);d.line((x,y,x+rnd.randrange(1,4),y),fill=rnd.choice([(166,150,112,255),(134,118,84,255)]))
    for k in range(60):x,y=rnd.randrange(w-3),rnd.randrange(17,31);d.line((x,y,x+rnd.randrange(1,3),y),fill=rnd.choice([(138,186,96,255),(100,148,66,255)]))
    for k in range(80):x,y=rnd.randrange(w),rnd.randrange(49,60);d.line((x,y-2,x,y),fill=rnd.choice([(116,166,78,255),(74,116,52,255),(130,180,88,255)]))
    for k in range(10):x,y=rnd.randrange(w),rnd.randrange(50,57);p[x,y-2]=rnd.choice([(250,226,110,255),(250,250,250,255),(236,120,110,255)])
    return i
fl=save(field(),'px_fl',False)
if __name__=='__main__':
    import re;cs=f'{R}/_src/css/24-vuc-blocks.css';s=open(cs).read()
    for k,b in(('--px-cl',cl),('--px-fl',fl)):s=re.sub(re.escape(k)+r':url\([^)]*\)',lambda m:f'{k}:url(data:image/webp;base64,{base64.b64encode(b).decode()})',s)
    open(cs,'w').write(s)
