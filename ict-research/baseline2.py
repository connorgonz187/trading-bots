import json,csv,re,statistics as st
from collections import defaultdict,deque
from datetime import datetime
from zoneinfo import ZoneInfo
NY=ZoneInfo('America/New_York')
def trips(b):
    d=json.load(open(f'bot_{b}.json'))
    stops=defaultdict(list)
    for r in csv.DictReader(open(f'/home/admin/trading/bot/bot {b}/stock-trades.csv')):
        if r['Action']=='ENTRY':
            m=re.search(r'stop([\d.]+)',r['Reason'])
            if m: stops[(r['Date'],r['Symbol'],r['Side'])].append((float(r['Price']),float(m[1])))
    lots=defaultdict(deque);agg={}
    for f in d['fills']:
        s=f['symbol'];q=float(f['qty'])*(1 if f['side']=='buy' else -1);px=float(f['price'])
        t=datetime.fromisoformat(f['transaction_time'].replace('Z','+00:00')).astimezone(NY)
        L=lots[s]
        while q and L and (L[0][0]>0)!=(q>0):
            lq,lp,lt=L[0];m=min(abs(lq),abs(q));side='long' if lq>0 else 'short'
            k=(lt.date().isoformat(),s,side)
            a=agg.setdefault(k,dict(day=k[0],sym=s,side=side,pnl=0,qty=0,ep=lp,t=lt,exit_day=t.date().isoformat()))
            a['pnl']+=(px-lp)*m*(1 if lq>0 else -1);a['qty']+=m
            a['exit_day']=t.date().isoformat()
            nl=lq-m*(1 if lq>0 else -1);q-=m*(1 if q>0 else -1)
            if abs(nl)<1e-9:L.popleft()
            else:L[0]=(nl,lp,lt)
        if q:L.append((q,px,t))
    out=[]
    for k,a in agg.items():
        rk=None
        for ep,sp in stops.get(k,[]):
            if abs(ep-a['ep'])/ep<0.01: rk=abs(ep-sp)*a['qty'];break
        a['risk']=rk;out.append(a)
    return sorted(out,key=lambda x:x['t'])
def mdd(x):
    pk=c=m=0
    for v in x:
        c+=v;pk=max(pk,c);m=min(m,c-pk)
    return m
def stats(name,tr):
    days={t['day'] for t in tr};w=[t for t in tr if t['pnl']>0]
    rs=[t['pnl']/t['risk'] for t in tr if t['risk']]
    gl=-sum(t['pnl'] for t in tr if t['pnl']<=0)
    print(f"{name:20s} n={len(tr):3d} days={len(days):3d} t/day={len(tr)/len(days):.2f} win%={100*len(w)/len(tr):.1f} net=${sum(t['pnl'] for t in tr):+.0f} avgR={st.mean(rs):+.3f}(n={len(rs)}) PF={sum(t['pnl'] for t in w)/gl:.2f} maxDD=${mdd([t['pnl'] for t in tr]):.0f} overnight={sum(1 for t in tr if t['exit_day']!=t['day'])}")
    return dict(name=name,n=len(tr),days=len(days),tpd=len(tr)/len(days),win=100*len(w)/len(tr),net=sum(t['pnl'] for t in tr),avgR=st.mean(rs),pf=sum(t['pnl'] for t in w)/gl,dd=mdd([t['pnl'] for t in tr]))
res=[]
for b in 'bc':
    tr=trips(b)
    res.append(stats(f'Bot {b.upper()} all',tr))
    res.append(stats(f'Bot {b.upper()} shorts',[t for t in tr if t['side']=='short']))
    if b=='b':
        res.append(stats('Bot B longs',[t for t in tr if t['side']=='long']))
        # exclude overnight
    res.append(stats(f'Bot {b.upper()} excl o/n',[t for t in tr if t['exit_day']==t['day']]))
    json.dump([dict(t,t=t['t'].isoformat()) for t in tr],open(f'trips_{b}.json','w'))
json.dump(res,open('baseline.json','w'))
