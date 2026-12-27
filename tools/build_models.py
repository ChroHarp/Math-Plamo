"""Rebuild lecture constructions and the file:// bundle with Python's standard library."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
from xml.etree import ElementTree as ET
from base64 import b64encode
import json
import re

root = Path(__file__).resolve().parents[1] / 'models'
blue, orange, green, grey = (17,92,196), (216,83,18), (0,120,96), (130,143,155)

def start(is3d=False):
    global template, header, parts, spatial
    spatial = is3d
    template = root / ('saddle.ggb' if spatial else 'G1-circle.ggb')
    with ZipFile(template) as src:
        header = src.read('geogebra.xml').decode().split('<construction ')[0]
    header = re.sub(r' id="[a-f0-9-]{36}"', '', header)
    header = header.replace('zZero="-1.5" scale="76"', 'zZero="0" scale="62"')
    header = header.replace('xZero="357" yZero="383" scale="270" yscale="270"', 'xZero="400" yZero="370" scale="147" yscale="147"')
    header = header.replace('id="2" visible="true"', 'id="2" visible="false"')
    parts = ['<construction title="" author="" date="">']

def number(name,val,lo,hi,y,inc=.01):
    parts.append(f'''<element type="numeric" label="{name}">
    <value val="{val}"/><slider min="{lo}" max="{hi}" absoluteScreenLocation="true" width="170" x="24" y="{y}" fixed="true" horizontal="true" showAlgebra="true"/>
    <lineStyle thickness="6" type="0" typeHidden="1"/><show object="true" label="true"/>
    <objColor r="20" g="30" b="41" alpha="0.1"/><layer val="2"/><labelMode val="1"/>
    <animation step="{inc}" speed="1" type="0" playing="false"/></element>''')

def style(name,kind,color,w,condition=''):
    rgb = '<objColor r="%s" g="%s" b="%s" alpha="0"/>' % color
    cond = f'<condition showObject="{condition}"/>' if condition else ''
    point = kind=='point'
    ev = ' ev="4"' if spatial else ''
    extra = '<pointSize val="6"/>' if point else f'<lineStyle thickness="{w}" type="0" typeHidden="1"/>'
    parts.append(f'<element type="{kind}{"3d" if spatial else ""}" label="{name}"><show object="true" label="{str(point).lower()}"{ev}/>{cond}{rgb}<layer val="0"/><labelMode val="0"/>{extra}</element>')

def curve(name,coords,color,w=3,var='x',lo='0',hi='2*pi',condition=''):
    args = [*coords,var,lo,hi]
    inputs = ' '.join(f'a{i}="{v}"' for i,v in enumerate(args))
    parts.append(f'<command name="CurveCartesian"><input {inputs}/><output a0="{name}"/></command>')
    style(name,'curvecartesian',color,w,condition)

def point(name,coords,color):
    parts.append(f'<expression label="{name}" exp="({",".join(coords)})" type="point"/>')
    style(name,'point',color,5)

def finish(name):
    xml=header+'\n'.join(parts)+'</construction></geogebra>'
    ET.fromstring(xml)
    with ZipFile(template) as src, ZipFile(root/(name+'.ggb'),'w',ZIP_DEFLATED) as dst:
        for f in src.namelist():
            if f.startswith('geogebra_defaults'):
                dst.writestr(f,src.read(f))
        dst.writestr('geogebra.xml',xml)

start(True)
number('w',-2,-2,2,46)
number('m',1,1,2,94,1)
for j,color in enumerate([blue,orange]):
    def line(c,t):
        u,v=(t,c) if j else (c,t)
        return [f'(({u})+({v}))/2', f'(({u})-({v}))/2', f'({u})*({v})']
    cond = 'm ≥ 2' if j else ''
    for i in range(41):
        x=round(i/10-2,1)
        curve(f'g_{{{j*41+i}}}',line(str(x),'t'),color,1,'t','-2','2',f'w ≥ {x}'+(' ∧ m ≥ 2' if j else ''))
    curve(['a','b'][j],line('w','t'),color,6,'t','-2','2',cond)
    point(['A','B'][j],line('w','-2'),color)
    if cond:
        parts[-1]=parts[-1].replace('<objColor','<condition showObject="m ≥ 2"/><objColor')
finish('ruled')

start()
for i,(name,val) in enumerate([('a',1.4),('b',1),('k',1),('h',1),('t',1)]):
    number(name,val,1 if i in (2,3) else 0,[2,2,9,9,'2*pi'][i],36+42*i,1 if i in (2,3) else .01)
def wave(t):
    return [f'a*cos(k*{t})',f'b*sin(h*{t})']
curve('c',wave('u'),blue,4,'u')
point('P',wave('t'),orange)
finish('wave')

for bead in (False,True):
    start()
    number('k',2,-7,7,40,.01)
    number('t',.72,0,'10*pi',90)
    number('s' if bead else 'a',.5,-1,2,140,.001)
    def position(t,weight):
        return [f'({weight})*{fn}({t})+'+('s' if bead else 'a')+f'*{fn}(k*({t}))' for fn in ('cos','sin')]
    weight='1-s' if bead else '1'
    curve('c',['cos(u)','sin(u)'],grey,2,'u')
    curve('d',position('u',weight),green,4,'u','0','2*pi' if bead else 't')
    point('A',['cos(t)','sin(t)'],blue)
    point('B',[f'{fn}(k*t)' for fn in ('cos','sin')] if bead else ['0','0'],orange)
    point('P',position('t',weight),green)
    curve('f',[f'(1-u)*{fn}(t)+u*{fn}(k*t)' if bead else f'u*{fn}(t)' for fn in ('cos','sin')],blue,4,'u','-1' if bead else '0','2' if bead else '1')
    if not bead:
        curve('g',[f'{fn}(t)+u*a*{fn}(k*t)' for fn in ('cos','sin')],orange,4,'u','0','1')
    finish('bead' if bead else 'rotor')

models={}
for f in sorted(root.glob('*.ggb')):
    with ZipFile(f) as z:
        assert z.testzip() is None
        ET.fromstring(z.read('geogebra.xml'))
    if f.stem not in {'G1-circle','hat','saber','jet','purple'}:
        models[f.stem]=b64encode(f.read_bytes()).decode()
(root/'originals.js').write_text('const originals='+json.dumps(models)+';\n',encoding='ascii')
