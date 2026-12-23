import sys,os; sys.path.insert(0,os.path.expanduser('~/mnt/willunga-railway/photos')); from _lib import *
for nid in [24463,30923,35700,30010,30011,30012]:
    p=f'https://collections.history.sa.gov.au/nodes/view/{nid}'; s=get(p,wait=3)
    if not s: print('no',nid); continue
    t=html.unescape(re.search(r'<title>(.*?)</title>',s,re.S).group(1)).strip()
    m=re.search(r'/assets/display/\d+-max[^"]*',s)
    print(nid,t[:90],bool(m))
    if m and re.search(r'rail|sand|Willunga|Noarlunga',t,re.I): save('https://collections.history.sa.gov.au'+html.unescape(m.group(0)),t,p,'History Trust of South Australia','Public domain per research; check record')
for p,sub in [('https://willungantsa.au/place/willunga-railway-station/','willunga'),('https://willungantsa.au/place/railway-water-tower/','willunga'),('https://nrm.org.au/collection/locomotive-752/','rolling-stock'),('https://nrm.org.au/collection/brill-railcar-no-41/','rolling-stock'),('https://fieldstobarrels.com/2024/10/22/morphett-vale-train-station/','morphett-vale')]:
    s=get(p,wait=20 if 'nrm' in p else 3)
    if not s: print('no',p); continue
    # only pictures in the article body, not logos, menus or backgrounds
    for u in dict.fromkeys(re.findall(r'<img[^>]+src="(https://[^"]+/uploads/[^"]+\.(?:jpe?g|JPG))"',s)):
        if re.search(r'logo|Facebook|National-railway-museum-collections|Art-|-\d+x\d+\.',u,re.I): continue
        save(u,os.path.basename(u).rsplit('.',1)[0],p,p.split('/')[2],'Copyright held by owner; reference only',sub=sub)
    print(p,len(rows()))
