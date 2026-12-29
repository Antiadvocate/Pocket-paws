"""Turn the four source sheets in art/ into the game's sprite sheet.

Each cat is lifted off its magenta background and redrawn on one shared pixel
grid and palette, so every card has the same crisp, chunky look.
Only needed when the art changes. Requires Pillow, NumPy and SciPy.
"""
import numpy as np
from PIL import Image
from scipy import ndimage as nd

GRID,SCALE=84,4            # art pixels per cat, and screen pixels per art pixel
cats=[]
for sheet in range(1,5):
 art=np.asarray(Image.open(f'art/cats-{sheet}.webp').convert('RGB')).astype(int)
 r,g,b=art[...,0],art[...,1],art[...,2]
 solid=~((r-g>70)&(b-g>70)&(abs(r-b)<90)&(np.minimum(r,b)>130))
 cell=art.shape[0]/3
 parts,n=nd.label(nd.binary_dilation(solid,iterations=5))
 middles=nd.center_of_mass(solid,parts,range(1,n+1))
 home=[int(min(2,y//cell)*3+min(2,x//cell)) if s>60 else -1
  for (y,x),s in zip(middles,nd.sum(solid,parts,range(1,n+1)))]
 for k in range(9):
  mask=solid&np.isin(parts,[i+1 for i,h in enumerate(home) if h==k])
  ys,xs=np.where(mask)
  y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
  shape=mask[y0:y1,x0:x1,None].astype(float)
  size=max(y1-y0,x1-x0);w,h=max(1,round((x1-x0)/size*GRID)),max(1,round((y1-y0)/size*GRID))
  small=lambda a:np.asarray(Image.fromarray(a.astype(np.float32)).resize((w,h),Image.BOX))
  cover=small(shape[...,0])
  colour=np.dstack([small(art[y0:y1,x0:x1,c]*shape[...,0]) for c in range(3)])/np.maximum(cover,1e-3)[...,None]
  tile=np.zeros((GRID+4,GRID+4,4),np.uint8)
  top,left=2+GRID-h,2+(GRID-w)//2
  # Short sprites sit a little above the bottom so they look centred.
  top-=(GRID-h)//2
  tile[top:top+h,left:left+w,:3]=np.clip(colour,0,255);tile[top:top+h,left:left+w,3]=(cover>.5)*255
  cats.append(tile)
side=GRID+4
board=np.zeros((side*6,side*6,4),np.uint8)
for i,tile in enumerate(cats):
 board[i//6*side:(i//6+1)*side,i%6*side:(i%6+1)*side]=tile
opaque=board[...,3]>0
flat=Image.fromarray(board[opaque][None,:,:3])
palette=flat.quantize(56,method=Image.MEDIANCUT,kmeans=4)
board[opaque,:3]=np.asarray(palette.convert('RGB'))[0]
Image.fromarray(board).resize((side*6*SCALE,)*2,Image.NEAREST).save('public/friends.webp',lossless=True,method=6)
