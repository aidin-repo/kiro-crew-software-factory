import { jsxs as r, jsx as e, Fragment as R } from "react/jsx-runtime";
import { useAppApi as Re } from "@kirocrew/app-sdk";
import { PageHeader as Te, StatCard as M, CardTitle as L, Card as W } from "@kirocrew/app-sdk/ui";
import { AlertTriangle as ue, Activity as ye, CircleDot as Me, RefreshCw as Ae, Clock as xe, GitPullRequest as we, Zap as ie, Eye as ke, ExternalLink as Y, CheckCircle2 as Pe, Bot as Ne, Server as Ee, X as _e } from "lucide-react";
import { useState as y, useEffect as q, useRef as Be, useCallback as de, useMemo as pe } from "react";
const A = "/apps/software-factory/api", P = (t) => {
  if (t == null) return "–";
  const a = Math.round(t / 1e3);
  if (a < 60) return `${a}s`;
  const s = Math.floor(a / 60);
  return s < 60 ? `${s}m ${a % 60}s` : `${Math.floor(s / 60)}h ${s % 60}m`;
}, U = (t) => {
  if (!t) return "–";
  const a = Math.max(0, Date.now() / 1e3 - t);
  return a < 60 ? `${Math.round(a)}s ago` : a < 3600 ? `${Math.round(a / 60)}m ago` : a < 86400 ? `${Math.round(a / 3600)}h ago` : `${Math.round(a / 86400)}d ago`;
}, te = (t) => t ? new Date(t * 1e3).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }) : "–", O = (t) => t.replace("delivery-", "").replace("github-", ""), je = {
  "delivery-planner": "var(--info)",
  "delivery-implementer": "var(--accent)",
  "delivery-reviewer": "var(--warn)",
  "delivery-scribe": "var(--ok)",
  "github-worker": "var(--muted-strong)",
  "pr-gate": "var(--text)"
}, D = (t) => je[t] ?? "var(--muted)", fe = {
  planning: "var(--info)",
  "needs-owner": "var(--warn)",
  implementing: "var(--accent)",
  review: "var(--warn)",
  fixing: "var(--warn)",
  gate: "var(--muted-strong)",
  approving: "var(--muted-strong)",
  ready: "var(--ok)",
  parked: "var(--danger)",
  shipped: "var(--ok)"
}, $e = (t) => t === "completed" ? "var(--ok)" : t === "running" ? "var(--accent)" : "var(--danger)", We = `
.sf-root{display:flex;flex-direction:column;min-height:0;flex:1;color:var(--text)}
.sf-body{padding:0 24px 32px;overflow-y:auto;flex:1;min-height:0}
.sf-row{display:flex;align-items:center;gap:8px}
.sf-stats{display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));margin-bottom:18px}
.sf-tabs{display:inline-flex;gap:2px;padding:3px;border-radius:10px;background:var(--bg-elevated);border:1px solid var(--border);margin-bottom:16px}
.sf-tab{border:0;background:transparent;color:var(--muted);padding:6px 14px;border-radius:8px;font-size:13px;cursor:pointer;font-weight:500}
.sf-tab:hover{color:var(--text)}
.sf-tab[data-on=true]{background:var(--card);color:var(--text-strong);box-shadow:var(--shadow-sm)}
.sf-btn{border:1px solid var(--border);background:var(--card);color:var(--text);padding:5px 10px;border-radius:8px;font-size:12.5px;cursor:pointer;display:inline-flex;align-items:center;gap:6px}
.sf-btn:hover{background:var(--bg-hover);border-color:var(--border-hover,var(--border-strong))}
.sf-board{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(230px,1fr);gap:12px;overflow-x:auto;padding-bottom:8px;align-items:start}
.sf-col{background:var(--bg-elevated);border:1px solid var(--border);border-radius:12px;padding:10px;min-height:120px}
.sf-colhead{display:flex;justify-content:space-between;align-items:center;font-size:12px;font-weight:600;color:var(--text-strong);padding:2px 4px 10px;text-transform:uppercase;letter-spacing:.04em}
.sf-count{background:var(--card);border:1px solid var(--border);border-radius:999px;padding:0 8px;font-size:11px;color:var(--muted)}
.sf-card{background:var(--card);border:1px solid var(--border);border-radius:10px;padding:10px 12px;margin-bottom:8px;cursor:pointer;transition:border-color .15s,transform .15s;position:relative}
.sf-card:hover{border-color:var(--accent);transform:translateY(-1px);box-shadow:var(--shadow-sm)}
.sf-card[data-live=true]{border-color:var(--accent)}
.sf-cardtitle{font-size:13px;font-weight:500;color:var(--text-strong);line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.sf-meta{font-size:11px;color:var(--muted);display:flex;gap:10px;flex-wrap:wrap;margin-top:6px;align-items:center}
.sf-chip{font-size:10.5px;padding:1px 7px;border-radius:999px;border:1px solid var(--border);color:var(--muted);background:var(--bg)}
.sf-dot{width:9px;height:9px;border-radius:999px;display:inline-block}
.sf-pulse{animation:sf-pulse 1.4s ease-in-out infinite}
@keyframes sf-pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.45;transform:scale(1.25)}}
@media (prefers-reduced-motion: reduce){.sf-pulse{animation:none}}
.sf-hops{display:flex;gap:4px;margin-top:8px;align-items:center}
.sf-hop{height:6px;border-radius:3px;flex:1;min-width:10px;max-width:46px;opacity:.9}
.sf-table{width:100%;border-collapse:collapse;font-size:12.5px}
.sf-table th{text-align:left;font-size:11px;color:var(--muted);font-weight:600;text-transform:uppercase;letter-spacing:.04em;padding:8px 10px;border-bottom:1px solid var(--border)}
.sf-table td{padding:9px 10px;border-bottom:1px solid var(--border);vertical-align:middle;color:var(--text)}
.sf-table tr:hover td{background:var(--bg-hover)}
.sf-mono{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11.5px}
.sf-pill{display:inline-flex;align-items:center;gap:5px;font-size:11px;padding:2px 8px;border-radius:999px;font-weight:500}
.sf-grid{display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(260px,1fr))}
.sf-agent{background:var(--card);border:1px solid var(--border);border-radius:12px;padding:14px;position:relative;overflow:hidden}
.sf-agent::before{content:"";position:absolute;left:0;top:0;bottom:0;width:4px;background:var(--sf-c)}
.sf-kv{display:grid;grid-template-columns:1fr 1fr;gap:6px 12px;margin-top:10px;font-size:12px}
.sf-kv dt{color:var(--muted)}.sf-kv dd{margin:0;color:var(--text-strong);font-weight:500}
.sf-bar{height:6px;border-radius:3px;background:var(--bg-elevated);overflow:hidden;margin-top:10px}
.sf-bar i{display:block;height:100%;background:var(--sf-c)}
.sf-drawer{position:fixed;top:0;right:0;bottom:0;width:min(560px,92vw);background:var(--panel,var(--card));border-left:1px solid var(--border);box-shadow:var(--shadow-lg);z-index:50;display:flex;flex-direction:column}
.sf-scrim{position:fixed;inset:0;background:rgba(0,0,0,.35);z-index:49}
.sf-dhead{padding:16px 18px;border-bottom:1px solid var(--border);display:flex;align-items:flex-start;gap:10px}
.sf-dbody{padding:16px 18px;overflow-y:auto;flex:1}
.sf-x{margin-left:auto;border:0;background:transparent;color:var(--muted);cursor:pointer;padding:4px;border-radius:6px}
.sf-x:hover{background:var(--bg-hover);color:var(--text)}
.sf-tl{position:relative;padding-left:22px}
.sf-tl::before{content:"";position:absolute;left:7px;top:6px;bottom:6px;width:2px;background:var(--border)}
.sf-tli{position:relative;padding:6px 0 12px}
.sf-tli .sf-dot{position:absolute;left:-19px;top:10px;border:2px solid var(--panel,var(--card))}
.sf-step{display:flex;gap:10px;padding:7px 0;border-bottom:1px dashed var(--border);font-size:12.5px;align-items:flex-start}
.sf-step .sf-mono{color:var(--muted);word-break:break-all}
.sf-text{background:var(--bg-elevated);border-radius:8px;padding:8px 10px;white-space:pre-wrap;font-size:12.5px;color:var(--text)}
.sf-link{color:var(--accent);text-decoration:none;display:inline-flex;align-items:center;gap:4px}
.sf-link:hover{text-decoration:underline}
.sf-empty{color:var(--muted);font-size:13px;padding:20px;text-align:center}
.sf-spark{display:flex;align-items:flex-end;gap:3px;height:56px}
.sf-spark i{flex:1;border-radius:2px 2px 0 0;background:var(--sf-c);min-height:2px}
.sf-warnbox{border:1px solid var(--warn);background:var(--warn-subtle);color:var(--text);border-radius:10px;padding:10px 12px;font-size:12.5px;margin-bottom:14px}
.sf-drawer[data-wide=true]{width:min(1100px,96vw)}
.sf-legend{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;font-size:11.5px;color:var(--muted);padding:8px 12px;border:1px solid var(--border);border-radius:10px;background:var(--bg-elevated);margin-bottom:12px}
.sf-legend>span{display:inline-flex;align-items:center;gap:5px}
.sf-legend-h{color:var(--text-strong);font-weight:600;text-transform:uppercase;letter-spacing:.04em;font-size:10.5px}
.sf-views{display:inline-flex;gap:2px;padding:2px;border-radius:8px;background:var(--bg-elevated);border:1px solid var(--border)}
.sf-views button{border:0;background:transparent;color:var(--muted);padding:3px 10px;border-radius:6px;font-size:12px;cursor:pointer}
.sf-views button[data-on=true]{background:var(--card);color:var(--text-strong);box-shadow:var(--shadow-sm)}
.sf-tr-sum{display:flex;gap:18px;flex-wrap:wrap;font-size:12px;color:var(--muted);padding:10px 12px;border:1px solid var(--border);border-radius:10px;background:var(--bg-elevated);margin-bottom:12px}
.sf-tr-sum b{color:var(--text-strong);font-weight:600;margin-right:4px}
.sf-tr-tools{display:flex;gap:8px;align-items:center;margin-bottom:10px}
.sf-tr-tools input{flex:1;border:1px solid var(--border);background:var(--card);color:var(--text);border-radius:8px;padding:6px 10px;font-size:12.5px}
.sf-tr{display:grid;grid-template-columns:minmax(260px,38%) 1fr;font-size:12.5px;border:1px solid var(--border);border-radius:10px;overflow:hidden}
.sf-tr-head{display:contents}
.sf-tr-head>div{background:var(--bg-elevated);color:var(--muted);font-size:11px;text-transform:uppercase;letter-spacing:.04em;padding:7px 10px;border-bottom:1px solid var(--border)}
.sf-tr-axis{position:relative;height:100%}
.sf-tr-axis span{position:absolute;top:7px;transform:translateX(-50%);font-size:10.5px;color:var(--muted)}
.sf-tr-row{display:contents;cursor:pointer}
.sf-tr-row>div{padding:5px 10px;border-bottom:1px solid var(--border);min-height:30px;display:flex;align-items:center;gap:6px;min-width:0}
.sf-tr-row:hover>div{background:var(--bg-hover)}
.sf-tr-row[data-sel=true]>div{background:color-mix(in srgb, var(--accent) 12%, transparent)}
.sf-tr-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--text-strong)}
.sf-tr-sub{color:var(--muted);font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sf-caret{width:14px;height:14px;display:inline-flex;align-items:center;justify-content:center;color:var(--muted);flex:none;font-size:10px}
.sf-tr-track{position:relative;flex:1;height:18px}
.sf-tr-track::before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(90deg,transparent 0 calc(25% - 1px),var(--border) calc(25% - 1px) 25%)}
.sf-tr-bar{position:absolute;top:3px;height:12px;border-radius:4px;min-width:2px;opacity:.9}
.sf-tr-bar[data-status=error],.sf-tr-bar[data-status=denied]{outline:2px solid var(--danger);outline-offset:-1px}
.sf-tr-bar[data-status=running]{animation:sf-pulse 1.4s ease-in-out infinite}
.sf-tr-dur{font-size:11px;color:var(--muted);white-space:nowrap;font-variant-numeric:tabular-nums;min-width:52px;text-align:right}
.sf-tr-detail{margin-top:12px;border:1px solid var(--border);border-radius:10px;padding:12px;background:var(--card)}
.sf-tr-kv{display:flex;gap:14px;flex-wrap:wrap;font-size:12px;color:var(--muted);margin-bottom:10px}
.sf-tr-kv b{color:var(--text-strong);font-weight:600}
.sf-pre{background:var(--bg-elevated);border-radius:8px;padding:8px 10px;white-space:pre-wrap;word-break:break-word;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11.5px;color:var(--text);max-height:260px;overflow:auto;margin:4px 0 10px}
.sf-label{font-size:11px;color:var(--muted);text-transform:uppercase;letter-spacing:.04em;margin-top:6px}
`;
function Fe() {
  const t = Re(), [a, s] = y(null), [m, l] = y(null), [n, g] = y(!0), [d, u] = y(!1), b = Be(null), h = de(async (v = !1) => {
    try {
      const c = [v ? "refresh=1" : "", d ? "limit=0" : ""].filter(Boolean).join("&"), $ = await t.get(`${A}/state${c ? `?${c}` : ""}`);
      s($), l(null);
    } catch (c) {
      l(c instanceof Error ? c.message : String(c));
    } finally {
      g(!1);
    }
  }, [t, d]);
  return q(() => {
    h();
    const v = () => {
      const c = ((a == null ? void 0 : a.stats.live_runs) ?? 0) > 0;
      b.current = window.setTimeout(async () => {
        await h(), v();
      }, c ? 5e3 : 15e3);
    };
    return v(), () => {
      b.current && window.clearTimeout(b.current);
    };
  }, [h]), { state: a, error: m, loading: n, reload: () => h(!0), api: t, showAll: d, setShowAll: u };
}
function T({ tone: t, children: a }) {
  return /* @__PURE__ */ e("span", { className: "sf-pill", style: { background: `color-mix(in srgb, ${t} 16%, transparent)`, color: t }, children: a });
}
function oe({ o: t, live: a }) {
  const s = $e(t);
  return /* @__PURE__ */ r(T, { tone: s, children: [
    /* @__PURE__ */ e("span", { className: `sf-dot ${a ? "sf-pulse" : ""}`, style: { background: s, width: 7, height: 7 } }),
    t
  ] });
}
function Le({ value: t, onChange: a, items: s }) {
  return /* @__PURE__ */ e("div", { className: "sf-tabs", role: "tablist", children: s.map(([m, l]) => /* @__PURE__ */ e("button", { role: "tab", "aria-selected": t === m, "data-on": t === m, className: "sf-tab", onClick: () => a(m), children: l }, m)) });
}
function ge({ title: t, sub: a, onClose: s, children: m, wide: l, actions: n }) {
  return q(() => {
    const g = (d) => {
      d.key === "Escape" && s();
    };
    return window.addEventListener("keydown", g), () => window.removeEventListener("keydown", g);
  }, [s]), /* @__PURE__ */ r(R, { children: [
    /* @__PURE__ */ e("div", { className: "sf-scrim", onClick: s }),
    /* @__PURE__ */ r("aside", { className: "sf-drawer", "data-wide": !!l, role: "dialog", "aria-modal": "true", children: [
      /* @__PURE__ */ r("div", { className: "sf-dhead", children: [
        /* @__PURE__ */ r("div", { style: { minWidth: 0, flex: 1 }, children: [
          /* @__PURE__ */ e("div", { style: { fontWeight: 600, fontSize: 15, color: "var(--text-strong)" }, children: t }),
          a && /* @__PURE__ */ e("div", { style: { fontSize: 12, color: "var(--muted)", marginTop: 3 }, children: a })
        ] }),
        n,
        /* @__PURE__ */ e("button", { className: "sf-x", onClick: s, "aria-label": "Close", style: { marginLeft: 4 }, children: /* @__PURE__ */ e(_e, { size: 16 }) })
      ] }),
      /* @__PURE__ */ e("div", { className: "sf-dbody", children: m })
    ] })
  ] });
}
function Ie({ it: t, onOpen: a }) {
  var m;
  const s = !!t.live_agent;
  return /* @__PURE__ */ r("div", { className: "sf-card", "data-live": s, onClick: a, role: "button", tabIndex: 0, onKeyDown: (l) => l.key === "Enter" && a(), children: [
    /* @__PURE__ */ r("div", { className: "sf-row", style: { justifyContent: "space-between", marginBottom: 4 }, children: [
      /* @__PURE__ */ r("span", { className: "sf-mono", style: { color: "var(--muted)" }, children: [
        "#",
        t.issue
      ] }),
      s && /* @__PURE__ */ r(T, { tone: "var(--accent)", children: [
        /* @__PURE__ */ e("span", { className: "sf-dot sf-pulse", style: { background: "var(--accent)", width: 7, height: 7 } }),
        O(t.live_agent)
      ] }),
      !s && t.stuck && /* @__PURE__ */ e(T, { tone: "var(--danger)", children: "stuck" }),
      !s && ((m = t.pr) == null ? void 0 : m.checks) && /* @__PURE__ */ e("span", { className: "sf-dot", title: `CI ${t.pr.checks}`, style: { background: t.pr.checks === "passing" ? "var(--ok)" : t.pr.checks === "failing" ? "var(--danger)" : "var(--warn)" } })
    ] }),
    /* @__PURE__ */ e("div", { className: "sf-cardtitle", children: t.title }),
    /* @__PURE__ */ r("div", { className: "sf-meta", children: [
      /* @__PURE__ */ r("span", { title: "Last activity", children: [
        /* @__PURE__ */ e(xe, { size: 11, style: { verticalAlign: -1 } }),
        " ",
        U(t.last_activity ?? t.stage_since)
      ] }),
      t.pr && /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e(we, { size: 11, style: { verticalAlign: -1 } }),
        " PR ",
        t.pr.number
      ] }),
      t.rounds > 1 && /* @__PURE__ */ r("span", { children: [
        t.rounds,
        " rounds"
      ] }),
      t.credits > 0 && /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e(ie, { size: 11, style: { verticalAlign: -1 } }),
        " ",
        t.credits.toFixed(1)
      ] })
    ] }),
    t.hops.length > 0 && /* @__PURE__ */ e("div", { className: "sf-hops", title: t.hops.map((l) => `${O(l.agent)} ${l.outcome} ${P(l.duration_ms)}`).join(`
`), children: t.hops.map((l) => /* @__PURE__ */ e("span", { className: `sf-hop ${l.live ? "sf-pulse" : ""}`, style: { background: D(l.agent), opacity: l.outcome === "completed" || l.live ? 0.9 : 0.35 } }, l.id)) })
  ] });
}
function Oe({ state: t, onOpen: a, showAll: s, onToggleAll: m }) {
  const l = /* @__PURE__ */ new Set(["planning", "needs-owner", "implementing", "review", "ready"]), n = t.stages.filter((d) => l.has(d.id) || t.board.some((u) => u.stage === d.id)), g = t.board_total - t.board.length;
  return /* @__PURE__ */ r(R, { children: [
    /* @__PURE__ */ r("div", { className: "sf-row", style: { justifyContent: "space-between", marginBottom: 10, fontSize: 12, color: "var(--muted)", flexWrap: "wrap", gap: 10 }, children: [
      /* @__PURE__ */ r("span", { children: [
        s ? `All ${t.board_total} items` : `${t.board.length} most recently active${g > 0 ? ` · ${g} older hidden` : ""}`,
        ", newest first in each column"
      ] }),
      /* @__PURE__ */ r("div", { className: "sf-views", role: "tablist", "aria-label": "Board scope", children: [
        /* @__PURE__ */ r("button", { role: "tab", "aria-selected": !s, "data-on": !s, onClick: () => m(!1), children: [
          "Recent ",
          t.board_limit || 20
        ] }),
        /* @__PURE__ */ e("button", { role: "tab", "aria-selected": s, "data-on": s, onClick: () => m(!0), children: "All" })
      ] })
    ] }),
    /* @__PURE__ */ r("div", { className: "sf-legend", "aria-label": "Legend", children: [
      /* @__PURE__ */ e("span", { className: "sf-legend-h", children: "Bars: one per agent hop, oldest left" }),
      ["delivery-planner", "delivery-implementer", "delivery-reviewer", "delivery-scribe", "github-worker"].map((d) => /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("i", { className: "sf-hop", style: { background: D(d), width: 18, minWidth: 18, display: "inline-block" } }),
        " ",
        O(d)
      ] }, d)),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("i", { className: "sf-hop", style: { background: "var(--muted)", opacity: 0.35, width: 18, minWidth: 18, display: "inline-block" } }),
        " failed or stopped"
      ] }),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("i", { className: "sf-hop sf-pulse", style: { background: "var(--accent)", width: 18, minWidth: 18, display: "inline-block" } }),
        " running"
      ] }),
      /* @__PURE__ */ e("span", { className: "sf-legend-h", style: { marginLeft: 8 }, children: "Card" }),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("span", { className: "sf-dot", style: { background: "var(--ok)" } }),
        " CI passing"
      ] }),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("span", { className: "sf-dot", style: { background: "var(--warn)" } }),
        " CI pending"
      ] }),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("span", { className: "sf-dot", style: { background: "var(--danger)" } }),
        " CI failing"
      ] }),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e(xe, { size: 11, style: { verticalAlign: -1 } }),
        " last activity"
      ] }),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e(we, { size: 11, style: { verticalAlign: -1 } }),
        " PR"
      ] }),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e(ie, { size: 11, style: { verticalAlign: -1 } }),
        " credits"
      ] })
    ] }),
    /* @__PURE__ */ e("div", { className: "sf-board", children: n.map((d) => {
      const u = t.board.filter((b) => b.stage === d.id);
      return /* @__PURE__ */ r("div", { className: "sf-col", children: [
        /* @__PURE__ */ r("div", { className: "sf-colhead", children: [
          /* @__PURE__ */ r("span", { className: "sf-row", children: [
            /* @__PURE__ */ e("span", { className: "sf-dot", style: { background: fe[d.id] } }),
            d.label
          ] }),
          /* @__PURE__ */ e("span", { className: "sf-count", children: u.length })
        ] }),
        u.map((b) => /* @__PURE__ */ e(Ie, { it: b, onOpen: () => a(b) }, b.issue)),
        u.length === 0 && /* @__PURE__ */ e("div", { className: "sf-empty", style: { padding: 10 }, children: "empty" })
      ] }, d.id);
    }) })
  ] });
}
function De({ it: t, runs: a, onClose: s, onWatch: m }) {
  var n, g;
  const l = t.hops.map((d) => ({ hop: d, run: a.find((u) => u.id === d.id) }));
  return /* @__PURE__ */ r(ge, { onClose: s, title: /* @__PURE__ */ r("span", { children: [
    "#",
    t.issue,
    " ",
    t.title
  ] }), sub: /* @__PURE__ */ r("span", { className: "sf-row", children: [
    /* @__PURE__ */ e(T, { tone: fe[t.stage], children: t.stage }),
    /* @__PURE__ */ r("a", { className: "sf-link", href: t.url, target: "_blank", rel: "noreferrer", children: [
      "issue ",
      /* @__PURE__ */ e(Y, { size: 11 })
    ] }),
    t.pr && /* @__PURE__ */ r("a", { className: "sf-link", href: t.pr.url, target: "_blank", rel: "noreferrer", children: [
      "PR ",
      t.pr.number,
      " ",
      /* @__PURE__ */ e(Y, { size: 11 })
    ] }),
    t.docs_pr && /* @__PURE__ */ r("a", { className: "sf-link", href: t.docs_pr.url, target: "_blank", rel: "noreferrer", children: [
      "docs PR ",
      t.docs_pr.number,
      " ",
      /* @__PURE__ */ e(Y, { size: 11 })
    ] })
  ] }), children: [
    /* @__PURE__ */ r("dl", { className: "sf-kv", style: { marginTop: 0, marginBottom: 16 }, children: [
      /* @__PURE__ */ e("dt", { children: "Opened" }),
      /* @__PURE__ */ e("dd", { children: te(t.created_at) }),
      /* @__PURE__ */ e("dt", { children: "In stage since" }),
      /* @__PURE__ */ e("dd", { children: U(t.stage_since) }),
      /* @__PURE__ */ e("dt", { children: "Review rounds" }),
      /* @__PURE__ */ e("dd", { children: t.rounds }),
      /* @__PURE__ */ e("dt", { children: "Agent time" }),
      /* @__PURE__ */ e("dd", { children: t.agent_cycle_s != null ? P(t.agent_cycle_s * 1e3) : "–" }),
      /* @__PURE__ */ e("dt", { children: "Merge wait" }),
      /* @__PURE__ */ e("dd", { children: t.merge_wait_s != null ? P(t.merge_wait_s * 1e3) : "–" }),
      /* @__PURE__ */ e("dt", { children: "Ever parked" }),
      /* @__PURE__ */ e("dd", { children: t.parked_ever ? "yes" : "no" }),
      /* @__PURE__ */ e("dt", { children: "Credits" }),
      /* @__PURE__ */ e("dd", { children: t.credits.toFixed(2) }),
      /* @__PURE__ */ e("dt", { children: "CI" }),
      /* @__PURE__ */ e("dd", { children: ((n = t.pr) == null ? void 0 : n.checks) ?? "–" }),
      /* @__PURE__ */ e("dt", { children: "Labels" }),
      /* @__PURE__ */ e("dd", { style: { display: "flex", flexWrap: "wrap", gap: 4 }, children: [...t.labels, ...((g = t.pr) == null ? void 0 : g.labels) ?? []].filter((d) => d.startsWith("kiro-")).map((d) => /* @__PURE__ */ e("span", { className: "sf-chip", children: d }, d)) })
    ] }),
    /* @__PURE__ */ e(L, { children: "Hops" }),
    l.length === 0 && /* @__PURE__ */ e("div", { className: "sf-empty", children: "No agent run is linked to this issue on this gateway (it ran on another machine, or before its transcript was kept)." }),
    /* @__PURE__ */ e("div", { className: "sf-tl", children: l.map(({ hop: d, run: u }) => {
      var b, h, v;
      return /* @__PURE__ */ r("div", { className: "sf-tli", children: [
        /* @__PURE__ */ e("span", { className: `sf-dot ${d.live ? "sf-pulse" : ""}`, style: { background: D(d.agent) } }),
        /* @__PURE__ */ r("div", { className: "sf-row", style: { justifyContent: "space-between" }, children: [
          /* @__PURE__ */ r("div", { children: [
            /* @__PURE__ */ e("strong", { style: { color: "var(--text-strong)", fontSize: 13 }, children: O(d.agent) }),
            /* @__PURE__ */ e("span", { style: { color: "var(--muted)", fontSize: 12, marginLeft: 8 }, children: d.kind })
          ] }),
          /* @__PURE__ */ e(oe, { o: d.outcome, live: d.live })
        ] }),
        /* @__PURE__ */ r("div", { className: "sf-meta", children: [
          /* @__PURE__ */ e("span", { children: te(d.started_at) }),
          /* @__PURE__ */ e("span", { children: P(d.duration_ms) }),
          d.credits != null && /* @__PURE__ */ r("span", { children: [
            /* @__PURE__ */ e(ie, { size: 11, style: { verticalAlign: -1 } }),
            " ",
            d.credits.toFixed(2)
          ] }),
          ((b = u == null ? void 0 : u.session) == null ? void 0 : b.model) && /* @__PURE__ */ e("span", { children: u.session.model }),
          ((h = u == null ? void 0 : u.session) == null ? void 0 : h.tool_calls) != null && /* @__PURE__ */ r("span", { children: [
            u.session.tool_calls,
            " tool calls"
          ] }),
          (u == null ? void 0 : u.session_key) && /* @__PURE__ */ r("button", { className: "sf-btn", style: { padding: "2px 8px" }, onClick: () => m(u), children: [
            /* @__PURE__ */ e(ke, { size: 12 }),
            " ",
            d.live ? "watch live" : "steps"
          ] })
        ] }),
        ((v = u == null ? void 0 : u.session) == null ? void 0 : v.last_text) && /* @__PURE__ */ e("div", { className: "sf-text", style: { marginTop: 8, maxHeight: 90, overflow: "hidden" }, children: u.session.last_text })
      ] }, d.id);
    }) })
  ] });
}
function qe({ runs: t, onWatch: a }) {
  return /* @__PURE__ */ r(W, { children: [
    /* @__PURE__ */ r("table", { className: "sf-table", children: [
      /* @__PURE__ */ e("thead", { children: /* @__PURE__ */ r("tr", { children: [
        /* @__PURE__ */ e("th", { children: "When" }),
        /* @__PURE__ */ e("th", { children: "Agent" }),
        /* @__PURE__ */ e("th", { children: "Hop" }),
        /* @__PURE__ */ e("th", { children: "Item" }),
        /* @__PURE__ */ e("th", { children: "Outcome" }),
        /* @__PURE__ */ e("th", { children: "Duration" }),
        /* @__PURE__ */ e("th", { children: "Model" }),
        /* @__PURE__ */ e("th", { children: "Tools" }),
        /* @__PURE__ */ e("th", { children: "Credits" }),
        /* @__PURE__ */ e("th", {})
      ] }) }),
      /* @__PURE__ */ e("tbody", { children: t.map((s) => {
        var m, l, n, g, d, u;
        return /* @__PURE__ */ r("tr", { children: [
          /* @__PURE__ */ e("td", { title: te(s.started_at), children: U(s.started_at) }),
          /* @__PURE__ */ e("td", { children: /* @__PURE__ */ r("span", { className: "sf-row", children: [
            /* @__PURE__ */ e("span", { className: "sf-dot", style: { background: D(s.agent) } }),
            O(s.agent)
          ] }) }),
          /* @__PURE__ */ e("td", { className: "sf-mono", children: s.kind }),
          /* @__PURE__ */ r("td", { children: [
            (m = s.session) != null && m.issue ? `#${s.session.issue}` : "",
            (l = s.session) != null && l.pr ? ` PR ${s.session.pr}` : ""
          ] }),
          /* @__PURE__ */ e("td", { children: /* @__PURE__ */ e(oe, { o: s.outcome, live: s.live }) }),
          /* @__PURE__ */ e("td", { children: P(s.duration_ms) }),
          /* @__PURE__ */ e("td", { className: "sf-mono", children: ((n = s.session) == null ? void 0 : n.model) ?? "–" }),
          /* @__PURE__ */ e("td", { children: ((g = s.session) == null ? void 0 : g.tool_calls) ?? "–" }),
          /* @__PURE__ */ e("td", { children: (d = s.session) != null && d.credits ? s.session.credits.toFixed(2) : "–" }),
          /* @__PURE__ */ e("td", { children: s.session_key && ((u = s.session) == null ? void 0 : u.found) && /* @__PURE__ */ r("button", { className: "sf-btn", onClick: () => a(s), children: [
            /* @__PURE__ */ e(ke, { size: 12 }),
            " ",
            s.live ? "watch" : "steps"
          ] }) })
        ] }, s.id);
      }) })
    ] }),
    t.length === 0 && /* @__PURE__ */ e("div", { className: "sf-empty", children: "No webhook runs recorded for this repository on this gateway." })
  ] });
}
const J = (t) => t < 1e3 ? `${Math.round(t)}ms` : t < 6e4 ? `${(t / 1e3).toFixed(t < 1e4 ? 2 : 1)}s` : `${Math.floor(t / 6e4)}m ${Math.round(t % 6e4 / 1e3)}s`, ve = (t) => {
  if (t.status === "error" || t.status === "denied") return "var(--danger)";
  if (t.kind === "run") return "var(--text)";
  if (t.kind === "turn") return "var(--muted-strong)";
  if (t.kind === "model") return "var(--info)";
  const a = t.meta.kind || "";
  return a === "read" || a === "read_files" || a === "search" ? "var(--muted)" : a === "edit" || a === "write" ? "var(--warn)" : "var(--accent)";
}, ae = (t) => t.kind === "tool" ? t.meta.title && t.meta.title !== t.name ? t.meta.title : t.name : t.kind === "model" ? `model · ${t.output ? "said" : "thought"}` : t.name;
function He({ spans: t, live: a }) {
  const [s, m] = y(/* @__PURE__ */ new Set()), [l, n] = y(null), [g, d] = y(""), u = t[0], b = u.start, h = Math.max(1e-3, u.end - u.start), v = pe(() => {
    const p = /* @__PURE__ */ new Map();
    for (const k of t) {
      const N = p.get(k.parent) ?? [];
      N.push(k), p.set(k.parent, N);
    }
    return p;
  }, [t]), c = pe(() => {
    const p = [], k = g.trim().toLowerCase(), N = (x) => !k || `${ae(x)} ${x.input} ${x.name}`.toLowerCase().includes(k), z = (x, I) => {
      var j;
      for (const E of v.get(x) ?? []) {
        const V = ((j = v.get(E.id)) == null ? void 0 : j.length) ?? 0;
        (N(E) || E.kind !== "tool" && E.kind !== "model") && p.push({ sp: E, depth: I, kids: V }), s.has(E.id) || z(E.id, I + 1);
      }
    };
    return z(null, 0), p;
  }, [v, s, g]), $ = (p) => m((k) => {
    const N = new Set(k);
    return N.has(p) ? N.delete(p) : N.add(p), N;
  }), w = t.filter((p) => p.kind === "tool").reduce((p, k) => p + (k.end - k.start) * 1e3, 0), S = t.filter((p) => p.kind === "model").reduce((p, k) => p + (k.end - k.start) * 1e3, 0), _ = t.filter((p) => p.status === "error" || p.status === "denied").length, f = t.find((p) => p.id === l) ?? null;
  return /* @__PURE__ */ r("div", { children: [
    /* @__PURE__ */ r("div", { className: "sf-tr-sum", children: [
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("b", { children: t.length }),
        "spans"
      ] }),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("b", { children: J(h * 1e3) }),
        "duration"
      ] }),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("b", { children: u.meta.tools ?? 0 }),
        "tool calls · ",
        J(w),
        " (",
        Math.round(100 * w / (h * 1e3)),
        "%)"
      ] }),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("b", { children: u.meta.model_spans ?? 0 }),
        "model spans · ",
        J(S),
        " (",
        Math.round(100 * S / (h * 1e3)),
        "%)"
      ] }),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("b", { children: (u.meta.credits ?? 0).toFixed(2) }),
        "credits"
      ] }),
      _ > 0 && /* @__PURE__ */ r("span", { style: { color: "var(--danger)" }, children: [
        /* @__PURE__ */ e("b", { style: { color: "var(--danger)" }, children: _ }),
        "refused or failed"
      ] }),
      a && /* @__PURE__ */ e("span", { style: { color: "var(--accent)" }, children: "live" })
    ] }),
    /* @__PURE__ */ r("div", { className: "sf-tr-tools", children: [
      /* @__PURE__ */ e("input", { value: g, onChange: (p) => d(p.target.value), placeholder: "Filter spans by name, command or path…", "aria-label": "Filter spans" }),
      /* @__PURE__ */ e("button", { className: "sf-btn", onClick: () => m(/* @__PURE__ */ new Set()), children: "Expand all" }),
      /* @__PURE__ */ e("button", { className: "sf-btn", onClick: () => m(new Set(t.filter((p) => p.kind === "turn").map((p) => p.id))), children: "Turns only" })
    ] }),
    /* @__PURE__ */ r("div", { className: "sf-tr", role: "tree", children: [
      /* @__PURE__ */ r("div", { className: "sf-tr-head", children: [
        /* @__PURE__ */ e("div", { children: "Span" }),
        /* @__PURE__ */ e("div", { className: "sf-tr-axis", children: [0, 0.25, 0.5, 0.75, 1].map((p) => /* @__PURE__ */ e("span", { style: { left: `calc(${p * 100}% - ${p === 1 ? 24 : p === 0 ? -6 : 0}px)` }, children: J(p * h * 1e3) }, p)) })
      ] }),
      c.map(({ sp: p, depth: k, kids: N }) => {
        const z = (p.start - b) / h * 100, x = Math.max(0.3, (p.end - p.start) / h * 100), I = ve(p);
        return /* @__PURE__ */ r("div", { className: "sf-tr-row", role: "treeitem", "aria-selected": l === p.id, "data-sel": l === p.id, onClick: () => n(p.id === l ? null : p.id), children: [
          /* @__PURE__ */ r("div", { style: { paddingLeft: 10 + k * 16 }, children: [
            /* @__PURE__ */ e("span", { className: "sf-caret", onClick: (j) => {
              j.stopPropagation(), N && $(p.id);
            }, "aria-hidden": "true", children: N ? s.has(p.id) ? "▸" : "▾" : "" }),
            /* @__PURE__ */ e("span", { className: "sf-dot", style: { background: I, width: 8, height: 8, flex: "none" } }),
            /* @__PURE__ */ e("span", { className: "sf-tr-name", title: ae(p), children: ae(p) }),
            p.kind === "tool" && p.input && /* @__PURE__ */ e("span", { className: "sf-tr-sub", title: p.input, children: p.input }),
            p.kind === "turn" && p.meta.credits != null && /* @__PURE__ */ r("span", { className: "sf-chip", children: [
              p.meta.credits.toFixed(2),
              " cr"
            ] })
          ] }),
          /* @__PURE__ */ r("div", { children: [
            /* @__PURE__ */ e("div", { className: "sf-tr-track", children: /* @__PURE__ */ e("span", { className: "sf-tr-bar", "data-status": p.status, style: { left: `${z}%`, width: `${x}%`, background: I } }) }),
            /* @__PURE__ */ e("span", { className: "sf-tr-dur", children: J((p.end - p.start) * 1e3) })
          ] })
        ] }, p.id);
      })
    ] }),
    f && /* @__PURE__ */ r("div", { className: "sf-tr-detail", children: [
      /* @__PURE__ */ r("div", { className: "sf-row", style: { marginBottom: 6 }, children: [
        /* @__PURE__ */ e("span", { className: "sf-dot", style: { background: ve(f), width: 9, height: 9 } }),
        /* @__PURE__ */ e("b", { style: { color: "var(--text-strong)" }, children: ae(f) }),
        /* @__PURE__ */ e(T, { tone: f.status === "ok" ? "var(--ok)" : f.status === "running" ? "var(--accent)" : f.status === "warn" ? "var(--warn)" : "var(--danger)", children: f.status }),
        /* @__PURE__ */ r("span", { style: { color: "var(--muted)", fontSize: 12 }, children: [
          f.kind,
          f.meta.tool ? ` · ${f.meta.tool}` : "",
          f.meta.kind ? ` · ${f.meta.kind}` : ""
        ] })
      ] }),
      /* @__PURE__ */ r("div", { className: "sf-tr-kv", children: [
        /* @__PURE__ */ r("span", { children: [
          "start ",
          /* @__PURE__ */ r("b", { children: [
            "+",
            J((f.start - b) * 1e3)
          ] })
        ] }),
        /* @__PURE__ */ r("span", { children: [
          "duration ",
          /* @__PURE__ */ e("b", { children: J((f.end - f.start) * 1e3) })
        ] }),
        f.meta.approval_ms != null && /* @__PURE__ */ r("span", { children: [
          "approval wait ",
          /* @__PURE__ */ e("b", { children: J(f.meta.approval_ms) })
        ] }),
        f.meta.credits != null && f.kind !== "run" && /* @__PURE__ */ r("span", { children: [
          "credits ",
          /* @__PURE__ */ e("b", { children: f.meta.credits.toFixed(3) })
        ] }),
        f.meta.model_calls != null && /* @__PURE__ */ r("span", { children: [
          "model calls ",
          /* @__PURE__ */ e("b", { children: f.meta.model_calls })
        ] }),
        f.meta.context_pct != null && /* @__PURE__ */ r("span", { children: [
          "context used ",
          /* @__PURE__ */ r("b", { children: [
            f.meta.context_pct.toFixed(1),
            "%"
          ] })
        ] }),
        f.meta.model && /* @__PURE__ */ r("span", { children: [
          "model ",
          /* @__PURE__ */ e("b", { children: f.meta.model })
        ] })
      ] }),
      f.input && /* @__PURE__ */ r(R, { children: [
        /* @__PURE__ */ e("div", { className: "sf-label", children: f.kind === "turn" ? "prompt" : "input" }),
        /* @__PURE__ */ e("pre", { className: "sf-pre", children: f.input })
      ] }),
      f.output && /* @__PURE__ */ r(R, { children: [
        /* @__PURE__ */ e("div", { className: "sf-label", children: f.kind === "turn" ? "stop reason" : "output" }),
        /* @__PURE__ */ e("pre", { className: "sf-pre", children: f.output })
      ] }),
      !f.input && !f.output && /* @__PURE__ */ e("div", { className: "sf-empty", style: { padding: 8 }, children: "No input or output recorded for this span." })
    ] })
  ] });
}
function Ue({ run: t, api: a, onClose: s }) {
  var $;
  const [m, l] = y("steps"), [n, g] = y(null), [d, u] = y(null), [b, h] = y(null);
  q(() => {
    let w = !0;
    const S = async () => {
      try {
        if (m === "steps") {
          const f = await a.get(`${A}/runs/${encodeURIComponent(t.id)}/steps`);
          if (!w) return;
          f.error ? h(f.error) : (g(f.steps), h(null));
        } else {
          const f = await a.get(`${A}/runs/${encodeURIComponent(t.id)}/trace`);
          if (!w) return;
          f.error ? h(f.error) : (u(f.found ? f.spans : []), h(null));
        }
      } catch (f) {
        w && h(String(f));
      }
    };
    S();
    const _ = t.live ? window.setInterval(S, 4e3) : null;
    return () => {
      w = !1, _ && window.clearInterval(_);
    };
  }, [a, t.id, t.live, m]);
  const v = t.session, c = /* @__PURE__ */ e("div", { className: "sf-views", role: "tablist", "aria-label": "Transcript view", children: ["steps", "trace", "json"].map((w) => /* @__PURE__ */ e("button", { role: "tab", "aria-selected": m === w, "data-on": m === w, onClick: () => l(w), children: w === "steps" ? "Steps" : w === "trace" ? "Trace" : "JSON" }, w)) });
  return /* @__PURE__ */ r(
    ge,
    {
      onClose: s,
      wide: m !== "steps",
      actions: c,
      title: /* @__PURE__ */ r("span", { className: "sf-row", children: [
        /* @__PURE__ */ e(Ne, { size: 16, style: { color: D(t.agent) } }),
        O(t.agent),
        " ",
        /* @__PURE__ */ e("span", { style: { color: "var(--muted)", fontWeight: 400 }, children: t.kind }),
        " ",
        /* @__PURE__ */ e(oe, { o: t.outcome, live: t.live })
      ] }),
      sub: /* @__PURE__ */ r("span", { children: [
        (v == null ? void 0 : v.title) ?? "",
        " · ",
        (v == null ? void 0 : v.model) ?? "",
        " ",
        v != null && v.effort ? `(${v.effort})` : "",
        " · ",
        P(t.duration_ms),
        " · ",
        (v == null ? void 0 : v.tool_calls) ?? 0,
        " tool calls · ",
        (($ = v == null ? void 0 : v.credits) == null ? void 0 : $.toFixed(2)) ?? "0",
        " credits",
        v != null && v.issue ? ` · #${v.issue}` : "",
        v != null && v.pr ? ` · PR ${v.pr}` : ""
      ] }),
      children: [
        t.detail && /* @__PURE__ */ r("div", { className: "sf-warnbox", children: [
          /* @__PURE__ */ e(ue, { size: 13, style: { verticalAlign: -2 } }),
          " ",
          t.detail
        ] }),
        b && /* @__PURE__ */ e("div", { className: "sf-empty", children: b }),
        m !== "steps" && !d && !b && /* @__PURE__ */ e("div", { className: "sf-empty", children: "Building trace…" }),
        m !== "steps" && d && d.length === 0 && /* @__PURE__ */ e("div", { className: "sf-empty", children: "Transcript not available on this gateway (the run happened on another machine)." }),
        m === "trace" && d && d.length > 0 && /* @__PURE__ */ e(He, { spans: d, live: t.live }),
        m === "json" && d && d.length > 0 && /* @__PURE__ */ e("pre", { className: "sf-pre", style: { maxHeight: "none" }, children: JSON.stringify(d, null, 2) }),
        m === "steps" && !n && !b && /* @__PURE__ */ e("div", { className: "sf-empty", children: "Loading transcript…" }),
        m === "steps" && n && n.length === 0 && /* @__PURE__ */ e("div", { className: "sf-empty", children: "Transcript not available on this gateway (the run happened on another machine)." }),
        m === "steps" && (n == null ? void 0 : n.map((w, S) => w.kind === "tool" ? /* @__PURE__ */ r("div", { className: "sf-step", children: [
          /* @__PURE__ */ e("span", { className: "sf-dot", style: { marginTop: 5, background: w.ok === !1 ? "var(--danger)" : w.ok ? "var(--ok)" : "var(--muted)" } }),
          /* @__PURE__ */ r("div", { style: { minWidth: 0, flex: 1 }, children: [
            /* @__PURE__ */ r("div", { style: { color: "var(--text-strong)" }, children: [
              w.title,
              " ",
              /* @__PURE__ */ e("span", { style: { color: "var(--muted)", fontSize: 11 }, children: w.tool })
            ] }),
            w.detail && /* @__PURE__ */ e("div", { className: "sf-mono", children: w.detail })
          ] }),
          /* @__PURE__ */ e("span", { style: { color: "var(--muted)", fontSize: 11, whiteSpace: "nowrap" }, children: w.t ? new Date(w.t).toLocaleTimeString() : "" })
        ] }, S) : w.kind === "text" ? /* @__PURE__ */ r("div", { className: "sf-step", children: [
          /* @__PURE__ */ e("span", { className: "sf-dot", style: { marginTop: 5, background: D(t.agent) } }),
          /* @__PURE__ */ e("div", { className: "sf-text", style: { flex: 1 }, children: w.text })
        ] }, S) : /* @__PURE__ */ r("div", { className: "sf-step", style: { color: "var(--muted)" }, children: [
          /* @__PURE__ */ e(Pe, { size: 14 }),
          " turn ended (",
          w.reason,
          ")"
        ] }, S)))
      ]
    }
  );
}
function Ve({ state: t }) {
  const a = Math.max(1, ...t.agents.map((n) => n.avg_duration_ms ?? 0)), s = pe(() => {
    var u;
    const n = [], g = /* @__PURE__ */ new Date();
    g.setHours(0, 0, 0, 0);
    for (let b = 13; b >= 0; b--) {
      const h = new Date(g);
      h.setDate(g.getDate() - b), n.push({ day: h.toLocaleDateString([], { weekday: "short" }), completed: 0, failed: 0, credits: 0 });
    }
    const d = g.getTime() / 1e3 - 13 * 86400;
    for (const b of t.runs) {
      if (!b.started_at || b.started_at < d) continue;
      const h = Math.min(13, Math.floor((b.started_at - d) / 86400));
      b.outcome === "completed" ? n[h].completed++ : b.outcome !== "running" && n[h].failed++, n[h].credits += ((u = b.session) == null ? void 0 : u.credits) ?? 0;
    }
    return n;
  }, [t.runs]), m = Math.max(1, ...s.map((n) => n.completed + n.failed)), l = Math.max(1, ...s.map((n) => n.credits));
  return /* @__PURE__ */ r(R, { children: [
    /* @__PURE__ */ e("div", { className: "sf-grid", style: { marginBottom: 16 }, children: t.agents.map((n) => /* @__PURE__ */ r("div", { className: "sf-agent", style: { "--sf-c": D(n.id) }, children: [
      /* @__PURE__ */ r("div", { className: "sf-row", style: { justifyContent: "space-between" }, children: [
        /* @__PURE__ */ r("div", { className: "sf-row", children: [
          /* @__PURE__ */ e(Ne, { size: 16, style: { color: D(n.id) } }),
          /* @__PURE__ */ e("strong", { style: { color: "var(--text-strong)" }, children: n.label })
        ] }),
        n.live > 0 ? /* @__PURE__ */ r(T, { tone: "var(--accent)", children: [
          /* @__PURE__ */ e("span", { className: "sf-dot sf-pulse", style: { background: "var(--accent)", width: 7, height: 7 } }),
          "running"
        ] }) : n.installed ? /* @__PURE__ */ e(T, { tone: "var(--ok)", children: "template installed" }) : /* @__PURE__ */ e(T, { tone: "var(--danger)", children: "template missing" })
      ] }),
      /* @__PURE__ */ e("div", { style: { fontSize: 12, color: "var(--muted)", marginTop: 4 }, children: n.role }),
      /* @__PURE__ */ r("dl", { className: "sf-kv", children: [
        /* @__PURE__ */ e("dt", { children: "Runs" }),
        /* @__PURE__ */ r("dd", { children: [
          n.runs,
          " ",
          /* @__PURE__ */ r("span", { style: { color: "var(--muted)", fontWeight: 400 }, children: [
            "(",
            n.completed,
            " ok, ",
            n.failed,
            " failed)"
          ] })
        ] }),
        /* @__PURE__ */ e("dt", { children: "Avg / p90" }),
        /* @__PURE__ */ r("dd", { children: [
          P(n.avg_duration_ms),
          " / ",
          P(n.p90_duration_ms)
        ] }),
        /* @__PURE__ */ e("dt", { children: "Avg credits" }),
        /* @__PURE__ */ e("dd", { children: n.avg_credits ?? "–" }),
        /* @__PURE__ */ e("dt", { children: "Model" }),
        /* @__PURE__ */ e("dd", { className: "sf-mono", children: n.model ?? "–" }),
        /* @__PURE__ */ e("dt", { children: "Last run" }),
        /* @__PURE__ */ r("dd", { children: [
          U(n.last_run_at),
          " ",
          n.last_outcome && /* @__PURE__ */ r("span", { style: { color: $e(n.last_outcome) }, children: [
            "· ",
            n.last_outcome
          ] })
        ] })
      ] }),
      /* @__PURE__ */ e("div", { className: "sf-bar", title: "Average duration relative to the slowest agent", children: /* @__PURE__ */ e("i", { style: { width: `${Math.round(100 * (n.avg_duration_ms ?? 0) / a)}%` } }) })
    ] }, n.id)) }),
    /* @__PURE__ */ r("div", { className: "sf-grid", children: [
      /* @__PURE__ */ r(W, { children: [
        /* @__PURE__ */ e(L, { children: "Runs per day (14d)" }),
        /* @__PURE__ */ e("div", { className: "sf-spark", style: { "--sf-c": "var(--accent)" }, children: s.map((n, g) => /* @__PURE__ */ e("i", { title: `${n.day}: ${n.completed} ok, ${n.failed} failed`, style: { height: `${Math.round(100 * (n.completed + n.failed) / m)}%`, background: n.failed ? `linear-gradient(to top, var(--danger) ${Math.round(100 * n.failed / Math.max(1, n.completed + n.failed))}%, var(--accent) 0)` : void 0 } }, g)) }),
        /* @__PURE__ */ r("div", { className: "sf-meta", style: { justifyContent: "space-between" }, children: [
          /* @__PURE__ */ e("span", { children: s[0].day }),
          /* @__PURE__ */ e("span", { children: "today" })
        ] })
      ] }),
      /* @__PURE__ */ r(W, { children: [
        /* @__PURE__ */ e(L, { children: "Credits per day (14d)" }),
        /* @__PURE__ */ e("div", { className: "sf-spark", style: { "--sf-c": "var(--warn)" }, children: s.map((n, g) => /* @__PURE__ */ e("i", { title: `${n.day}: ${n.credits.toFixed(1)} credits`, style: { height: `${Math.round(100 * n.credits / l)}%` } }, g)) }),
        /* @__PURE__ */ r("div", { className: "sf-meta", style: { justifyContent: "space-between" }, children: [
          /* @__PURE__ */ e("span", { children: s[0].day }),
          /* @__PURE__ */ e("span", { children: "today" })
        ] })
      ] })
    ] })
  ] });
}
const F = (t, a = 1) => t == null ? "–" : t.toFixed(a), Ge = (t) => t == null ? "–" : t.toLocaleString(), Ce = ["delivery-planner", "delivery-implementer", "delivery-reviewer", "delivery-scribe", "github-worker"];
function be({ parts: t, total: a, height: s = 8 }) {
  const m = Math.max(a, 1e-4);
  return /* @__PURE__ */ e(
    "div",
    {
      style: { display: "flex", height: s, borderRadius: s / 2, overflow: "hidden", background: "var(--bg-elevated)", width: "100%" },
      title: Object.entries(t).map(([l, n]) => `${O(l)} ${n.toFixed(2)}`).join(" · "),
      children: Ce.filter((l) => t[l]).map((l) => /* @__PURE__ */ e("span", { style: { width: `${100 * t[l] / m}%`, background: D(l) } }, l))
    }
  );
}
function Qe({ costs: t, onOpen: a }) {
  var b, h, v;
  const s = t.totals, m = Math.max(1e-4, ...t.per_day.map((c) => c.credits)), l = Math.max(1e-4, ...t.per_issue.map((c) => c.credits)), [n, g] = y(!1), d = n ? t.per_issue : t.per_issue.slice(0, 10), u = t.per_agent.reduce((c, $) => c + $.credits, 0);
  return /* @__PURE__ */ r("div", { children: [
    /* @__PURE__ */ r("div", { className: "sf-stats", children: [
      /* @__PURE__ */ e(M, { label: "Credits, all runs", value: F(s.credits_total), accent: !0 }),
      /* @__PURE__ */ e(M, { label: "Credits, 7 days", value: F(s.credits_week) }),
      /* @__PURE__ */ e(M, { label: "Per hop (avg)", value: F(s.avg_per_hop, 2) }),
      /* @__PURE__ */ e(M, { label: "Per issue (avg)", value: F(s.avg_per_issue) }),
      /* @__PURE__ */ e(M, { label: "Per delivered issue (median)", value: F(s.median_per_delivered_issue) }),
      /* @__PURE__ */ e(M, { label: "Per shipped issue (avg)", value: F(s.avg_per_shipped_issue) })
    ] }),
    !t.tokens_recorded && /* @__PURE__ */ r("div", { className: "sf-legend", children: [
      /* @__PURE__ */ e("span", { className: "sf-legend-h", children: "Unit" }),
      /* @__PURE__ */ e("span", { children: "Credits are what kiro-cli records for a webhook run; token counts are not written on this surface. Model calls and context size stand in for them." })
    ] }),
    /* @__PURE__ */ r("div", { className: "sf-grid", style: { marginBottom: 16, gridTemplateColumns: "minmax(0,2fr) minmax(0,1fr)" }, children: [
      /* @__PURE__ */ r(W, { children: [
        /* @__PURE__ */ e(L, { children: "Credits per day, last 14 days" }),
        /* @__PURE__ */ e("div", { className: "sf-spark", style: { height: 120, marginTop: 10 }, children: t.per_day.map((c) => /* @__PURE__ */ r(
          "div",
          {
            title: `${c.day}: ${c.credits.toFixed(1)} credits, ${c.runs} runs
${Object.entries(c.by_agent).map(([$, w]) => `${O($)} ${w.toFixed(1)}`).join(", ")}`,
            style: { flex: 1, display: "flex", flexDirection: "column", justifyContent: "flex-end", height: "100%", borderRadius: "2px 2px 0 0", overflow: "hidden" },
            children: [
              Ce.filter(($) => c.by_agent[$]).map(($) => /* @__PURE__ */ e("span", { style: { height: `${Math.round(100 * c.by_agent[$] / m)}%`, background: D($), display: "block" } }, $)),
              c.credits === 0 && /* @__PURE__ */ e("span", { style: { height: 2, background: "var(--border)", display: "block" } })
            ]
          },
          c.day
        )) }),
        /* @__PURE__ */ r("div", { style: { display: "flex", justifyContent: "space-between", fontSize: 10.5, color: "var(--muted)", marginTop: 4 }, children: [
          /* @__PURE__ */ e("span", { children: (b = t.per_day[0]) == null ? void 0 : b.day.slice(5) }),
          /* @__PURE__ */ e("span", { children: (h = t.per_day[Math.floor(t.per_day.length / 2)]) == null ? void 0 : h.day.slice(5) }),
          /* @__PURE__ */ e("span", { children: (v = t.per_day[t.per_day.length - 1]) == null ? void 0 : v.day.slice(5) })
        ] })
      ] }),
      /* @__PURE__ */ r(W, { children: [
        /* @__PURE__ */ e(L, { children: "By agent" }),
        /* @__PURE__ */ e(be, { parts: Object.fromEntries(t.per_agent.map((c) => [c.agent, c.credits])), total: u, height: 10 }),
        /* @__PURE__ */ r("table", { className: "sf-table", style: { marginTop: 10 }, children: [
          /* @__PURE__ */ e("thead", { children: /* @__PURE__ */ r("tr", { children: [
            /* @__PURE__ */ e("th", { children: "Agent" }),
            /* @__PURE__ */ e("th", { children: "Runs" }),
            /* @__PURE__ */ e("th", { children: "Credits" }),
            /* @__PURE__ */ e("th", { children: "Avg" }),
            /* @__PURE__ */ e("th", { children: "Cr/min" })
          ] }) }),
          /* @__PURE__ */ e("tbody", { children: t.per_agent.map((c) => /* @__PURE__ */ r("tr", { children: [
            /* @__PURE__ */ e("td", { children: /* @__PURE__ */ r("span", { className: "sf-row", children: [
              /* @__PURE__ */ e("span", { className: "sf-dot", style: { background: D(c.agent) } }),
              O(c.agent)
            ] }) }),
            /* @__PURE__ */ e("td", { children: c.runs }),
            /* @__PURE__ */ r("td", { children: [
              F(c.credits),
              " ",
              /* @__PURE__ */ r("span", { style: { color: "var(--muted)", fontSize: 11 }, children: [
                u ? Math.round(100 * c.credits / u) : 0,
                "%"
              ] })
            ] }),
            /* @__PURE__ */ e("td", { children: F(c.avg_credits, 2) }),
            /* @__PURE__ */ e("td", { children: F(c.credits_per_minute, 2) })
          ] }, c.agent)) })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ r(W, { children: [
      /* @__PURE__ */ r("div", { className: "sf-row", style: { justifyContent: "space-between" }, children: [
        /* @__PURE__ */ e(L, { children: "Most expensive issues" }),
        t.per_issue.length > 10 && /* @__PURE__ */ e("button", { className: "sf-btn", onClick: () => g((c) => !c), children: n ? "Top 10" : `All ${t.per_issue.length}` })
      ] }),
      /* @__PURE__ */ r("table", { className: "sf-table", style: { marginTop: 8 }, children: [
        /* @__PURE__ */ e("thead", { children: /* @__PURE__ */ r("tr", { children: [
          /* @__PURE__ */ e("th", { children: "Issue" }),
          /* @__PURE__ */ e("th", { style: { width: "32%" }, children: "Credits" }),
          /* @__PURE__ */ e("th", { children: "Hops" }),
          /* @__PURE__ */ e("th", { children: "Rounds" }),
          /* @__PURE__ */ e("th", { children: "Stage" }),
          /* @__PURE__ */ e("th", { children: "Split by agent" })
        ] }) }),
        /* @__PURE__ */ r("tbody", { children: [
          d.map((c) => /* @__PURE__ */ r("tr", { style: { cursor: "pointer" }, onClick: () => a(c.issue), children: [
            /* @__PURE__ */ r("td", { children: [
              /* @__PURE__ */ r("span", { className: "sf-mono", style: { color: "var(--muted)" }, children: [
                "#",
                c.issue
              ] }),
              " ",
              c.title.length > 48 ? c.title.slice(0, 48) + "…" : c.title
            ] }),
            /* @__PURE__ */ e("td", { children: /* @__PURE__ */ r("div", { className: "sf-row", children: [
              /* @__PURE__ */ e("div", { className: "sf-bar", style: { flex: 1, marginTop: 0 }, children: /* @__PURE__ */ e("i", { style: { width: `${Math.round(100 * c.credits / l)}%`, background: "var(--accent)" } }) }),
              /* @__PURE__ */ e("b", { style: { minWidth: 44, textAlign: "right" }, children: F(c.credits) })
            ] }) }),
            /* @__PURE__ */ e("td", { children: c.hops }),
            /* @__PURE__ */ e("td", { children: c.rounds }),
            /* @__PURE__ */ e("td", { children: /* @__PURE__ */ e(T, { tone: fe[c.stage] ?? "var(--muted)", children: c.stage }) }),
            /* @__PURE__ */ e("td", { style: { minWidth: 140 }, children: /* @__PURE__ */ e(be, { parts: c.by_agent, total: c.credits }) })
          ] }, c.issue)),
          d.length === 0 && /* @__PURE__ */ e("tr", { children: /* @__PURE__ */ e("td", { colSpan: 6, className: "sf-empty", children: "No issue on this board has an agent run recorded on this gateway." }) })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ r(W, { children: [
      /* @__PURE__ */ e(L, { children: "By model" }),
      /* @__PURE__ */ r("table", { className: "sf-table", style: { marginTop: 8 }, children: [
        /* @__PURE__ */ e("thead", { children: /* @__PURE__ */ r("tr", { children: [
          /* @__PURE__ */ e("th", { children: "Model" }),
          /* @__PURE__ */ e("th", { children: "Runs" }),
          /* @__PURE__ */ e("th", { children: "Credits" }),
          /* @__PURE__ */ e("th", { children: "Avg per run" }),
          /* @__PURE__ */ e("th", { children: "Model calls" }),
          /* @__PURE__ */ e("th", { children: "Avg context" })
        ] }) }),
        /* @__PURE__ */ e("tbody", { children: t.per_model.map((c) => /* @__PURE__ */ r("tr", { children: [
          /* @__PURE__ */ e("td", { className: "sf-mono", children: c.model }),
          /* @__PURE__ */ e("td", { children: c.runs }),
          /* @__PURE__ */ e("td", { children: F(c.credits) }),
          /* @__PURE__ */ e("td", { children: F(c.avg_credits, 2) }),
          /* @__PURE__ */ e("td", { children: Ge(c.model_calls) }),
          /* @__PURE__ */ e("td", { children: c.avg_context_chars != null ? `${Math.round(c.avg_context_chars / 1e3)}k chars` : "–" })
        ] }, c.model)) })
      ] }),
      t.per_model.length === 1 && t.per_model[0].model === "auto" && /* @__PURE__ */ r("div", { style: { fontSize: 12, color: "var(--muted)", marginTop: 8 }, children: [
        "Every template runs on ",
        /* @__PURE__ */ e("code", { children: "auto" }),
        ", so there is one row. Pin a model in a template (doc 08) and it appears here on its own."
      ] })
    ] })
  ] });
}
function X({ ok: t, unknown: a }) {
  return /* @__PURE__ */ e("span", { className: "sf-dot", style: { background: a ? "var(--muted)" : t ? "var(--ok)" : "var(--danger)", width: 10, height: 10 } });
}
function Je({ infra: t }) {
  return /* @__PURE__ */ r("div", { className: "sf-grid", children: [
    /* @__PURE__ */ r(W, { children: [
      /* @__PURE__ */ e(L, { children: "Health" }),
      /* @__PURE__ */ r("dl", { className: "sf-kv", style: { gridTemplateColumns: "auto 1fr" }, children: [
        /* @__PURE__ */ e("dt", { children: /* @__PURE__ */ e(X, { ok: t.runner_ok }) }),
        /* @__PURE__ */ r("dd", { children: [
          "Actions runner ",
          t.runner_ok ? "online" : "offline",
          t.runners.map((a) => ` · ${a.name}${a.busy ? " (busy)" : ""}`)
        ] }),
        /* @__PURE__ */ e("dt", { children: /* @__PURE__ */ e(X, { ok: !!t.webhooks_enabled, unknown: t.webhooks_enabled == null }) }),
        /* @__PURE__ */ r("dd", { children: [
          "Inbound webhooks ",
          t.webhooks_enabled == null ? "unknown (switch not readable here)" : t.webhooks_enabled ? "enabled" : "DISABLED"
        ] }),
        /* @__PURE__ */ e("dt", { children: /* @__PURE__ */ e(X, { ok: t.templates_ok }) }),
        /* @__PURE__ */ r("dd", { children: [
          "Agent templates ",
          Object.values(t.templates).filter(Boolean).length,
          "/",
          Object.keys(t.templates).length,
          " installed on this gateway"
        ] }),
        /* @__PURE__ */ e("dt", { children: /* @__PURE__ */ e(X, { ok: t.workflow_failures_recent === 0 }) }),
        /* @__PURE__ */ r("dd", { children: [
          t.workflow_failures_recent,
          " failed workflow runs in the last 30 · last event ",
          U(t.workflow_last_at)
        ] }),
        /* @__PURE__ */ e("dt", { children: /* @__PURE__ */ e(Ee, { size: 12 }) }),
        /* @__PURE__ */ r("dd", { children: [
          "Gateway host ",
          /* @__PURE__ */ e("span", { className: "sf-mono", children: t.gateway_host })
        ] })
      ] }),
      t.errors.length > 0 && /* @__PURE__ */ e("div", { className: "sf-warnbox", style: { marginTop: 12 }, children: t.errors.map((a, s) => /* @__PURE__ */ e("div", { children: a }, s)) })
    ] }),
    /* @__PURE__ */ r(W, { children: [
      /* @__PURE__ */ e(L, { children: "Webhook sources" }),
      !t.sources_readable && /* @__PURE__ */ e("div", { className: "sf-empty", children: "Source list not readable from the backend on this host. Check Settings → Webhooks." }),
      t.sources.map((a) => /* @__PURE__ */ r("div", { className: "sf-row", style: { padding: "6px 0", borderBottom: "1px solid var(--border)", fontSize: 12.5 }, children: [
        /* @__PURE__ */ e(X, { ok: a.enabled }),
        /* @__PURE__ */ e("span", { style: { flex: 1 }, children: a.label || a.id }),
        /* @__PURE__ */ e("span", { className: "sf-mono", style: { color: "var(--muted)" }, children: a.agent }),
        a.signed && /* @__PURE__ */ e("span", { className: "sf-chip", children: "signed" }),
        /* @__PURE__ */ e("span", { style: { color: "var(--muted)" }, children: U(a.last_used_at) })
      ] }, a.id))
    ] }),
    /* @__PURE__ */ r(W, { children: [
      /* @__PURE__ */ e(L, { children: "Templates" }),
      Object.entries(t.templates).map(([a, s]) => /* @__PURE__ */ r("div", { className: "sf-row", style: { padding: "6px 0", borderBottom: "1px solid var(--border)", fontSize: 12.5 }, children: [
        /* @__PURE__ */ e(X, { ok: s }),
        /* @__PURE__ */ r("span", { className: "sf-mono", children: [
          a,
          ".json"
        ] }),
        /* @__PURE__ */ e("span", { style: { marginLeft: "auto", color: "var(--muted)" }, children: s ? "~/.kiro/agents" : "run scripts/install-agent.sh" })
      ] }, a))
    ] }),
    /* @__PURE__ */ r(W, { children: [
      /* @__PURE__ */ e(L, { children: "Recent workflow runs" }),
      t.workflow_recent.map((a) => /* @__PURE__ */ r("div", { className: "sf-row", style: { padding: "6px 0", borderBottom: "1px solid var(--border)", fontSize: 12.5 }, children: [
        /* @__PURE__ */ e(X, { ok: a.conclusion === "success", unknown: !a.conclusion }),
        /* @__PURE__ */ e("a", { className: "sf-link", href: a.url, target: "_blank", rel: "noreferrer", style: { flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, children: a.title || a.name }),
        /* @__PURE__ */ e("span", { className: "sf-mono", style: { color: "var(--muted)" }, children: a.event }),
        /* @__PURE__ */ e("span", { style: { color: "var(--muted)" }, children: U(a.created_at) })
      ] }, a.id))
    ] })
  ] });
}
const re = { pass: "var(--ok)", warn: "var(--warn)", fail: "var(--danger)", info: "var(--info)", "n/a": "var(--muted)", high: "var(--danger)", medium: "var(--warn)", low: "var(--info)" }, Z = (t) => t == null ? "var(--muted)" : t >= 80 ? "var(--ok)" : t >= 50 ? "var(--warn)" : "var(--danger)", ne = (t) => t === "queued" || t === "collecting" || t === "judging", ee = (t) => t instanceof Error ? t.message : String(t), ce = { background: "var(--bg-elevated)", color: "var(--text)", border: "1px solid var(--border)", borderRadius: 6, padding: "5px 8px", font: "inherit" }, se = { background: "var(--card)", color: "var(--text)", border: "1px solid var(--border)", borderRadius: 6, padding: "5px 8px", font: "inherit" }, Ke = ["", "low", "medium", "high", "xhigh", "max"], Xe = {
  prompt: "Prompt change: edit the agent template, then run install-agent.sh",
  host: "Host change: do this on the machine yourself",
  script: "Script change: edit the dispatcher, gate or workflow",
  human: "A step for you"
}, le = (t) => t.added_to ? `Added ${t.action} ${t.lesson} to the pending lessons PR #${t.added_to}: ${t.url}` : `Opened the pending lessons PR with ${t.action} ${t.lesson}: ${t.url}`, Se = (t) => t == null ? "–" : `${Math.round(t * 100)}%`;
function me({ id: t, value: a, onChange: s, models: m, allowDefault: l }) {
  return /* @__PURE__ */ r("select", { id: t, value: a, onChange: (n) => s(n.target.value), style: ce, children: [
    l && /* @__PURE__ */ e("option", { value: "", children: "agent default" }),
    ((m == null ? void 0 : m.models) ?? ["claude-opus-5.5"]).map((n) => /* @__PURE__ */ r("option", { value: n, children: [
      n,
      n === (m == null ? void 0 : m.default) ? " (default)" : ""
    ] }, n))
  ] });
}
function ze({ id: t, value: a, onChange: s, models: m }) {
  return /* @__PURE__ */ e("select", { id: t, value: a, onChange: (l) => s(l.target.value), style: ce, children: ((m == null ? void 0 : m.efforts) ?? Ke).map((l) => /* @__PURE__ */ e("option", { value: l, children: l || "default" }, l)) });
}
function Ye({ state: t, api: a }) {
  const [s, m] = y(null), [l, n] = y(null), [g, d] = y(""), [u, b] = y(""), [h, v] = y(""), [c, $] = y(null), [w, S] = y(null), [_, f] = y(null), [p, k] = y(!1), [N, z] = y(null), [x, I] = y("runs"), j = de(async () => {
    try {
      m(await a.get(`${A}/evals`));
    } catch (i) {
      S(ee(i));
    }
  }, [a]);
  q(() => {
    (async () => {
      try {
        const i = await a.get(`${A}/evals/models`);
        n(i), b((B) => B || i.default), v((B) => B || i.models.find((Q) => Q !== i.default && Q !== "auto") || "");
      } catch {
      }
    })();
  }, [a]);
  const E = !!(s != null && s.running) || ((s == null ? void 0 : s.queued.length) ?? 0) > 0;
  q(() => {
    j();
    const i = window.setInterval(() => void j(), E ? 4e3 : 2e4);
    return () => window.clearInterval(i);
  }, [j, E]);
  const V = c ?? (s == null ? void 0 : s.settings.effort) ?? "", o = t.board.filter((i) => i.pr).map((i) => i.pr).filter((i, B, Q) => Q.findIndex((K) => K.number === i.number) === B), C = async (i, B, Q) => {
    k(!0), S(null), f(null);
    try {
      const K = await a.post(`${A}${i}`, { repo: t.repo, ...B });
      K.error ? S(String(K.error)) : f(Q(K)), await j();
    } catch (K) {
      S(ee(K));
    } finally {
      k(!1);
    }
  }, G = () => {
    const i = parseInt(g, 10);
    return i || S("Pick a pull request first"), i;
  }, he = async (i) => {
    try {
      await a.post(`${A}/evals/${encodeURIComponent(i)}/cancel`, {});
    } catch (B) {
      S(ee(B));
    }
    await j();
  }, H = (i) => i === "done" ? "var(--ok)" : ne(i) ? "var(--accent)" : i === "collected" || i === "cancelled" ? "var(--warn)" : "var(--danger)";
  return /* @__PURE__ */ r(R, { children: [
    /* @__PURE__ */ e("div", { style: { marginBottom: 14 }, children: /* @__PURE__ */ r(W, { children: [
      /* @__PURE__ */ e(L, { children: "Evaluate a delivery PR end to end" }),
      /* @__PURE__ */ e("div", { style: { fontSize: 12.5, color: "var(--muted)", margin: "4px 0 10px" }, children: "A script joins every agent run with the GitHub record and checks the facts. Then a read-only evaluator scores each agent and suggests one fix per problem. Nothing is changed for you." }),
      /* @__PURE__ */ r("div", { className: "sf-row", style: { gap: 8, flexWrap: "wrap" }, children: [
        /* @__PURE__ */ r("select", { "aria-label": "Pull request", value: g, onChange: (i) => d(i.target.value), style: { ...ce, minWidth: 260 }, children: [
          /* @__PURE__ */ e("option", { value: "", children: "Pick a PR…" }),
          o.map((i) => /* @__PURE__ */ r("option", { value: i.number, children: [
            "#",
            i.number,
            " ",
            i.title.slice(0, 56)
          ] }, i.number))
        ] }),
        /* @__PURE__ */ e("input", { "aria-label": "PR number", placeholder: "or PR #", value: g, onChange: (i) => d(i.target.value.replace(/\D/g, "")), style: { ...se, width: 80 } }),
        /* @__PURE__ */ e("label", { htmlFor: "sf-eval-model", style: { color: "var(--muted)", fontSize: 12 }, children: "Model" }),
        /* @__PURE__ */ e(me, { id: "sf-eval-model", value: u, onChange: b, models: l }),
        /* @__PURE__ */ e("label", { htmlFor: "sf-eval-effort", style: { color: "var(--muted)", fontSize: 12 }, children: "Effort" }),
        /* @__PURE__ */ e(ze, { id: "sf-eval-effort", value: V, onChange: $, models: l }),
        /* @__PURE__ */ r("button", { className: "sf-btn", disabled: p, onClick: () => {
          const i = G();
          i && C("/evals", { pr: i, model: u, effort: V }, () => E ? `Queued #${i}` : `Started #${i}`);
        }, style: { borderColor: "var(--accent)", color: "var(--accent)" }, children: [
          /* @__PURE__ */ e(ie, { size: 13 }),
          " ",
          E ? "Add to queue" : "Run eval"
        ] })
      ] }),
      /* @__PURE__ */ r("div", { className: "sf-row", style: { gap: 8, flexWrap: "wrap", marginTop: 8 }, children: [
        /* @__PURE__ */ e("span", { style: { color: "var(--muted)", fontSize: 12 }, children: "Judge check (same PR, second model)" }),
        /* @__PURE__ */ e(me, { id: "sf-eval-model2", value: h, onChange: v, models: l }),
        /* @__PURE__ */ e("button", { className: "sf-btn", disabled: p, onClick: () => {
          const i = G();
          i && C("/evals/judge-check", { pr: i, models: [u, h], effort: V }, () => `Queued #${i} on ${u} and ${h}. Open one result and use Compare with.`);
        }, children: "Run judge check" }),
        /* @__PURE__ */ e("span", { style: { flex: 1 } }),
        s && s.settings.suite.length > 0 && /* @__PURE__ */ r("button", { className: "sf-btn", disabled: p, onClick: () => void C("/evals/suite/run", { model: u, effort: V }, (i) => `Queued the test set (${i.ids.length} PRs)`), children: [
          "Run test set (",
          s.settings.suite.map((i) => `#${i}`).join(", "),
          ")"
        ] })
      ] }),
      (l == null ? void 0 : l.source) === "fallback" && /* @__PURE__ */ r("div", { style: { fontSize: 11.5, color: "var(--muted)", marginTop: 8 }, children: [
        "Showing the default models only: the gateway's model list could not be read (",
        l.error || "empty list",
        ")."
      ] }),
      (s == null ? void 0 : s.judge_problem) && /* @__PURE__ */ r("div", { className: "sf-warnbox", style: { marginTop: 10, marginBottom: 0 }, children: [
        /* @__PURE__ */ e(ue, { size: 13, style: { verticalAlign: -2 } }),
        " Script checks will run, but the evaluator cannot start: ",
        s.judge_problem,
        "."
      ] }),
      w && /* @__PURE__ */ e("div", { className: "sf-warnbox", style: { marginTop: 10, marginBottom: 0 }, children: w }),
      _ && /* @__PURE__ */ e("div", { className: "sf-text", style: { marginTop: 10 }, children: _ }),
      s && /* @__PURE__ */ r("div", { style: { fontSize: 11.5, color: "var(--muted)", marginTop: 8 }, children: [
        s.queued.length > 0 && /* @__PURE__ */ r(R, { children: [
          s.queued.length,
          " queued · "
        ] }),
        s.settings.auto_enabled ? /* @__PURE__ */ r(R, { children: [
          "Auto-eval on: ",
          s.auto.credits_today,
          " of ",
          s.settings.auto_daily_credits,
          " credits today · last check ",
          U(s.auto.last_check),
          ": ",
          s.auto.last_result || "–"
        ] }) : "Auto-eval off (Settings)"
      ] })
    ] }) }),
    /* @__PURE__ */ e("div", { className: "sf-views", role: "tablist", style: { marginBottom: 12 }, children: [["runs", "Evals"], ["trends", "Trends"], ["patterns", "Repeated problems"], ["lessons", "Lessons"], ["settings", "Settings"]].map(([i, B]) => /* @__PURE__ */ e("button", { role: "tab", "aria-selected": x === i, "data-on": x === i, onClick: () => I(i), children: B }, i)) }),
    x === "runs" && (!s || s.evals.length === 0 ? /* @__PURE__ */ e("div", { className: "sf-empty", children: "No evals yet." }) : /* @__PURE__ */ r("table", { className: "sf-table", children: [
      /* @__PURE__ */ e("thead", { children: /* @__PURE__ */ r("tr", { children: [
        /* @__PURE__ */ e("th", { children: "PR" }),
        /* @__PURE__ */ e("th", { children: "Queued" }),
        /* @__PURE__ */ e("th", { children: "Model" }),
        /* @__PURE__ */ e("th", { children: "Source" }),
        /* @__PURE__ */ e("th", { children: "State" }),
        /* @__PURE__ */ e("th", { children: "Score" }),
        /* @__PURE__ */ e("th", { children: "Runs" }),
        /* @__PURE__ */ e("th", { children: "Pipeline credits" }),
        /* @__PURE__ */ e("th", { children: "Waits" }),
        /* @__PURE__ */ e("th", { children: "Checks" }),
        /* @__PURE__ */ e("th", { children: "Eval credits" }),
        /* @__PURE__ */ e("th", {})
      ] }) }),
      /* @__PURE__ */ e("tbody", { children: s.evals.map((i) => {
        var B;
        return /* @__PURE__ */ r("tr", { onClick: () => z(i.id), style: { cursor: "pointer" }, children: [
          /* @__PURE__ */ r("td", { className: "sf-mono", children: [
            "#",
            i.pr
          ] }),
          /* @__PURE__ */ e("td", { children: te(i.queued_at ?? i.started_at) }),
          /* @__PURE__ */ r("td", { className: "sf-mono", children: [
            i.model || "–",
            i.effort ? ` · ${i.effort}` : ""
          ] }),
          /* @__PURE__ */ e("td", { children: i.source || "manual" }),
          /* @__PURE__ */ r("td", { children: [
            /* @__PURE__ */ r(T, { tone: H(i.state), children: [
              (i.state === "collecting" || i.state === "judging") && /* @__PURE__ */ e("span", { className: "sf-dot sf-pulse", style: { background: "var(--accent)", width: 7, height: 7 } }),
              i.state
            ] }),
            i.error && !ne(i.state) && /* @__PURE__ */ e("div", { title: i.error, style: { fontSize: 11, color: i.state === "failed" ? "var(--danger)" : "var(--muted)", maxWidth: 260, marginTop: 3, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, children: i.error })
          ] }),
          /* @__PURE__ */ r("td", { children: [
            i.score != null ? /* @__PURE__ */ e("b", { style: { color: Z(i.score) }, children: i.score }) : "–",
            " ",
            i.verdict && /* @__PURE__ */ e("span", { style: { color: "var(--muted)", fontSize: 11 }, children: i.verdict })
          ] }),
          /* @__PURE__ */ e("td", { children: ((B = i.numbers) == null ? void 0 : B.runs) ?? "–" }),
          /* @__PURE__ */ e("td", { children: i.numbers ? i.numbers.credits.toFixed(1) : "–" }),
          /* @__PURE__ */ e("td", { children: i.numbers ? P(i.numbers.wait_s * 1e3) : "–" }),
          /* @__PURE__ */ e("td", { children: i.numbers ? /* @__PURE__ */ r(R, { children: [
            /* @__PURE__ */ r("span", { style: { color: "var(--danger)" }, children: [
              i.numbers.fails,
              " fail"
            ] }),
            " · ",
            /* @__PURE__ */ r("span", { style: { color: "var(--warn)" }, children: [
              i.numbers.warns,
              " warn"
            ] })
          ] }) : "–" }),
          /* @__PURE__ */ e("td", { children: i.credits != null ? Number(i.credits).toFixed(1) : "–" }),
          /* @__PURE__ */ e("td", { children: ne(i.state) && /* @__PURE__ */ r("button", { className: "sf-btn", onClick: (Q) => {
            Q.stopPropagation(), he(i.id);
          }, children: [
            /* @__PURE__ */ e(_e, { size: 12 }),
            " Cancel"
          ] }) })
        ] }, i.id);
      }) })
    ] })),
    x === "trends" && /* @__PURE__ */ e(et, { api: a }),
    x === "patterns" && /* @__PURE__ */ e(tt, { api: a, onOpen: z }),
    x === "lessons" && /* @__PURE__ */ e(rt, { api: a }),
    x === "settings" && s && /* @__PURE__ */ e(Ze, { settings: s.settings, models: l, onSave: (i) => C("/evals/settings", i, () => "Settings saved") }),
    N && /* @__PURE__ */ e(at, { id: N, api: a, rows: (s == null ? void 0 : s.evals) ?? [], onClose: () => z(null), onChanged: j })
  ] });
}
function Ze({ settings: t, models: a, onSave: s }) {
  const [m, l] = y(t.suite.join(", ")), [n, g] = y(t.auto_enabled), [d, u] = y(String(t.auto_daily_credits)), [b, h] = y(t.auto_model), [v, c] = y(t.effort), [$, w] = y(String(t.eval_credit_cap)), [S, _] = y(t.cloudwatch), f = (k, N, z) => /* @__PURE__ */ r("div", { className: "sf-step", style: { alignItems: "center" }, children: [
    /* @__PURE__ */ r("div", { style: { width: 240, flex: "none" }, children: [
      /* @__PURE__ */ e("b", { children: k }),
      /* @__PURE__ */ e("div", { style: { fontSize: 11.5, color: "var(--muted)" }, children: N })
    ] }),
    /* @__PURE__ */ e("div", { children: z })
  ] }), p = () => s({
    suite: m.split(/[\s,#]+/).filter(Boolean).map(Number).filter((k) => k > 0),
    auto_enabled: n,
    auto_daily_credits: Number(d),
    auto_model: b,
    effort: v,
    eval_credit_cap: Number($),
    cloudwatch: S
  });
  return /* @__PURE__ */ r(W, { children: [
    f("Test set", "PR numbers you re-run together after a prompt change", /* @__PURE__ */ e("input", { "aria-label": "Test set", value: m, onChange: (k) => l(k.target.value), placeholder: "148, 132, 122", style: { ...se, width: 260 } })),
    f("Auto-eval merged PRs", "Queues one eval for each delivery PR merged after you switch this on", /* @__PURE__ */ e("input", { type: "checkbox", "aria-label": "Auto-eval", checked: n, onChange: (k) => g(k.target.checked) })),
    f("Auto-eval credits per day", "Auto-eval stops for the day at this many credits", /* @__PURE__ */ e("input", { "aria-label": "Daily credits", value: d, onChange: (k) => u(k.target.value), style: { ...se, width: 90 } })),
    f("Auto-eval model", "The judge for automatic evals", /* @__PURE__ */ e(me, { id: "sf-auto-model", value: b, onChange: h, models: a, allowDefault: !0 })),
    f("Default effort", "Reasoning effort for new evals", /* @__PURE__ */ e(ze, { id: "sf-default-effort", value: v, onChange: c, models: a })),
    f("Credit cap per eval", "Stops one evaluator run past this many credits (0 = no cap)", /* @__PURE__ */ e("input", { "aria-label": "Credit cap", value: $, onChange: (k) => w(k.target.value), style: { ...se, width: 90 } })),
    f("Send scores to CloudWatch", "Numbers only, to the local OTLP endpoint 127.0.0.1:4318", /* @__PURE__ */ e("input", { type: "checkbox", "aria-label": "CloudWatch", checked: S, onChange: (k) => _(k.target.checked) })),
    /* @__PURE__ */ e("div", { style: { marginTop: 12 }, children: /* @__PURE__ */ e("button", { className: "sf-btn", style: { borderColor: "var(--accent)", color: "var(--accent)" }, onClick: () => void p(), children: "Save settings" }) })
  ] });
}
function et({ api: t }) {
  const [a, s] = y(null);
  if (q(() => {
    (async () => {
      try {
        s(await t.get(`${A}/evals/trends`));
      } catch {
      }
    })();
  }, [t]), !a) return /* @__PURE__ */ e("div", { className: "sf-empty", children: "Loading…" });
  const m = Object.entries(a.per_pr).sort((n, g) => Number(g[0]) - Number(n[0])), l = Array.from(new Set(a.suite_runs.flatMap((n) => Object.keys(n.agents))));
  return /* @__PURE__ */ r(R, { children: [
    /* @__PURE__ */ r("div", { className: "sf-label", children: [
      "Test-set runs ",
      a.suite.length ? `(test set: ${a.suite.map((n) => `#${n}`).join(", ")})` : "(no test set yet: add PRs under Settings)"
    ] }),
    a.suite_runs.length === 0 ? /* @__PURE__ */ e("div", { className: "sf-empty", children: "No test-set runs yet." }) : /* @__PURE__ */ r("table", { className: "sf-table", style: { marginBottom: 16 }, children: [
      /* @__PURE__ */ e("thead", { children: /* @__PURE__ */ r("tr", { children: [
        /* @__PURE__ */ e("th", { children: "Run" }),
        /* @__PURE__ */ e("th", { children: "PRs" }),
        /* @__PURE__ */ e("th", { children: "Average score" }),
        /* @__PURE__ */ e("th", { children: "Done" }),
        l.map((n) => /* @__PURE__ */ r("th", { children: [
          n,
          " pass"
        ] }, n))
      ] }) }),
      /* @__PURE__ */ e("tbody", { children: a.suite_runs.slice().reverse().map((n) => /* @__PURE__ */ r("tr", { children: [
        /* @__PURE__ */ e("td", { children: te(n.at) }),
        /* @__PURE__ */ e("td", { className: "sf-mono", children: n.prs.map((g) => `#${g}`).join(" ") }),
        /* @__PURE__ */ e("td", { children: /* @__PURE__ */ e("b", { style: { color: Z(n.avg_score) }, children: n.avg_score ?? "–" }) }),
        /* @__PURE__ */ r("td", { children: [
          n.done,
          "/",
          n.prs.length,
          n.pending ? ` · ${n.pending} pending` : "",
          n.failed ? ` · ${n.failed} failed` : ""
        ] }),
        l.map((g) => /* @__PURE__ */ e("td", { children: Se(n.agents[g]) }, g))
      ] }, n.group)) })
    ] }),
    /* @__PURE__ */ e("div", { className: "sf-label", children: "Score per PR over time" }),
    m.length === 0 ? /* @__PURE__ */ e("div", { className: "sf-empty", children: "No finished evals yet." }) : /* @__PURE__ */ r("table", { className: "sf-table", children: [
      /* @__PURE__ */ e("thead", { children: /* @__PURE__ */ r("tr", { children: [
        /* @__PURE__ */ e("th", { children: "PR" }),
        /* @__PURE__ */ e("th", { children: "Scores, oldest first" }),
        /* @__PURE__ */ e("th", { children: "Latest" })
      ] }) }),
      /* @__PURE__ */ e("tbody", { children: m.map(([n, g]) => {
        const d = g[g.length - 1];
        return /* @__PURE__ */ r("tr", { children: [
          /* @__PURE__ */ r("td", { className: "sf-mono", children: [
            "#",
            n
          ] }),
          /* @__PURE__ */ e("td", { children: /* @__PURE__ */ e("div", { className: "sf-spark", style: { height: 28, maxWidth: 260 }, children: g.map((u) => /* @__PURE__ */ e("i", { title: `${u.score} · ${u.model} · ${te(u.at)}`, style: { height: `${Math.max(4, u.score ?? 0)}%`, background: Z(u.score) } }, u.eval)) }) }),
          /* @__PURE__ */ r("td", { children: [
            /* @__PURE__ */ e("b", { style: { color: Z(d.score) }, children: d.score ?? "–" }),
            " ",
            /* @__PURE__ */ e("span", { style: { color: "var(--muted)", fontSize: 11 }, children: d.model })
          ] })
        ] }, n);
      }) })
    ] })
  ] });
}
function tt({ api: t, onOpen: a }) {
  const [s, m] = y(null);
  return q(() => {
    (async () => {
      try {
        m(await t.get(`${A}/evals/patterns`));
      } catch {
      }
    })();
  }, [t]), s ? /* @__PURE__ */ r(R, { children: [
    /* @__PURE__ */ r("div", { style: { fontSize: 12.5, color: "var(--muted)", marginBottom: 10 }, children: [
      "Problems seen on two or more PRs, from the newest finished eval of ",
      s.evaluated_prs,
      " PR",
      s.evaluated_prs === 1 ? "" : "s",
      ". Fix these first."
    ] }),
    /* @__PURE__ */ e("div", { className: "sf-label", children: "Findings that repeat" }),
    s.findings.length === 0 ? /* @__PURE__ */ e("div", { className: "sf-empty", children: "None yet. Evaluate more PRs." }) : s.findings.map((l, n) => /* @__PURE__ */ r("div", { className: "sf-tr-detail", children: [
      /* @__PURE__ */ r("div", { className: "sf-row", style: { flexWrap: "wrap", marginBottom: 6 }, children: [
        /* @__PURE__ */ r("b", { children: [
          l.prs.length,
          " PRs"
        ] }),
        /* @__PURE__ */ e("span", { className: "sf-chip", children: l.agent }),
        /* @__PURE__ */ r("span", { className: "sf-chip", children: [
          "fix: ",
          l.fix_type || "?"
        ] }),
        l.target && /* @__PURE__ */ e("span", { className: "sf-mono", children: l.target }),
        l.high > 0 && /* @__PURE__ */ r(T, { tone: "var(--danger)", children: [
          l.high,
          " high"
        ] }),
        l.medium > 0 && /* @__PURE__ */ r(T, { tone: "var(--warn)", children: [
          l.medium,
          " medium"
        ] }),
        l.low > 0 && /* @__PURE__ */ r(T, { tone: "var(--info)", children: [
          l.low,
          " low"
        ] })
      ] }),
      l.examples.map((g) => /* @__PURE__ */ r("div", { style: { fontSize: 12 }, children: [
        /* @__PURE__ */ r("a", { className: "sf-link", href: "#", onClick: (d) => {
          d.preventDefault(), a(g.eval);
        }, children: [
          "#",
          g.pr
        ] }),
        " ",
        g.what
      ] }, g.eval + g.what))
    ] }, n)),
    /* @__PURE__ */ e("div", { className: "sf-label", style: { marginTop: 14 }, children: "Script checks that repeat" }),
    s.checks.length === 0 ? /* @__PURE__ */ e("div", { className: "sf-empty", children: "None." }) : /* @__PURE__ */ r("table", { className: "sf-table", children: [
      /* @__PURE__ */ e("thead", { children: /* @__PURE__ */ r("tr", { children: [
        /* @__PURE__ */ e("th", { children: "Check" }),
        /* @__PURE__ */ e("th", { children: "PRs" }),
        /* @__PURE__ */ e("th", { children: "Times" }),
        /* @__PURE__ */ e("th", { children: "Agents" })
      ] }) }),
      /* @__PURE__ */ e("tbody", { children: s.checks.map((l) => /* @__PURE__ */ r("tr", { children: [
        /* @__PURE__ */ e("td", { children: /* @__PURE__ */ e("b", { children: l.check }) }),
        /* @__PURE__ */ e("td", { className: "sf-mono", children: l.prs.map((n) => `#${n}`).join(" ") }),
        /* @__PURE__ */ e("td", { children: l.count }),
        /* @__PURE__ */ e("td", { children: l.agents.join(", ") })
      ] }, l.check)) })
    ] })
  ] }) : /* @__PURE__ */ e("div", { className: "sf-empty", children: "Loading…" });
}
function rt({ api: t }) {
  const [a, s] = y(null), [m, l] = y(null), [n, g] = y(null), d = de(async () => {
    try {
      s(await t.get(`${A}/evals/lessons`));
    } catch (h) {
      l(ee(h));
    }
  }, [t]);
  q(() => {
    d();
  }, [d]);
  const u = async (h, v) => {
    g(h), l(null);
    try {
      const c = await t.post(`${A}/evals/lessons/retire`, { id: h, reason: v });
      l(c.error ? `Not done: ${c.error}` : le(c)), await d();
    } catch (c) {
      l(`Not done: ${ee(c)}`);
    } finally {
      g(null);
    }
  };
  if (!a) return /* @__PURE__ */ e("div", { className: "sf-empty", children: m ?? "Loading…" });
  if (a.error) return /* @__PURE__ */ e("div", { className: "sf-warnbox", children: a.error });
  const b = Math.max(a.count / a.max, a.bytes / a.max_bytes);
  return /* @__PURE__ */ r(R, { children: [
    /* @__PURE__ */ r("div", { className: "sf-tr-sum", children: [
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ r("b", { children: [
          a.count,
          "/",
          a.max
        ] }),
        "lessons"
      ] }),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ r("b", { children: [
          (a.bytes / 1e3).toFixed(1),
          "/",
          a.max_bytes / 1e3,
          " KB"
        ] }),
        "size"
      ] }),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("b", { children: a.lessons.filter((h) => h.overdue).length }),
        "past review date"
      ] }),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("b", { children: a.pending.length }),
        "waiting in open PRs"
      ] })
    ] }),
    /* @__PURE__ */ e("div", { className: "sf-bar", style: { "--sf-c": b > 0.8 ? "var(--danger)" : b > 0.5 ? "var(--warn)" : "var(--ok)", marginBottom: 12 }, children: /* @__PURE__ */ e("i", { style: { width: `${Math.round(b * 100)}%` } }) }),
    /* @__PURE__ */ e("div", { style: { fontSize: 12.5, color: "var(--muted)", marginBottom: 10 }, children: "Every lesson is added to the prompt of each role it names. Keep the list short: a lesson that keeps coming back belongs in the agent prompt. Add it there, then press Retire." }),
    m && /* @__PURE__ */ e("div", { className: "sf-text", style: { marginBottom: 10 }, children: m }),
    a.lessons.length === 0 ? /* @__PURE__ */ e("div", { className: "sf-empty", children: "No lessons in force." }) : /* @__PURE__ */ r("table", { className: "sf-table", style: { marginBottom: 16 }, children: [
      /* @__PURE__ */ e("thead", { children: /* @__PURE__ */ r("tr", { children: [
        /* @__PURE__ */ e("th", { children: "Lesson" }),
        /* @__PURE__ */ e("th", { children: "Roles" }),
        /* @__PURE__ */ e("th", { children: "Age" }),
        /* @__PURE__ */ e("th", { children: "Review by" }),
        /* @__PURE__ */ e("th", { children: "Seen again" }),
        /* @__PURE__ */ e("th", {})
      ] }) }),
      /* @__PURE__ */ e("tbody", { children: a.lessons.map((h) => /* @__PURE__ */ r("tr", { title: h.rule, children: [
        /* @__PURE__ */ r("td", { children: [
          /* @__PURE__ */ e("b", { className: "sf-mono", children: h.id }),
          " ",
          h.title,
          /* @__PURE__ */ e("div", { style: { fontSize: 11.5, color: "var(--muted)" }, children: h.rule })
        ] }),
        /* @__PURE__ */ e("td", { children: h.roles.map((v) => /* @__PURE__ */ e("span", { className: "sf-chip", style: { marginRight: 4 }, children: v }, v)) }),
        /* @__PURE__ */ e("td", { children: h.age_days != null ? `${h.age_days}d` : "–" }),
        /* @__PURE__ */ r("td", { style: { color: h.overdue ? "var(--danger)" : void 0 }, children: [
          h.review_by || "–",
          h.overdue ? " (past)" : ""
        ] }),
        /* @__PURE__ */ r("td", { children: [
          h.seen_again.length ? /* @__PURE__ */ e("span", { style: { color: "var(--warn)" }, children: h.seen_again.map((v) => `#${v}`).join(" ") }) : "–",
          h.seen_again.length >= 2 && /* @__PURE__ */ e("div", { style: { fontSize: 11, color: "var(--muted)" }, children: "promote to prompt" })
        ] }),
        /* @__PURE__ */ e("td", { children: /* @__PURE__ */ e("button", { className: "sf-btn", disabled: !!n, onClick: () => void u(h.id, h.overdue ? "past its review date" : h.seen_again.length >= 2 ? "promoted into the agent prompt" : "retired by the owner"), children: n === h.id ? "Opening…" : "Retire" }) })
      ] }, h.id)) })
    ] }),
    a.pending.length > 0 && /* @__PURE__ */ r(R, { children: [
      /* @__PURE__ */ e("div", { className: "sf-label", children: "Waiting in open PRs" }),
      a.pending.map((h) => /* @__PURE__ */ r("div", { style: { fontSize: 12.5 }, children: [
        /* @__PURE__ */ e("b", { className: "sf-mono", children: h.id }),
        " ",
        h.title,
        " · ",
        /* @__PURE__ */ r("a", { className: "sf-link", href: h.url, target: "_blank", rel: "noreferrer", children: [
          "#",
          h.pr,
          " ",
          /* @__PURE__ */ e(Y, { size: 12 })
        ] })
      ] }, h.id + h.pr))
    ] })
  ] });
}
function nt({ cmp: t }) {
  return /* @__PURE__ */ r("div", { className: "sf-tr-detail", style: { marginBottom: 12 }, children: [
    /* @__PURE__ */ r("div", { className: "sf-row", style: { flexWrap: "wrap", marginBottom: 8 }, children: [
      /* @__PURE__ */ e("b", { children: "Judge check" }),
      /* @__PURE__ */ r("span", { children: [
        t.a.model,
        ": ",
        /* @__PURE__ */ e("b", { style: { color: Z(t.a.score) }, children: t.a.score ?? "–" })
      ] }),
      /* @__PURE__ */ r("span", { children: [
        t.b.model,
        ": ",
        /* @__PURE__ */ e("b", { style: { color: Z(t.b.score) }, children: t.b.score ?? "–" })
      ] }),
      /* @__PURE__ */ r("span", { children: [
        "agree on ",
        /* @__PURE__ */ e("b", { children: Se(t.agreement) }),
        " of ",
        t.compared,
        " checks"
      ] }),
      t.score_gap != null && /* @__PURE__ */ r("span", { children: [
        "score gap ",
        /* @__PURE__ */ e("b", { children: t.score_gap })
      ] })
    ] }),
    /* @__PURE__ */ r("table", { className: "sf-table", children: [
      /* @__PURE__ */ e("thead", { children: /* @__PURE__ */ r("tr", { children: [
        /* @__PURE__ */ e("th", { children: "Check" }),
        /* @__PURE__ */ e("th", { children: t.a.model }),
        /* @__PURE__ */ e("th", { children: t.b.model }),
        /* @__PURE__ */ e("th", {})
      ] }) }),
      /* @__PURE__ */ e("tbody", { children: t.rows.map((a) => /* @__PURE__ */ r("tr", { title: `${a.a_evidence}
---
${a.b_evidence}`, children: [
        /* @__PURE__ */ e("td", { children: a.check }),
        /* @__PURE__ */ e("td", { children: a.a ? /* @__PURE__ */ e(T, { tone: re[a.a] || "var(--muted)", children: a.a }) : "–" }),
        /* @__PURE__ */ e("td", { children: a.b ? /* @__PURE__ */ e(T, { tone: re[a.b] || "var(--muted)", children: a.b }) : "–" }),
        /* @__PURE__ */ e("td", { children: a.agree === !1 ? /* @__PURE__ */ e("span", { style: { color: "var(--warn)" }, children: "differs" }) : "" })
      ] }, a.key)) })
    ] })
  ] });
}
function at({ id: t, api: a, rows: s, onClose: m, onChanged: l }) {
  const [n, g] = y(null), [d, u] = y(null), [b, h] = y(null), [v, c] = y(""), [$, w] = y(null), S = de(async () => await a.get(`${A}/evals/${encodeURIComponent(t)}`), [a, t]);
  q(() => {
    let o = !1;
    const C = async () => {
      try {
        const G = await S();
        o || g(G), !o && ne(G.state) && window.setTimeout(() => void C(), 4e3);
      } catch {
      }
    };
    return C(), () => {
      o = !0;
    };
  }, [S]);
  const [_, f] = y(null), p = async (o, C, G, he) => {
    h(o), u(null);
    try {
      const H = await a.post(`${A}/evals/${encodeURIComponent(t)}${C}`, G);
      if (H.similar) {
        f({ finding: String(G.finding), match: H.similar });
        return;
      }
      f(null), u(H.error ? `Not done: ${H.error}` : he(H)), g(await S()), l();
    } catch (H) {
      u(`Not done: ${ee(H)}`);
    } finally {
      h(null);
    }
  }, k = async (o) => {
    if (c(o), w(null), !!o)
      try {
        w(await a.get(`${A}/evals/compare?a=${encodeURIComponent(t)}&b=${encodeURIComponent(o)}`));
      } catch (C) {
        u(ee(C));
      }
  }, N = n == null ? void 0 : n.report, z = n == null ? void 0 : n.numbers, x = s.filter((o) => n && o.pr === n.pr && o.repo === n.repo && o.id !== t && o.state === "done"), I = (o) => ((n == null ? void 0 : n.lesson_pr) ?? []).find((C) => C.finding === o), j = n ? `${n.repo} · ${n.model || ""}${n.effort ? ` (${n.effort})` : ""} · ${n.source || "manual"} · ${n.state}${n.error ? ` · ${n.error}` : ""}${n.cloudwatch ? ` · CloudWatch ${n.cloudwatch}` : ""}` : "Loading…", E = (n == null ? void 0 : n.state) === "done" ? /* @__PURE__ */ r("div", { className: "sf-row", style: { gap: 6 }, children: [
    x.length > 0 && /* @__PURE__ */ r("select", { "aria-label": "Compare with", value: v, onChange: (o) => void k(o.target.value), style: ce, children: [
      /* @__PURE__ */ e("option", { value: "", children: "Compare with…" }),
      x.map((o) => /* @__PURE__ */ r("option", { value: o.id, children: [
        o.model,
        " · ",
        o.score ?? "–",
        " · ",
        te(o.finished_at)
      ] }, o.id))
    ] }),
    n.comment_url ? /* @__PURE__ */ r("a", { className: "sf-link", href: n.comment_url, target: "_blank", rel: "noreferrer", children: [
      "PR comment ",
      /* @__PURE__ */ e(Y, { size: 12 })
    ] }) : /* @__PURE__ */ e("button", { className: "sf-btn", disabled: b === "comment", onClick: () => void p("comment", "/comment", {}, (o) => `Posted: ${o.url}`), children: b === "comment" ? "Posting…" : "Post to PR" })
  ] }) : void 0, V = n ? n.state === "queued" ? "Waiting in the queue…" : n.state === "collecting" ? "Collecting runs and GitHub record…" : n.awaiting_approval ? "Waiting for your approval to start the evaluator (dashboard Approvals)." : "The evaluator is reading the trace…" : "";
  return /* @__PURE__ */ e(ge, { wide: !0, title: /* @__PURE__ */ r(R, { children: [
    "Eval · PR #",
    (n == null ? void 0 : n.pr) ?? "",
    " ",
    (N == null ? void 0 : N.overall.score) != null && /* @__PURE__ */ r("span", { style: { color: Z(N.overall.score), marginLeft: 8 }, children: [
      N.overall.score,
      "/100 ",
      N.overall.verdict
    ] })
  ] }), sub: j, onClose: m, actions: E, children: n ? /* @__PURE__ */ r(R, { children: [
    d && /* @__PURE__ */ e("div", { className: "sf-text", style: { marginBottom: 12 }, children: d }),
    z && /* @__PURE__ */ r("div", { className: "sf-tr-sum", children: [
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("b", { children: z.runs }),
        "runs"
      ] }),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("b", { children: z.credits.toFixed(1) }),
        "credits"
      ] }),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("b", { children: P(z.agent_ms) }),
        "agent time"
      ] }),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("b", { children: z.wall_s != null ? P(z.wall_s * 1e3) : "–" }),
        "wall clock"
      ] }),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("b", { children: P(z.wait_s * 1e3) }),
        "waiting"
      ] }),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("b", { children: z.rounds }),
        "review rounds"
      ] }),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("b", { children: z.refusals }),
        "refused commands"
      ] })
    ] }),
    ne(n.state) && /* @__PURE__ */ r("div", { className: "sf-text", style: { marginBottom: 12 }, children: [
      /* @__PURE__ */ e(ye, { size: 13, className: "sf-pulse", style: { color: "var(--accent)", verticalAlign: -2 } }),
      " ",
      V
    ] }),
    $ && /* @__PURE__ */ e(nt, { cmp: $ }),
    N && /* @__PURE__ */ r(R, { children: [
      /* @__PURE__ */ e("div", { className: "sf-label", children: "Summary" }),
      /* @__PURE__ */ e("div", { className: "sf-text", style: { marginBottom: 12 }, children: N.summary }),
      /* @__PURE__ */ e("div", { className: "sf-label", children: "Findings and fixes" }),
      N.findings.length === 0 && /* @__PURE__ */ e("div", { className: "sf-empty", children: "No findings." }),
      N.findings.map((o) => {
        const C = I(o.id);
        return /* @__PURE__ */ r("div", { className: "sf-tr-detail", style: { borderLeft: `4px solid ${re[o.severity] || "var(--border)"}` }, children: [
          /* @__PURE__ */ r("div", { className: "sf-row", style: { marginBottom: 6, flexWrap: "wrap" }, children: [
            /* @__PURE__ */ e("b", { className: "sf-mono", children: o.id }),
            /* @__PURE__ */ e(T, { tone: re[o.severity] || "var(--muted)", children: o.severity }),
            /* @__PURE__ */ e("span", { className: "sf-chip", children: o.agent }),
            /* @__PURE__ */ e("span", { style: { color: "var(--text-strong)", fontWeight: 500, flex: 1 }, children: o.what }),
            C ? /* @__PURE__ */ r("a", { className: "sf-link", href: C.url, target: "_blank", rel: "noreferrer", children: [
              C.lesson,
              " PR ",
              /* @__PURE__ */ e(Y, { size: 12 })
            ] }) : o.fix.type === "lesson" ? /* @__PURE__ */ e("button", { className: "sf-btn", disabled: b === o.id, onClick: () => void p(o.id, "/lesson", { finding: o.id }, le), children: b === o.id ? "Checking…" : "Propose as lesson PR" }) : /* @__PURE__ */ e("span", { style: { fontSize: 11.5, color: "var(--muted)", maxWidth: 220 }, children: Xe[o.fix.type] ?? "Apply this fix by hand" })
          ] }),
          (_ == null ? void 0 : _.finding) === o.id && /* @__PURE__ */ r("div", { className: "sf-warnbox", style: { marginBottom: 8 }, children: [
            "Similar to ",
            /* @__PURE__ */ e("b", { children: _.match.id }),
            " ",
            _.match.title,
            " (",
            _.match.where,
            _.match.pr ? ` #${_.match.pr}` : "",
            ", ",
            Math.round(_.match.score * 100),
            "% same words): ",
            _.match.rule,
            /* @__PURE__ */ r("div", { className: "sf-row", style: { gap: 6, marginTop: 8 }, children: [
              _.match.where === "in force" && /* @__PURE__ */ r("button", { className: "sf-btn", disabled: !!b, onClick: () => void p(o.id, "/lesson", { finding: o.id, mode: "update", target: _.match.id }, le), children: [
                "Update ",
                _.match.id,
                " instead"
              ] }),
              _.match.url && /* @__PURE__ */ r("a", { className: "sf-link", href: _.match.url, target: "_blank", rel: "noreferrer", children: [
                "Open PR #",
                _.match.pr,
                " ",
                /* @__PURE__ */ e(Y, { size: 12 })
              ] }),
              /* @__PURE__ */ e("button", { className: "sf-btn", disabled: !!b, onClick: () => void p(o.id, "/lesson", { finding: o.id, force: !0 }, le), children: "Add as new anyway" }),
              /* @__PURE__ */ e("button", { className: "sf-btn", onClick: () => f(null), children: "Skip" })
            ] })
          ] }),
          /* @__PURE__ */ r("div", { style: { fontSize: 12, color: "var(--muted)", marginBottom: 6 }, children: [
            "Evidence: ",
            o.evidence
          ] }),
          /* @__PURE__ */ r("div", { className: "sf-row", style: { fontSize: 12 }, children: [
            /* @__PURE__ */ r("span", { className: "sf-chip", children: [
              "fix: ",
              o.fix.type
            ] }),
            o.fix.role && /* @__PURE__ */ r("span", { className: "sf-chip", children: [
              "role: ",
              o.fix.role
            ] }),
            o.fix.target && /* @__PURE__ */ e("span", { className: "sf-mono", children: o.fix.target })
          ] }),
          /* @__PURE__ */ e("div", { className: "sf-pre", children: o.fix.change })
        ] }, o.id);
      }),
      N.human_steps.length > 0 && /* @__PURE__ */ r(R, { children: [
        /* @__PURE__ */ e("div", { className: "sf-label", style: { marginTop: 14 }, children: "For you to do" }),
        /* @__PURE__ */ e("ol", { style: { margin: "6px 0 12px 18px", fontSize: 12.5 }, children: N.human_steps.map((o, C) => /* @__PURE__ */ e("li", { children: o }, C)) })
      ] }),
      /* @__PURE__ */ e("div", { className: "sf-label", style: { marginTop: 14 }, children: "Scores" }),
      /* @__PURE__ */ r("table", { className: "sf-table", style: { marginBottom: 14 }, children: [
        /* @__PURE__ */ e("thead", { children: /* @__PURE__ */ r("tr", { children: [
          /* @__PURE__ */ e("th", { children: "Agent" }),
          /* @__PURE__ */ e("th", { children: "Check" }),
          /* @__PURE__ */ e("th", { children: "Result" }),
          /* @__PURE__ */ e("th", { children: "Evidence" })
        ] }) }),
        /* @__PURE__ */ e("tbody", { children: N.scores.map((o, C) => /* @__PURE__ */ r("tr", { children: [
          /* @__PURE__ */ e("td", { children: o.agent }),
          /* @__PURE__ */ e("td", { children: o.check }),
          /* @__PURE__ */ e("td", { children: /* @__PURE__ */ e(T, { tone: re[o.result] || "var(--muted)", children: o.result }) }),
          /* @__PURE__ */ e("td", { style: { fontSize: 12, color: "var(--muted)" }, children: o.evidence })
        ] }, C)) })
      ] })
    ] }),
    n.hops && n.hops.length > 0 && /* @__PURE__ */ r(R, { children: [
      /* @__PURE__ */ e("div", { className: "sf-label", children: "Runs" }),
      /* @__PURE__ */ r("table", { className: "sf-table", style: { marginBottom: 14 }, children: [
        /* @__PURE__ */ e("thead", { children: /* @__PURE__ */ r("tr", { children: [
          /* @__PURE__ */ e("th", { children: "#" }),
          /* @__PURE__ */ e("th", { children: "Agent" }),
          /* @__PURE__ */ e("th", { children: "Mode" }),
          /* @__PURE__ */ e("th", { children: "Outcome" }),
          /* @__PURE__ */ e("th", { children: "Duration" }),
          /* @__PURE__ */ e("th", { children: "Credits" }),
          /* @__PURE__ */ e("th", { children: "Tool calls" })
        ] }) }),
        /* @__PURE__ */ e("tbody", { children: n.hops.map((o) => {
          var C;
          return /* @__PURE__ */ r("tr", { children: [
            /* @__PURE__ */ e("td", { children: o.n }),
            /* @__PURE__ */ e("td", { children: O(o.agent || "") }),
            /* @__PURE__ */ e("td", { className: "sf-mono", children: o.kind }),
            /* @__PURE__ */ e("td", { children: /* @__PURE__ */ e(oe, { o: o.outcome || "?" }) }),
            /* @__PURE__ */ e("td", { children: P(o.duration_ms) }),
            /* @__PURE__ */ e("td", { children: (C = o.credits) == null ? void 0 : C.toFixed(1) }),
            /* @__PURE__ */ e("td", { children: o.tool_calls })
          ] }, o.n);
        }) })
      ] })
    ] }),
    n.checks && /* @__PURE__ */ r(R, { children: [
      /* @__PURE__ */ e("div", { className: "sf-label", children: "Script checks" }),
      n.checks.length === 0 && /* @__PURE__ */ e("div", { className: "sf-empty", children: "None." }),
      n.checks.map((o, C) => /* @__PURE__ */ r("div", { className: "sf-step", children: [
        /* @__PURE__ */ e(T, { tone: re[o.level] || "var(--muted)", children: o.level }),
        /* @__PURE__ */ r("div", { style: { minWidth: 0 }, children: [
          /* @__PURE__ */ r("div", { children: [
            /* @__PURE__ */ e("b", { children: o.check }),
            o.count && o.count > 1 ? ` ×${o.count}` : "",
            " ",
            /* @__PURE__ */ r("span", { style: { color: "var(--muted)" }, children: [
              "· ",
              O(o.agent),
              o.run ? ` · run ${o.run}` : ""
            ] })
          ] }),
          /* @__PURE__ */ e("div", { className: "sf-mono", children: o.evidence })
        ] })
      ] }, C))
    ] })
  ] }) : /* @__PURE__ */ e("div", { className: "sf-empty", children: "Loading…" }) });
}
function ct() {
  var z;
  const { state: t, error: a, loading: s, reload: m, api: l, showAll: n, setShowAll: g } = Fe(), [d, u] = y(null), b = (x) => {
    if (t != null && t.board.some((I) => I.issue === x)) {
      _(x);
      return;
    }
    u(x), g(!0);
  };
  q(() => {
    d != null && (t != null && t.board.some((x) => x.issue === d)) && (_(d), u(null));
  }, [d, t]);
  const [h, v] = y("board"), [c, $] = y(null), w = async (x) => {
    if (!(!t || x === t.repo)) {
      $(x);
      try {
        await l.post(`${A}/config`, { repo: x }), await m();
      } finally {
        $(null);
      }
    }
  }, [S, _] = y(null), [f, p] = y(null), k = (t == null ? void 0 : t.board.find((x) => x.issue === S)) ?? null, N = f ? (t == null ? void 0 : t.runs.find((x) => x.id === f.id || x.session_key && x.session_key === f.session_key)) ?? f : null;
  return /* @__PURE__ */ r("div", { className: "sf-root", children: [
    /* @__PURE__ */ e("style", { children: We }),
    /* @__PURE__ */ e(
      Te,
      {
        title: "Software Factory",
        subtitle: t ? `${t.repo} · ${t.stats.live_runs > 0 ? `${t.stats.live_runs} agent${t.stats.live_runs > 1 ? "s" : ""} running` : "idle"} · refreshed ${U(t.generated_at)}` : "Issue to merged PR, observed end to end"
      }
    ),
    /* @__PURE__ */ r("div", { className: "sf-body", children: [
      a && /* @__PURE__ */ r("div", { className: "sf-warnbox", children: [
        /* @__PURE__ */ e(ue, { size: 13, style: { verticalAlign: -2 } }),
        " ",
        a
      ] }),
      s && !t && /* @__PURE__ */ e("div", { className: "sf-empty", children: "Reading GitHub and the gateway…" }),
      t && /* @__PURE__ */ r(R, { children: [
        /* @__PURE__ */ r("div", { className: "sf-row", style: { gap: 8, marginBottom: 12 }, children: [
          /* @__PURE__ */ e("label", { htmlFor: "sf-repo", style: { color: "var(--muted)", fontSize: 12 }, children: "Repository" }),
          /* @__PURE__ */ e(
            "select",
            {
              id: "sf-repo",
              value: c ?? t.repo,
              disabled: !!c,
              onChange: (x) => void w(x.target.value),
              style: { background: "var(--bg-elevated)", color: "var(--text)", border: "1px solid var(--border)", borderRadius: 6, padding: "4px 8px", font: "inherit" },
              children: (t.repos && t.repos.length ? t.repos : [t.repo]).map((x) => /* @__PURE__ */ e("option", { value: x, children: x }, x))
            }
          ),
          c && /* @__PURE__ */ r("span", { style: { color: "var(--muted)", fontSize: 12 }, children: [
            "Loading ",
            c,
            "…"
          ] })
        ] }),
        /* @__PURE__ */ r("div", { className: "sf-stats", children: [
          /* @__PURE__ */ e(M, { label: "In flight", value: String(t.stats.in_flight), accent: !0 }),
          /* @__PURE__ */ e(M, { label: "Stuck (idle > 1h)", value: String(t.stats.stuck ?? 0) }),
          /* @__PURE__ */ e(M, { label: "Ready to merge", value: String(t.stats.ready) }),
          /* @__PURE__ */ e(M, { label: "Shipped", value: String(t.stats.shipped) }),
          /* @__PURE__ */ e(M, { label: "Median agent time", value: t.stats.median_cycle_s != null ? P(t.stats.median_cycle_s * 1e3) : "–" }),
          /* @__PURE__ */ e(M, { label: "Median merge wait", value: t.stats.median_merge_wait_s != null ? P(t.stats.median_merge_wait_s * 1e3) : "–" }),
          /* @__PURE__ */ e(M, { label: "Review rounds / PR", value: t.stats.avg_rounds != null ? String(t.stats.avg_rounds) : "–" }),
          /* @__PURE__ */ e(M, { label: `Gate pass (${t.stats.gate_results ?? 0})`, value: t.stats.pass_rate != null ? `${t.stats.pass_rate}%` : "–" }),
          /* @__PURE__ */ e(M, { label: "Run success (7d)", value: t.stats.run_success_rate != null ? `${t.stats.run_success_rate}%` : "–" }),
          /* @__PURE__ */ e(M, { label: "Credits (7d)", value: t.stats.credits_week.toFixed(1) }),
          /* @__PURE__ */ e(M, { label: "Lessons", value: ((z = t.stats.learner) == null ? void 0 : z.lessons) != null ? String(t.stats.learner.lessons) : "–" })
        ] }),
        /* @__PURE__ */ r("div", { className: "sf-row", style: { justifyContent: "space-between", flexWrap: "wrap" }, children: [
          /* @__PURE__ */ e(Le, { value: h, onChange: v, items: [["board", "Board"], ["runs", "Agent runs"], ["agents", "Agents"], ["costs", "Costs"], ["evals", "Evals"], ["infra", "Infrastructure"]] }),
          /* @__PURE__ */ r("div", { className: "sf-row", style: { marginBottom: 16 }, children: [
            /* @__PURE__ */ e("span", { className: "sf-row", style: { fontSize: 12, color: "var(--muted)" }, children: t.stats.live_runs > 0 ? /* @__PURE__ */ r(R, { children: [
              /* @__PURE__ */ e(ye, { size: 13, className: "sf-pulse", style: { color: "var(--accent)" } }),
              " live"
            ] }) : /* @__PURE__ */ r(R, { children: [
              /* @__PURE__ */ e(Me, { size: 13 }),
              " polling"
            ] }) }),
            /* @__PURE__ */ r("button", { className: "sf-btn", onClick: m, children: [
              /* @__PURE__ */ e(Ae, { size: 13 }),
              " Refresh"
            ] })
          ] })
        ] }),
        h === "board" && /* @__PURE__ */ e(Oe, { state: t, onOpen: (x) => _(x.issue), showAll: n, onToggleAll: g }),
        h === "runs" && /* @__PURE__ */ e(qe, { runs: t.runs, onWatch: p }),
        h === "agents" && /* @__PURE__ */ e(Ve, { state: t }),
        h === "costs" && /* @__PURE__ */ e(Qe, { costs: t.costs, onOpen: b }),
        h === "evals" && /* @__PURE__ */ e(Ye, { state: t, api: l }),
        h === "infra" && /* @__PURE__ */ e(Je, { infra: t.infra })
      ] })
    ] }),
    k && !f && /* @__PURE__ */ e(De, { it: k, runs: t.runs, onClose: () => _(null), onWatch: p }),
    N && /* @__PURE__ */ e(Ue, { run: N, api: l, onClose: () => p(null) })
  ] });
}
export {
  ct as default
};
