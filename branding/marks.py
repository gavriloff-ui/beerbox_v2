"""Rebuild the three outlined marks with fontTools and DejaVu fonts."""
from pathlib import Path
import json
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

root=Path(__file__).parent

def line(text,font,spacing,width,center,baseline,height):
    f=TTFont('/usr/share/fonts/truetype/dejavu/DejaVu'+font+'.ttf')
    glyphs=f.getGlyphSet()
    letters=[glyphs[f.getBestCmap()[ord(ch)]] for ch in text]
    scale=width/(sum(g.width for g in letters)+spacing*(len(letters)-1))
    x=center-width/2
    pen=SVGPathPen(glyphs,ntos=lambda v:str(round(v,2)))
    for g in letters:
        g.draw(TransformPen(pen,(scale,0,0,-height/1493,x,baseline)))
        x+=(g.width+spacing)*scale
    return pen.getCommands()

domain=line('pozamyslu.ru','SansMono',225,495,500,237,45)
marks=[]
for i,(font,label) in enumerate([('Sans-ExtraLight','Размерная линия'),('Serif','Классика'),('SansCondensed-Oblique','Чертёж')],1):
    if i==3:
        # Registration mark with four short ticks.
        symbol='M60 38a32 32 0 1 1 0 64a32 32 0 1 1 0 -64z M60 43a27 27 0 1 0 0 54a27 27 0 1 0 0 -54z M8 68h36v4H8z M76 68h36v4H76z M58 18h4v36h-4z M58 86h4v36h-4z'
        word=line('ПО ЗАМЫСЛУ',font,285,842,565,124,104)
    elif i==2:
        symbol=''
        word=line('По замыслу',font,55,900,500,121,99)
    else:
        symbol='M150 26h700v4H150z M137 46l24 -36h6l-24 36z M833 46l24 -36h6l-24 36z'
        word=line('ПО ЗАМЫСЛУ',font,520,976,500,153,76)
    paths=[s for s in [symbol,word,domain] if s]
    marks.append(dict(name=label,paths=paths))
    svg='<svg xmlns="http://www.w3.org/2000/svg" width="150mm" height="40.5mm" viewBox="0 0 1000 270">\n'
    svg+=''.join(f'<path d="{s}"/>\n' for s in paths)
    (root/f'pozamyslu-0{i}.svg').write_text(svg+'</svg>\n')
(root/'marks.js').write_text('const wordmarks='+json.dumps(marks,ensure_ascii=False)+'\n')
