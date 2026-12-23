import sys,os,time; sys.path.insert(0,os.path.expanduser('~/mnt/willunga-railway/photos')); from _lib import *
from urllib.parse import urljoin
B='https://www.comrails.com/common/'; T=time.time()
if os.path.exists(R+'/_pages.json'): todo=json.load(open(R+'/_pages.json'))
else:
    idx=get(B+'pic_index.html',wait=0)
    ix={urljoin(B,h.split('#')[0]) for h in re.findall(r'href="([^"]*pic_[^"]*index\.html)"',idx)}
    todo=set()
    from concurrent.futures import ThreadPoolExecutor as P
    for i,s in zip(ix,P(4).map(lambda i:get(i,wait=0) or '',ix)):
        todo|={urljoin(i,h.split('#')[0]) for h in re.findall(r'href="([^"]*pic_[^"]*\.html)',s) if 'index' not in h}
    todo=sorted(todo)
    json.dump(todo,open(R+'/_pages.json','w')); print('gallery pages',len(todo))
KEY=re.compile(r'Willunga|Hallett Cove|Reynella|Pimpala|Coorara|Morphett Vale|Hackham|Noarlunga|Moana|McLaren Vale|Onkaparinga R|Patpa|Happy Valley|Pikkara|Taringa|\bTuni\b|\bYetto\b|\bKorro\b|SAR Rx ?\d|Brill (Model )?75',re.I)
while todo and time.time()-T<130:
    batch=todo[:6]
    from concurrent.futures import ThreadPoolExecutor as P
    for pg,s in zip(batch,list(P(3).map(lambda u:get(u,wait=.2) or '',batch))):
     for src,cap in re.findall(r'<img[^>]+src="([^"]*/tn/[^"]+)"[^>]*>\s*<div class="caption">(.*?)</div>',s,re.S):
        cap=html.unescape(re.sub('<[^>]+>','',cap)).strip()
        if KEY.search(cap): save(urljoin(pg,src.replace('/tn/','/').replace('_tn.','.')),cap,pg,'comrails.com (collection named in caption)','CC BY-NC-SA 2.5 AU per comrails; check owner')
    todo=todo[6:]; json.dump(todo,open(R+'/_pages.json','w'))
print('left',len(todo),'saved total',len(rows()))
