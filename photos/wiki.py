import sys,os; sys.path.insert(0,os.path.expanduser('~/mnt/willunga-railway/photos')); from _lib import *
def q(host,p):
    s=get(f'https://{host}/w/api.php?'+urllib.parse.urlencode(dict(p,action='query',format='json',prop='imageinfo',iiprop='url|extmetadata',iiurlwidth=2560)),wait=6)
    return json.loads(s) if s else {}
def take(j,tag,pat):
    n=0
    for p in j.get('query',{}).get('pages',{}).values():
        if 'imageinfo' not in p: continue
        t=p['title'].split(':',1)[1].rsplit('.',1)[0]; ii=p['imageinfo'][0]; m=ii.get('extmetadata',{})
        c=lambda k:html.unescape(re.sub('<[^>]+>','',m.get(k,{}).get('value',''))).strip()[:150]
        if not re.search(pat,t+' '+c('ImageDescription'),re.I) or not re.search(r'\.jpe?g|\.png|\.tif',p['title'],re.I): continue
        save(ii.get('thumburl') or ii['url'],t,ii['descriptionurl'],c('Artist') or c('Credit'),c('LicenseShortName'),c('DateTimeOriginal')); n+=1
    print(tag,len(j.get('query',{}).get('pages',{})),n,len(rows()),str(j.get('error',''))[:80],flush=True)
pat='|'.join(PLACES)+r'|Brill|\bRx\b|South Australian Railways'
for a in ['Willunga railway line']+[x+' railway station' for x in ['Willunga','McLaren Vale','Noarlunga','Morphett Vale','Hackham','Reynella','Hallett Cove','Pimpala','Coorara','Moana','Korro','Patpa','Happy Valley','Pikkara','Taringa','Tuni','Yetto']]+['South Australian Railways Brill railcar','South Australian Railways Rx class']:
    take(q('en.wikipedia.org',{'generator':'images','titles':a,'gimlimit':50,'redirects':1}),a,pat)
for c in ['Willunga railway line','Willunga railway station','South Australian Railways Rx class','South Australian Railways Brill railcar','South Australian Railways Brill Model 75 railcars','Coast to Vines Rail Trail','Noarlunga','Willunga, South Australia','McLaren Vale']:
    take(q('commons.wikimedia.org',{'generator':'categorymembers','gcmtitle':'Category:'+c,'gcmtype':'file','gcmlimit':50}),c,r'rail|station|locomotive|\bRx\b|Brill|train|tunnel|bridge')
