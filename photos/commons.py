import sys,os; sys.path.insert(0,os.path.expanduser('~/mnt/willunga-railway/photos')); from _lib import *
Q=sys.argv[1:]
for q in Q:
    u='https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode({'action':'query','generator':'search','gsrsearch':q+' filetype:bitmap','gsrnamespace':6,'gsrlimit':50,'prop':'imageinfo','iiprop':'url|extmetadata','iiurlwidth':2560,'format':'json'})
    s=get(u,wait=45)
    if not s: print(q,'no answer'); continue
    j=json.loads(s); n=0
    if 'error' in j: print(q,j['error'].get('code')); continue
    for p in j.get('query',{}).get('pages',{}).values():
        t=p['title'][5:].rsplit('.',1)[0]; ii=p['imageinfo'][0]; m=ii.get('extmetadata',{})
        c=lambda k:html.unescape(re.sub('<[^>]+>','',m.get(k,{}).get('value',''))).strip()[:150]
        blob=t+' '+c('ImageDescription')+' '+c('Categories')
        rail=re.search(r'rail|station|locomotive|\bRx\b|tunnel|viaduct|bridge|train',blob,re.I)
        loc=any(x.lower() in blob.lower() for x in PLACES) or re.search(r'South Australian Railways|\bSAR\b|Brill',blob)
        if not (rail and loc) or re.search(r'Torrens Transit|Mitsubishi|Scania',t): continue
        save(ii.get('thumburl') or ii['url'],t,ii['descriptionurl'],c('Artist') or c('Credit'),c('LicenseShortName'),c('DateTimeOriginal')); n+=1
    print(q,n,len(rows()))
