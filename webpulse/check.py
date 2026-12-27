import requests,sys,time
base="https://check-host.net/"
s=requests.Session()
s.headers.update({'Accept':'application/json'})
nodes=s.get(base+'nodes/hosts',timeout=15).json()['nodes']
ru=[n for n in nodes if n.startswith('ru')]
for url in sys.argv[1:]:
 r=s.get(base+'check-http',params={'host':url,'node':ru},timeout=15)
 print(url,r.status_code,r.text[:95],flush=True)
 if not r.ok or 'request_id' not in r.text:continue
 k=r.json()['request_id']
 for i in range(7):
  time.sleep(4)
  result=s.get(base+'check-result/'+k,timeout=15).json()
  if result and all(result.values()):break
 for n,out in result.items():print(n,nodes[n]['location'][2],out)
 print('https://check-host.net/check-report/'+k,flush=True)

