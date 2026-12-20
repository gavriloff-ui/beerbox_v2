"""Generate nominal 1:1 laser paths in mm. Python 3, no dependencies."""
from pathlib import Path
from math import cos, sin, tau

OUT=Path(__file__).parent/'laser'
OUT.mkdir(exist_ok=True)
def rect(x,y,w,h):
    return [(x,y),(x+w,y),(x+w,y+h),(x,y+h)]
def tabbed(n):
    points=[]
    for j in range(n):
        x=28+106*j
        points.extend([(x,6),(x,0),(x+56,0),(x+56,6)])
    return points
def floor():
    return ([(6,6)]+tabbed(4)+[(424,6)]+[(430-y,x) for x,y in tabbed(3)]+
            [(424,318)]+[(430-x,324-y) for x,y in tabbed(4)]+
            [(6,318)]+[(y,324-x) for x,y in tabbed(3)])
def vents(y):
    # Same 40 vertices as motif(3) in stack.html, in part coordinates.
    grains=[]
    for center in (56,162,268,374):
        for sign in (-1,1):
            angle=sign*.59
            for offset in (-22,0,22):
                vertices=[]
                for i in range(40):
                    u,v=10*cos(tau*i/40),3.8*sin(tau*i/40)
                    vertices.append((center+offset+u*cos(angle)-v*sin(angle),
                                     y+sign*12+u*sin(angle)+v*cos(angle)))
                grains.append(tuple(vertices))
    return grains
def wall(end):
    w,n,step=(324,3,37) if end else (430,4,49)
    side=[(6*((k+end)%2),25*(k+d)) for k in range(15) for d in (0,1)]
    poly=[(w-x,y) for x,y in side]+[(w-step,375)]+[(w-step,394),(step,394),(step,375)]+side[::-1]
    holes=[rect(28+106*j,12,56,12) for j in range(n)]
    holes.extend(rect(j*106,z,6,30) for j in range(1,n) for z in (49,134))
    holes+= [(162,340)] if end else vents(84)+vents(329)
    return poly,holes
def divider(long):
    w=430 if long else 324
    edge=[(6,0),(6,25),(0,25),(0,55),(6,55),(6,110),(0,110),(0,140),(6,140),(6,165)]
    slots=[p for j in range(1,4 if long else 3) for p in [(106*j,0),(106*j,82.5),(106*j+6,82.5),(106*j+6,0)]]
    return (edge[::-1]+([] if long else slots)+[(w-x,y) for x,y in edge]+
            ([(w-x,165-y) for x,y in slots] if long else []),vents(60) if long else [])
parts=dict(A=wall(False),B=wall(True),C=(floor(),[]),D=divider(True),E=divider(False),
           F=(rect(0,0,418,30),[]),G=(rect(0,0,252,30),[]),
           H=(rect(0,0,168,84),[(84,42)]),J=(rect(0,0,48,36),[]))
layout=[('A',10,10,0),('A',445,10,0),('B',880,10,0),
        ('C',10,409,0),('C',445,409,0),('B',880,409,0),
        ('D',1209,10,1),('D',1209,445,1),
        ('F',10,738,0),('G',433,738,0),
        ('H',1209,880,0),('H',1379,438,1)]
layout += [('E',10+i*329,808,0) for i in range(3)]
layout += [('F',1379+i*35,10,1) for i in range(3)]
layout += [('G',10+i*257,773,0) for i in range(3)]
layout += [('J',1379+i%2*53,611+i//2*41,0) for i in range(12)]
def check(poly):
    # Reject zero length, redundant corners and self-intersections.
    segments=list(zip(poly,poly[1:]+poly[:1]))
    for i,((x,y),(u,v)) in enumerate(segments):
        assert (x==u) != (y==v)
        assert (segments[i-1][0][0]==x)!=(x==u), (i,poly)
        for j,((a,b),(c,d)) in enumerate(segments[:i]):
            if i-j in (1,len(poly)-1):continue
            assert max(x,u)<min(a,c) or min(x,u)>max(a,c) or max(y,v)<min(b,d) or min(y,v)>max(b,d)
def render(name,W,H,items):
    boxes=[]; inside=[]; outside=[]; labels=[]
    for code,X,Y,rot in items:
        poly,holes=parts[code]
        w,h=map(max,zip(*poly))
        dx,dy=(h,w) if rot else (w,h)
        assert X>=10 and Y>=10 and X+dx<=W-10 and Y+dy<=H-10
        for a,b,c,d in boxes:assert X>=c+5 or Y>=d+5 or X+dx+5<=a or Y+dy+5<=b
        boxes.append((X,Y,X+dx,Y+dy))
        def point(x,y):return (X+y,Y+x) if rot else (X+x,Y+h-y)
        def path(p):
            check(p)
            return ('poly',[point(x,y) for x,y in p])
        outside.append(path(poly))
        for hole in holes:
            if isinstance(hole,list):inside.append(path(hole))
            elif len(hole)==40:
                pts=[tuple(round(q,4) for q in point(x,y)) for x,y in hole]
                assert len(set(pts))==40
                inside.append(('grain',pts))
            elif len(hole)==3:inside.append(('circle',(*point(*hole[:2]),hole[2])))
            else:inside.append(('grip',(*point(*hole[:2]),rot,*(hole[2:] or (42,18)))))
        labels.append(f'<text x="{X+dx/2}" y="{Y+dy/2+5}">{code}</text>')
    svg=[];dxf=[]
    def pair(k,v):dxf.extend([str(k),str(v)])
    def xy(x,y):pair(10,x);pair(20,round(H-y,4))
    pair(0,'SECTION');pair(2,'HEADER');pair(9,'$ACADVER');pair(1,'AC1015')
    pair(9,'$INSUNITS');pair(70,4);pair(0,'ENDSEC');pair(0,'SECTION');pair(2,'ENTITIES')
    for kind,data in inside+outside:
        if kind=='circle':
            x,y,r=data
            svg.append(f'<circle cx="{x}" cy="{y}" r="{r}"/>')
            pair(0,'CIRCLE');pair(100,'AcDbEntity');pair(8,0);pair(100,'AcDbCircle');xy(x,y);pair(40,r)
            continue
        if kind=='grip':
            x,y,rot,half,radius=data
            pts=[(x-v,y+u) if rot else (x+u,y+v) for u,v in rect(-half,-radius,2*half,2*radius)]
        else:pts=data
        commands=[]
        pair(0,'LWPOLYLINE');pair(100,'AcDbEntity');pair(8,0);pair(100,'AcDbPolyline');pair(90,len(pts));pair(70,1)
        for i,(x,y) in enumerate(pts):
            op='M' if i==0 else (f'A{radius} {radius} 0 0 1 ' if kind=='grip' and i==2 else 'L')
            commands.append(f'{op}{x} {y}')
            xy(x,y)
            if kind=='grip' and i in (1,3):pair(42,-1)
        if kind=='grip':commands.append(f'A{radius} {radius} 0 0 1 %s %s'%pts[0])
        svg.append('<path d="'+' '.join(commands)+' Z"/>')
    pair(0,'ENDSEC');pair(0,'EOF')
    head=f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}mm" height="{H}mm" viewBox="0 0 {W} {H}">'
    paths='\n'.join(svg)
    (OUT/(name+'.svg')).write_text(head+'<g fill="none" stroke="#ff0000" stroke-width="0.1">'+paths+'</g></svg>',encoding='ascii')
    (OUT/(name+'.dxf')).write_text('\n'.join(dxf)+'\n',encoding='ascii')
    print(name,len(items),len(inside),len(outside))
    return head.replace(f'width="{W}mm" height="{H}mm"','width="100%"')+f'<rect width="{W}" height="{H}" fill="#f3e5cd"/><g fill="none" stroke="#164f48" stroke-width="1.5">'+paths+'</g><g font-size="16" text-anchor="middle" fill="#943f19" font-weight="bold">'+''.join(labels)+'</g></svg>'
sheet=render('beerbox12-1500x1000',1500,1000,layout)

# Fit samples. Keep separate so a test can precede the production job.
holes=[rect(12+24*i-(base+i/10)/2,y,base+i/10,32) for base,y in ((5.6,48),(11.6,8)) for i in range(7)]
parts['T']=(rect(0,0,168,88),holes)
parts['K']=(rect(0,0,50,30),[])
test=render('fit-test',188,143,[('T',10,10,0)]+[('K',10+i*59,103,0) for i in range(3)])
legend=['Длинная стенка','Торец','Дно, склеить оба слоя','Продольная перегородка','Поперечная перегородка','Длинная планка рамки','Короткая планка рамки','Накладка ручки','Слой ножки, по три на угол']
rows=''
for k,title in zip('ABCDEFGHJ',legend):
    w,h=map(max,zip(*parts[k][0]))
    rows+=f'<tr><td>{k}<td>{title}<td>{w} × {h}<td>{sum(i[0]==k for i in layout)}'
page=f"""<!doctype html><meta charset="utf-8"><title>Раскрой · Beerbox 12</title>
<style>body{{max-width:1080px;margin:3% auto;padding:0 16px;color:#183e39;font:16px/1.5 system-ui}}h1,h2{{line-height:1.15}}table{{border-collapse:collapse;width:100%}}td,th{{padding:5px;text-align:left;border-bottom:1px solid #ddd}}section{{display:grid;grid-template-columns:1fr 1fr;gap:24px}}a{{color:#126454}}@media(max-width:750px){{section{{display:block}}}}</style>
<h1>Раскрой одного ящика · 12 × 1 л · «Колос» · v0.4.0</h1>
<p>Фанера 6 мм · Лист 1500 × 1000 мм · 33 детали · 144 зерна · Все размеры в мм</p>
<p>Карта для просмотра. Для резки выберите один файл —
<a href="beerbox12-1500x1000.svg" download>SVG</a> или <a href="beerbox12-1500x1000.dxf" download>DXF</a>. Контуры номинальные, без компенсации реза, рамки и подписей.</p>
{sheet}
<section><div><h2>Комплект деталей</h2><table><tr><th>Код<th>Деталь<th>Габарит<th>Шт.{rows}</table>
<p>Расстояние между габаритами от 5 мм, поля от 10 мм. Детали D, три F и одна H повёрнуты на 90°. Проверьте направление наружного шпона. Карта соответствует бутылке 94 × 350 мм. Изменения в калькуляторе сюда не переносятся.</p>
</div><div><h2>Пробник · 188 × 143 мм</h2>
<a href="fit-test.svg" download>SVG</a> · <a href="fit-test.dxf" download>DXF</a>
{test}
<p>Верхний ряд слева направо — 5,6 / 5,7 / 5,8 / 5,9 / 6,0 / 6,1 / 6,2. Нижний — 11,6 / 11,7 / 11,8 / 11,9 / 12,0 / 12,1 / 12,2. Метки T и K только на карте.</p></div></section>
<h2>Перед раскроем</h2>
<ol><li>Проверьте фактическую толщину и рабочее поле. Импортируйте в миллиметрах, 1:1, без подгонки. Габарит контуров основного файла 1469 × 963 мм, лист не обведён. На карте начало габарита находится в 10 мм от левого и верхнего краёв.</li>
<li>Вырежьте пробник отдельно, без компенсации. На этой карте его можно разместить в свободном месте с началом поля пробника в 1000 мм от левого и 820 мм от верхнего края. Сохраните привязку листа. Размер детали K — 50 × 30 мм. Разность 50 мм и измеренной длины даёт оценку полной ширины реза.</li>
<li>Вставьте короткую сторону K ребром в верхний ряд. Для нижнего ряда склейте две другие K и дождитесь отверждения. Выберите посадку рукой без люфта и расклинивания. Для номинала сравните пазы 6,0 и 12,0 с образцами.</li>
<li>Если материал соответствует номиналу, для получения заданных размеров сместите траекторию в отход на половину ширины реза. Если программа запрашивает полную ширину реза, укажите её целиком. Не применяйте компенсацию дважды. Повторите пробу с рабочими настройками. При отличии толщины скорректируйте пазы и шипы до раскроя, не масштабируйте весь файл.</li>
<li>Проверьте в программе станка порядок обработки — сначала внутренние контуры, затем внешние. Перед склейкой соберите ящик насухо. Нагрузочная способность не испытана.</li></ol>"""
(OUT/'map.html').write_text(page,encoding='utf-8')
import xml.etree.ElementTree as ET
for name,count in [('beerbox12-1500x1000',215),('fit-test',18)]:
    svg=list(ET.parse(OUT/(name+'.svg')).getroot()[0])
    data=(OUT/(name+'.dxf')).read_text().splitlines()
    assert len(svg)==count==data.count('LWPOLYLINE')+data.count('CIRCLE')
    assert len({ET.tostring(e).strip() for e in svg})==count
    assert data.count('CIRCLE')==0
    assert sum(e.get('d','').count('L')==39 for e in svg)==(144 if count==215 else 0)
    assert sum(e.get('d','').count('A18') for e in svg)==(8 if count==215 else 0)
assert len(layout)==33
def area(p):
    return abs(sum(x*v-u*y for (x,y),(u,v) in zip(p,p[1:]+p[:1])))/2
for k,expected in dict(A=430*394-2*49*19-14*6*25,B=324*394-2*37*19-16*6*25,C=418*312+14*56*6,D=418*165+4*6*30-3*6*82.5,E=312*165+4*6*30-2*6*82.5).items():
    assert area(parts[k][0])==expected,k
print('Geometry and file counts OK')
# Front elevation for the README, separate from the machine files.
front=['<svg xmlns="http://www.w3.org/2000/svg" width="480" height="456" viewBox="-25 -22 480 456"><rect x="-25" y="-22" width="480" height="456" fill="#f5f2ea"/><g stroke="#90613b" stroke-width=".75" fill="#c89056">']
for x in [0,382]:
    for k in range(3):
        front.append(f'<rect x="{x}" y="{394+k*6}" width="48" height="6"/>')
for x in [0,424]:
    front.append(f'<rect x="{x}" y="19" width="6" height="375"/>')
for x in [-6,430]:
    front.append(f'<rect x="{x}" y="12" width="6" height="84"/>')
def face(p,color):
    points=' '.join(f'{x},{394-y}' for x,y in p)
    front.append(f'<polygon points="{points}" fill="{color}"/>')
face(parts['A'][0],'#edc48b')
for h in parts['A'][1]:
    if isinstance(h,list):face(h,'#cc9b65')
    else:face([(round(x,3),round(y,3)) for x,y in h],'#392c23')
(OUT.parent/'front.svg').write_text(''.join(front)+'</g></svg>',encoding='ascii')
