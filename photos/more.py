from _lib import *
import sys
def go(q):
    u='https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode({'action':'query','generator':'search','gsrsearch':q,'gsrnamespace':6,'gsrlimit':40,'prop':'imageinfo','iiprop':'url|extmetadata','iiurlwidth':2560,'format':'json'})
    j=json.loads(get(u,wait=20) or '{}')
    if 'error' in j or not j: print(q,'busy',flush=True); return False
    for p in j.get('query',{}).get('pages',{}).values():
        t=p['title'][5:].rsplit('.',1)[0]; ii=p['imageinfo'][0]; m=ii.get('extmetadata',{})
        c=lambda k:html.unescape(re.sub('<[^>]+>','',m.get(k,{}).get('value',''))).strip()[:200]
        print('  ',t[:100],flush=True)
    return True
for q in sys.argv[1:]: go(q)
