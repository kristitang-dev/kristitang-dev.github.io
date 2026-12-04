// RitualPathways.jsx — D3 view of how physical demands, emotional demands and social
// expectations act on each other (Discussion, Together to the Beyond).
// Hover an arrow or a row to see one pathway; click a node to keep only its pathways.
import { useEffect, useRef, useState } from "react";
import * as d3 from "d3";
import "d3-transition"; // see PlaytestSurvey.jsx: keeps .transition() in the production build
import "./RitualPathways.css";

const NODES = [
  { id: "X", label: ["Social", "expectations"], x: 240, y: 70, c: "#c8553d" },
  { id: "P", label: ["Physical", "demands"], x: 88, y: 318, c: "#b07512" },
  { id: "E", label: ["Emotional", "demands"], x: 392, y: 318, c: "#4f6f9f" },
];
const NODE = Object.fromEntries(NODES.map((n) => [n.id, n]));
const NAME = { X: "Expectations", P: "Physical", E: "Emotional" };

const PATHS = [
  { s: "P", t: "E", k: 0.16, m: "Running short of time and money makes rituals feel less meaningful", e: "Resource pressure and burden, ρ = .53; “the burden is more in the time” (Session 4)" },
  { s: "P", t: "E", k: 0.4, m: "Practical tasks leave less room to mourn", e: "All 4 players who found the rituals exhausting rated balancing +2 or higher; Cancel Personal Plans card (Session 3)" },
  { s: "X", t: "P", k: 0.16, m: "Family roles decide whose time, money and sleep get spent", e: "Ancestral rites for the father’s side prepared mainly by the mother (Session 2); opposite loads at one table (Session 1)" },
  { s: "X", t: "E", k: 0.16, m: "Fear of judgement can turn mourning into a performance", e: "Fear of being “looked down on”; outsourced mourning (Session 5)" },
  { s: "X", t: "E", k: 0.4, m: "Expectations decide whose grief is recognised and whose is overlooked", e: "Colleague and grandchild accounts (Sessions 5, 7)" },
  { s: "E", t: "P", k: 0.16, m: "Love can make heavy costs feel worth paying", e: "Costly acts as “one last thing” (Sessions 3, 6); chosen vegetarianism (Session 2)" },
  { s: "E", t: "X", k: 0.16, m: "When people want to do it, duty and care become hard to tell apart", e: "Not knowing “whether they are performing or sincere” (Session 5)" },
];

const R = 46;

// Quadratic curve from node s to node t, bent sideways by k, trimmed to the node circles.
function geometry(p) {
  const a = NODE[p.s], b = NODE[p.t];
  const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy);
  const cx = (a.x + b.x) / 2 + (dy / len) * len * p.k;
  const cy = (a.y + b.y) / 2 - (dx / len) * len * p.k;
  const edge = (n, gap) => {
    const ux = cx - n.x, uy = cy - n.y, ul = Math.hypot(ux, uy);
    return [n.x + (ux / ul) * (R + gap), n.y + (uy / ul) * (R + gap)];
  };
  const [x0, y0] = edge(a, 4), [x1, y1] = edge(b, 9);
  return {
    d: `M${x0},${y0} Q${cx},${cy} ${x1},${y1}`,
    mid: [0.25 * x0 + 0.5 * cx + 0.25 * x1, 0.25 * y0 + 0.5 * cy + 0.25 * y1],
  };
}

export default function RitualPathways() {
  const svgRef = useRef(null);
  const [hover, setHover] = useState(null); // pathway index
  const [node, setNode] = useState(null); // pinned node id

  // Which pathways are lit: the hovered one, else every pathway touching the pinned node.
  const lit = (i) =>
    hover != null ? i === hover : node ? PATHS[i].s === node || PATHS[i].t === node : null;

  /* ---- draw once ---- */
  useEffect(() => {
    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const defs = svg.append("defs");
    const marker = (id, color) =>
      defs.append("marker").attr("id", id).attr("viewBox", "0 0 10 10").attr("refX", 2).attr("refY", 5)
        .attr("markerWidth", 7).attr("markerHeight", 7).attr("orient", "auto-start-reverse")
        .append("path").attr("d", "M0,1 L8,5 L0,9 z").attr("fill", color);
    marker("rp-arrow", "#c9c6bf");
    NODES.forEach((n) => marker(`rp-arrow-${n.id}`, n.c));

    const geo = PATHS.map(geometry);

    // soft disc behind the diagram; its rim runs through the three node centres
    const bg = svg.append("circle").attr("class", "rp-bg").attr("cx", 240).attr("cy", 240.6).attr("r", 170.6);

    const edges = svg.append("g").selectAll("g").data(PATHS).join("g")
      .attr("class", "rp-edge").attr("data-i", (_, i) => i);
    // wide invisible stroke so thin arrows are easy to hover
    edges.append("path").attr("class", "rp-hit").attr("d", (_, i) => geo[i].d)
      .on("mouseenter", (_, d) => setHover(PATHS.indexOf(d)))
      .on("mouseleave", () => setHover(null));
    const lines = edges.append("path").attr("class", "rp-line").attr("d", (_, i) => geo[i].d)
      .attr("marker-end", "url(#rp-arrow)");
    const flow = edges.append("path").attr("class", "rp-flow").attr("d", (_, i) => geo[i].d)
      .attr("stroke", (d) => NODE[d.s].c);
    // badges sit in their own layer above every arrow
    const badgeLayer = svg.append("g");
    const badge = badgeLayer.selectAll("g").data(PATHS).join("g").attr("class", "rp-badge")
      .attr("data-i", (_, i) => i).attr("transform", (_, i) => `translate(${geo[i].mid})`);
    badge.append("circle").attr("r", 10);
    badge.append("text").attr("dy", "0.35em").text((_, i) => i + 1);

    const nodes = svg.append("g").selectAll("g").data(NODES).join("g")
      .attr("class", "rp-node").attr("data-id", (d) => d.id)
      .attr("transform", (d) => `translate(${d.x},${d.y})`)
      .attr("tabindex", 0).attr("role", "button")
      .attr("aria-label", (d) => `Show pathways involving ${d.label.join(" ")}`)
      .on("click", (_, d) => setNode((cur) => (cur === d.id ? null : d.id)))
      .on("keydown", (ev, d) => {
        if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); setNode((cur) => (cur === d.id ? null : d.id)); }
      });
    nodes.append("circle").attr("r", R).attr("stroke", (d) => d.c);
    nodes.append("text").attr("y", -4).selectAll("tspan").data((d) => d.label).join("tspan")
      .attr("x", 0).attr("dy", (_, i) => (i ? "1.15em" : "-0.15em")).text((t) => t);

    // Intro: nodes fade in, then arrows draw one after another.
    if (reduce) return;
    nodes.attr("opacity", 0);
    bg.attr("opacity", 0);
    badge.attr("opacity", 0);
    lines.each(function () {
      const L = this.getTotalLength();
      d3.select(this).attr("stroke-dasharray", `${L} ${L}`).attr("stroke-dashoffset", L).attr("marker-end", null);
    });
    let io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      bg.transition().duration(700).attr("opacity", 1);
      nodes.transition().duration(500).delay((_, i) => i * 120).attr("opacity", 1);
      lines.transition().delay((_, i) => 450 + i * 160).duration(650).ease(d3.easeCubicOut)
        .attr("stroke-dashoffset", 0)
        .on("end", function () { d3.select(this).attr("stroke-dasharray", null).attr("marker-end", "url(#rp-arrow)"); });
      badge.transition().delay((_, i) => 800 + i * 160).duration(300).attr("opacity", 1);
    }, { threshold: 0.35 });
    io.observe(svgRef.current);
    return () => io.disconnect();
  }, []);

  /* ---- highlight ---- */
  useEffect(() => {
    const svg = d3.select(svgRef.current);
    svg.selectAll(".rp-edge").each(function () {
      const i = +this.dataset.i, on = lit(i);
      const g = d3.select(this).classed("is-on", on === true).classed("is-dim", on === false);
      const line = g.select(".rp-line");
      svg.select(`.rp-badge[data-i="${i}"]`).classed("is-on", on === true).classed("is-dim", on === false);
      if (line.attr("stroke-dasharray")) return; // still drawing in
      line.attr("marker-end", on ? `url(#rp-arrow-${PATHS[i].s})` : "url(#rp-arrow)");
    });
    svg.selectAll(".rp-node").each(function () {
      const id = this.dataset.id;
      const touched = hover != null ? PATHS[hover].s === id || PATHS[hover].t === id : node ? true : null;
      d3.select(this).classed("is-pinned", node === id).classed("is-dim", touched === false)
        .attr("aria-pressed", node === id);
    });
  }, [hover, node]);

  const shown = PATHS.map((p, i) => ({ ...p, i })).filter((p) => !node || p.s === node || p.t === node);

  return (
    <div className="rp">
      <figure className="rp-fig">
        <svg ref={svgRef} viewBox="28 14 424 404" role="img" aria-label="Diagram of seven pathways between physical demands, emotional demands and social expectations" />
        <figcaption className="rp-hint">
          {node ? (
            <>Showing pathways involving <b>{NAME[node]}</b> · <button type="button" onClick={() => setNode(null)}>show all</button></>
          ) : (
            "Hover an arrow for its pathway. Click a circle to keep only its pathways."
          )}
        </figcaption>
      </figure>
      <ol className="rp-list">
        {shown.map((p) => (
          <li
            key={p.i}
            className={hover == null ? "" : hover === p.i ? "is-on" : "is-dim"}
            onMouseEnter={() => setHover(p.i)}
            onMouseLeave={() => setHover(null)}
          >
            <span className="rp-num">{p.i + 1}</span>
            <div>
              <div className="rp-dir">
                <em style={{ color: NODE[p.s].c }}>{NAME[p.s]}</em> → <em style={{ color: NODE[p.t].c }}>{NAME[p.t]}</em>
              </div>
              <div className="rp-mech">{p.m}</div>
              <div className="rp-ev">{p.e}</div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
