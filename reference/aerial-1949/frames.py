import json,csv,math,collections,sys,os
src=sys.argv[1]
rows=list(csv.DictReader(open('data/route_v1.csv')))
def utm(lat,lon):
    A=6378137.0; f=1/298.257222101; e=f*(2-f); ep=e/(1-e); k=0.9996
    p=math.radians(lat); l=math.radians(lon-141)
    N=A/math.sqrt(1-e*math.sin(p)**2); T=math.tan(p)**2; C=ep*math.cos(p)**2; x=l*math.cos(p)
    M=A*((1-e/4-3*e*e/64-5*e**3/256)*p-(3*e/8+3*e*e/32+45*e**3/1024)*math.sin(2*p)+(15*e*e/256+45*e**3/1024)*math.sin(4*p)-(35*e**3/3072)*math.sin(6*p))
    E=500000+k*N*(x+(1-T+C)*x**3/6+(5-18*T+T*T+72*C-58*ep)*x**5/120)
    n=10000000+k*(M+N*math.tan(p)*(x*x/2+(5-T+9*C+4*C*C)*x**4/24+(61-58*T+T*T+600*C-330*ep)*x**6/720))
    return (E,n)
line=[(float(r['easting_mga54']),float(r['northing_mga54'])) for r in rows]
st=[(r['name'],*utm(float(r['lat']),float(r['lon']))) for r in csv.DictReader(open('data/stations.csv')) if r['lat']]
out=[]
for x in json.load(open(src))['features']:
    p=x['properties']; y=p.get('PHOTO_YEAR')
    if not y or y>1960 or not p.get('LONGITUDE'): continue
    q=utm(p['LATITUDE'],p['LONGITUDE'])
    d=min(math.dist(q,a) for a in line)
    if d<=1000:
        n=min(st,key=lambda s:math.dist(q,s[1:]))
        out.append(dict(year=y,survey=p['SURVEY_NO'],frame=p['FRAME_NO'],file=p['FILE_NAME'],scale=p['SCALE'],hires=p['HIRES'],thumbnail=p['THUMBNAIL'],nearest=n[0],m_from_line=round(d),lat=p['LATITUDE'],lon=p['LONGITUDE'],project=p['PROJECT']))
out.sort(key=lambda r:(r['year'],r['survey'],r['lat']))
w=csv.DictWriter(open('reference/aerial-1949/frames-near-line.csv','w',newline=''),out[0].keys()); w.writeheader(); w.writerows(out)
c=collections.Counter((r['year'],r['survey'],r['scale'],r['project']) for r in out)
for k,v in sorted(c.items()): print(k,v,sorted({r['nearest'] for r in out if (r['year'],r['survey'])==k[:2]}))
