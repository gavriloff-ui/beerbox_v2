"""Generate offline outlines with fontTools. See DejaVu-LICENSE.txt."""
import json
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen

font = TTFont('/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf')
glyphs = font.getGlyphSet()
out = {}
for code, name in font.getBestCmap().items():
    if 32 <= code <= 126 or 0x400 <= code <= 0x45f or chr(code) in '«»—–№’“”„…·×°Ёё':
        pen = SVGPathPen(glyphs)
        glyphs[name].draw(pen)
        out[chr(code)] = [glyphs[name].width, pen.getCommands()]
Path(__file__).with_suffix('.js').write_text('const engravingGlyphs='+json.dumps(out,ensure_ascii=False)+'\n')
