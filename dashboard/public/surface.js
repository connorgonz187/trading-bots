// Surface3D: rotatable tile surface of cumulative P&L on a plain 2D canvas (no WebGL).
// mount(container, bot, { zMax, buckets }) -> { update(bot, opts), destroy() }
(function () {
  "use strict";
  const NB = 13;                                // buckets (X)
  const H_FRAC = 0.45;                        // height of |zMax| vs the footprint side L (footprint is always L = 1 square)
  const CELL = 0.86;                            // prism footprint as a share of its cell
  const TG = 0.14;                              // axis title gap beyond the plate edge (footprint units)
  const wrapR = (r) => ((r % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI); // radians into [0, 2π)
  const M_R = 44, M_T = 16, M_B = 16;           // CSS px margins for labels (left margin is measured in fit)
  const FONT = '11px ui-monospace, "Fira Code", monospace';
  const DIM = "#94A3B8", LINE = "#334155";
  const POS = [34, 197, 94], NEG = [239, 68, 68]; // --pos, --neg
  const SIDES = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // outward normals of the 4 prism edges, in K order
  const K = [[-1, -1], [1, -1], [1, 1], [-1, 1]];   // unit corners; scaled by half-cell
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const money = (v) => (v < 0 ? "−" : "+") + "$" + Math.abs(v).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const usd0 = (v) => Math.round(v).toLocaleString("en-US");
  const pad = (n) => String(n).padStart(2, "0");
  // bucket start "10:00" -> end "10:30" (30-minute buckets)
  const bucketEnd = (t) => { const m = /^(\d+):(\d+)$/.exec(t || ""); if (!m) return "?"; const x = +m[1] * 60 + +m[2] + 30; return pad(Math.floor(x / 60) % 24) + ":" + pad(x % 60); };
  const path = (ctx, pts) => { ctx.beginPath(); pts.forEach((p, k) => (k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); };
  const ov = (q, b) => q.x0 < b.x1 && b.x0 < q.x1 && q.y0 < b.y1 && b.y0 < q.y1; // two label boxes overlap
  const bbox = (pts) => ({ x0: Math.min(...pts.map((p) => p[0])), x1: Math.max(...pts.map((p) => p[0])), y0: Math.min(...pts.map((p) => p[1])), y1: Math.max(...pts.map((p) => p[1])) });
  const NUDGE = []; // title offsets in 8 px rings around the default spot, nearest first
  for (let r = 0; r <= 8; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (Math.max(Math.abs(dx), Math.abs(dy)) === r) NUDGE.push([dx * 8, dy * 8]);
  const inside = (poly, x, y) => {
    let c = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i], [xj, yj] = poly[j];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
    }
    return c;
  };

  function mount(container, bot, opts) {
    const canvas = document.createElement("canvas");
    const tip = document.createElement("div");
    canvas.setAttribute("role", "img");
    canvas.style.cssText = "display:block;touch-action:none";
    tip.style.cssText = `position:absolute;display:none;pointer-events:none;background:#0E1223;border:1px solid ${LINE};border-radius:6px;padding:6px 8px;color:#F8FAFC;font:12px/1.45 ui-monospace,"Fira Code",monospace;white-space:nowrap`;
    container.style.position = "relative";
    container.append(canvas, tip);
    const ctx = canvas.getContext("2d");
    const st = { bot, zm: 1, buckets: [], yaw: -35 * Math.PI / 180, pitch: 28, auto: true, drag: null, raf: 0, last: 0, zw: false,
      W: 0, H: 0, dpr: 1, hits: [], S: 1, ox: 0, oy: 0, c: 1, s: 0, cp: 1, sp: 0, zoom: 1, pinch: null };
    const ptrs = new Map(); // active pointers: pointerId -> { x, y }

    function setData(b, o) {
      st.bot = b;
      // shared zMax; never rescaled per bot. Invalid input keeps the previous value.
      if (o && Number.isFinite(o.zMax) && o.zMax > 0) st.zm = o.zMax;
      else if (!st.zw) { st.zw = true; console.warn("Surface3D: zMax must be a finite number > 0; keeping " + st.zm); }
      st.buckets = (o && o.buckets) || [];
      canvas.setAttribute("aria-label", `${b.label} P&L surface, ${b.weeks.length} weeks`);
    }
    setData(bot, opts);

    // footprint (x, y) at height z -> screen [x, y, depth]; larger depth is nearer the viewer
    // zoom multiplies the fit() scale about the plot origin (ox, oy); fit itself is not re-run on zoom
    function P(x, y, z) {
      const xr = x * st.c - y * st.s, yr = x * st.s + y * st.c, S = st.S * st.zoom;
      return [st.ox + xr * S, st.oy - (z * st.cp + yr * st.sp) * S, z * st.sp - yr * st.cp];
    }

    function size() {
      const w = container.clientWidth, h = clamp(Math.round(w * 0.8), 240, 420);
      st.dpr = window.devicePixelRatio || 1;
      st.W = w; st.H = h;
      canvas.style.width = w + "px"; canvas.style.height = h + "px";
      canvas.width = Math.round(w * st.dpr); canvas.height = Math.round(h * st.dpr);
      fit();
    }

    // run on size and data changes only, never per frame: one scale for every yaw and allowed pitch (10°–80° in 10° steps)
    // so the surface never pulses while dragging or auto-rotating. Box corners and axis title anchors are included.
    function fit() {
      const { W, H, bot } = st;
      ctx.font = FONT; // measure the widest Z label (the left margin depends on it)
      const zl = Math.max(ctx.measureText("+$" + usd0(st.zm)).width, ctx.measureText("−$" + usd0(st.zm)).width);
      const ML = zl + 8; // label is drawn 6 px left of the axis, plus the 2 px box pad
      const g = 0.5 + TG + 0.5 / Math.max(NB, bot.weeks.length || 1); // title anchor distance from the centre
      const gt = g + 2 * TG; // time-of-day title sits two steps out (clear of the front bars)
      const pts = [[0, -gt, 0], [0, gt, 0], [-g, 0, 0], [g, 0, 0]];
      for (const e of [-g, g]) pts.push([e, -0.5, 0], [e, 0.5, 0], [-0.5, e, 0], [0.5, e, 0]); // tick rows sit one step out
      for (const x of [-0.5, 0.5]) for (const y of [-0.5, 0.5]) for (const z of [-H_FRAC, H_FRAC, H_FRAC + TG]) pts.push([x, y, z]);
      let hw = 0, hh = 0;
      for (let a = 0; a < 360; a += 10) for (let p = 10; p <= 80; p += 10) {
        const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180);
        const cp = Math.cos(p * Math.PI / 180), sp = Math.sin(p * Math.PI / 180);
        for (const [x, y, z] of pts) {
          const xr = x * c - y * s, yr = x * s + y * c;
          hw = Math.max(hw, Math.abs(xr));
          hh = Math.max(hh, Math.abs(z * cp + yr * sp));
        }
      }
      st.S = 0.95 * Math.min((W - ML - M_R) / (2 * hw), (H - M_T - M_B) / (2 * hh));
      st.ox = (ML + W - M_R) / 2; st.oy = (M_T + H - M_B) / 2;
    }

    function draw() {
      const { W, H, dpr } = st;
      if (!W || !H) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.font = FONT;
      const { weeks, cells } = st.bot, nW = weeks.length, zm = st.zm, bk = st.buckets;
      if (!nW) {
        ctx.fillStyle = DIM; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText("No closed trades yet", W / 2, H / 2);
        st.hits = [];
        return;
      }
      // scale and offsets come from fit(); yaw and pitch are per frame (pitch is clamped to 10°–80° by the pointermove handler)
      // square footprint of side 1: a cell is 1/NB wide (X) and 1/nW deep (Y), so cells are rectangles
      const gx = (u) => (u - NB / 2) / NB, gy = (v) => (v - nW / 2) / nW;
      st.c = Math.cos(st.yaw); st.s = Math.sin(st.yaw);
      const pr = st.pitch * Math.PI / 180;
      st.cp = Math.cos(pr); st.sp = Math.sin(pr);
      const below = st.sp < 0; // camera under the plane: flips the draw order

      const hx = CELL / 2 / NB, hy = CELL / 2 / nW; // prism half-sizes
      const at = (cx, cy, k, z) => P(cx + K[k][0] * hx, cy + K[k][1] * hy, z);
      const hits = [], fills = []; // fills: screen boxes of drawn bars, labels stay off them
      const neg = [], pos = [], nulls = [];
      for (let j = 0; j < nW; j++) for (let i = 0; i < NB; i++) {
        const cell = (cells[j] || [])[i];
        const cx = gx(i + 0.5), cy = gy(j + 0.5);
        const it = { i, j, cell, cx, cy, d: P(cx, cy, 0)[2] };
        if (!cell) nulls.push(it);
        else (cell.cum < 0 ? neg : pos).push(it);
      }
      const byFar = (a, b) => a.d - b.d;

      const prism = (it) => {
        const { cell, cx, cy, i, j } = it;
        const zt = clamp(cell.cum / zm, -1, 1) * H_FRAC;
        const zc = (st.sp >= 0) === (zt >= 0) ? zt : 0; // visible end cap: the end whose outward normal faces the camera
        const c = cell.cum < 0 ? NEG : POS;
        const t = Math.max(0.25, Math.min(1, Math.abs(cell.cum) / zm));
        const topA = cell.n === 0 ? t * 0.35 : t;
        SIDES.forEach(([nx, ny], e) => { // only sides facing the viewer; cos(pitch) < 0 flips which side that is
          if ((nx * st.s + ny * st.c) * st.cp >= 0) return;
          const f = e, g = (e + 1) % 4;
          path(ctx, [at(cx, cy, f, 0), at(cx, cy, g, 0), at(cx, cy, g, zt), at(cx, cy, f, zt)]);
          ctx.fillStyle = `rgba(${c.map((v) => Math.round(v * 0.55)).join(",")},${t})`; ctx.fill();
          ctx.strokeStyle = "rgba(2,6,23,0.5)"; ctx.stroke();
        });
        const cap = K.map((_, k) => at(cx, cy, k, zc));
        fills.push(bbox([...K.map((_, k) => at(cx, cy, k, 0)), ...K.map((_, k) => at(cx, cy, k, zt))]));
        path(ctx, cap);
        ctx.fillStyle = `rgba(${c.join(",")},${topA})`; ctx.fill();
        if (cell.n === 0) { ctx.setLineDash([3, 3]); ctx.strokeStyle = `rgba(${c.join(",")},0.9)`; }
        else ctx.strokeStyle = "rgba(2,6,23,0.5)";
        ctx.stroke(); ctx.setLineDash([]);
        hits.push({ poly: cap, i, j, cell, d: P(cx, cy, zc)[2] });
      };

      const nullCell = (it) => {
        const poly = K.map((_, k) => at(it.cx, it.cy, k, 0));
        path(ctx, poly);
        ctx.setLineDash([2, 3]); ctx.strokeStyle = "#64748B"; ctx.stroke(); ctx.setLineDash([]);
        hits.push({ poly, i: it.i, j: it.j, cell: null, d: it.d });
      };

      // draw order from above: negatives far->near, zero plane, empty outlines, positives far->near.
      // below the plane (sin(pitch) < 0) the groups swap, so the plane sits between the camera and the hidden group.
      const drawNeg = () => neg.sort(byFar).forEach(prism);
      const drawPos = () => pos.sort(byFar).forEach(prism);
      if (below) drawPos(); else drawNeg();
      const plane = [[gx(0), gy(0)], [gx(NB), gy(0)], [gx(NB), gy(nW)], [gx(0), gy(nW)]].map(([x, y]) => P(x, y, 0));
      path(ctx, plane);
      ctx.fillStyle = "rgba(148,163,184,0.22)"; ctx.fill();
      ctx.strokeStyle = "#475569"; ctx.lineWidth = 1.5; ctx.stroke(); ctx.lineWidth = 1;
      nulls.forEach(nullCell);
      if (below) drawNeg(); else drawPos();
      st.hits = hits.sort((a, b) => b.d - a.d); // near->far for hit-testing

      // labels: bucket labels on the nearer X edge, week labels on the nearer Y edge, Z axis at the left-most corner
      const off = 0.5 / Math.max(NB, nW); // label gap, same world size as before
      const tg = off + TG; // axis titles sit one tick row further out
      const yE = P(0, gy(0), 0)[2] > P(0, gy(nW), 0)[2] ? gy(0) : gy(nW);
      const xE = P(gx(NB), 0, 0)[0] > P(gx(0), 0, 0)[0] ? gx(NB) : gx(0); // right-hand edge, clear of the Z axis
      ctx.fillStyle = DIM; ctx.font = FONT; ctx.textBaseline = "middle"; ctx.textAlign = "center";
      const corners = [[gx(0), gy(0)], [gx(NB), gy(0)], [gx(NB), gy(nW)], [gx(0), gy(nW)]];
      const [zx, zy] = corners.reduce((a, b) => (P(b[0], b[1], 0)[0] < P(a[0], a[1], 0)[0] ? b : a));
      const ztop = P(zx, zy, H_FRAC), zbot = P(zx, zy, -H_FRAC), zero = P(zx, zy, 0);
      ctx.strokeStyle = LINE; ctx.beginPath(); ctx.moveTo(ztop[0], ztop[1]); ctx.lineTo(zbot[0], zbot[1]); ctx.stroke();
      // label boxes: titles are placed first; tick labels and titles never overlap a box, the Z axis line or a bar
      const placed = [];
      const zBox = { x0: ztop[0] - 2, x1: ztop[0] + 2, y0: Math.min(ztop[1], zbot[1]), y1: Math.max(ztop[1], zbot[1]) };
      placed.push(zBox); // the Z axis line
      const clear = (b) => !placed.some((q) => ov(q, b)) && !fills.some((q) => ov(q, b));
      const put = (t, x, y, a) => {
        if (!t) return;
        const w = ctx.measureText(t).width, x0 = (a === "left" ? x : a === "right" ? x - w : x - w / 2) - 2;
        const b = { x0, x1: x0 + w + 4, y0: y - 6, y1: y + 6 };
        if (!clear(b)) return; // tick label skipped
        placed.push(b);
        ctx.textAlign = a; ctx.fillText(t, x, y);
      };
      // axis title, same style: tries each anchor [x, y, align] (the two ends of its edge), nearest clear spot inside the canvas;
      // if no anchor has a clear spot the title is skipped for this frame (it never crosses the Z axis or a bar)
      const title = (t, anchors) => {
        const w = ctx.measureText(t).width;
        for (const [x, y, a] of anchors) {
          const x0 = a === "left" ? x : a === "right" ? x - w : x - w / 2;
          for (const [dx, dy] of NUDGE) {
            const xl = x0 + dx, yc = y + dy, b = { x0: xl - 2, x1: xl + w + 2, y0: yc - 6, y1: yc + 6 };
            if (b.x0 < 2 || b.x1 > W - 2 || b.y0 < 2 || b.y1 > H - 2 || !clear(b)) continue;
            placed.push(b); ctx.textAlign = "left"; ctx.fillText(t, xl, yc); return;
          }
        }
      };
      const outEdge = (e, d) => e + (e < 0 ? -d : d); // edge at ±0.5 pushed outward by d; both ends are tried, near one first
      const tp = [outEdge(yE, tg + 2 * TG), outEdge(-yE, tg + 2 * TG)].map((y) => P(0, y, 0));
      title("Time of day (ET, by exit)", tp.map((p) => [p[0], p[1], "center"]));
      const wp = [outEdge(xE, tg), outEdge(-xE, tg)].map((x) => P(x, 0, 0));
      title("Week", wp.map((p) => [p[0], p[1], p[0] > W / 2 ? "left" : "right"]));
      const [tzx, tzy] = P(zx, zy, H_FRAC + TG); // outer (+z) end of the Z axis
      title("Cumulative realized P&L ($)", [[tzx, tzy, "center"]]);
      put("+$" + usd0(zm), ztop[0] - 6, ztop[1], "right");
      put("$0", zero[0] - 6, zero[1], "right");
      put("−$" + usd0(zm), zbot[0] - 6, zbot[1], "right");
      const tk = off + TG; // time-of-day ticks: one step out so they clear the front bar bases
      for (let i = 0; i < NB; i += 2) {
        const [x, y] = P(gx(i + 0.5), yE + (yE < 0 ? -tk : tk), 0);
        put(bk[i] || "", x, y, "center");
      }
      // first and last week always get priority; the rest follow the regular step
      const step = Math.ceil(nW / 8);
      const wk = new Set([0, nW - 1]);
      for (let j = 0; j < nW; j += step) wk.add(j);
      for (const j of wk) {
        const [x, y] = P(xE + (xE < 0 ? -tg : tg), gy(j + 0.5), 0); // one step out, like the time ticks
        put(weeks[j].slice(5), x, y, x > st.ox ? "left" : "right"); // anchor away from the plate centre
      }
    }

    function hover(e) {
      const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      const h = st.hits.find((q) => inside(q.poly, x, y));
      if (!h) { tip.style.display = "none"; return; }
      const b0 = st.buckets[h.i] || "?";
      const head = `Week of ${esc(st.bot.weeks[h.j].slice(5))} · ${esc(b0)}–${bucketEnd(b0)}`;
      tip.innerHTML = h.cell
        ? `${head}<br>cumulative ${money(h.cell.cum)}<br>this week ${money(h.cell.pnl)} (${Number(h.cell.n) | 0} trade${Number(h.cell.n) === 1 ? "" : "s"})`
        : `${head}<br>empty: no trades yet`;
      tip.style.display = "block";
      tip.style.left = clamp(x + 12, 0, st.W - tip.offsetWidth) + "px";
      tip.style.top = clamp(y + 12, 0, st.H - tip.offsetHeight) + "px";
    }

    let tipT = 0;
    const hideTip = () => { clearTimeout(tipT); tipT = 0; tip.style.display = "none"; };
    // pointer set changed: 2+ pointers pinch (zoom only, no rotation); 1 pointer drags from its current spot (no jump)
    function rebase() {
      st.drag = null; st.pinch = null;
      const list = [...ptrs.values()];
      if (list.length >= 2) st.pinch = { d: Math.max(1, Math.hypot(list[0].x - list[1].x, list[0].y - list[1].y)), z: st.zoom };
      else if (list.length === 1) st.drag = { x: list[0].x, y: list[0].y, yaw: st.yaw, pitch: st.pitch };
    }
    canvas.addEventListener("pointerdown", (e) => {
      st.auto = false; // permanent: auto-rotate stops on first touch
      ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      canvas.setPointerCapture(e.pointerId);
      rebase();
      if (ptrs.size > 1) { hideTip(); return; }
      hover(e);
      if (e.pointerType !== "mouse") { clearTimeout(tipT); tipT = setTimeout(hideTip, 4000); } // touch/pen tip: 4 s
    });
    canvas.addEventListener("pointermove", (e) => {
      const p = ptrs.get(e.pointerId);
      if (p) { p.x = e.clientX; p.y = e.clientY; }
      if (ptrs.size > 1) { // pinch: zoom from the zoom at pinch start, no rotation
        if (st.pinch) {
          const [a, b] = [...ptrs.values()];
          st.zoom = clamp(st.pinch.z * Math.hypot(a.x - b.x, a.y - b.y) / st.pinch.d, 0.6, 4);
          hideTip();
          draw();
        }
        return;
      }
      if (!st.drag) return hover(e);
      st.yaw = wrapR(st.drag.yaw + (e.clientX - st.drag.x) * 0.5 * Math.PI / 180);
      st.pitch = clamp(st.drag.pitch + (e.clientY - st.drag.y) * 0.3, 10, 80);
      hideTip();
      draw();
    });
    const endPtr = (e) => { ptrs.delete(e.pointerId); rebase(); };
    canvas.addEventListener("pointerup", endPtr);
    canvas.addEventListener("pointercancel", endPtr);
    // mouse leaving hides the tip; a touch/pen tap keeps it until the next pointerdown elsewhere or 4 s
    canvas.addEventListener("pointerleave", (e) => { endPtr(e); if (e.pointerType === "mouse") hideTip(); });
    // desktop wheel zoom; interaction, so auto-rotate stops for good
    const onWheel = (e) => {
      e.preventDefault();
      st.auto = false;
      st.zoom = clamp(st.zoom * Math.exp(-e.deltaY * 0.0015), 0.6, 4);
      draw();
    };
    canvas.addEventListener("wheel", onWheel, { passive: false });
    const onDocDown = (e) => { if (e.target !== canvas) hideTip(); };
    document.addEventListener("pointerdown", onDocDown);

    // RAF loop only while auto-rotating and visible; otherwise draws happen on data/size/drag changes
    function shouldRun() {
      return canvas.isConnected && canvas.clientWidth > 0 && canvas.clientHeight > 0 && !document.hidden;
    }
    function frame(t) {
      st.raf = 0;
      if (!st.auto || !shouldRun()) return;
      if (st.last) st.yaw = wrapR(st.yaw + (t - st.last) / 1000 * 6 * Math.PI / 180);
      st.last = t;
      draw();
      st.raf = requestAnimationFrame(frame);
    }
    function start() {
      if (st.raf || !st.auto || !st.bot.weeks.length || !shouldRun()) return;
      st.last = 0;
      st.raf = requestAnimationFrame(frame);
    }
    const onVis = () => start();
    document.addEventListener("visibilitychange", onVis);
    const ro = new ResizeObserver(() => { size(); draw(); start(); });
    ro.observe(container);

    size(); draw(); start();

    return {
      update(b, o) { setData(b, o); size(); draw(); start(); },
      destroy() {
        cancelAnimationFrame(st.raf); st.raf = 0; st.auto = false;
        canvas.removeEventListener("wheel", onWheel);
        ro.disconnect();
        document.removeEventListener("visibilitychange", onVis);
        document.removeEventListener("pointerdown", onDocDown);
        hideTip();
        canvas.remove(); tip.remove();
      },
    };
  }

  window.Surface3D = { mount };
})();
