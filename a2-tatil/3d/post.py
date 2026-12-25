import json,numpy as np,cv2,re
from PIL import Image
P=json.load(open('pos.json'));O='/home/claude/plat/site/img/'
on=cv2.imread('f_on.png');off=cv2.imread('f_off.png')
f=on.astype(np.float32)/255;g=np.clip((f.min(2)*.4+f.max(2)*.6-.72)/.28,0,1)[...,None]*f
h,w=f.shape[:2];sky=np.ones((h,w,1),np.float32);sky[int(h*.74):]=0;sky=cv2.GaussianBlur(sky,(0,0),30)[...,None]
b=sum(cv2.resize(cv2.GaussianBlur(cv2.resize(g,(w//4,h//4),interpolation=cv2.INTER_AREA),(0,0),s),(w,h))*k for s,k in((2.2,.5),(6,.42),(16,.35)))
b*=np.array([.62,.86,1.12],np.float32)*sky           # iliq şu'la (BGR)
on=(np.clip(1-(1-f)*(1-np.clip(b,0,1)),0,1)*255).astype(np.uint8)
sv=lambda n,im,q:Image.fromarray(im[...,::-1] if im.ndim==3 else im).save(O+n,quality=q,method=6)
sv('on.webp',on,84);sv('off.webp',off,84)
d=cv2.imread('f_depth.png',0);d=cv2.dilate(d,np.ones((9,9)));d=cv2.GaussianBlur(cv2.resize(d,(500,700),interpolation=cv2.INTER_AREA),(0,0),4);sv('depth.webp',cv2.merge([d,d,d]),90);print('depth',d.min(),d.max(),np.median(d))
im=Image.open('star1.png').convert('RGBA');a=np.array(im).astype(np.float32);a[...,:3]=np.clip(((a[...,:3]/255)**.8)*np.array([1.32,1.1,.72])*255,0,255);Image.fromarray(a.astype(np.uint8)).save(O+'star1.webp',quality=90)
Image.open('star0.png').convert('RGBA').save(O+'star0.webp',quality=88)
Image.open('/home/claude/soz-qutisi/icon-512.png').convert('RGB').resize((168,168),Image.LANCZOS).save(O+'logo.webp',quality=88)
B=[[x,y,round(min(1,(17-(z-.18))/7.4),3)] for x,y,z in P['balls']]
p='/home/claude/plat/site/scene.js';s=open(p).read()
s=re.sub(r'const B = .*?, RATIO',f"const B = {json.dumps(B)}, R = {P['r']}, STAR = {json.dumps(P['star'][:2])}, RATIO",s,count=1);open(p,'w').write(s)
