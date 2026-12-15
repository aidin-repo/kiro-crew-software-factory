import { jsxs as r, jsx as e, Fragment as $ } from "react/jsx-runtime";
import { useAppApi as he } from "@kirocrew/app-sdk";
import { PageHeader as me, StatCard as N, CardTitle as R, Card as T } from "@kirocrew/app-sdk/ui";
import { AlertTriangle as Q, Activity as re, CircleDot as ue, RefreshCw as fe, Clock as ae, GitPullRequest as ne, Zap as U, Eye as se, ExternalLink as K, CheckCircle2 as ge, Bot as le, Server as ve, X as be } from "lucide-react";
import { useState as y, useEffect as D, useRef as xe, useCallback as ie, useMemo as X } from "react";
const W = "/apps/software-factory/api", S = (t) => {
  if (t == null) return "–";
  const s = Math.round(t / 1e3);
  if (s < 60) return `${s}s`;
  const i = Math.floor(s / 60);
  return i < 60 ? `${i}m ${s % 60}s` : `${Math.floor(i / 60)}h ${i % 60}m`;
}, L = (t) => {
  if (!t) return "–";
  const s = Math.max(0, Date.now() / 1e3 - t);
  return s < 60 ? `${Math.round(s)}s ago` : s < 3600 ? `${Math.round(s / 60)}m ago` : s < 86400 ? `${Math.round(s / 3600)}h ago` : `${Math.round(s / 86400)}d ago`;
}, V = (t) => t ? new Date(t * 1e3).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }) : "–", A = (t) => t.replace("delivery-", "").replace("github-", ""), ye = {
  "delivery-planner": "var(--info)",
  "delivery-implementer": "var(--accent)",
  "delivery-reviewer": "var(--warn)",
  "delivery-scribe": "var(--ok)",
  "github-worker": "var(--muted-strong)",
  "pr-gate": "var(--text)"
}, E = (t) => ye[t] ?? "var(--muted)", Y = {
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
}, de = (t) => t === "completed" ? "var(--ok)" : t === "running" ? "var(--accent)" : "var(--danger)", we = `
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
function ke() {
  const t = he(), [s, i] = y(null), [d, p] = y(null), [l, m] = y(!0), [n, c] = y(!1), u = xe(null), g = ie(async (f = !1) => {
    try {
      const o = [f ? "refresh=1" : "", n ? "limit=0" : ""].filter(Boolean).join("&"), w = await t.get(`${W}/state${o ? `?${o}` : ""}`);
      i(w), p(null);
    } catch (o) {
      p(o instanceof Error ? o.message : String(o));
    } finally {
      m(!1);
    }
  }, [t, n]);
  return D(() => {
    g();
    const f = () => {
      const o = ((s == null ? void 0 : s.stats.live_runs) ?? 0) > 0;
      u.current = window.setTimeout(async () => {
        await g(), f();
      }, o ? 5e3 : 15e3);
    };
    return f(), () => {
      u.current && window.clearTimeout(u.current);
    };
  }, [g]), { state: s, error: d, loading: l, reload: () => g(!0), api: t, showAll: n, setShowAll: c };
}
function C({ tone: t, children: s }) {
  return /* @__PURE__ */ e("span", { className: "sf-pill", style: { background: `color-mix(in srgb, ${t} 16%, transparent)`, color: t }, children: s });
}
function J({ o: t, live: s }) {
  const i = de(t);
  return /* @__PURE__ */ r(C, { tone: i, children: [
    /* @__PURE__ */ e("span", { className: `sf-dot ${s ? "sf-pulse" : ""}`, style: { background: i, width: 7, height: 7 } }),
    t
  ] });
}
function Ne({ value: t, onChange: s, items: i }) {
  return /* @__PURE__ */ e("div", { className: "sf-tabs", role: "tablist", children: i.map(([d, p]) => /* @__PURE__ */ e("button", { role: "tab", "aria-selected": t === d, "data-on": t === d, className: "sf-tab", onClick: () => s(d), children: p }, d)) });
}
function Z({ title: t, sub: s, onClose: i, children: d, wide: p, actions: l }) {
  return D(() => {
    const m = (n) => {
      n.key === "Escape" && i();
    };
    return window.addEventListener("keydown", m), () => window.removeEventListener("keydown", m);
  }, [i]), /* @__PURE__ */ r($, { children: [
    /* @__PURE__ */ e("div", { className: "sf-scrim", onClick: i }),
    /* @__PURE__ */ r("aside", { className: "sf-drawer", "data-wide": !!p, role: "dialog", "aria-modal": "true", children: [
      /* @__PURE__ */ r("div", { className: "sf-dhead", children: [
        /* @__PURE__ */ r("div", { style: { minWidth: 0, flex: 1 }, children: [
          /* @__PURE__ */ e("div", { style: { fontWeight: 600, fontSize: 15, color: "var(--text-strong)" }, children: t }),
          s && /* @__PURE__ */ e("div", { style: { fontSize: 12, color: "var(--muted)", marginTop: 3 }, children: s })
        ] }),
        l,
        /* @__PURE__ */ e("button", { className: "sf-x", onClick: i, "aria-label": "Close", style: { marginLeft: 4 }, children: /* @__PURE__ */ e(be, { size: 16 }) })
      ] }),
      /* @__PURE__ */ e("div", { className: "sf-dbody", children: d })
    ] })
  ] });
}
function _e({ it: t, onOpen: s }) {
  var d;
  const i = !!t.live_agent;
  return /* @__PURE__ */ r("div", { className: "sf-card", "data-live": i, onClick: s, role: "button", tabIndex: 0, onKeyDown: (p) => p.key === "Enter" && s(), children: [
    /* @__PURE__ */ r("div", { className: "sf-row", style: { justifyContent: "space-between", marginBottom: 4 }, children: [
      /* @__PURE__ */ r("span", { className: "sf-mono", style: { color: "var(--muted)" }, children: [
        "#",
        t.issue
      ] }),
      i && /* @__PURE__ */ r(C, { tone: "var(--accent)", children: [
        /* @__PURE__ */ e("span", { className: "sf-dot sf-pulse", style: { background: "var(--accent)", width: 7, height: 7 } }),
        A(t.live_agent)
      ] }),
      !i && t.stuck && /* @__PURE__ */ e(C, { tone: "var(--danger)", children: "stuck" }),
      !i && ((d = t.pr) == null ? void 0 : d.checks) && /* @__PURE__ */ e("span", { className: "sf-dot", title: `CI ${t.pr.checks}`, style: { background: t.pr.checks === "passing" ? "var(--ok)" : t.pr.checks === "failing" ? "var(--danger)" : "var(--warn)" } })
    ] }),
    /* @__PURE__ */ e("div", { className: "sf-cardtitle", children: t.title }),
    /* @__PURE__ */ r("div", { className: "sf-meta", children: [
      /* @__PURE__ */ r("span", { title: "Last activity", children: [
        /* @__PURE__ */ e(ae, { size: 11, style: { verticalAlign: -1 } }),
        " ",
        L(t.last_activity ?? t.stage_since)
      ] }),
      t.pr && /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e(ne, { size: 11, style: { verticalAlign: -1 } }),
        " PR ",
        t.pr.number
      ] }),
      t.rounds > 1 && /* @__PURE__ */ r("span", { children: [
        t.rounds,
        " rounds"
      ] }),
      t.credits > 0 && /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e(U, { size: 11, style: { verticalAlign: -1 } }),
        " ",
        t.credits.toFixed(1)
      ] })
    ] }),
    t.hops.length > 0 && /* @__PURE__ */ e("div", { className: "sf-hops", title: t.hops.map((p) => `${A(p.agent)} ${p.outcome} ${S(p.duration_ms)}`).join(`
`), children: t.hops.map((p) => /* @__PURE__ */ e("span", { className: `sf-hop ${p.live ? "sf-pulse" : ""}`, style: { background: E(p.agent), opacity: p.outcome === "completed" || p.live ? 0.9 : 0.35 } }, p.id)) })
  ] });
}
function $e({ state: t, onOpen: s, showAll: i, onToggleAll: d }) {
  const p = /* @__PURE__ */ new Set(["planning", "needs-owner", "implementing", "review", "ready"]), l = t.stages.filter((n) => p.has(n.id) || t.board.some((c) => c.stage === n.id)), m = t.board_total - t.board.length;
  return /* @__PURE__ */ r($, { children: [
    /* @__PURE__ */ r("div", { className: "sf-row", style: { justifyContent: "space-between", marginBottom: 10, fontSize: 12, color: "var(--muted)", flexWrap: "wrap", gap: 10 }, children: [
      /* @__PURE__ */ r("span", { children: [
        i ? `All ${t.board_total} items` : `${t.board.length} most recently active${m > 0 ? ` · ${m} older hidden` : ""}`,
        ", newest first in each column"
      ] }),
      /* @__PURE__ */ r("div", { className: "sf-views", role: "tablist", "aria-label": "Board scope", children: [
        /* @__PURE__ */ r("button", { role: "tab", "aria-selected": !i, "data-on": !i, onClick: () => d(!1), children: [
          "Recent ",
          t.board_limit || 20
        ] }),
        /* @__PURE__ */ e("button", { role: "tab", "aria-selected": i, "data-on": i, onClick: () => d(!0), children: "All" })
      ] })
    ] }),
    /* @__PURE__ */ r("div", { className: "sf-legend", "aria-label": "Legend", children: [
      /* @__PURE__ */ e("span", { className: "sf-legend-h", children: "Bars: one per agent hop, oldest left" }),
      ["delivery-planner", "delivery-implementer", "delivery-reviewer", "delivery-scribe", "github-worker"].map((n) => /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("i", { className: "sf-hop", style: { background: E(n), width: 18, minWidth: 18, display: "inline-block" } }),
        " ",
        A(n)
      ] }, n)),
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
        /* @__PURE__ */ e(ae, { size: 11, style: { verticalAlign: -1 } }),
        " last activity"
      ] }),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e(ne, { size: 11, style: { verticalAlign: -1 } }),
        " PR"
      ] }),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e(U, { size: 11, style: { verticalAlign: -1 } }),
        " credits"
      ] })
    ] }),
    /* @__PURE__ */ e("div", { className: "sf-board", children: l.map((n) => {
      const c = t.board.filter((u) => u.stage === n.id);
      return /* @__PURE__ */ r("div", { className: "sf-col", children: [
        /* @__PURE__ */ r("div", { className: "sf-colhead", children: [
          /* @__PURE__ */ r("span", { className: "sf-row", children: [
            /* @__PURE__ */ e("span", { className: "sf-dot", style: { background: Y[n.id] } }),
            n.label
          ] }),
          /* @__PURE__ */ e("span", { className: "sf-count", children: c.length })
        ] }),
        c.map((u) => /* @__PURE__ */ e(_e, { it: u, onOpen: () => s(u) }, u.issue)),
        c.length === 0 && /* @__PURE__ */ e("div", { className: "sf-empty", style: { padding: 10 }, children: "empty" })
      ] }, n.id);
    }) })
  ] });
}
function Se({ it: t, runs: s, onClose: i, onWatch: d }) {
  var l, m;
  const p = t.hops.map((n) => ({ hop: n, run: s.find((c) => c.id === n.id) }));
  return /* @__PURE__ */ r(Z, { onClose: i, title: /* @__PURE__ */ r("span", { children: [
    "#",
    t.issue,
    " ",
    t.title
  ] }), sub: /* @__PURE__ */ r("span", { className: "sf-row", children: [
    /* @__PURE__ */ e(C, { tone: Y[t.stage], children: t.stage }),
    /* @__PURE__ */ r("a", { className: "sf-link", href: t.url, target: "_blank", rel: "noreferrer", children: [
      "issue ",
      /* @__PURE__ */ e(K, { size: 11 })
    ] }),
    t.pr && /* @__PURE__ */ r("a", { className: "sf-link", href: t.pr.url, target: "_blank", rel: "noreferrer", children: [
      "PR ",
      t.pr.number,
      " ",
      /* @__PURE__ */ e(K, { size: 11 })
    ] }),
    t.docs_pr && /* @__PURE__ */ r("a", { className: "sf-link", href: t.docs_pr.url, target: "_blank", rel: "noreferrer", children: [
      "docs PR ",
      t.docs_pr.number,
      " ",
      /* @__PURE__ */ e(K, { size: 11 })
    ] })
  ] }), children: [
    /* @__PURE__ */ r("dl", { className: "sf-kv", style: { marginTop: 0, marginBottom: 16 }, children: [
      /* @__PURE__ */ e("dt", { children: "Opened" }),
      /* @__PURE__ */ e("dd", { children: V(t.created_at) }),
      /* @__PURE__ */ e("dt", { children: "In stage since" }),
      /* @__PURE__ */ e("dd", { children: L(t.stage_since) }),
      /* @__PURE__ */ e("dt", { children: "Review rounds" }),
      /* @__PURE__ */ e("dd", { children: t.rounds }),
      /* @__PURE__ */ e("dt", { children: "Agent time" }),
      /* @__PURE__ */ e("dd", { children: t.agent_cycle_s != null ? S(t.agent_cycle_s * 1e3) : "–" }),
      /* @__PURE__ */ e("dt", { children: "Merge wait" }),
      /* @__PURE__ */ e("dd", { children: t.merge_wait_s != null ? S(t.merge_wait_s * 1e3) : "–" }),
      /* @__PURE__ */ e("dt", { children: "Ever parked" }),
      /* @__PURE__ */ e("dd", { children: t.parked_ever ? "yes" : "no" }),
      /* @__PURE__ */ e("dt", { children: "Credits" }),
      /* @__PURE__ */ e("dd", { children: t.credits.toFixed(2) }),
      /* @__PURE__ */ e("dt", { children: "CI" }),
      /* @__PURE__ */ e("dd", { children: ((l = t.pr) == null ? void 0 : l.checks) ?? "–" }),
      /* @__PURE__ */ e("dt", { children: "Labels" }),
      /* @__PURE__ */ e("dd", { style: { display: "flex", flexWrap: "wrap", gap: 4 }, children: [...t.labels, ...((m = t.pr) == null ? void 0 : m.labels) ?? []].filter((n) => n.startsWith("kiro-")).map((n) => /* @__PURE__ */ e("span", { className: "sf-chip", children: n }, n)) })
    ] }),
    /* @__PURE__ */ e(R, { children: "Hops" }),
    p.length === 0 && /* @__PURE__ */ e("div", { className: "sf-empty", children: "No agent run is linked to this issue on this gateway (it ran on another machine, or before its transcript was kept)." }),
    /* @__PURE__ */ e("div", { className: "sf-tl", children: p.map(({ hop: n, run: c }) => {
      var u, g, f;
      return /* @__PURE__ */ r("div", { className: "sf-tli", children: [
        /* @__PURE__ */ e("span", { className: `sf-dot ${n.live ? "sf-pulse" : ""}`, style: { background: E(n.agent) } }),
        /* @__PURE__ */ r("div", { className: "sf-row", style: { justifyContent: "space-between" }, children: [
          /* @__PURE__ */ r("div", { children: [
            /* @__PURE__ */ e("strong", { style: { color: "var(--text-strong)", fontSize: 13 }, children: A(n.agent) }),
            /* @__PURE__ */ e("span", { style: { color: "var(--muted)", fontSize: 12, marginLeft: 8 }, children: n.kind })
          ] }),
          /* @__PURE__ */ e(J, { o: n.outcome, live: n.live })
        ] }),
        /* @__PURE__ */ r("div", { className: "sf-meta", children: [
          /* @__PURE__ */ e("span", { children: V(n.started_at) }),
          /* @__PURE__ */ e("span", { children: S(n.duration_ms) }),
          n.credits != null && /* @__PURE__ */ r("span", { children: [
            /* @__PURE__ */ e(U, { size: 11, style: { verticalAlign: -1 } }),
            " ",
            n.credits.toFixed(2)
          ] }),
          ((u = c == null ? void 0 : c.session) == null ? void 0 : u.model) && /* @__PURE__ */ e("span", { children: c.session.model }),
          ((g = c == null ? void 0 : c.session) == null ? void 0 : g.tool_calls) != null && /* @__PURE__ */ r("span", { children: [
            c.session.tool_calls,
            " tool calls"
          ] }),
          (c == null ? void 0 : c.session_key) && /* @__PURE__ */ r("button", { className: "sf-btn", style: { padding: "2px 8px" }, onClick: () => d(c), children: [
            /* @__PURE__ */ e(se, { size: 12 }),
            " ",
            n.live ? "watch live" : "steps"
          ] })
        ] }),
        ((f = c == null ? void 0 : c.session) == null ? void 0 : f.last_text) && /* @__PURE__ */ e("div", { className: "sf-text", style: { marginTop: 8, maxHeight: 90, overflow: "hidden" }, children: c.session.last_text })
      ] }, n.id);
    }) })
  ] });
}
function Ce({ runs: t, onWatch: s }) {
  return /* @__PURE__ */ r(T, { children: [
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
      /* @__PURE__ */ e("tbody", { children: t.map((i) => {
        var d, p, l, m, n, c;
        return /* @__PURE__ */ r("tr", { children: [
          /* @__PURE__ */ e("td", { title: V(i.started_at), children: L(i.started_at) }),
          /* @__PURE__ */ e("td", { children: /* @__PURE__ */ r("span", { className: "sf-row", children: [
            /* @__PURE__ */ e("span", { className: "sf-dot", style: { background: E(i.agent) } }),
            A(i.agent)
          ] }) }),
          /* @__PURE__ */ e("td", { className: "sf-mono", children: i.kind }),
          /* @__PURE__ */ r("td", { children: [
            (d = i.session) != null && d.issue ? `#${i.session.issue}` : "",
            (p = i.session) != null && p.pr ? ` PR ${i.session.pr}` : ""
          ] }),
          /* @__PURE__ */ e("td", { children: /* @__PURE__ */ e(J, { o: i.outcome, live: i.live }) }),
          /* @__PURE__ */ e("td", { children: S(i.duration_ms) }),
          /* @__PURE__ */ e("td", { className: "sf-mono", children: ((l = i.session) == null ? void 0 : l.model) ?? "–" }),
          /* @__PURE__ */ e("td", { children: ((m = i.session) == null ? void 0 : m.tool_calls) ?? "–" }),
          /* @__PURE__ */ e("td", { children: (n = i.session) != null && n.credits ? i.session.credits.toFixed(2) : "–" }),
          /* @__PURE__ */ e("td", { children: i.session_key && ((c = i.session) == null ? void 0 : c.found) && /* @__PURE__ */ r("button", { className: "sf-btn", onClick: () => s(i), children: [
            /* @__PURE__ */ e(se, { size: 12 }),
            " ",
            i.live ? "watch" : "steps"
          ] }) })
        ] }, i.id);
      }) })
    ] }),
    t.length === 0 && /* @__PURE__ */ e("div", { className: "sf-empty", children: "No webhook runs recorded for this repository on this gateway." })
  ] });
}
const F = (t) => t < 1e3 ? `${Math.round(t)}ms` : t < 6e4 ? `${(t / 1e3).toFixed(t < 1e4 ? 2 : 1)}s` : `${Math.floor(t / 6e4)}m ${Math.round(t % 6e4 / 1e3)}s`, ee = (t) => {
  if (t.status === "error" || t.status === "denied") return "var(--danger)";
  if (t.kind === "run") return "var(--text)";
  if (t.kind === "turn") return "var(--muted-strong)";
  if (t.kind === "model") return "var(--info)";
  const s = t.meta.kind || "";
  return s === "read" || s === "read_files" || s === "search" ? "var(--muted)" : s === "edit" || s === "write" ? "var(--warn)" : "var(--accent)";
}, G = (t) => t.kind === "tool" ? t.meta.title && t.meta.title !== t.name ? t.meta.title : t.name : t.kind === "model" ? `model · ${t.output ? "said" : "thought"}` : t.name;
function ze({ spans: t, live: s }) {
  const [i, d] = y(/* @__PURE__ */ new Set()), [p, l] = y(null), [m, n] = y(""), c = t[0], u = c.start, g = Math.max(1e-3, c.end - c.start), f = X(() => {
    const a = /* @__PURE__ */ new Map();
    for (const b of t) {
      const k = a.get(b.parent) ?? [];
      k.push(b), a.set(b.parent, k);
    }
    return a;
  }, [t]), o = X(() => {
    const a = [], b = m.trim().toLowerCase(), k = (x) => !b || `${G(x)} ${x.input} ${x.name}`.toLowerCase().includes(b), B = (x, P) => {
      var H;
      for (const j of f.get(x) ?? []) {
        const pe = ((H = f.get(j.id)) == null ? void 0 : H.length) ?? 0;
        (k(j) || j.kind !== "tool" && j.kind !== "model") && a.push({ sp: j, depth: P, kids: pe }), i.has(j.id) || B(j.id, P + 1);
      }
    };
    return B(null, 0), a;
  }, [f, i, m]), w = (a) => d((b) => {
    const k = new Set(b);
    return k.has(a) ? k.delete(a) : k.add(a), k;
  }), v = t.filter((a) => a.kind === "tool").reduce((a, b) => a + (b.end - b.start) * 1e3, 0), _ = t.filter((a) => a.kind === "model").reduce((a, b) => a + (b.end - b.start) * 1e3, 0), z = t.filter((a) => a.status === "error" || a.status === "denied").length, h = t.find((a) => a.id === p) ?? null;
  return /* @__PURE__ */ r("div", { children: [
    /* @__PURE__ */ r("div", { className: "sf-tr-sum", children: [
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("b", { children: t.length }),
        "spans"
      ] }),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("b", { children: F(g * 1e3) }),
        "duration"
      ] }),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("b", { children: c.meta.tools ?? 0 }),
        "tool calls · ",
        F(v),
        " (",
        Math.round(100 * v / (g * 1e3)),
        "%)"
      ] }),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("b", { children: c.meta.model_spans ?? 0 }),
        "model spans · ",
        F(_),
        " (",
        Math.round(100 * _ / (g * 1e3)),
        "%)"
      ] }),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("b", { children: (c.meta.credits ?? 0).toFixed(2) }),
        "credits"
      ] }),
      z > 0 && /* @__PURE__ */ r("span", { style: { color: "var(--danger)" }, children: [
        /* @__PURE__ */ e("b", { style: { color: "var(--danger)" }, children: z }),
        "refused or failed"
      ] }),
      s && /* @__PURE__ */ e("span", { style: { color: "var(--accent)" }, children: "live" })
    ] }),
    /* @__PURE__ */ r("div", { className: "sf-tr-tools", children: [
      /* @__PURE__ */ e("input", { value: m, onChange: (a) => n(a.target.value), placeholder: "Filter spans by name, command or path…", "aria-label": "Filter spans" }),
      /* @__PURE__ */ e("button", { className: "sf-btn", onClick: () => d(/* @__PURE__ */ new Set()), children: "Expand all" }),
      /* @__PURE__ */ e("button", { className: "sf-btn", onClick: () => d(new Set(t.filter((a) => a.kind === "turn").map((a) => a.id))), children: "Turns only" })
    ] }),
    /* @__PURE__ */ r("div", { className: "sf-tr", role: "tree", children: [
      /* @__PURE__ */ r("div", { className: "sf-tr-head", children: [
        /* @__PURE__ */ e("div", { children: "Span" }),
        /* @__PURE__ */ e("div", { className: "sf-tr-axis", children: [0, 0.25, 0.5, 0.75, 1].map((a) => /* @__PURE__ */ e("span", { style: { left: `calc(${a * 100}% - ${a === 1 ? 24 : a === 0 ? -6 : 0}px)` }, children: F(a * g * 1e3) }, a)) })
      ] }),
      o.map(({ sp: a, depth: b, kids: k }) => {
        const B = (a.start - u) / g * 100, x = Math.max(0.3, (a.end - a.start) / g * 100), P = ee(a);
        return /* @__PURE__ */ r("div", { className: "sf-tr-row", role: "treeitem", "aria-selected": p === a.id, "data-sel": p === a.id, onClick: () => l(a.id === p ? null : a.id), children: [
          /* @__PURE__ */ r("div", { style: { paddingLeft: 10 + b * 16 }, children: [
            /* @__PURE__ */ e("span", { className: "sf-caret", onClick: (H) => {
              H.stopPropagation(), k && w(a.id);
            }, "aria-hidden": "true", children: k ? i.has(a.id) ? "▸" : "▾" : "" }),
            /* @__PURE__ */ e("span", { className: "sf-dot", style: { background: P, width: 8, height: 8, flex: "none" } }),
            /* @__PURE__ */ e("span", { className: "sf-tr-name", title: G(a), children: G(a) }),
            a.kind === "tool" && a.input && /* @__PURE__ */ e("span", { className: "sf-tr-sub", title: a.input, children: a.input }),
            a.kind === "turn" && a.meta.credits != null && /* @__PURE__ */ r("span", { className: "sf-chip", children: [
              a.meta.credits.toFixed(2),
              " cr"
            ] })
          ] }),
          /* @__PURE__ */ r("div", { children: [
            /* @__PURE__ */ e("div", { className: "sf-tr-track", children: /* @__PURE__ */ e("span", { className: "sf-tr-bar", "data-status": a.status, style: { left: `${B}%`, width: `${x}%`, background: P } }) }),
            /* @__PURE__ */ e("span", { className: "sf-tr-dur", children: F((a.end - a.start) * 1e3) })
          ] })
        ] }, a.id);
      })
    ] }),
    h && /* @__PURE__ */ r("div", { className: "sf-tr-detail", children: [
      /* @__PURE__ */ r("div", { className: "sf-row", style: { marginBottom: 6 }, children: [
        /* @__PURE__ */ e("span", { className: "sf-dot", style: { background: ee(h), width: 9, height: 9 } }),
        /* @__PURE__ */ e("b", { style: { color: "var(--text-strong)" }, children: G(h) }),
        /* @__PURE__ */ e(C, { tone: h.status === "ok" ? "var(--ok)" : h.status === "running" ? "var(--accent)" : h.status === "warn" ? "var(--warn)" : "var(--danger)", children: h.status }),
        /* @__PURE__ */ r("span", { style: { color: "var(--muted)", fontSize: 12 }, children: [
          h.kind,
          h.meta.tool ? ` · ${h.meta.tool}` : "",
          h.meta.kind ? ` · ${h.meta.kind}` : ""
        ] })
      ] }),
      /* @__PURE__ */ r("div", { className: "sf-tr-kv", children: [
        /* @__PURE__ */ r("span", { children: [
          "start ",
          /* @__PURE__ */ r("b", { children: [
            "+",
            F((h.start - u) * 1e3)
          ] })
        ] }),
        /* @__PURE__ */ r("span", { children: [
          "duration ",
          /* @__PURE__ */ e("b", { children: F((h.end - h.start) * 1e3) })
        ] }),
        h.meta.approval_ms != null && /* @__PURE__ */ r("span", { children: [
          "approval wait ",
          /* @__PURE__ */ e("b", { children: F(h.meta.approval_ms) })
        ] }),
        h.meta.credits != null && h.kind !== "run" && /* @__PURE__ */ r("span", { children: [
          "credits ",
          /* @__PURE__ */ e("b", { children: h.meta.credits.toFixed(3) })
        ] }),
        h.meta.model_calls != null && /* @__PURE__ */ r("span", { children: [
          "model calls ",
          /* @__PURE__ */ e("b", { children: h.meta.model_calls })
        ] }),
        h.meta.context_pct != null && /* @__PURE__ */ r("span", { children: [
          "context used ",
          /* @__PURE__ */ r("b", { children: [
            h.meta.context_pct.toFixed(1),
            "%"
          ] })
        ] }),
        h.meta.model && /* @__PURE__ */ r("span", { children: [
          "model ",
          /* @__PURE__ */ e("b", { children: h.meta.model })
        ] })
      ] }),
      h.input && /* @__PURE__ */ r($, { children: [
        /* @__PURE__ */ e("div", { className: "sf-label", children: h.kind === "turn" ? "prompt" : "input" }),
        /* @__PURE__ */ e("pre", { className: "sf-pre", children: h.input })
      ] }),
      h.output && /* @__PURE__ */ r($, { children: [
        /* @__PURE__ */ e("div", { className: "sf-label", children: h.kind === "turn" ? "stop reason" : "output" }),
        /* @__PURE__ */ e("pre", { className: "sf-pre", children: h.output })
      ] }),
      !h.input && !h.output && /* @__PURE__ */ e("div", { className: "sf-empty", style: { padding: 8 }, children: "No input or output recorded for this span." })
    ] })
  ] });
}
function Me({ run: t, api: s, onClose: i }) {
  var w;
  const [d, p] = y("steps"), [l, m] = y(null), [n, c] = y(null), [u, g] = y(null);
  D(() => {
    let v = !0;
    const _ = async () => {
      try {
        if (d === "steps") {
          const h = await s.get(`${W}/runs/${encodeURIComponent(t.id)}/steps`);
          if (!v) return;
          h.error ? g(h.error) : (m(h.steps), g(null));
        } else {
          const h = await s.get(`${W}/runs/${encodeURIComponent(t.id)}/trace`);
          if (!v) return;
          h.error ? g(h.error) : (c(h.found ? h.spans : []), g(null));
        }
      } catch (h) {
        v && g(String(h));
      }
    };
    _();
    const z = t.live ? window.setInterval(_, 4e3) : null;
    return () => {
      v = !1, z && window.clearInterval(z);
    };
  }, [s, t.id, t.live, d]);
  const f = t.session, o = /* @__PURE__ */ e("div", { className: "sf-views", role: "tablist", "aria-label": "Transcript view", children: ["steps", "trace", "json"].map((v) => /* @__PURE__ */ e("button", { role: "tab", "aria-selected": d === v, "data-on": d === v, onClick: () => p(v), children: v === "steps" ? "Steps" : v === "trace" ? "Trace" : "JSON" }, v)) });
  return /* @__PURE__ */ r(
    Z,
    {
      onClose: i,
      wide: d !== "steps",
      actions: o,
      title: /* @__PURE__ */ r("span", { className: "sf-row", children: [
        /* @__PURE__ */ e(le, { size: 16, style: { color: E(t.agent) } }),
        A(t.agent),
        " ",
        /* @__PURE__ */ e("span", { style: { color: "var(--muted)", fontWeight: 400 }, children: t.kind }),
        " ",
        /* @__PURE__ */ e(J, { o: t.outcome, live: t.live })
      ] }),
      sub: /* @__PURE__ */ r("span", { children: [
        (f == null ? void 0 : f.title) ?? "",
        " · ",
        (f == null ? void 0 : f.model) ?? "",
        " ",
        f != null && f.effort ? `(${f.effort})` : "",
        " · ",
        S(t.duration_ms),
        " · ",
        (f == null ? void 0 : f.tool_calls) ?? 0,
        " tool calls · ",
        ((w = f == null ? void 0 : f.credits) == null ? void 0 : w.toFixed(2)) ?? "0",
        " credits",
        f != null && f.issue ? ` · #${f.issue}` : "",
        f != null && f.pr ? ` · PR ${f.pr}` : ""
      ] }),
      children: [
        t.detail && /* @__PURE__ */ r("div", { className: "sf-warnbox", children: [
          /* @__PURE__ */ e(Q, { size: 13, style: { verticalAlign: -2 } }),
          " ",
          t.detail
        ] }),
        u && /* @__PURE__ */ e("div", { className: "sf-empty", children: u }),
        d !== "steps" && !n && !u && /* @__PURE__ */ e("div", { className: "sf-empty", children: "Building trace…" }),
        d !== "steps" && n && n.length === 0 && /* @__PURE__ */ e("div", { className: "sf-empty", children: "Transcript not available on this gateway (the run happened on another machine)." }),
        d === "trace" && n && n.length > 0 && /* @__PURE__ */ e(ze, { spans: n, live: t.live }),
        d === "json" && n && n.length > 0 && /* @__PURE__ */ e("pre", { className: "sf-pre", style: { maxHeight: "none" }, children: JSON.stringify(n, null, 2) }),
        d === "steps" && !l && !u && /* @__PURE__ */ e("div", { className: "sf-empty", children: "Loading transcript…" }),
        d === "steps" && l && l.length === 0 && /* @__PURE__ */ e("div", { className: "sf-empty", children: "Transcript not available on this gateway (the run happened on another machine)." }),
        d === "steps" && (l == null ? void 0 : l.map((v, _) => v.kind === "tool" ? /* @__PURE__ */ r("div", { className: "sf-step", children: [
          /* @__PURE__ */ e("span", { className: "sf-dot", style: { marginTop: 5, background: v.ok === !1 ? "var(--danger)" : v.ok ? "var(--ok)" : "var(--muted)" } }),
          /* @__PURE__ */ r("div", { style: { minWidth: 0, flex: 1 }, children: [
            /* @__PURE__ */ r("div", { style: { color: "var(--text-strong)" }, children: [
              v.title,
              " ",
              /* @__PURE__ */ e("span", { style: { color: "var(--muted)", fontSize: 11 }, children: v.tool })
            ] }),
            v.detail && /* @__PURE__ */ e("div", { className: "sf-mono", children: v.detail })
          ] }),
          /* @__PURE__ */ e("span", { style: { color: "var(--muted)", fontSize: 11, whiteSpace: "nowrap" }, children: v.t ? new Date(v.t).toLocaleTimeString() : "" })
        ] }, _) : v.kind === "text" ? /* @__PURE__ */ r("div", { className: "sf-step", children: [
          /* @__PURE__ */ e("span", { className: "sf-dot", style: { marginTop: 5, background: E(t.agent) } }),
          /* @__PURE__ */ e("div", { className: "sf-text", style: { flex: 1 }, children: v.text })
        ] }, _) : /* @__PURE__ */ r("div", { className: "sf-step", style: { color: "var(--muted)" }, children: [
          /* @__PURE__ */ e(ge, { size: 14 }),
          " turn ended (",
          v.reason,
          ")"
        ] }, _)))
      ]
    }
  );
}
function Re({ state: t }) {
  const s = Math.max(1, ...t.agents.map((l) => l.avg_duration_ms ?? 0)), i = X(() => {
    var c;
    const l = [], m = /* @__PURE__ */ new Date();
    m.setHours(0, 0, 0, 0);
    for (let u = 13; u >= 0; u--) {
      const g = new Date(m);
      g.setDate(m.getDate() - u), l.push({ day: g.toLocaleDateString([], { weekday: "short" }), completed: 0, failed: 0, credits: 0 });
    }
    const n = m.getTime() / 1e3 - 13 * 86400;
    for (const u of t.runs) {
      if (!u.started_at || u.started_at < n) continue;
      const g = Math.min(13, Math.floor((u.started_at - n) / 86400));
      u.outcome === "completed" ? l[g].completed++ : u.outcome !== "running" && l[g].failed++, l[g].credits += ((c = u.session) == null ? void 0 : c.credits) ?? 0;
    }
    return l;
  }, [t.runs]), d = Math.max(1, ...i.map((l) => l.completed + l.failed)), p = Math.max(1, ...i.map((l) => l.credits));
  return /* @__PURE__ */ r($, { children: [
    /* @__PURE__ */ e("div", { className: "sf-grid", style: { marginBottom: 16 }, children: t.agents.map((l) => /* @__PURE__ */ r("div", { className: "sf-agent", style: { "--sf-c": E(l.id) }, children: [
      /* @__PURE__ */ r("div", { className: "sf-row", style: { justifyContent: "space-between" }, children: [
        /* @__PURE__ */ r("div", { className: "sf-row", children: [
          /* @__PURE__ */ e(le, { size: 16, style: { color: E(l.id) } }),
          /* @__PURE__ */ e("strong", { style: { color: "var(--text-strong)" }, children: l.label })
        ] }),
        l.live > 0 ? /* @__PURE__ */ r(C, { tone: "var(--accent)", children: [
          /* @__PURE__ */ e("span", { className: "sf-dot sf-pulse", style: { background: "var(--accent)", width: 7, height: 7 } }),
          "running"
        ] }) : l.installed ? /* @__PURE__ */ e(C, { tone: "var(--ok)", children: "template installed" }) : /* @__PURE__ */ e(C, { tone: "var(--danger)", children: "template missing" })
      ] }),
      /* @__PURE__ */ e("div", { style: { fontSize: 12, color: "var(--muted)", marginTop: 4 }, children: l.role }),
      /* @__PURE__ */ r("dl", { className: "sf-kv", children: [
        /* @__PURE__ */ e("dt", { children: "Runs" }),
        /* @__PURE__ */ r("dd", { children: [
          l.runs,
          " ",
          /* @__PURE__ */ r("span", { style: { color: "var(--muted)", fontWeight: 400 }, children: [
            "(",
            l.completed,
            " ok, ",
            l.failed,
            " failed)"
          ] })
        ] }),
        /* @__PURE__ */ e("dt", { children: "Avg / p90" }),
        /* @__PURE__ */ r("dd", { children: [
          S(l.avg_duration_ms),
          " / ",
          S(l.p90_duration_ms)
        ] }),
        /* @__PURE__ */ e("dt", { children: "Avg credits" }),
        /* @__PURE__ */ e("dd", { children: l.avg_credits ?? "–" }),
        /* @__PURE__ */ e("dt", { children: "Model" }),
        /* @__PURE__ */ e("dd", { className: "sf-mono", children: l.model ?? "–" }),
        /* @__PURE__ */ e("dt", { children: "Last run" }),
        /* @__PURE__ */ r("dd", { children: [
          L(l.last_run_at),
          " ",
          l.last_outcome && /* @__PURE__ */ r("span", { style: { color: de(l.last_outcome) }, children: [
            "· ",
            l.last_outcome
          ] })
        ] })
      ] }),
      /* @__PURE__ */ e("div", { className: "sf-bar", title: "Average duration relative to the slowest agent", children: /* @__PURE__ */ e("i", { style: { width: `${Math.round(100 * (l.avg_duration_ms ?? 0) / s)}%` } }) })
    ] }, l.id)) }),
    /* @__PURE__ */ r("div", { className: "sf-grid", children: [
      /* @__PURE__ */ r(T, { children: [
        /* @__PURE__ */ e(R, { children: "Runs per day (14d)" }),
        /* @__PURE__ */ e("div", { className: "sf-spark", style: { "--sf-c": "var(--accent)" }, children: i.map((l, m) => /* @__PURE__ */ e("i", { title: `${l.day}: ${l.completed} ok, ${l.failed} failed`, style: { height: `${Math.round(100 * (l.completed + l.failed) / d)}%`, background: l.failed ? `linear-gradient(to top, var(--danger) ${Math.round(100 * l.failed / Math.max(1, l.completed + l.failed))}%, var(--accent) 0)` : void 0 } }, m)) }),
        /* @__PURE__ */ r("div", { className: "sf-meta", style: { justifyContent: "space-between" }, children: [
          /* @__PURE__ */ e("span", { children: i[0].day }),
          /* @__PURE__ */ e("span", { children: "today" })
        ] })
      ] }),
      /* @__PURE__ */ r(T, { children: [
        /* @__PURE__ */ e(R, { children: "Credits per day (14d)" }),
        /* @__PURE__ */ e("div", { className: "sf-spark", style: { "--sf-c": "var(--warn)" }, children: i.map((l, m) => /* @__PURE__ */ e("i", { title: `${l.day}: ${l.credits.toFixed(1)} credits`, style: { height: `${Math.round(100 * l.credits / p)}%` } }, m)) }),
        /* @__PURE__ */ r("div", { className: "sf-meta", style: { justifyContent: "space-between" }, children: [
          /* @__PURE__ */ e("span", { children: i[0].day }),
          /* @__PURE__ */ e("span", { children: "today" })
        ] })
      ] })
    ] })
  ] });
}
const M = (t, s = 1) => t == null ? "–" : t.toFixed(s), Te = (t) => t == null ? "–" : t.toLocaleString(), oe = ["delivery-planner", "delivery-implementer", "delivery-reviewer", "delivery-scribe", "github-worker"];
function te({ parts: t, total: s, height: i = 8 }) {
  const d = Math.max(s, 1e-4);
  return /* @__PURE__ */ e(
    "div",
    {
      style: { display: "flex", height: i, borderRadius: i / 2, overflow: "hidden", background: "var(--bg-elevated)", width: "100%" },
      title: Object.entries(t).map(([p, l]) => `${A(p)} ${l.toFixed(2)}`).join(" · "),
      children: oe.filter((p) => t[p]).map((p) => /* @__PURE__ */ e("span", { style: { width: `${100 * t[p] / d}%`, background: E(p) } }, p))
    }
  );
}
function Ae({ costs: t, onOpen: s }) {
  var u, g, f;
  const i = t.totals, d = Math.max(1e-4, ...t.per_day.map((o) => o.credits)), p = Math.max(1e-4, ...t.per_issue.map((o) => o.credits)), [l, m] = y(!1), n = l ? t.per_issue : t.per_issue.slice(0, 10), c = t.per_agent.reduce((o, w) => o + w.credits, 0);
  return /* @__PURE__ */ r("div", { children: [
    /* @__PURE__ */ r("div", { className: "sf-stats", children: [
      /* @__PURE__ */ e(N, { label: "Credits, all runs", value: M(i.credits_total), accent: !0 }),
      /* @__PURE__ */ e(N, { label: "Credits, 7 days", value: M(i.credits_week) }),
      /* @__PURE__ */ e(N, { label: "Per hop (avg)", value: M(i.avg_per_hop, 2) }),
      /* @__PURE__ */ e(N, { label: "Per issue (avg)", value: M(i.avg_per_issue) }),
      /* @__PURE__ */ e(N, { label: "Per delivered issue (median)", value: M(i.median_per_delivered_issue) }),
      /* @__PURE__ */ e(N, { label: "Per shipped issue (avg)", value: M(i.avg_per_shipped_issue) })
    ] }),
    !t.tokens_recorded && /* @__PURE__ */ r("div", { className: "sf-legend", children: [
      /* @__PURE__ */ e("span", { className: "sf-legend-h", children: "Unit" }),
      /* @__PURE__ */ e("span", { children: "Credits are what kiro-cli records for a webhook run; token counts are not written on this surface. Model calls and context size stand in for them." })
    ] }),
    /* @__PURE__ */ r("div", { className: "sf-grid", style: { marginBottom: 16, gridTemplateColumns: "minmax(0,2fr) minmax(0,1fr)" }, children: [
      /* @__PURE__ */ r(T, { children: [
        /* @__PURE__ */ e(R, { children: "Credits per day, last 14 days" }),
        /* @__PURE__ */ e("div", { className: "sf-spark", style: { height: 120, marginTop: 10 }, children: t.per_day.map((o) => /* @__PURE__ */ r(
          "div",
          {
            title: `${o.day}: ${o.credits.toFixed(1)} credits, ${o.runs} runs
${Object.entries(o.by_agent).map(([w, v]) => `${A(w)} ${v.toFixed(1)}`).join(", ")}`,
            style: { flex: 1, display: "flex", flexDirection: "column", justifyContent: "flex-end", height: "100%", borderRadius: "2px 2px 0 0", overflow: "hidden" },
            children: [
              oe.filter((w) => o.by_agent[w]).map((w) => /* @__PURE__ */ e("span", { style: { height: `${Math.round(100 * o.by_agent[w] / d)}%`, background: E(w), display: "block" } }, w)),
              o.credits === 0 && /* @__PURE__ */ e("span", { style: { height: 2, background: "var(--border)", display: "block" } })
            ]
          },
          o.day
        )) }),
        /* @__PURE__ */ r("div", { style: { display: "flex", justifyContent: "space-between", fontSize: 10.5, color: "var(--muted)", marginTop: 4 }, children: [
          /* @__PURE__ */ e("span", { children: (u = t.per_day[0]) == null ? void 0 : u.day.slice(5) }),
          /* @__PURE__ */ e("span", { children: (g = t.per_day[Math.floor(t.per_day.length / 2)]) == null ? void 0 : g.day.slice(5) }),
          /* @__PURE__ */ e("span", { children: (f = t.per_day[t.per_day.length - 1]) == null ? void 0 : f.day.slice(5) })
        ] })
      ] }),
      /* @__PURE__ */ r(T, { children: [
        /* @__PURE__ */ e(R, { children: "By agent" }),
        /* @__PURE__ */ e(te, { parts: Object.fromEntries(t.per_agent.map((o) => [o.agent, o.credits])), total: c, height: 10 }),
        /* @__PURE__ */ r("table", { className: "sf-table", style: { marginTop: 10 }, children: [
          /* @__PURE__ */ e("thead", { children: /* @__PURE__ */ r("tr", { children: [
            /* @__PURE__ */ e("th", { children: "Agent" }),
            /* @__PURE__ */ e("th", { children: "Runs" }),
            /* @__PURE__ */ e("th", { children: "Credits" }),
            /* @__PURE__ */ e("th", { children: "Avg" }),
            /* @__PURE__ */ e("th", { children: "Cr/min" })
          ] }) }),
          /* @__PURE__ */ e("tbody", { children: t.per_agent.map((o) => /* @__PURE__ */ r("tr", { children: [
            /* @__PURE__ */ e("td", { children: /* @__PURE__ */ r("span", { className: "sf-row", children: [
              /* @__PURE__ */ e("span", { className: "sf-dot", style: { background: E(o.agent) } }),
              A(o.agent)
            ] }) }),
            /* @__PURE__ */ e("td", { children: o.runs }),
            /* @__PURE__ */ r("td", { children: [
              M(o.credits),
              " ",
              /* @__PURE__ */ r("span", { style: { color: "var(--muted)", fontSize: 11 }, children: [
                c ? Math.round(100 * o.credits / c) : 0,
                "%"
              ] })
            ] }),
            /* @__PURE__ */ e("td", { children: M(o.avg_credits, 2) }),
            /* @__PURE__ */ e("td", { children: M(o.credits_per_minute, 2) })
          ] }, o.agent)) })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ r(T, { children: [
      /* @__PURE__ */ r("div", { className: "sf-row", style: { justifyContent: "space-between" }, children: [
        /* @__PURE__ */ e(R, { children: "Most expensive issues" }),
        t.per_issue.length > 10 && /* @__PURE__ */ e("button", { className: "sf-btn", onClick: () => m((o) => !o), children: l ? "Top 10" : `All ${t.per_issue.length}` })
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
          n.map((o) => /* @__PURE__ */ r("tr", { style: { cursor: "pointer" }, onClick: () => s(o.issue), children: [
            /* @__PURE__ */ r("td", { children: [
              /* @__PURE__ */ r("span", { className: "sf-mono", style: { color: "var(--muted)" }, children: [
                "#",
                o.issue
              ] }),
              " ",
              o.title.length > 48 ? o.title.slice(0, 48) + "…" : o.title
            ] }),
            /* @__PURE__ */ e("td", { children: /* @__PURE__ */ r("div", { className: "sf-row", children: [
              /* @__PURE__ */ e("div", { className: "sf-bar", style: { flex: 1, marginTop: 0 }, children: /* @__PURE__ */ e("i", { style: { width: `${Math.round(100 * o.credits / p)}%`, background: "var(--accent)" } }) }),
              /* @__PURE__ */ e("b", { style: { minWidth: 44, textAlign: "right" }, children: M(o.credits) })
            ] }) }),
            /* @__PURE__ */ e("td", { children: o.hops }),
            /* @__PURE__ */ e("td", { children: o.rounds }),
            /* @__PURE__ */ e("td", { children: /* @__PURE__ */ e(C, { tone: Y[o.stage] ?? "var(--muted)", children: o.stage }) }),
            /* @__PURE__ */ e("td", { style: { minWidth: 140 }, children: /* @__PURE__ */ e(te, { parts: o.by_agent, total: o.credits }) })
          ] }, o.issue)),
          n.length === 0 && /* @__PURE__ */ e("tr", { children: /* @__PURE__ */ e("td", { colSpan: 6, className: "sf-empty", children: "No issue on this board has an agent run recorded on this gateway." }) })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ r(T, { children: [
      /* @__PURE__ */ e(R, { children: "By model" }),
      /* @__PURE__ */ r("table", { className: "sf-table", style: { marginTop: 8 }, children: [
        /* @__PURE__ */ e("thead", { children: /* @__PURE__ */ r("tr", { children: [
          /* @__PURE__ */ e("th", { children: "Model" }),
          /* @__PURE__ */ e("th", { children: "Runs" }),
          /* @__PURE__ */ e("th", { children: "Credits" }),
          /* @__PURE__ */ e("th", { children: "Avg per run" }),
          /* @__PURE__ */ e("th", { children: "Model calls" }),
          /* @__PURE__ */ e("th", { children: "Avg context" })
        ] }) }),
        /* @__PURE__ */ e("tbody", { children: t.per_model.map((o) => /* @__PURE__ */ r("tr", { children: [
          /* @__PURE__ */ e("td", { className: "sf-mono", children: o.model }),
          /* @__PURE__ */ e("td", { children: o.runs }),
          /* @__PURE__ */ e("td", { children: M(o.credits) }),
          /* @__PURE__ */ e("td", { children: M(o.avg_credits, 2) }),
          /* @__PURE__ */ e("td", { children: Te(o.model_calls) }),
          /* @__PURE__ */ e("td", { children: o.avg_context_chars != null ? `${Math.round(o.avg_context_chars / 1e3)}k chars` : "–" })
        ] }, o.model)) })
      ] }),
      t.per_model.length === 1 && t.per_model[0].model === "auto" && /* @__PURE__ */ r("div", { style: { fontSize: 12, color: "var(--muted)", marginTop: 8 }, children: [
        "Every template runs on ",
        /* @__PURE__ */ e("code", { children: "auto" }),
        ", so there is one row. Pin a model in a template (doc 08) and it appears here on its own."
      ] })
    ] })
  ] });
}
function I({ ok: t, unknown: s }) {
  return /* @__PURE__ */ e("span", { className: "sf-dot", style: { background: s ? "var(--muted)" : t ? "var(--ok)" : "var(--danger)", width: 10, height: 10 } });
}
function Ee({ infra: t }) {
  return /* @__PURE__ */ r("div", { className: "sf-grid", children: [
    /* @__PURE__ */ r(T, { children: [
      /* @__PURE__ */ e(R, { children: "Health" }),
      /* @__PURE__ */ r("dl", { className: "sf-kv", style: { gridTemplateColumns: "auto 1fr" }, children: [
        /* @__PURE__ */ e("dt", { children: /* @__PURE__ */ e(I, { ok: t.runner_ok }) }),
        /* @__PURE__ */ r("dd", { children: [
          "Actions runner ",
          t.runner_ok ? "online" : "offline",
          t.runners.map((s) => ` · ${s.name}${s.busy ? " (busy)" : ""}`)
        ] }),
        /* @__PURE__ */ e("dt", { children: /* @__PURE__ */ e(I, { ok: !!t.webhooks_enabled, unknown: t.webhooks_enabled == null }) }),
        /* @__PURE__ */ r("dd", { children: [
          "Inbound webhooks ",
          t.webhooks_enabled == null ? "unknown (switch not readable here)" : t.webhooks_enabled ? "enabled" : "DISABLED"
        ] }),
        /* @__PURE__ */ e("dt", { children: /* @__PURE__ */ e(I, { ok: t.templates_ok }) }),
        /* @__PURE__ */ r("dd", { children: [
          "Agent templates ",
          Object.values(t.templates).filter(Boolean).length,
          "/",
          Object.keys(t.templates).length,
          " installed on this gateway"
        ] }),
        /* @__PURE__ */ e("dt", { children: /* @__PURE__ */ e(I, { ok: t.workflow_failures_recent === 0 }) }),
        /* @__PURE__ */ r("dd", { children: [
          t.workflow_failures_recent,
          " failed workflow runs in the last 30 · last event ",
          L(t.workflow_last_at)
        ] }),
        /* @__PURE__ */ e("dt", { children: /* @__PURE__ */ e(ve, { size: 12 }) }),
        /* @__PURE__ */ r("dd", { children: [
          "Gateway host ",
          /* @__PURE__ */ e("span", { className: "sf-mono", children: t.gateway_host })
        ] })
      ] }),
      t.errors.length > 0 && /* @__PURE__ */ e("div", { className: "sf-warnbox", style: { marginTop: 12 }, children: t.errors.map((s, i) => /* @__PURE__ */ e("div", { children: s }, i)) })
    ] }),
    /* @__PURE__ */ r(T, { children: [
      /* @__PURE__ */ e(R, { children: "Webhook sources" }),
      !t.sources_readable && /* @__PURE__ */ e("div", { className: "sf-empty", children: "Source list not readable from the backend on this host. Check Settings → Webhooks." }),
      t.sources.map((s) => /* @__PURE__ */ r("div", { className: "sf-row", style: { padding: "6px 0", borderBottom: "1px solid var(--border)", fontSize: 12.5 }, children: [
        /* @__PURE__ */ e(I, { ok: s.enabled }),
        /* @__PURE__ */ e("span", { style: { flex: 1 }, children: s.label || s.id }),
        /* @__PURE__ */ e("span", { className: "sf-mono", style: { color: "var(--muted)" }, children: s.agent }),
        s.signed && /* @__PURE__ */ e("span", { className: "sf-chip", children: "signed" }),
        /* @__PURE__ */ e("span", { style: { color: "var(--muted)" }, children: L(s.last_used_at) })
      ] }, s.id))
    ] }),
    /* @__PURE__ */ r(T, { children: [
      /* @__PURE__ */ e(R, { children: "Templates" }),
      Object.entries(t.templates).map(([s, i]) => /* @__PURE__ */ r("div", { className: "sf-row", style: { padding: "6px 0", borderBottom: "1px solid var(--border)", fontSize: 12.5 }, children: [
        /* @__PURE__ */ e(I, { ok: i }),
        /* @__PURE__ */ r("span", { className: "sf-mono", children: [
          s,
          ".json"
        ] }),
        /* @__PURE__ */ e("span", { style: { marginLeft: "auto", color: "var(--muted)" }, children: i ? "~/.kiro/agents" : "run scripts/install-agent.sh" })
      ] }, s))
    ] }),
    /* @__PURE__ */ r(T, { children: [
      /* @__PURE__ */ e(R, { children: "Recent workflow runs" }),
      t.workflow_recent.map((s) => /* @__PURE__ */ r("div", { className: "sf-row", style: { padding: "6px 0", borderBottom: "1px solid var(--border)", fontSize: 12.5 }, children: [
        /* @__PURE__ */ e(I, { ok: s.conclusion === "success", unknown: !s.conclusion }),
        /* @__PURE__ */ e("a", { className: "sf-link", href: s.url, target: "_blank", rel: "noreferrer", style: { flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, children: s.title || s.name }),
        /* @__PURE__ */ e("span", { className: "sf-mono", style: { color: "var(--muted)" }, children: s.event }),
        /* @__PURE__ */ e("span", { style: { color: "var(--muted)" }, children: L(s.created_at) })
      ] }, s.id))
    ] })
  ] });
}
const q = { pass: "var(--ok)", warn: "var(--warn)", fail: "var(--danger)", info: "var(--info)", "n/a": "var(--muted)", high: "var(--danger)", medium: "var(--warn)", low: "var(--info)" }, ce = (t) => t == null ? "var(--muted)" : t >= 80 ? "var(--ok)" : t >= 50 ? "var(--warn)" : "var(--danger)", O = (t) => t === "collecting" || t === "judging";
function Be({ state: t, api: s }) {
  const [i, d] = y([]), [p, l] = y(""), [m, n] = y(""), [c, u] = y(null), [g, f] = y(!1), [o, w] = y(null), v = ie(async () => {
    try {
      const a = await s.get(`${W}/evals`);
      d(a.evals || []), l(a.judge_problem || "");
    } catch (a) {
      u(a instanceof Error ? a.message : String(a));
    }
  }, [s]), _ = i.some((a) => O(a.state));
  D(() => {
    v();
    const a = window.setInterval(() => void v(), _ ? 4e3 : 2e4);
    return () => window.clearInterval(a);
  }, [v, _]);
  const z = t.board.filter((a) => a.pr).map((a) => a.pr).filter((a, b, k) => k.findIndex((B) => B.number === a.number) === b), h = async () => {
    const a = parseInt(m, 10);
    if (!a) {
      u("Pick a pull request first");
      return;
    }
    f(!0), u(null);
    try {
      const b = await s.post(`${W}/evals`, { pr: a, repo: t.repo });
      b.error && u(b.error), await v();
    } catch (b) {
      u(b instanceof Error ? b.message : String(b));
    } finally {
      f(!1);
    }
  };
  return /* @__PURE__ */ r($, { children: [
    /* @__PURE__ */ e("div", { style: { marginBottom: 14 }, children: /* @__PURE__ */ r(T, { children: [
      /* @__PURE__ */ e(R, { children: "Evaluate a delivery PR end to end" }),
      /* @__PURE__ */ e("div", { style: { fontSize: 12.5, color: "var(--muted)", margin: "4px 0 10px" }, children: "A script joins every agent run with the GitHub record and checks the facts. Then a read-only Opus evaluator scores each agent and suggests one fix per problem. Nothing is changed for you." }),
      /* @__PURE__ */ r("div", { className: "sf-row", style: { gap: 8, flexWrap: "wrap" }, children: [
        /* @__PURE__ */ r("select", { "aria-label": "Pull request", value: m, onChange: (a) => n(a.target.value), style: { background: "var(--bg-elevated)", color: "var(--text)", border: "1px solid var(--border)", borderRadius: 6, padding: "5px 8px", font: "inherit", minWidth: 280 }, children: [
          /* @__PURE__ */ e("option", { value: "", children: "Pick a PR…" }),
          z.map((a) => /* @__PURE__ */ r("option", { value: a.number, children: [
            "#",
            a.number,
            " ",
            a.title.slice(0, 60)
          ] }, a.number))
        ] }),
        /* @__PURE__ */ e("input", { "aria-label": "PR number", placeholder: "or PR #", value: m, onChange: (a) => n(a.target.value.replace(/\D/g, "")), style: { width: 90, background: "var(--card)", color: "var(--text)", border: "1px solid var(--border)", borderRadius: 6, padding: "5px 8px", font: "inherit" } }),
        /* @__PURE__ */ r("button", { className: "sf-btn", disabled: g || _, onClick: () => void h(), style: { borderColor: "var(--accent)", color: "var(--accent)" }, children: [
          /* @__PURE__ */ e(U, { size: 13 }),
          " ",
          _ ? "Eval running…" : g ? "Starting…" : "Run eval"
        ] })
      ] }),
      p && /* @__PURE__ */ r("div", { className: "sf-warnbox", style: { marginTop: 10, marginBottom: 0 }, children: [
        /* @__PURE__ */ e(Q, { size: 13, style: { verticalAlign: -2 } }),
        " Script checks will run, but the evaluator cannot start: ",
        p,
        "."
      ] }),
      c && /* @__PURE__ */ e("div", { className: "sf-warnbox", style: { marginTop: 10, marginBottom: 0 }, children: c })
    ] }) }),
    i.length === 0 ? /* @__PURE__ */ e("div", { className: "sf-empty", children: "No evals yet." }) : /* @__PURE__ */ r("table", { className: "sf-table", children: [
      /* @__PURE__ */ e("thead", { children: /* @__PURE__ */ r("tr", { children: [
        /* @__PURE__ */ e("th", { children: "PR" }),
        /* @__PURE__ */ e("th", { children: "Started" }),
        /* @__PURE__ */ e("th", { children: "State" }),
        /* @__PURE__ */ e("th", { children: "Score" }),
        /* @__PURE__ */ e("th", { children: "Runs" }),
        /* @__PURE__ */ e("th", { children: "Pipeline credits" }),
        /* @__PURE__ */ e("th", { children: "Waits" }),
        /* @__PURE__ */ e("th", { children: "Checks" }),
        /* @__PURE__ */ e("th", { children: "Eval credits" })
      ] }) }),
      /* @__PURE__ */ e("tbody", { children: i.map((a) => {
        var b;
        return /* @__PURE__ */ r("tr", { onClick: () => w(a.id), style: { cursor: "pointer" }, children: [
          /* @__PURE__ */ r("td", { className: "sf-mono", children: [
            "#",
            a.pr
          ] }),
          /* @__PURE__ */ e("td", { children: V(a.started_at) }),
          /* @__PURE__ */ e("td", { children: /* @__PURE__ */ r(C, { tone: a.state === "done" ? "var(--ok)" : O(a.state) ? "var(--accent)" : a.state === "collected" ? "var(--warn)" : "var(--danger)", children: [
            O(a.state) && /* @__PURE__ */ e("span", { className: "sf-dot sf-pulse", style: { background: "var(--accent)", width: 7, height: 7 } }),
            a.state
          ] }) }),
          /* @__PURE__ */ r("td", { children: [
            a.score != null ? /* @__PURE__ */ e("b", { style: { color: ce(a.score) }, children: a.score }) : "–",
            " ",
            a.verdict && /* @__PURE__ */ e("span", { style: { color: "var(--muted)", fontSize: 11 }, children: a.verdict })
          ] }),
          /* @__PURE__ */ e("td", { children: ((b = a.numbers) == null ? void 0 : b.runs) ?? "–" }),
          /* @__PURE__ */ e("td", { children: a.numbers ? a.numbers.credits.toFixed(1) : "–" }),
          /* @__PURE__ */ e("td", { children: a.numbers ? S(a.numbers.wait_s * 1e3) : "–" }),
          /* @__PURE__ */ e("td", { children: a.numbers ? /* @__PURE__ */ r($, { children: [
            /* @__PURE__ */ r("span", { style: { color: "var(--danger)" }, children: [
              a.numbers.fails,
              " fail"
            ] }),
            " · ",
            /* @__PURE__ */ r("span", { style: { color: "var(--warn)" }, children: [
              a.numbers.warns,
              " warn"
            ] })
          ] }) : "–" }),
          /* @__PURE__ */ e("td", { children: a.credits != null ? Number(a.credits).toFixed(1) : "–" })
        ] }, a.id);
      }) })
    ] }),
    o && /* @__PURE__ */ e(Fe, { id: o, api: s, onClose: () => w(null) })
  ] });
}
function Fe({ id: t, api: s, onClose: i }) {
  const [d, p] = y(null);
  D(() => {
    let n = !1;
    const c = async () => {
      try {
        const u = await s.get(`${W}/evals/${encodeURIComponent(t)}`);
        n || p(u), !n && O(u.state) && window.setTimeout(() => void c(), 4e3);
      } catch {
      }
    };
    return c(), () => {
      n = !0;
    };
  }, [s, t]);
  const l = d == null ? void 0 : d.report, m = d == null ? void 0 : d.numbers;
  return /* @__PURE__ */ e(Z, { wide: !0, title: /* @__PURE__ */ r($, { children: [
    "Eval · PR #",
    (d == null ? void 0 : d.pr) ?? "",
    " ",
    (l == null ? void 0 : l.overall.score) != null && /* @__PURE__ */ r("span", { style: { color: ce(l.overall.score), marginLeft: 8 }, children: [
      l.overall.score,
      "/100 ",
      l.overall.verdict
    ] })
  ] }), sub: d ? `${d.repo} · ${d.state}${d.error ? ` · ${d.error}` : ""}` : "Loading…", onClose: i, children: d ? /* @__PURE__ */ r($, { children: [
    m && /* @__PURE__ */ r("div", { className: "sf-tr-sum", children: [
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("b", { children: m.runs }),
        "runs"
      ] }),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("b", { children: m.credits.toFixed(1) }),
        "credits"
      ] }),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("b", { children: S(m.agent_ms) }),
        "agent time"
      ] }),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("b", { children: m.wall_s != null ? S(m.wall_s * 1e3) : "–" }),
        "wall clock"
      ] }),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("b", { children: S(m.wait_s * 1e3) }),
        "waiting"
      ] }),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("b", { children: m.rounds }),
        "review rounds"
      ] }),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("b", { children: m.refusals }),
        "refused commands"
      ] })
    ] }),
    O(d.state) && /* @__PURE__ */ r("div", { className: "sf-text", style: { marginBottom: 12 }, children: [
      /* @__PURE__ */ e(re, { size: 13, className: "sf-pulse", style: { color: "var(--accent)", verticalAlign: -2 } }),
      " ",
      d.state === "collecting" ? "Collecting runs and GitHub record…" : d.awaiting_approval ? "Waiting for your approval to start the evaluator (dashboard Approvals)." : "The evaluator is reading the trace…"
    ] }),
    l && /* @__PURE__ */ r($, { children: [
      /* @__PURE__ */ e("div", { className: "sf-label", children: "Summary" }),
      /* @__PURE__ */ e("div", { className: "sf-text", style: { marginBottom: 12 }, children: l.summary }),
      /* @__PURE__ */ e("div", { className: "sf-label", children: "Findings and fixes" }),
      l.findings.length === 0 && /* @__PURE__ */ e("div", { className: "sf-empty", children: "No findings." }),
      l.findings.map((n) => /* @__PURE__ */ r("div", { className: "sf-tr-detail", style: { borderLeft: `4px solid ${q[n.severity] || "var(--border)"}` }, children: [
        /* @__PURE__ */ r("div", { className: "sf-row", style: { marginBottom: 6, flexWrap: "wrap" }, children: [
          /* @__PURE__ */ e("b", { className: "sf-mono", children: n.id }),
          /* @__PURE__ */ e(C, { tone: q[n.severity] || "var(--muted)", children: n.severity }),
          /* @__PURE__ */ e("span", { className: "sf-chip", children: n.agent }),
          /* @__PURE__ */ e("span", { style: { color: "var(--text-strong)", fontWeight: 500 }, children: n.what })
        ] }),
        /* @__PURE__ */ r("div", { style: { fontSize: 12, color: "var(--muted)", marginBottom: 6 }, children: [
          "Evidence: ",
          n.evidence
        ] }),
        /* @__PURE__ */ r("div", { className: "sf-row", style: { fontSize: 12 }, children: [
          /* @__PURE__ */ r("span", { className: "sf-chip", children: [
            "fix: ",
            n.fix.type
          ] }),
          n.fix.target && /* @__PURE__ */ e("span", { className: "sf-mono", children: n.fix.target })
        ] }),
        /* @__PURE__ */ e("div", { className: "sf-pre", children: n.fix.change })
      ] }, n.id)),
      l.human_steps.length > 0 && /* @__PURE__ */ r($, { children: [
        /* @__PURE__ */ e("div", { className: "sf-label", style: { marginTop: 14 }, children: "For you to do" }),
        /* @__PURE__ */ e("ol", { style: { margin: "6px 0 12px 18px", fontSize: 12.5 }, children: l.human_steps.map((n, c) => /* @__PURE__ */ e("li", { children: n }, c)) })
      ] }),
      /* @__PURE__ */ e("div", { className: "sf-label", style: { marginTop: 14 }, children: "Scores" }),
      /* @__PURE__ */ r("table", { className: "sf-table", style: { marginBottom: 14 }, children: [
        /* @__PURE__ */ e("thead", { children: /* @__PURE__ */ r("tr", { children: [
          /* @__PURE__ */ e("th", { children: "Agent" }),
          /* @__PURE__ */ e("th", { children: "Check" }),
          /* @__PURE__ */ e("th", { children: "Result" }),
          /* @__PURE__ */ e("th", { children: "Evidence" })
        ] }) }),
        /* @__PURE__ */ e("tbody", { children: l.scores.map((n, c) => /* @__PURE__ */ r("tr", { children: [
          /* @__PURE__ */ e("td", { children: n.agent }),
          /* @__PURE__ */ e("td", { children: n.check }),
          /* @__PURE__ */ e("td", { children: /* @__PURE__ */ e(C, { tone: q[n.result] || "var(--muted)", children: n.result }) }),
          /* @__PURE__ */ e("td", { style: { fontSize: 12, color: "var(--muted)" }, children: n.evidence })
        ] }, c)) })
      ] })
    ] }),
    d.hops && d.hops.length > 0 && /* @__PURE__ */ r($, { children: [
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
        /* @__PURE__ */ e("tbody", { children: d.hops.map((n) => {
          var c;
          return /* @__PURE__ */ r("tr", { children: [
            /* @__PURE__ */ e("td", { children: n.n }),
            /* @__PURE__ */ e("td", { children: A(n.agent || "") }),
            /* @__PURE__ */ e("td", { className: "sf-mono", children: n.kind }),
            /* @__PURE__ */ e("td", { children: /* @__PURE__ */ e(J, { o: n.outcome || "?" }) }),
            /* @__PURE__ */ e("td", { children: S(n.duration_ms) }),
            /* @__PURE__ */ e("td", { children: (c = n.credits) == null ? void 0 : c.toFixed(1) }),
            /* @__PURE__ */ e("td", { children: n.tool_calls })
          ] }, n.n);
        }) })
      ] })
    ] }),
    d.checks && /* @__PURE__ */ r($, { children: [
      /* @__PURE__ */ e("div", { className: "sf-label", children: "Script checks" }),
      d.checks.length === 0 && /* @__PURE__ */ e("div", { className: "sf-empty", children: "None." }),
      d.checks.map((n, c) => /* @__PURE__ */ r("div", { className: "sf-step", children: [
        /* @__PURE__ */ e(C, { tone: q[n.level] || "var(--muted)", children: n.level }),
        /* @__PURE__ */ r("div", { style: { minWidth: 0 }, children: [
          /* @__PURE__ */ r("div", { children: [
            /* @__PURE__ */ e("b", { children: n.check }),
            n.count && n.count > 1 ? ` ×${n.count}` : "",
            " ",
            /* @__PURE__ */ r("span", { style: { color: "var(--muted)" }, children: [
              "· ",
              A(n.agent),
              n.run ? ` · run ${n.run}` : ""
            ] })
          ] }),
          /* @__PURE__ */ e("div", { className: "sf-mono", children: n.evidence })
        ] })
      ] }, c))
    ] })
  ] }) : /* @__PURE__ */ e("div", { className: "sf-empty", children: "Loading…" }) });
}
function De() {
  var B;
  const { state: t, error: s, loading: i, reload: d, api: p, showAll: l, setShowAll: m } = ke(), [n, c] = y(null), u = (x) => {
    if (t != null && t.board.some((P) => P.issue === x)) {
      z(x);
      return;
    }
    c(x), m(!0);
  };
  D(() => {
    n != null && (t != null && t.board.some((x) => x.issue === n)) && (z(n), c(null));
  }, [n, t]);
  const [g, f] = y("board"), [o, w] = y(null), v = async (x) => {
    if (!(!t || x === t.repo)) {
      w(x);
      try {
        await p.post(`${W}/config`, { repo: x }), await d();
      } finally {
        w(null);
      }
    }
  }, [_, z] = y(null), [h, a] = y(null), b = (t == null ? void 0 : t.board.find((x) => x.issue === _)) ?? null, k = h ? (t == null ? void 0 : t.runs.find((x) => x.id === h.id || x.session_key && x.session_key === h.session_key)) ?? h : null;
  return /* @__PURE__ */ r("div", { className: "sf-root", children: [
    /* @__PURE__ */ e("style", { children: we }),
    /* @__PURE__ */ e(
      me,
      {
        title: "Software Factory",
        subtitle: t ? `${t.repo} · ${t.stats.live_runs > 0 ? `${t.stats.live_runs} agent${t.stats.live_runs > 1 ? "s" : ""} running` : "idle"} · refreshed ${L(t.generated_at)}` : "Issue to merged PR, observed end to end"
      }
    ),
    /* @__PURE__ */ r("div", { className: "sf-body", children: [
      s && /* @__PURE__ */ r("div", { className: "sf-warnbox", children: [
        /* @__PURE__ */ e(Q, { size: 13, style: { verticalAlign: -2 } }),
        " ",
        s
      ] }),
      i && !t && /* @__PURE__ */ e("div", { className: "sf-empty", children: "Reading GitHub and the gateway…" }),
      t && /* @__PURE__ */ r($, { children: [
        /* @__PURE__ */ r("div", { className: "sf-row", style: { gap: 8, marginBottom: 12 }, children: [
          /* @__PURE__ */ e("label", { htmlFor: "sf-repo", style: { color: "var(--muted)", fontSize: 12 }, children: "Repository" }),
          /* @__PURE__ */ e(
            "select",
            {
              id: "sf-repo",
              value: o ?? t.repo,
              disabled: !!o,
              onChange: (x) => void v(x.target.value),
              style: { background: "var(--bg-elevated)", color: "var(--text)", border: "1px solid var(--border)", borderRadius: 6, padding: "4px 8px", font: "inherit" },
              children: (t.repos && t.repos.length ? t.repos : [t.repo]).map((x) => /* @__PURE__ */ e("option", { value: x, children: x }, x))
            }
          ),
          o && /* @__PURE__ */ r("span", { style: { color: "var(--muted)", fontSize: 12 }, children: [
            "Loading ",
            o,
            "…"
          ] })
        ] }),
        /* @__PURE__ */ r("div", { className: "sf-stats", children: [
          /* @__PURE__ */ e(N, { label: "In flight", value: String(t.stats.in_flight), accent: !0 }),
          /* @__PURE__ */ e(N, { label: "Stuck (idle > 1h)", value: String(t.stats.stuck ?? 0) }),
          /* @__PURE__ */ e(N, { label: "Ready to merge", value: String(t.stats.ready) }),
          /* @__PURE__ */ e(N, { label: "Shipped", value: String(t.stats.shipped) }),
          /* @__PURE__ */ e(N, { label: "Median agent time", value: t.stats.median_cycle_s != null ? S(t.stats.median_cycle_s * 1e3) : "–" }),
          /* @__PURE__ */ e(N, { label: "Median merge wait", value: t.stats.median_merge_wait_s != null ? S(t.stats.median_merge_wait_s * 1e3) : "–" }),
          /* @__PURE__ */ e(N, { label: "Review rounds / PR", value: t.stats.avg_rounds != null ? String(t.stats.avg_rounds) : "–" }),
          /* @__PURE__ */ e(N, { label: `Gate pass (${t.stats.gate_results ?? 0})`, value: t.stats.pass_rate != null ? `${t.stats.pass_rate}%` : "–" }),
          /* @__PURE__ */ e(N, { label: "Run success (7d)", value: t.stats.run_success_rate != null ? `${t.stats.run_success_rate}%` : "–" }),
          /* @__PURE__ */ e(N, { label: "Credits (7d)", value: t.stats.credits_week.toFixed(1) }),
          /* @__PURE__ */ e(N, { label: "Lessons", value: ((B = t.stats.learner) == null ? void 0 : B.lessons) != null ? String(t.stats.learner.lessons) : "–" })
        ] }),
        /* @__PURE__ */ r("div", { className: "sf-row", style: { justifyContent: "space-between", flexWrap: "wrap" }, children: [
          /* @__PURE__ */ e(Ne, { value: g, onChange: f, items: [["board", "Board"], ["runs", "Agent runs"], ["agents", "Agents"], ["costs", "Costs"], ["evals", "Evals"], ["infra", "Infrastructure"]] }),
          /* @__PURE__ */ r("div", { className: "sf-row", style: { marginBottom: 16 }, children: [
            /* @__PURE__ */ e("span", { className: "sf-row", style: { fontSize: 12, color: "var(--muted)" }, children: t.stats.live_runs > 0 ? /* @__PURE__ */ r($, { children: [
              /* @__PURE__ */ e(re, { size: 13, className: "sf-pulse", style: { color: "var(--accent)" } }),
              " live"
            ] }) : /* @__PURE__ */ r($, { children: [
              /* @__PURE__ */ e(ue, { size: 13 }),
              " polling"
            ] }) }),
            /* @__PURE__ */ r("button", { className: "sf-btn", onClick: d, children: [
              /* @__PURE__ */ e(fe, { size: 13 }),
              " Refresh"
            ] })
          ] })
        ] }),
        g === "board" && /* @__PURE__ */ e($e, { state: t, onOpen: (x) => z(x.issue), showAll: l, onToggleAll: m }),
        g === "runs" && /* @__PURE__ */ e(Ce, { runs: t.runs, onWatch: a }),
        g === "agents" && /* @__PURE__ */ e(Re, { state: t }),
        g === "costs" && /* @__PURE__ */ e(Ae, { costs: t.costs, onOpen: u }),
        g === "evals" && /* @__PURE__ */ e(Be, { state: t, api: p }),
        g === "infra" && /* @__PURE__ */ e(Ee, { infra: t.infra })
      ] })
    ] }),
    b && !h && /* @__PURE__ */ e(Se, { it: b, runs: t.runs, onClose: () => z(null), onWatch: a }),
    k && /* @__PURE__ */ e(Me, { run: k, api: p, onClose: () => a(null) })
  ] });
}
export {
  De as default
};
