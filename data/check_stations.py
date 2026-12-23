import csv,math
R=[r for r in csv.DictReader(open('data/stations.csv')) if r['lat'] and r['miles']]
def km(r): return (int(r['miles'])+int(r['chains'])/80)*1.609344
def d(a,b):
    la,lo,lb,lp=map(math.radians,[float(a['lat']),float(a['lon']),float(b['lat']),float(b['lon'])])
    return 12742*math.asin(math.sqrt(math.sin((lb-la)/2)**2+math.cos(la)*math.cos(lb)*math.sin((lp-lo)/2)**2))
for a,b in zip(R,R[1:]):
    rail=km(b)-km(a); line=d(a,b)
    flag='IMPOSSIBLE (straight line longer than rail)' if line>rail*1.02 else ('CHECK' if line<rail*0.3 else 'ok')
    print(f"{a['name']} -> {b['name']}: rail {rail:.2f} km, straight {line:.2f} km  {flag}")
