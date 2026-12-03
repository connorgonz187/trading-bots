import json,datetime as dt
from collections import defaultdict,deque
for b in 'bc':
    d=json.load(open(f'bot_{b}.json'));a=d['account'];ph=d['ph']
    eq=ph['equity'];ts=ph['timestamp']
    print(f"== Bot {b.upper()}  equity {a['equity']}  net {float(a['equity'])-100000:+.2f}  open positions {len(d['positions'])}")
    pk=max(eq);tr=min(eq)
    mdd=0;p=eq[0]
    for x in eq:
        p=max(p,x);mdd=min(mdd,x-p)
    print(f"  curve: {len(eq)} days, peak {pk:.0f}, trough {tr:.0f}, max DD {mdd:.0f}, first {dt.datetime.fromtimestamp(ts[0]).date()} last {dt.datetime.fromtimestamp(ts[-1]).date()}")
    # FIFO realized from fills (handles shorts)
    lots=defaultdict(deque);real=0;fees=0
    for f in d['fills']:
        s=f['symbol'];q=float(f['qty']);px=float(f['price']);side=f['side']
        sgn=1 if side=='buy' else -1
        q*=sgn
        L=lots[s]
        while q!=0 and L and (L[0][0]>0)!=(q>0):
            lq,lp=L[0]
            m=min(abs(lq),abs(q))
            real+=(px-lp)*m*(1 if lq>0 else -1)
            nl=lq-m*(1 if lq>0 else -1);q-=m*(1 if q>0 else -1)
            if abs(nl)<1e-9:L.popleft()
            else:L[0]=(nl,lp)
        if abs(q)>1e-9:L.append((q,px))
    open_left={s:sum(x[0] for x in L) for s,L in lots.items() if abs(sum(x[0] for x in L))>1e-6}
    print(f"  fills {len(d['fills'])}  FIFO realized {real:+.2f}  unrealized {sum(float(p['unrealized_pl']) for p in d['positions']):+.2f}  unmatched-lots {open_left}")
    print(f"  fill date range {d['fills'][0]['transaction_time'][:10]} -> {d['fills'][-1]['transaction_time'][:10]}")
    # last 15 days
    print('  last 8 daily equity:',[round(x) for x in eq[-8:]])
