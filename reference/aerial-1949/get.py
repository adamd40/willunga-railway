import csv,os,time,urllib.request,urllib.error,sys
os.makedirs('quicklooks',exist_ok=True)
start=time.time(); n=fail=0
for r in csv.DictReader(open('frames-near-line.csv')):
    if r['year']!='1949': continue
    out=f"quicklooks/1949_s{r['survey']}_f{r['frame']}_{r['nearest'].replace(' ','-')}.jpg"
    if os.path.exists(out): continue
    if time.time()-start>150 or fail>=3: break
    u=f"https://apps.waterconnect.sa.gov.au/Photography/{r['file']}_qv.jpg"
    try:
        d=urllib.request.urlopen(u,timeout=30).read()
        if d[:2]!=b'\xff\xd8': raise ValueError('not a jpeg')
        open(out,'wb').write(d); n+=1
    except Exception as e: print(u,e); fail+=1
    time.sleep(2)
fs=os.listdir('quicklooks'); print(n,'new;',len(fs),'files;',sum(os.path.getsize('quicklooks/'+f) for f in fs),'bytes')
