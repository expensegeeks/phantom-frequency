from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
codes={
'A':'0e11111f111111','B':'1e11111e11111e','C':'0f10101010100f','D':'1e11111111111e','E':'1f10101e10101f','F':'1f10101e101010','G':'0f10101711110f','H':'1111111f111111','I':'0e04040404040e','J':'0702020212120c','K':'11121418141211','L':'1010101010101f','M':'111b1515111111','N':'11191513111111','O':'0e11111111110e','P':'1e11111e101010','Q':'0e11111115120d','R':'1e11111e141211','S':'0f10100e01011e','T':'1f040404040404','U':'1111111111110e','V':'11111111110a04','W':'1111111515150a','X':'11110a040a1111','Y':'11110a04040404','Z':'1f01020408101f',
'0':'0e11131519110e','1':'040c040404040e','2':'1e01010e10101f','3':'1e01010e01011e','4':'02060a121f0202','5':'1f10101e01011e','6':'0e10101e11110e','7':'1f010204080808','8':'0e11110e11110e','9':'0e11110f01010e','!':'04040404040004','?':'0e110102040004','/':'01010204081010','-':'0000000e000000','+':'0004041f040400',':':'00040000040000','.':'00000000000004',"'":'04040000000000',' ':'','%':'19190204081313',',':'00000000000408'}
f=FontBuilder(1000,isTTF=True)
cmap={ord(c):'u%d'%ord(c) for c in codes}
names=['.notdef',*cmap.values()]
f.setupGlyphOrder(names);f.setupCharacterMap(cmap)
glyphs={'.notdef':TTGlyphPen(None).glyph()}; widths={'.notdef':(700,0)}
for c,h in codes.items():
 p=TTGlyphPen(None); name=cmap[ord(c)]
 arr=[(x,6-y) for y,r in enumerate(bytes.fromhex(h)) for x in range(5) if r&(16>>x)]
 left=min((x for x,y in arr),default=0); right=max((x for x,y in arr),default=2)
 for x,y in arr:
  X=(x-left)*100;Y=y*100
  p.moveTo((X,Y)); p.lineTo((X,Y+128));p.lineTo((X+128,Y+128));p.lineTo((X+128,Y));p.closePath()
 glyphs[name]=p.glyph();widths[name]=((right-left+2)*100+48,0)
f.setupGlyf(glyphs);f.setupHorizontalMetrics(widths);f.setupHorizontalHeader(ascent=870,descent=-130);f.setupNameTable(dict(familyName='Radio Pixel',styleName='Regular'));f.setupOS2(sTypoAscender=870,sTypoDescender=-130,usWinAscent=870,usWinDescent=130);f.setupPost();f.save('dist/radio.ttf')
