"""ICT-style CISD backtest on QQQ 1-min bars (SIP, 04:00-20:00 ET). Pure python.

Strict definitions (long side; short side = same code on negated prices):
  bias        prior RTH daily candle: close>open => bull (expect PDH taken), else bear (expect PDL).
  DO          true day open = 09:30 RTH open.
  run         >=2 consecutive down-close 1m candles (close<open); run_open = open of first candle.
  CISD (up)   within 3 bars after the run, no bar trades below run low, and a bar CLOSES > run_open.
  sweep       run low (to CISD bar) < liquidity level L and CISD close > L.
              L in {PDL, PML (pre-mkt low), session low before run, key opens 09:30/10:00/13:00 ... (as PDA)}
  PDA tap     run low inside an unfilled bullish 5m FVG (<=120m old) or an unmitigated bullish 1H OB,
              or within 1 tick of a key-open price.
  IFVG        CISD close > top of a bearish 1m FVG formed inside the run (inversion).
  grade       A = IFVG and (sweep or PDA); B = sweep or PDA; C = none.
  entry       limit at run_open, valid 10 bars after CISD bar; needs trade-through of 1 tick; cancelled if a
              bar closes below run low first.
  stop        run low - 1 tick, floored at STOP_MIN, trade skipped if > STOP_MAX  (NQ pts / K)
  target      3R.  Same-bar stop+target => stop.  No target check on the entry bar.
  exit        15:55 or MAXHOLD minutes, whichever first.
  daily       max 2 trades; win#1 => done; loss#1 => #2 at 0.5x size; #2 => done.
"""
import json, sys, random, statistics as st, itertools
from datetime import datetime, timezone
from zoneinfo import ZoneInfo
from collections import defaultdict

NY = ZoneInfo('America/New_York')
TICK = 0.01


def load(files):
    days = defaultdict(list)
    cache = {}
    for fn in files:
        for b in json.load(open(fn)):
            t = datetime.fromisoformat(b['t'].replace('Z', '+00:00'))
            e = t.astimezone(NY)
            m = e.hour * 60 + e.minute
            if 240 <= m < 1200:
                days[e.date().isoformat()].append((m, b['o'], b['h'], b['l'], b['c'], b['v']))
    for d in days:
        days[d].sort()
    # de-dup (overlap between files)
    for d in days:
        seen = {}
        for r in days[d]:
            seen[r[0]] = r
        days[d] = [seen[k] for k in sorted(seen)]
    return days


def agg(bars, size):
    out = {}
    for m, o, h, l, c, v in bars:
        k = m - (m % size)
        if k not in out:
            out[k] = [k, o, h, l, c, v]
        else:
            r = out[k]
            r[2] = max(r[2], h); r[3] = min(r[3], l); r[4] = c; r[5] += v
    return [tuple(out[k]) for k in sorted(out)]


class Params:
    def __init__(self, **kw):
        self.K = 41.0            # NQ pts per QQQ dollar
        self.stop_min_nq = 5.0
        self.stop_max_nq = 10.0
        self.stop_scale = 1.0    # sensitivity: multiply both
        self.rr = 3.0
        self.min_grade = 'B'     # 'A','B','C'
        self.bias = True
        self.do_filter = 'off'   # off | sym (long<DO, short>DO) | literal (both only below DO)
        self.windows = [(570, 630), (780, 825)]
        self.min_run = 2
        self.retest_bars = 10
        self.maxhold = 120
        self.slip = TICK
        self.halve = True
        self.longs = True
        self.shorts = True
        self.__dict__.update(kw)

    @property
    def smin(self): return self.stop_min_nq * self.stop_scale / self.K
    @property
    def smax(self): return self.stop_max_nq * self.stop_scale / self.K


def fvgs(bars5, upto_m, look=120, sign=1):
    """bullish (sign=1) unfilled FVGs on 5m bars completed by upto_m. zone (bottom, top, formed_m).
    Use negated bars for sign=-1 (done by caller)."""
    res = []
    done = [b for b in bars5 if b[0] + 5 <= upto_m]
    for k in range(2, len(done)):
        a, b, c = done[k - 2], done[k - 1], done[k]
        if c[0] + 5 < upto_m - look: continue
        if a[2] < c[3]:
            bot, top = a[2], c[3]
            filled = any(x[4] < bot for x in done[k + 1:])
            if not filled: res.append((bot, top, c[0]))
    return res


def hourly_obs(hbars, upto_m, today_idx):
    """bullish 1H OBs from hourly bar list (chronological, across days). hbars entries (dayidx, hour, o,h,l,c)."""
    done = [b for b in hbars if (b[0] < today_idx) or (b[0] == today_idx and (b[1] + 1) * 60 <= upto_m)]
    done = done[-60:]
    res = []
    for k in range(len(done) - 1):
        b = done[k]; n = done[k + 1]
        if b[5] < b[2] and n[5] > n[2] and n[5] > b[3]:
            if not any(x[5] < b[4] for x in done[k + 2:]):
                res.append((b[4], b[3]))
    return res


def setups_for_dir(P, day, bars, pre, ctx, sign, hb, today_idx, bars5):
    """candidate setups for one direction. bars/levels given already sign-transformed."""
    out = []
    n = len(bars)
    idx_by_m = {b[0]: i for i, b in enumerate(bars)}
    levels_static = [x for x in (ctx['pdl'], ctx['pml']) if x is not None]
    keyopens = [ctx['k930'], ctx.get('k1000'), ctx.get('k1300')]
    for (w0, w1) in P.windows:
        win = [i for i, b in enumerate(bars) if w0 <= b[0] < w1]
        if len(win) < 10: continue
        lo_i, hi_i = win[0], win[-1]
        i = lo_i
        while i <= hi_i:
            if bars[i][4] < bars[i][1]:
                a = i
                while i + 1 <= hi_i and bars[i + 1][4] < bars[i + 1][1]: i += 1
                b_ = i
                i += 1
                if b_ - a + 1 < P.min_run: continue
                run_open = bars[a][1]
                RL = min(x[3] for x in bars[a:b_ + 1])
                if run_open - RL < P.smin: continue
                cis = None
                for j in range(b_ + 1, min(b_ + 4, hi_i + 1)):
                    if bars[j][3] < RL - 1e-9:
                        break
                    if bars[j][4] > run_open:
                        cis = j; break
                if cis is None: continue
                RLs = min(RL, min(x[3] for x in bars[b_ + 1:cis + 1])) if cis > b_ else RL
                cm = bars[cis][0]
                # --- quality tags
                tags = []
                lv = list(levels_static)
                # session low before run (RTH only), needs >=15 bars
                rth_before = [x[3] for x in bars[:a] if 570 <= x[0]]
                if len(rth_before) >= 15: lv.append(min(rth_before))
                for L in lv:
                    if RLs < L and bars[cis][4] > L: tags.append('sweep'); break
                # PDA: 5m FVG
                zone_hit = False
                for (bot, top, fm) in fvgs(bars5, bars[a][0], 120):
                    if bot - TICK <= RLs <= top: zone_hit = True; break
                if zone_hit: tags.append('fvg')
                if not zone_hit:
                    for (bot, top) in hourly_obs(hb, bars[a][0], today_idx):
                        if bot - TICK <= RLs <= top: zone_hit = True; tags.append('ob1h'); break
                for ko in keyopens:
                    if ko is not None and abs(RLs - ko) <= TICK * 2 and 'ko' not in tags: tags.append('ko')
                # IFVG: bearish 1m FVG formed inside run (c1.low > c3.high) closed through at CISD bar
                ifvg = False
                for k in range(a + 2, b_ + 1):
                    c1, c3 = bars[k - 2], bars[k]
                    if c1[3] > c3[2]:
                        top = c1[3]
                        if bars[cis][4] > top: ifvg = True; break
                if ifvg: tags.append('ifvg')
                core = ('sweep' in tags) or ('fvg' in tags) or ('ob1h' in tags) or ('ko' in tags)
                grade = 'A' if (ifvg and core) else ('B' if core else 'C')
                out.append(dict(i=cis, a=a, level=run_open, RL=RLs, grade=grade, tags=tags, win=(w0, w1)))
            else:
                i += 1
    return out


def simulate(P, bars, setup):
    """bars sign-transformed (always 'long'). limit entry at run_open; stop/target per spec."""
    n = len(bars)
    lvl = setup['level']; RL = setup['RL']
    ei = None
    for j in range(setup['i'] + 1, min(setup['i'] + 1 + P.retest_bars, n)):
        b = bars[j]
        if b[3] <= lvl - TICK:
            ei = j; break
        if b[4] < RL: return None      # invalidated before fill
    if ei is None: return None
    b = bars[ei]
    entry = min(lvl, b[1])
    stop = min(RL - TICK, entry - P.smin)   # structural stop, floored at the 5-NQ-pt minimum
    risk = entry - stop
    if risk > P.smax + 1e-9: return None    # wider than 10 NQ pts -> skip
    target = entry + P.rr * risk
    start_m = b[0]
    if b[3] <= stop:                         # entry bar: stop check only (conservative)
        return dict(ei=ei, xi=ei, entry=entry, exit=stop - P.slip, risk=risk, reason='stop')
    for k in range(ei + 1, n):
        x = bars[k]
        if x[3] <= stop:
            return dict(ei=ei, xi=k, entry=entry, exit=stop - P.slip, risk=risk, reason='stop')
        if x[2] >= target + TICK:
            return dict(ei=ei, xi=k, entry=entry, exit=target, risk=risk, reason='target')
        if x[0] >= 955 or x[0] - start_m >= P.maxhold:
            return dict(ei=ei, xi=k, entry=entry, exit=x[4] - P.slip, risk=risk, reason='time')
    return None


GR = {'A': 3, 'B': 2, 'C': 1}


def run(P, days, verbose=False, dir_tag=None):
    dates = sorted(days)
    hb = []  # hourly bars chronological
    hours_by_day = {}
    for di, d in enumerate(dates):
        hh = agg(days[d], 60)
        hours_by_day[d] = hh
    stats_prev = None
    trades = []
    tradable_days = 0
    for di, d in enumerate(dates):
        bars_all = days[d]
        rth = [b for b in bars_all if 570 <= b[0] < 960]
        pm = [b for b in bars_all if 240 <= b[0] < 570]
        ok = len(rth) >= 200
        if ok and stats_prev is not None and len(pm) >= 30:
            tradable_days += 1
            pdo, pdh, pdl, pdc = stats_prev
            bias = 1 if pdc > pdo else -1
            pml = min(b[3] for b in pm); pmh = max(b[2] for b in pm)
            k930 = rth[0][1]
            k10 = next((b[1] for b in rth if b[0] == 600), None)
            k13 = next((b[1] for b in rth if b[0] == 780), None)
            hb_sofar = []
            for dj in range(max(0, di - 4), di + 1):
                for h in hours_by_day[dates[dj]]:
                    hb_sofar.append((dj, h[0] // 60, h[1], h[2], h[3], h[4]))
            bars5 = agg(bars_all, 5)
            cands = []
            for sign in (1, -1):
                if sign == 1 and not P.longs: continue
                if sign == -1 and not P.shorts: continue
                if P.bias and bias != sign: continue
                f = (lambda x: x * sign)
                if sign == 1:
                    T = bars_all
                    tb = [b for b in T]
                    hb_t = hb_sofar; b5 = bars5
                else:
                    tb = [(b[0], -b[1], -b[3], -b[2], -b[4], b[5]) for b in bars_all]
                    hb_t = [(x[0], x[1], -x[2], -x[4], -x[3], -x[5]) for x in hb_sofar]
                    b5 = [(b[0], -b[1], -b[3], -b[2], -b[4], b[5]) for b in bars5]
                ctx = dict(pdl=(pdl if sign == 1 else -pdh), pml=(pml if sign == 1 else -pmh),
                           k930=f(k930), k1000=(f(k10) if k10 else None), k1300=(f(k13) if k13 else None))
                S = setups_for_dir(P, d, tb, pm, ctx, sign, hb_t, di, b5)
                for s in S:
                    if GR[s['grade']] < GR[P.min_grade]: continue
                    # DO filter (on raw price at cisd bar close)
                    px = bars_all[s['i']][4]
                    if P.do_filter == 'sym':
                        if sign == 1 and not px < k930: continue
                        if sign == -1 and not px > k930: continue
                    elif P.do_filter == 'literal':
                        if not px < k930: continue
                    cands.append((s['i'], sign, s, tb))
            cands.sort(key=lambda x: x[0])
            nt = 0; last_exit = -1; day_trades = []
            for (ci, sign, s, tb) in cands:
                if nt >= 2: break
                if ci <= last_exit: continue
                if nt == 1 and day_trades[0]['pnlR'] > 0: break
                t = simulate(P, tb, s)
                if t is None: continue
                if t['ei'] <= last_exit: continue
                R = (t['exit'] - t['entry']) / t['risk']
                size = 0.5 if (nt == 1 and P.halve) else 1.0
                rec = dict(date=d, dir=sign, grade=s['grade'], tags=s['tags'], win=s['win'], pnlR=R, size=size,
                           wR=R * size, risk=t['risk'], reason=t['reason'], t_in=bars_all[t['ei']][0],
                           t_out=bars_all[t['xi']][0], n_in_day=nt + 1)
                trades.append(rec); day_trades.append(rec); nt += 1; last_exit = t['xi']
        if ok:
            stats_prev = (rth[0][1], max(b[2] for b in rth), min(b[3] for b in rth), rth[-1][4])
    return trades, tradable_days


def summarize(name, trades, ndays):
    if not trades:
        return dict(name=name, n=0)
    Rs = [t['pnlR'] for t in trades]; wR = [t['wR'] for t in trades]
    w = sum(1 for r in Rs if r > 0)
    pk = c = dd = 0
    for x in wR:
        c += x; pk = max(pk, c); dd = min(dd, c - pk)
    gp = sum(r for r in wR if r > 0); gl = -sum(r for r in wR if r <= 0)
    sd = st.pstdev(Rs) if len(Rs) > 1 else 0
    days_with = len({t['date'] for t in trades})
    return dict(name=name, n=len(trades), tpd=len(trades) / ndays, days_with=days_with, win=100 * w / len(trades),
                avgR=st.mean(Rs), se=sd / len(Rs) ** 0.5, totR=sum(wR), dd=dd, pf=(gp / gl if gl else float('inf')),
                med_stop_nq=st.median([t['risk'] for t in trades]) * 41)


def fmt(s):
    if s['n'] == 0: return f"{s['name']:34s} n=0"
    return (f"{s['name']:34s} n={s['n']:4d} t/day={s['tpd']:.2f} win%={s['win']:5.1f} avgR={s['avgR']:+.3f}±{s['se']:.2f} "
            f"totR(w)={s['totR']:+7.1f} maxDD(R)={s['dd']:7.1f} PF={s['pf']:.2f} stop~{s['med_stop_nq']:.1f}NQ")


def control(P, days, seed, ntrades_target=None):
    """random-entry control: random time in windows, random dir, random stop in [smin,smax], same exits/rules."""
    rnd = random.Random(seed)
    dates = sorted(days); trades = []; nd = 0
    for d in dates:
        bars = days[d]
        rth = [b for b in bars if 570 <= b[0] < 960]
        if len(rth) < 200: continue
        nd += 1
        nt = 0; last = -1; first = None
        for _ in range(2):
            cand = [i for i, b in enumerate(bars) if any(w0 <= b[0] < w1 for w0, w1 in P.windows) and i > last]
            if not cand: break
            if nt == 1 and first > 0: break
            if rnd.random() > 0.35: continue  # approximate frequency
            i = rnd.choice(cand); sign = rnd.choice((1, -1))
            tb = bars if sign == 1 else [(b[0], -b[1], -b[3], -b[2], -b[4], b[5]) for b in bars]
            risk = rnd.uniform(P.smin, P.smax)
            entry = tb[i][4] + P.slip; stop = entry - risk
            r = None
            for k in range(i + 1, len(tb)):
                x = tb[k]
                if x[3] <= stop: r = (stop - P.slip - entry) / risk; reason = 'stop'; break
                if x[2] >= entry + P.rr * risk + TICK: r = P.rr; reason = 'target'; break
                if x[0] >= 955 or x[0] - tb[i][0] >= P.maxhold: r = (x[4] - P.slip - entry) / risk; reason = 'time'; break
            if r is None: continue
            size = 0.5 if nt == 1 else 1.0
            trades.append(dict(date=d, pnlR=r, wR=r * size, risk=risk)); nt += 1
            if nt == 1: first = r
            last = i + 1
    return trades, nd
