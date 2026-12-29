"""Cut the cats out of art/friends.png so they can sit on coloured cards.

Only needed when the art changes. Requires Pillow, NumPy and SciPy.
"""
import numpy as np
from PIL import Image
from scipy import ndimage as nd

SIDE,CELL,PAD=6,216,5
rgb=np.asarray(Image.open('art/friends.png').convert('RGB')).astype(float)
size=rgb.shape[0]/SIDE
# Paper is the near-white area connected to the edge of a cell. Whites inside
# an outline, such as faces and paws, stay solid.
near=rgb.min(axis=2)>=244
labels,_=nd.label(near)
edges=set()
for i in range(SIDE+1):
 at=min(rgb.shape[0]-1,round(i*size))
 for off in (-3,-2,-1,0,1,2,3):
  n=min(rgb.shape[0]-1,max(0,at+off))
  edges|=set(np.unique(labels[n]))|set(np.unique(labels[:,n]))
paper=np.isin(labels,list(edges-{0}))
# Enclosed gaps of pure paper, like the one between a tail and a body, are left
# alone: they read as white fur or highlights on the cards.
rim=nd.binary_dilation(paper,iterations=2)&~paper
alpha=np.ones(rgb.shape[:2]);alpha[paper]=0
soft=np.clip((255-rgb.min(axis=2))/255*1.6,0,1)
alpha[rim]=soft[rim]
a=np.maximum(alpha,1e-3)[...,None]
colour=np.clip((rgb-255*(1-a))/a,0,255)
rgba=np.dstack([np.where((alpha>0)[...,None],colour,0),alpha*255]).astype(np.uint8)
# Give each stray mark to the cell that holds its middle, so nothing is clipped
# or shows up on the neighbouring card.
parts,n=nd.label(alpha>.08,structure=np.ones((3,3)))
sheet=Image.new('RGBA',(CELL*SIDE,)*2)
cells=[[] for _ in range(SIDE*SIDE)]
boxes=nd.find_objects(parts)
areas=nd.sum(alpha>.08,parts,range(1,n+1))
for i,(ys,xs) in enumerate(boxes):
 if areas[i]<12:continue
 cy,cx=(ys.start+ys.stop)/2,(xs.start+xs.stop)/2
 # Neighbours that touch come out as one wide part, so split those on the grid.
 if ys.stop-ys.start>size*1.12 or xs.stop-xs.start>size*1.12:
  for r in range(int(ys.start//size),int((ys.stop-1)//size)+1):
   for c in range(int(xs.start//size),int((xs.stop-1)//size)+1):
    cells[min(5,r)*SIDE+min(5,c)].append((i+1,(r,c)))
 else:cells[min(5,int(cy//size))*SIDE+min(5,int(cx//size))].append((i+1,None))
for k,owned in enumerate(cells):
 mask=np.zeros(parts.shape,bool)
 for label,split in owned:
  part=parts==label
  if split:
   r,c=split;box=np.zeros_like(part)
   box[round(r*size):round((r+1)*size),round(c*size):round((c+1)*size)]=True
   part&=box
  mask|=part
 ys,xs=np.where(mask)
 y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
 cat=rgba[y0:y1,x0:x1].copy();cat[~mask[y0:y1,x0:x1]]=0
 im=Image.fromarray(cat);room=CELL-2*PAD
 scale=min(room/im.width,room/im.height,1.12)
 im=im.resize((round(im.width*scale),round(im.height*scale)),Image.LANCZOS)
 sheet.alpha_composite(im,((k%SIDE)*CELL+(CELL-im.width)//2,(k//SIDE)*CELL+(CELL-im.height)//2))
sheet.save('public/friends.webp',quality=90,method=6)
