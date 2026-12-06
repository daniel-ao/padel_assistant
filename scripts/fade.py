# Prints the 25-stop Fades used in src/styles/tokens.css. Mixes in OKLab so a fade never turns muddy.
# Run: python3 scripts/fade.py
import math,sys
def s2l(c): c/=255; return c/12.92 if c<=0.04045 else ((c+0.055)/1.055)**2.4
def l2s(c): c=max(0,min(1,c)); v=12.92*c if c<=0.0031308 else 1.055*c**(1/2.4)-0.055; return round(v*255)
def hex2oklab(h):
    r,g,b=[s2l(int(h[i:i+2],16)) for i in (1,3,5)]
    l=0.4122214708*r+0.5363325363*g+0.0514459929*b; m=0.2119034982*r+0.6806995451*g+0.1073969566*b; s=0.0883024619*r+0.2817188376*g+0.6299787005*b
    l,m,s=[x**(1/3) for x in (l,m,s)]
    return (0.2104542553*l+0.7936177850*m-0.0040720468*s, 1.9779984951*l-2.4285922050*m+0.4505937099*s, 0.0259040371*l+0.7827717662*m-0.8086757660*s)
def oklab2hex(L,a,b):
    l=(L+0.3963377774*a+0.2158037573*b)**3; m=(L-0.1055613458*a-0.0638541728*b)**3; s=(L-0.0894841775*a-1.2914855480*b)**3
    r=4.0767416621*l-3.3077115913*m+0.2309699292*s; g=-1.2684380046*l+2.6097574011*m-0.3413193965*s; bb=-0.0041960863*l-0.7034186147*m+1.7076147010*s
    return '#%02x%02x%02x'%(l2s(r),l2s(g),l2s(bb))
def fade(anchors,n=25):
    # anchors: list of (pos,hex)
    out=[]
    for i in range(n):
        t=i/(n-1)
        for (p0,h0),(p1,h1) in zip(anchors,anchors[1:]):
            if p0<=t<=p1: break
        u=(t-p0)/(p1-p0) if p1>p0 else 0
        u=u*u*(3-2*u)*0.35+u*0.65  # slight ease
        A,B=hex2oklab(h0),hex2oklab(h1)
        out.append(f"{oklab2hex(*[a+(b-a)*u for a,b in zip(A,B)])} {t*100:.2f}%")
    return ', '.join(out)
print('court:',fade([(0,'#16201C'),(0.38,'#1D4A3E'),(0.62,'#2E6956'),(1,'#DDE85B')]))
print('clay:',fade([(0,'#F7F5EF'),(0.45,'#F3E2D9'),(1,'#B4532F')]))
print('dawn:',fade([(0,'#F7F5EF'),(0.5,'#DCE7E1'),(1,'#2E6956')]))
