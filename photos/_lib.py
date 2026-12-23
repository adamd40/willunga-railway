import urllib.request,urllib.parse,json,re,time,os,csv,html,hashlib
R=os.path.expanduser('~/mnt/willunga-railway/photos')
UA={'User-Agent':'WillungaRailwayResearch/1.0 (personal heritage modelling project)'}
PLACES=['Hallett Cove','Patpa','Happy Valley','Reynella','Pimpala','Coorara','Morphett Vale','Yetto','Hackham','Korro','Noarlunga','Onkaparinga','Moana','Tuni','McLaren Vale','Pikkara','Taringa','Willunga']
def get(u,binary=False,wait=2):
    for i in range(3):
        try:
            time.sleep(wait)
            d=urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=40).read()
            return d if binary else d.decode('utf8','replace')
        except urllib.error.HTTPError as e:
            if e.code==429: time.sleep(30); continue
            return None
        except Exception: return None
def folder(t):
    if re.search(r'Rx ?\d|Rx class|Brill|railcar',t,re.I) and not any(p.lower() in t.lower() for p in PLACES): return 'rolling-stock'
    for p in PLACES:
        if p.lower() in t.lower(): return p.lower().replace(' ','-')
    return 'line-general'
def rows():
    f=R+'/sources.csv'
    return list(csv.DictReader(open(f,encoding='utf8'))) if os.path.exists(f) else []
def save(url,title,page,credit,licence,date='',sub=None):
    have=rows()
    if any(r['url']==url for r in have): return
    d=get(url,True)
    if not d or len(d)<3000 or d[:1]==b'<': return
    h=hashlib.sha1(d).hexdigest()
    if any(r['sha1']==h for r in have): return
    sub=sub or folder(title); os.makedirs(R+'/'+sub,exist_ok=True)
    ext=os.path.splitext(urllib.parse.urlparse(url).path)[1].lower() or '.jpg'
    name=re.sub(r'[^A-Za-z0-9 _.-]','',title).strip()[:90].strip(' .')+' '+h[:6]+ext
    open(R+'/'+sub+'/'+name,'wb').write(d)
    f=R+'/sources.csv'; new=not os.path.exists(f)
    w=csv.writer(open(f,'a',newline='',encoding='utf8'))
    cols=['file','title','date','credit','licence','page','url','sha1']
    if new: w.writerow(cols)
    w.writerow([sub+'/'+name,title,date,credit,licence,page,url,h])
