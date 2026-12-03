import sys,pickle;sys.path.insert(0,'.')
import ict_bt as B
from collections import Counter
days=pickle.load(open('days.pkl','rb'))
def funnel(**kw):
    P=B.Params(bias=False,min_grade='C',**kw)
    # monkeypatch capture: replicate run() but count stages
    cnt=Counter()
    orig=B.simulate
    def sim(P_,bars,s):
        cnt['cisd_setups']+=1; cnt['grade_'+s['grade']]+=1
        risk_struct=s['level']-s['RL']
        cnt['stopdist_le_max' if min(risk_struct+0.01,1e9)<=P_.smax+1e-9 else 'stopdist_gt_max']+=1
        r=orig(P_,bars,s)
        if r is None: cnt['no_fill_or_wide']+=1
        else: cnt['filled']+=1
        return r
    B.simulate=sim
    tr,nd=B.run(P,days); B.simulate=orig
    return cnt,nd,tr
for sc in (1,3,5):
    c,nd,tr=funnel(stop_scale=sc)
    print('scale',sc,'days',nd,dict(c))
