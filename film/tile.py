# contact sheet: tile.py out.jpg columns width files...
import sys
from PIL import Image
o,c,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); I=[Image.open(f).convert('RGB') for f in sys.argv[4:]]; h=round(w*I[0].height/I[0].width); S=Image.new('RGB',(c*w+(c-1)*4,((len(I)+c-1)//c)*(h+4)-4),(90,90,90))
for k,i in enumerate(I): S.paste(i.resize((w,h),Image.LANCZOS),((k%c)*(w+4),(k//c)*(h+4)))
S.save(o,quality=90)
