// PlaytestSurvey.jsx — live D3 view of the "Together to the Beyond" playtest survey.
// Reads the Google Sheet every time the page loads, so new rows appear automatically.
//
// One chart: every player is a dot in each question's swarm. Hover (or tap) a dot to
// trace that player through all their answers.
import { useEffect, useMemo, useRef, useState } from "react";
import * as d3 from "d3";
// Side-effect import: adds .transition() to selections. Without it, the production
// build tree-shakes d3-transition away (d3 is marked side-effect free) and the chart crashes.
import "d3-transition";
import "./PlaytestSurvey.css";

// The sheet must stay "Anyone with the link can view".
const SHEET_ID = "1StcqNslfrLbE90VQkyHaGtesoviJ5XZV9MihRBx2Cxs";
const CSV_URL = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/export?format=csv`;

// Short labels for the chart. Any new Q column falls back to the full question text from the sheet.
const SHORT = {
  Q1: "I was familiar with Chinese funeral rituals",
  Q2: "The rules were easy to understand",
  Q3: "I understood what I was expected to do",
  Q4: "I felt pressure from limited resources",
  Q5: "It was hard to balance funeral and personal tasks",
  Q6: "I felt responsible for the group finishing",
  Q7: "I was comfortable asking others for help",
  Q8: "My role in the family shaped my decisions",
  Q9: "The rituals felt like exhausting obligations",
};
// Roles from the "Identity ID" column, merged into groups and listed from closest kin outward.
// Unknown roles still show up, after these.
const ROLE_GROUP = { mom: "Parent", dad: "Parent", mother: "Parent", father: "Parent", parent: "Parent", relatives: "Relative", relative: "Relative", "close friend": "Close friend" };
const ROLE_ORDER = ["Spouse", "Parent", "Kid", "Sibling", "Relative", "Close friend", "Colleague"];
const roleGroup = (id) => {
  const k = String(id || "").trim().toLowerCase();
  if (!k) return "Unknown";
  return ROLE_GROUP[k] || k.charAt(0).toUpperCase() + k.slice(1);
};
const plural = (g) => (/s$/.test(g) ? g : g + "s");

const V = [-3, -2, -1, 0, 1, 2, 3];
const VL = { "-3": "Strongly disagree", "-2": "Disagree", "-1": "Slightly disagree", 0: "Neutral", 1: "Slightly agree", 2: "Agree", 3: "Strongly agree" };
const answerColor = (v) => `var(--sv-${v < 0 ? "n" + -v : v > 0 ? "p" + v : "z"})`;
const sgn = (x, d = 1) => (x > 0 ? "+" : x < 0 ? "−" : "") + Math.abs(x).toFixed(d);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const reduceMotion = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/* ---------- data ---------- */
function parseSheet(text) {
  const raw = d3.csvParseRows(text);
  const h = raw.findIndex((r) => r.some((c) => c.trim() === "Session ID"));
  if (h < 0) throw new Error("Couldn't find the header row (a row containing “Session ID”).");
  const head = raw[h].map((c) => c.trim());
  const full = raw[h - 1] || [];
  const idx = (name) => head.indexOf(name);
  const qKeys = head.filter((c) => /^Q\d+$/.test(c));
  const label = Object.fromEntries(qKeys.map((k) => [k, SHORT[k] || (full[idx(k)] || k).trim()]));
  const rows = raw
    .slice(h + 1)
    .filter((r) => (r[idx("Session ID")] ?? "").trim() !== "" && qKeys.some((k) => (r[idx(k)] ?? "").trim() !== ""))
    .map((r) => {
      const o = {};
      head.forEach((c, i) => c && (o[c] = (r[i] ?? "").trim()));
      qKeys.forEach((k) => (o[k] = o[k] === "" ? null : +o[k]));
      o.group = roleGroup(o["Identity ID"]);
      return o;
    });
  return { rows, qKeys, label };
}

function summarize({ rows, qKeys, label }) {
  const q = qKeys.map((k) => {
    const vals = rows.map((r) => r[k]).filter((v) => v != null);
    return {
      k, l: label[k], n: vals.length,
      m: d3.mean(vals) ?? 0, sd: d3.deviation(vals) ?? 0,
      agree: vals.filter((v) => v > 0).length, disagree: vals.filter((v) => v < 0).length,
    };
  });
  const sessions = d3.groups(rows, (r) => r["Session ID"]);
  const rank = (g) => (ROLE_ORDER.indexOf(g) + 1 || 99);
  const roles = d3.groups(rows, (r) => r.group)
    .sort((a, b) => rank(a[0]) - rank(b[0]) || a[0].localeCompare(b[0]))
    .map(([g, rs]) => ({
      g,
      n: rs.length,
      m: Object.fromEntries(qKeys.map((k) => [k, d3.mean(rs, (r) => r[k])])),
    }));
  return {
    q, sessions, roles,
    overview: overview(q),
    findings: findings(rows, qKeys),
  };
}

// Three at-a-glance cards: the question with the most agreement, the most divided, the most rejected.
function overview(q) {
  if (!q.length) return [];
  const top = [...q].sort((a, b) => b.m - a.m)[0];
  const split = [...q].sort((a, b) => b.sd - a.sd)[0];
  const low = [...q].sort((a, b) => a.m - b.m)[0];
  return [
    { key: "o-agree", kick: "Almost everyone agreed", text: `“${top.l}”`, stat: `${top.agree} of ${top.n} agreed`, rows: [top.k], players: null },
    { key: "o-split", kick: "Players were split", text: `“${split.l}”`, stat: `${split.agree} agreed · ${split.disagree} disagreed`, rows: [split.k], players: null },
    { key: "o-low", kick: "Most pushed back", text: `“${low.l}”`, stat: `${low.disagree} of ${low.n} disagreed`, rows: [low.k], players: null },
  ];
}

// The three headline findings from the analysis, recomputed live from the sheet.
// Each names the rows and players it highlights in the chart.
function findings(rows, qKeys) {
  const has = (...ks) => ks.every((k) => qKeys.includes(k));
  const ids = (f) => new Set(rows.map((r, p) => (f(r) ? p : -1)).filter((p) => p >= 0));
  const out = [];
  if (has("Q9")) {
    const n = rows.filter((r) => r.Q9 != null).length, dis = rows.filter((r) => r.Q9 < 0).length;
    out.push({
      key: "ritual", kick: "The ritual, or who does it?",
      text: `${dis} of ${n} players disagreed that the rituals felt like exhausting obligations.`,
      stat: "In interviews, some saw rituals as a way through sadness and a last act of care; others asked why a few people carry most of the work.",
      rows: ["Q9"], players: ids((r) => r.Q9 < 0),
    });
  }
  if (has("Q5", "Q9")) {
    const tired = rows.filter((r) => r.Q9 > 0), squeezed = tired.filter((r) => r.Q5 >= 2).length;
    if (tired.length) out.push({
      key: "crowded", kick: "When life was crowded out",
      text: "Players who did find them exhausting also struggled to balance funeral and personal tasks.",
      stat: `${squeezed === tired.length ? "All" : squeezed + " of"} ${tired.length} rated balancing +2 or higher`,
      rows: ["Q5", "Q9"], players: ids((r) => r.Q9 > 0),
    });
  }
  if (has("Q1", "Q4")) {
    const avg = (f) => d3.mean(rows.filter(f), (r) => r.Q4);
    const newTo = avg((r) => r.Q1 < 0), knew = avg((r) => r.Q1 > 0);
    if (newTo != null && knew != null) out.push({
      key: "familiar", kick: "Knowing the customs helped",
      text: "Players new to Chinese funeral rituals felt more pressure from limited resources.",
      stat: `Resource pressure: ${sgn(newTo)} new to them · ${sgn(knew)} familiar`,
      rows: ["Q1", "Q4"], players: ids((r) => r.Q1 < 0),
    });
  }
  return out;
}

/* ---------- component ---------- */
export default function PlaytestSurvey({ csvUrl = CSV_URL }) {
  const [state, setState] = useState({ status: "loading" });
  const [width, setWidth] = useState(0);
  const [role, setRole] = useState(null);
  const roleRef = useRef(role);
  roleRef.current = role;
  const [active, setActive] = useState(null); // key of the selected finding card
  const activeRef = useRef(active);
  activeRef.current = active;
  const wrapRef = useRef(null);
  const svgRef = useRef(null);
  const tipRef = useRef(null);
  const chart = useRef({ played: false, spotlight: null, applyRole: null });

  useEffect(() => {
    let alive = true;
    fetch(csvUrl, { cache: "no-store" })
      .then((r) => { if (!r.ok) throw new Error(`Sheet returned ${r.status}`); return r.text(); })
      .then((t) => alive && setState({ status: "ready", data: parseSheet(t) }))
      .catch((e) => alive && setState({ status: "error", error: e.message }));
    return () => { alive = false; };
  }, [csvUrl]);

  const data = state.data;
  const S = useMemo(() => (data ? summarize(data) : null), [data]);

  // Track the container width (rounded, so tiny layout jitters don't redraw).
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(Math.round(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, [state.status]);

  /* ---- build the swarm ---- */
  useEffect(() => {
    if (!data || !width || !svgRef.current) return;
    const { rows, qKeys } = data;
    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const narrow = width < 560;
    const R = narrow ? 4.2 : 5.6;
    const rowH = narrow ? 76 : 86, top = 34, H = top + qKeys.length * rowH;
    const x = d3.scaleLinear([-3, 3], [R * 2 + 2, width - (narrow ? 40 : 56) - R * 2]);
    const band = rowH * 0.27;
    const yMid = (i) => top + i * rowH + rowH * 0.6;
    svg.attr("width", width).attr("height", H).attr("viewBox", `0 0 ${width} ${H}`);

    // Axis: value grid + end words
    const axis = svg.append("g").attr("class", "sv-axis");
    V.forEach((v) => {
      axis.append("line").attr("data-grid", 1).attr("x1", x(v)).attr("x2", x(v)).attr("y1", top - 4).attr("y2", H)
        .attr("class", v === 0 ? "sv-grid sv-grid--zero" : "sv-grid");
      axis.append("text").attr("class", "sv-t2").attr("x", x(v)).attr("y", top - 12).attr("text-anchor", "middle").text(v > 0 ? "+" + v : v);
    });
    axis.append("text").attr("class", "sv-t2 sv-end").attr("x", x(-3) - R * 2).attr("y", 10).text("← Disagree");
    axis.append("text").attr("class", "sv-t2 sv-end").attr("x", x(3) + R * 2).attr("y", 10).attr("text-anchor", "end").text("Agree →");
    axis.append("text").attr("class", "sv-t2").attr("x", width).attr("y", top - 12).attr("text-anchor", "end").text("avg");

    // Nodes: one per answer
    const nodes = [];
    rows.forEach((r, p) => qKeys.forEach((k, i) => {
      const v = r[k];
      if (v == null) return;
      nodes.push({ p, k, v, i, r, tx: x(v), ty: yMid(i), x: x(0) + (Math.random() - 0.5) * 30, y: yMid(i) + (Math.random() - 0.5) * band });
    }));
    const thread = svg.append("path").attr("class", "sv-thread");

    // Rows: label, average tick, average number, and that question's dots.
    // Each row is its own group so rows can slide together when a finding is selected.
    const offset = qKeys.map(() => 0);
    let visibleRows = null; // set of question keys shown while a card is selected; null = all
    const rowG = svg.append("g").selectAll("g").data(S.q).join("g").attr("class", "sv-rowg");
    rowG.append("line").attr("class", "sv-sep").attr("x1", 0).attr("x2", width)
      .attr("y1", (_, i) => top + i * rowH).attr("y2", (_, i) => top + i * rowH);
    rowG.append("text").attr("class", "sv-q").attr("x", 0).attr("y", (_, i) => top + i * rowH + 18)
      .text((d) => (narrow ? d.l : `${d.k}  ${d.l}`));
    const avgTick = rowG.append("line").attr("class", "sv-avg")
      .attr("x1", x(0)).attr("x2", x(0))
      .attr("y1", (_, i) => yMid(i) - band - 4).attr("y2", (_, i) => yMid(i) + band + 4);
    const roleTick = rowG.append("line").attr("class", "sv-roleavg").style("opacity", 0)
      .attr("x1", x(0)).attr("x2", x(0))
      .attr("y1", (_, i) => yMid(i) - band - 4).attr("y2", (_, i) => yMid(i) + band + 4);
    const avgNum = rowG.append("text").attr("class", "sv-avgnum").attr("x", width).attr("y", (_, i) => yMid(i) + 5).attr("text-anchor", "end")
      .text((d) => sgn(d.m));

    const dots = rowG.append("g").selectAll("circle").data((q) => nodes.filter((n) => n.k === q.k)).join("circle")
      .attr("class", "sv-dot").attr("r", R).attr("cx", (d) => d.x).attr("cy", (d) => d.y)
      .attr("fill", (d) => answerColor(d.v));

    const sim = d3.forceSimulation(nodes)
      .force("x", d3.forceX((d) => d.tx).strength(0.32))
      .force("y", d3.forceY((d) => d.ty).strength(0.07))
      .force("collide", d3.forceCollide(R + 1.1).iterations(3))
      .alphaDecay(0.028)
      .stop();
    const clamp = () => nodes.forEach((d) => { d.y = Math.max(d.ty - band, Math.min(d.ty + band, d.y)); });
    const render = () => dots.attr("cx", (d) => d.x).attr("cy", (d) => d.y);
    sim.on("tick", () => { clamp(); render(); });

    const moveAvg = (animate) => {
      const t = animate ? avgTick.transition().delay(350).duration(900).ease(d3.easeCubicOut) : avgTick;
      t.attr("x1", (d) => x(d.m)).attr("x2", (d) => x(d.m));
    };

    let io;
    if (chart.current.played || reduceMotion()) {
      for (let i = 0; i < 320; i++) { sim.tick(); clamp(); }
      render(); moveAvg(false);
    } else {
      dots.attr("opacity", 0);
      io = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        chart.current.played = true;
        dots.transition().duration(500).delay((d) => d.i * 40).attr("opacity", 1);
        sim.alpha(1).restart();
        moveAvg(true);
      }, { threshold: 0.2 });
      io.observe(svgRef.current);
    }

    // Hover / tap: trace one player through every question
    const tip = tipRef.current;
    const line = d3.line().x((d) => d.x).y((d) => d.y + offset[d.i]).curve(d3.curveCatmullRom.alpha(0.5));
    let pinned = null;
    const showTip = (e, d) => {
      const r = d.r;
      const val = (c) => (r[c] === "" || r[c] == null ? "–" : esc(r[c]));
      tip.innerHTML =
        `<b>${esc(r["Identity ID"] || "Player")}</b> · session ${esc(r["Session ID"])}<br><span>${esc(d.k)}: ${VL[d.v]}</span>` +
        `<div class="sv-tip-end"><span>Left at the end</span>` +
        `<div class="sv-tip-res"><em>${val("Remaining E")}</em> energy<em>${val("Remaining M")}</em> money<em>${val("Yellow in Hand")}</em> yellow cards</div></div>`;
      tip.style.opacity = 1;
      const tx = Math.min(e.clientX + 14, window.innerWidth - tip.offsetWidth - 8);
      const ty = e.clientY + 16 + tip.offsetHeight > window.innerHeight ? e.clientY - tip.offsetHeight - 10 : e.clientY + 16;
      tip.style.left = tx + "px"; tip.style.top = ty + "px";
    };
    const focus = (p) => {
      const mine = nodes.filter((n) => n.p === p && (!visibleRows || visibleRows.has(n.k))).sort((a, b) => a.i - b.i);
      dots.classed("is-dim", (n) => n.p !== p).classed("is-on", (n) => n.p === p);
      dots.filter((n) => n.p === p).raise();
      thread.attr("d", line(mine)).style("opacity", 1);
      const len = thread.node().getTotalLength();
      thread.attr("stroke-dasharray", `${len} ${len}`).attr("stroke-dashoffset", len)
        .transition().duration(reduceMotion() ? 0 : 450).ease(d3.easeCubicOut).attr("stroke-dashoffset", 0);
    };
    const clear = () => {
      dots.classed("is-dim", false).classed("is-on", false);
      thread.interrupt().style("opacity", 0);
      tip.style.opacity = 0;
    };
    dots
      .on("pointerenter", (e, d) => { if (pinned == null) focus(d.p); showTip(e, d); })
      .on("pointermove", (e, d) => showTip(e, d))
      .on("pointerleave", () => { if (pinned == null) clear(); else tip.style.opacity = 0; })
      .on("click", (e, d) => { e.stopPropagation(); pinned = pinned === d.p ? null : d.p; if (pinned == null) clear(); else { focus(d.p); showTip(e, d); } });
    svg.on("click", () => { pinned = null; clear(); });
    const hideTip = () => { tip.style.opacity = 0; };
    window.addEventListener("scroll", hideTip, { passive: true });

    // Role picker: spotlight one role's players and show that role's average per question
    chart.current.applyRole = (g, animate = true) => {
      const info = g && S.roles.find((r) => r.g === g);
      const dur = animate && !reduceMotion() ? 600 : 0;
      // Drop a pinned trace if that player isn't in the chosen role
      if (info && pinned != null && rows[pinned].group !== g) { pinned = null; clear(); }
      dots.classed("is-out", (d) => !!info && d.r.group !== g).classed("is-role", (d) => !!info && d.r.group === g);
      if (info) dots.filter((d) => d.r.group === g).raise();
      roleTick.transition().duration(dur).ease(d3.easeCubicOut)
        .style("opacity", (d) => (info && info.m[d.k] != null ? 1 : 0))
        .attr("x1", (d) => x(info?.m[d.k] ?? d.m)).attr("x2", (d) => x(info?.m[d.k] ?? d.m));
      avgNum.classed("is-role", !!info).text((d) => sgn(info && info.m[d.k] != null ? info.m[d.k] : d.m));
    };
    chart.current.applyRole(roleRef.current, false);

    // Finding cards: collapse the chart to the questions behind a finding and light up its players
    chart.current.spotlight = (f, animate = true) => {
      const dur = animate && !reduceMotion() ? 650 : 0;
      const show = (k) => !f || f.rows.includes(k);
      visibleRows = f ? new Set(f.rows) : null;
      let slot = 0;
      qKeys.forEach((k, i) => {
        if (show(k)) { offset[i] = (slot - i) * rowH; slot++; }
        else offset[i] = 0;
      });
      const newH = top + slot * rowH;
      pinned = null; clear();
      rowG.classed("is-hidden", (d) => !show(d.k))
        .transition().duration(dur).ease(d3.easeCubicInOut)
        .attr("transform", (_, i) => `translate(0,${offset[i]})`);
      svg.transition().duration(dur).ease(d3.easeCubicInOut)
        .attr("height", newH).attr("viewBox", `0 0 ${width} ${newH}`);
      axis.selectAll("line[data-grid]").transition().duration(dur).ease(d3.easeCubicInOut).attr("y2", newH);
      if (f && f.players) {
        dots.classed("is-out", (d) => !f.players.has(d.p)).classed("is-role", false);
        dots.filter((d) => f.players.has(d.p)).raise();
      } else if (f) {
        dots.classed("is-out", false).classed("is-role", false);
      } else {
        chart.current.applyRole(roleRef.current, false);
      }
    };
    chart.current.spotlight([...S.overview, ...S.findings].find((f) => f.key === activeRef.current), false);

    return () => { sim.stop(); io?.disconnect(); window.removeEventListener("scroll", hideTip); };
  }, [data, S, width]);

  useEffect(() => { chart.current.applyRole?.(role); }, [role]);
  useEffect(() => { chart.current.spotlight?.(S && [...S.overview, ...S.findings].find((f) => f.key === active)); }, [active, S]);


  if (state.status === "loading") return <div className="sv"><p className="sv-sub">Loading the latest playtest survey…</p></div>;
  if (state.status === "error") return <div className="sv"><p className="sv-sub">Couldn't load the survey sheet ({state.error}). Check that it is shared as “Anyone with the link can view”.</p></div>;

  const { rows } = data;
  const activeFinding = active && [...S.overview, ...S.findings].find((f) => f.key === active);
  const card = (f) => (
    <button type="button" key={f.key} className="sv-card" aria-pressed={active === f.key} onClick={() => pickFinding(f.key)}>
      <span className="sv-kick">{f.kick}</span>
      <span className="sv-quote">{f.text}</span>
      <span className="sv-stat">{f.stat}</span>
    </button>
  );
  const pickFinding = (k) => { setRole(null); setActive(active === k ? null : k); };
  const pickRole = (g) => { setActive(null); setRole(g); };
  const picked = role && S.roles.find((r) => r.g === role);

  return (
    <div className="sv">
      <div className="sv-cards">{S.overview.map(card)}</div>

      <p className="sv-sub">Each dot is one player. <b>Hover or tap a dot</b> to follow that player through every answer. Click any card, above or below the chart, to focus on its questions.</p>

      <div className="sv-roles" role="group" aria-label="Highlight a game role">
        <span className="sv-roles-label">Game role</span>
        <button type="button" aria-pressed={!role && !active} onClick={() => pickRole(null)}>Everyone <span>{rows.length}</span></button>
        {S.roles.map((r) => (
          <button type="button" key={r.g} aria-pressed={role === r.g} onClick={() => pickRole(role === r.g ? null : r.g)}>
            {r.g} <span>{r.n}</span>
          </button>
        ))}
      </div>


      <div className="sv-legend" aria-hidden="true">
        <span>Disagree</span>
        {V.map((v) => <i key={v} style={{ background: answerColor(v) }} />)}
        <span>Agree</span>
        <span className="sv-legend-avg"><em />everyone's average</span>
        {picked && <span className="sv-legend-avg sv-legend-role"><em />{plural(picked.g).toLowerCase()}' average</span>}
      </div>

      {activeFinding && (
        <div className="sv-focusbar">
          <span><b>{activeFinding.kick}</b> · showing {activeFinding.rows.length === 1 ? "1 question" : `${activeFinding.rows.length} questions`}{activeFinding.players ? `, ${activeFinding.players.size} highlighted players` : ""}</span>
          <button type="button" onClick={() => setActive(null)}>Show all questions</button>
        </div>
      )}

      <div className="sv-fig" ref={wrapRef}><svg ref={svgRef} role="img" aria-label={`Swarm chart of ${rows.length} players' answers to ${data.qKeys.length} survey questions, from strongly disagree to strongly agree`} /></div>

      {S.findings.length > 0 && (
        <>
          <p className="sv-cards-label">What it adds up to</p>
          <div className="sv-cards sv-cards--findings">{S.findings.map(card)}</div>
        </>
      )}

      <p className="sv-fresh">Live from the playtest survey · {rows.length} players · {S.sessions.length} sessions</p>
      <div className="sv-tip" ref={tipRef} role="tooltip" />
    </div>
  );
}
