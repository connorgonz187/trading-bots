import sys,pickle,json;sys.path.insert(0,'.')
import ict_bt as B
days=pickle.load(open('days.pkl','rb'))
dates=sorted(days)
# only dates >= 2025-01-02 (2024-12-31 has partial prior)
days={d:days[d] for d in dates if d>='2025-01-02'}
dates=sorted(days)
mid=dates[len(dates)//2]
print('days',len(dates),dates[0],dates[-1],'split at',mid)
def sub(lo,hi): return {d:days[d] for d in dates if lo<=d<=hi}
sets={'ALL':days,'H1 (to '+mid+')':sub('0000',mid),'H2 (from '+mid+')':sub(mid,'9999'),'Jun-Nov26 (bot window)':sub('2026-06-08','2026-11-19')}
V=[('1 PRIMARY (strict, 5-10 NQ)',{}),
   ('2 grade A only (IFVG+PDA/sweep)',dict(min_grade='A')),
   ('3 no quality gate (any CISD)',dict(min_grade='C')),
   ('4 no daily-bias filter',dict(bias=False)),
   ('5 W1 only (9:30-10:30)',dict(windows=[(570,630)])),
   ('6 DO filter sym',dict(do_filter='sym')),
   ('7 DO filter literal',dict(do_filter='literal')),
   ('8 stops x3 (15-30 NQ)',dict(stop_scale=3)),
   ('9 stops x5 (25-50 NQ)',dict(stop_scale=5)),
   ('10 PRIMARY zero cost',dict(slip=0.0)),
   ('11 stops x3 zero cost',dict(stop_scale=3,slip=0.0)),
   ('12 stops x3 no bias gradeC',dict(stop_scale=3,bias=False,min_grade='C')),
]
out={}
for sn,sd in sets.items():
    print('\n=====',sn,len(sd),'days')
    for vn,kw in V:
        P=B.Params(**kw);tr,nd=B.run(P,sd);s=B.summarize(vn,tr,nd);print(B.fmt(s));out[(sn,vn)]=s
# controls
print('\n===== random-entry controls (ALL days), 8 seeds')
for sc in (1,3):
    P=B.Params(stop_scale=sc);rs=[]
    for sd_ in range(8):
        tr,nd=B.control(P,days,sd_);rs.append(B.summarize(f'ctrl x{sc} s{sd_}',tr,nd))
    print(f'stops x{sc}: n~{sum(r["n"] for r in rs)/8:.0f}  win% {sum(r["win"] for r in rs)/8:.1f}  avgR mean {sum(r["avgR"] for r in rs)/8:+.3f}  range [{min(r["avgR"] for r in rs):+.3f},{max(r["avgR"] for r in rs):+.3f}]  totR mean {sum(r["totR"] for r in rs)/8:+.1f}')
# primary details
P=B.Params();tr,nd=B.run(P,days)
json.dump(tr,open('primary_trades.json','w'))
from collections import Counter
print('\nprimary by dir',Counter(t['dir'] for t in tr),'by n_in_day',Counter(t['n_in_day'] for t in tr),'tags',Counter(tuple(t['tags']) for t in tr).most_common(6))
w1=[t for t in tr if t['n_in_day']==1];print('trade1 win%',100*sum(t['pnlR']>0 for t in w1)/len(w1))
