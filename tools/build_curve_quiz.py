"""Draw the 35A/35B teaching curves from their mathematical expressions, without screenshots.

Sources:
https://mathworld.wolfram.com/BatmanCurve.html (equations 1–6)
https://www.desmos.com/calculator/wj7ckxwoan (109 plotted expressions)
"""
from math import sqrt
from pathlib import Path
import re
import html

ROOT = Path(__file__).resolve().parent.parent / "assets"

# Each record stores the dependent variable and original function, followed
# by the direction and bounds from the Desmos domain restrictions.
IRON = """
y=.25(x-8.3)^2+4;x;7.1;9.49
y=-3.8x+31.2;y;4.38;7.4
y=-.05(x-8)^2+7.09;x;6.4;9.45
y=.056(x-8.2)^2+.7;x;4.25;12
y=-.075(x-7)^2+9.1;x;2.5;11.3
x=.066(y-3.6)^2+1.48;y;3.1;7.6
y=-.22(x-5.7)^2+8.03;x;3;5.9
y=-.5x+3.85;x;1.4;1.7
y=.055(x-8.2)^2+.4;x;4.2;12.1
y=-1x-4.05;y;-6.7;-5.7
y=4x-12;y;-5.8;-2.7
y=-1.2x-1.9;y;-5.9;-4.2
y=-6x+11.5;y;-4.8;-1.3
y=-.95x-2.3;y;-7.8;-4.8
y=.005(x-8.1)^2-7.8;x;5.8;10
y=15x-165;y;-8;-6.8
y=1.8x-25.8;y;-7.8;-5.6
y=x-18.2;y;-8.3;-7.7
y=.8x-12.6;y;-7.6;-7
x=11.25;y;-5.8;-4.6
y=-7;x;7;9.38
x=-.1(y-3.9)^2+12.6;y;6;7.85
y=-x+2.4;y;-7.6;-7
x=-.05(y-5.7)^2+9.6;y;4.4;8.8
y=-.2(x-9.2)^2+8.1;x;9.3;11.7
x=10.8;y;7.6;8
y=-10x+113;y;7.7;8.2
x=-.05(y-.5)^2+4.3;y;1.5;4.6
y=2x-7;y;.6;1.5
y=-x+4.35;y;.58;1.15
x=.02(y-7.7)^2+3;y;2.2;6.5
x=-.05(y-1)^2+3.2;y;1.1;6.1
y=2.5x-6.8;y;1.2;2.2
y=-x-1;y;-6.7;-4.4
y=.6x-10.1;y;-6.7;-6.1
y=-6.05;x;6.7;7.6
y=2x-21.25;y;-6.05;-5.75
y=-5.75;x;7.75;8.8
y=-2x+11.9;y;-6;-5.75
y=-5.98;x;8.94;9.65
y=-.7x+.75;y;-6.35;-5.98
y=1.1x-17.5;y;-6.38;-5.45
y=3x-38.2;y;-5.455;-3.2
y=10x-120;y;-3.19;-1.8
x=.19(y+4.3)^2+10.8;y;-5.207;-2
y=x-15.2;y;-4.95;-4.4
y=1.1x-16.6;y;-5.4;-4.7
y=-x+4.85;y;-5.4;-4.9
y=-4.88;x;6.6;9.8
y=-1.2x+7.4;y;-4.95;-4.6
y=-4.58;x;6.5;10
y=-4x+21.4;y;-6.05;-4.95
y=x-11.05;y;-5.25;-4.55
y=x-11.52;y;-5.6;-4.88
y=4x-44.5;y;-6;-5
y=-1x+.32;y;-5.6;-4.7
x=6.32;y;-4.73;-4.2
y=-1x+.55;y;-5.25;-4.45
y=1.3x-11.15;y;-5.4;-4.7
y=1.3x-10.95;y;-5.32;-4.45
x=-.05(y-3)^2+7.2;y;7.37;8.05
x=-.1(y-1)^2+12.6;y;-1.88;-.44
x=-.2(y-4.9)^2+12.4;y;4.8;6.25
x=12.4;y;-.42;4.8
x=-.05(y-.2)^2+2.3;y;-1.467;3.4
y=2x-.2;y;3.04;3.385
x=-.07(y-.5)^2+2;y;-.5;2.6
y=-.7x+.3;y;-1.238;-.9
y=-2x+5.35;y;-4.5;-1.45
x=.1(y-1)^2+1.3;y;-.89;2.78
y=x+1.2;y;2.8;3.1
x=-.25(y+1.8)^2+3.4;y;-1.48;.298
x=.1(y+1.2)^2+2.6;y;-.2;1.243
y=-1.2x+3.45;y;-4.15;-2
y=-.7x+1.2;y;-2;-1.25
y=3x-34.8;y;-4.66;-4.01
y=1.5x-19.4;y;-4.02;-3.44
x=.2(y+2.8)^2+2.8;y;-3.75;-2.15
x=-.05(y-2.2)^2+12.25;y;-3.45;-2.7
x=2.9;y;-2.15;-1.4
x=-.3(y-6.8)^2+4.2;y;7.448;8.15
x=-.5(y-5.8)^2+3.4;y;6.558;7.2
x=-.3(y+1.5)^2+2.9;y;-1.5;-.45
x=-.01(y-2)^2+12;y;1.508;5.1
x=-.2(y+4.6)^2+5.3;y;-4.75;-1.565
y=.05x-.58;x;5.7;6.9
y=x-7.1;y;-.25;.26
y=.18(x-5.9)^2-.3;x;3.123;5.9
y=.25;x;7.35;9.55
y=-x+9.8;y;-.1;.26
y=-.1;x;9.9;11.3
y=.7x-8;y;-.1;.533
x=12.2;y;.55;1.26
y=-2x+25.6;y;1.2;1.509
y=.1;x;7.3;9.15
y=1x-6.8;y;.08;.45
y=.15(x-6.1)^2+0;x;4.1;6.9
y=x-3.5;y;.63;1.02
y=.12(x-6.9)^2+.4;x;4.5;7.2
x=11.9;y;.6;1.15
y=.15(x-10)^2+0;x;10;12
y=-x+10;y;0;.45
y=.17(x-9.8)^2+.45;x;9.6;11.75
y=-.5x+2.3;x;1.35;1.51
y=-.5x+1.45;x;1.3;1.6
x=-.1(y-6.2)^2+6.3;y;7.825;9
"""

def sample(f, lo, hi, n=160):
    return [f(lo+(hi-lo)*i/n) for i in range(n+1)]

def svg(name, paths, bounds, stroke, description, exact_quadratics=False, circles=()):
    x,y,w,h=bounds
    header=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x} {y} {w} {h}" role="img" aria-label="{html.escape(description)}">'
    elements=[header, f'<g fill="none" stroke="#172638" stroke-width="{stroke}" stroke-linecap="round" stroke-linejoin="round">']
    for points in paths:
        if exact_quadratics and len(points)==3:
            a,m,b=points
            c=tuple(2*u-(v+w)/2 for u,v,w in zip(m,a,b))
            d=f'M{a[0]:.6f} {-a[1]:.6f} Q{c[0]:.6f} {-c[1]:.6f} {b[0]:.6f} {-b[1]:.6f}'
        else:
            d='M'+' L'.join(f'{x:.5f} {-y:.5f}' for x,y in points)
        elements.append(f'<path d="{d}"/>')
    elements.extend(f'<circle cx="{x}" cy="{-y}" r="{r}"/>' for x,y,r in circles)
    elements+=['</g>', '</svg>']
    (ROOT/name).write_text('\n'.join(elements)+'\n',encoding="utf-8")

def batman():
    w=lambda x: 3*sqrt(max(0,1-(x/7)**2))
    r=lambda x: (3-x)/2-3*sqrt(10)/7*sqrt(max(0,4-(x-1)**2))+6*sqrt(10)/7
    h=lambda x: (3*(abs(x+.5)+abs(x-.5)+6)-11*(abs(x+.75)+abs(x-.75)))/2
    g=lambda x: abs(x)/2+sqrt(max(0,1-(abs(abs(x)-2)-1)**2))-(3*sqrt(33)-7)*x*x/112-3
    # Split at all function boundaries (including the head and wing joints).
    parts=[(w,-7,-3),(lambda x:r(-x),-3,-1),(r,1,3),(w,3,7),
           (lambda x:-w(x),-7,-4),(lambda x:-w(x),4,7)]
    head=[-1,-.75,-.5,.5,.75,1]
    lower=[-4,-3,-2,-1,0,1,2,3,4]
    parts.extend((h,a,b) for a,b in zip(head,head[1:]))
    parts.extend((g,a,b) for a,b in zip(lower,lower[1:]))
    paths=[sample(lambda x:(x,f(x)),lo,hi,80) for f,lo,hi in parts]
    svg('batman-curve.svg',paths,(-7.45,-3.5,14.9,7),.075,'Batman Curve - MathWorld equations 1–6')

def ironman():
    paths=[]
    for row in IRON.strip().splitlines():
        expr,axis,lo,hi=row.split(';')
        dep,rhs=expr.split('=')
        indep='y' if dep=='x' else 'x'
        lo,hi=map(float,(lo,hi))
        # Only the explicit line, constant and quadratic forms present in the
        # supplied construction are supported. Closed endpoints render identically.
        quad=re.fullmatch(r'([+-]?[\d.]+)\(([xy])([+-][\d.]+)\)\^2([+-][\d.]+)',rhs)
        lin=re.fullmatch(r'([+-]?[\d.]*)'+indep+r'([+-][\d.]+)',rhs)
        if quad:
            a,var,b,c=quad.groups();a,b,c=map(float,(a,b,c))
            assert var==indep and axis==indep
            f=lambda t:a*(t+b)**2+c
        elif lin:
            a,b=lin.groups();a=float(a+'1' if a in ('','-','+') else a);b=float(b)
            f=lambda t:a*t+b
        else:
            c=float(rhs);f=lambda t:c
        if axis==indep:
            pts=sample(lambda t:(t,f(t)) if dep=='y' else (f(t),t),lo,hi,2 if quad else 1)
        else:
            assert lin and a!=0
            pts=sample(lambda t:((t-b)/a,t) if dep=='y' else (t,(t-b)/a),lo,hi,1)
        assert all(-20<x<20 and -20<y<20 for x,y in pts),row
        paths.append(pts)
    # The final three originals are circles.
    circles=[(4.7,7,.2),(11,7,.2),(1.65,1.1,.2)]
    assert len(paths)+len(circles)==109
    svg('iron-man-curve.svg',paths,(.45,-9.65,12.9,18.75),.105,'Iron Man - 109 equations from Desmos wj7ckxwoan',True,circles)

if __name__=='__main__':
    batman()
    ironman()
