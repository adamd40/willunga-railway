from _lib import *
import sys
# type references from anywhere on the SAR: folder, search, title must match
Q={'safeworking':('South Australian Railways staff exchanger',r'staff|signal'),
'signals':('South Australian Railways signal',r'South Australian Railways.*(signal|staff)'),
'wagons':('South Australian Railways wagon',r'SAR |South Australian Railway|GN0(3171|7045)'),
'carriages-and-vans':('South Australian Railways carriage brake van',r'South Australian Rail|Sheep Van|Rail Car'),
'steam':('South Australian Railways Rx class locomotive',r'Rx'),
'railcars':('South Australian Railways Brill railcar',r'Brill|Model 75|railcar'),
'wineries':('Winery McLaren Vale Reynella Morphett Vale GN',r'winery|wine')}
done=set(open('_done.txt').read().split()) if os.path.exists('_done.txt') else set()
for sub,(q,pat) in Q.items():
    if sub in done: continue
    u='https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode({'action':'query','generator':'search','gsrsearch':q+' filetype:bitmap','gsrnamespace':6,'gsrlimit':50,'prop':'imageinfo','iiprop':'url|extmetadata','iiurlwidth':1920,'format':'json'})
    j=json.loads(get(u,wait=15) or '{}')
    if not j.get('query'): print(sub,'busy',flush=True); continue
    for p in j['query']['pages'].values():
        t=p['title'][5:].rsplit('.',1)[0]; ii=p['imageinfo'][0]; m=ii.get('extmetadata',{})
        c=lambda k:html.unescape(re.sub('<[^>]+>','',m.get(k,{}).get('value',''))).strip()[:150]
        if not re.search(pat,t,re.I) or re.search(r'NSW|Farina|diagram|Australian National',t): continue
        save(ii.get('thumburl') or ii['url'],t,ii['descriptionurl'],c('Artist') or c('Credit'),c('LicenseShortName'),c('DateTimeOriginal'),sub='type-reference/'+sub)
    open('_done.txt','a').write(sub+' '); print(sub,len(rows()),flush=True)
