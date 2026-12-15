import { jsxs as r, jsx as e, Fragment as S } from "react/jsx-runtime";
import { useAppApi as me } from "@kirocrew/app-sdk";
import { PageHeader as ue, StatCard as _, CardTitle as T, Card as A } from "@kirocrew/app-sdk/ui";
import { AlertTriangle as Q, Activity as re, CircleDot as fe, RefreshCw as ge, Clock as ne, GitPullRequest as ae, Zap as V, Eye as se, ExternalLink as K, CheckCircle2 as ve, Bot as le, Server as be, X as ie } from "lucide-react";
import { useState as y, useEffect as O, useRef as xe, useCallback as de, useMemo as X } from "react";
const I = "/apps/software-factory/api", C = (t) => {
  if (t == null) return "–";
  const a = Math.round(t / 1e3);
  if (a < 60) return `${a}s`;
  const l = Math.floor(a / 60);
  return l < 60 ? `${l}m ${a % 60}s` : `${Math.floor(l / 60)}h ${l % 60}m`;
}, L = (t) => {
  if (!t) return "–";
  const a = Math.max(0, Date.now() / 1e3 - t);
  return a < 60 ? `${Math.round(a)}s ago` : a < 3600 ? `${Math.round(a / 60)}m ago` : a < 86400 ? `${Math.round(a / 3600)}h ago` : `${Math.round(a / 86400)}d ago`;
}, U = (t) => t ? new Date(t * 1e3).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }) : "–", B = (t) => t.replace("delivery-", "").replace("github-", ""), ye = {
  "delivery-planner": "var(--info)",
  "delivery-implementer": "var(--accent)",
  "delivery-reviewer": "var(--warn)",
  "delivery-scribe": "var(--ok)",
  "github-worker": "var(--muted-strong)",
  "pr-gate": "var(--text)"
}, F = (t) => ye[t] ?? "var(--muted)", Y = {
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
}, oe = (t) => t === "completed" ? "var(--ok)" : t === "running" ? "var(--accent)" : "var(--danger)", we = `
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
  const t = me(), [a, l] = y(null), [i, m] = y(null), [s, u] = y(!0), [n, h] = y(!1), g = xe(null), b = de(async (v = !1) => {
    try {
      const d = [v ? "refresh=1" : "", n ? "limit=0" : ""].filter(Boolean).join("&"), w = await t.get(`${I}/state${d ? `?${d}` : ""}`);
      l(w), m(null);
    } catch (d) {
      m(d instanceof Error ? d.message : String(d));
    } finally {
      u(!1);
    }
  }, [t, n]);
  return O(() => {
    b();
    const v = () => {
      const d = ((a == null ? void 0 : a.stats.live_runs) ?? 0) > 0;
      g.current = window.setTimeout(async () => {
        await b(), v();
      }, d ? 5e3 : 15e3);
    };
    return v(), () => {
      g.current && window.clearTimeout(g.current);
    };
  }, [b]), { state: a, error: i, loading: s, reload: () => b(!0), api: t, showAll: n, setShowAll: h };
}
function R({ tone: t, children: a }) {
  return /* @__PURE__ */ e("span", { className: "sf-pill", style: { background: `color-mix(in srgb, ${t} 16%, transparent)`, color: t }, children: a });
}
function J({ o: t, live: a }) {
  const l = oe(t);
  return /* @__PURE__ */ r(R, { tone: l, children: [
    /* @__PURE__ */ e("span", { className: `sf-dot ${a ? "sf-pulse" : ""}`, style: { background: l, width: 7, height: 7 } }),
    t
  ] });
}
function Ne({ value: t, onChange: a, items: l }) {
  return /* @__PURE__ */ e("div", { className: "sf-tabs", role: "tablist", children: l.map(([i, m]) => /* @__PURE__ */ e("button", { role: "tab", "aria-selected": t === i, "data-on": t === i, className: "sf-tab", onClick: () => a(i), children: m }, i)) });
}
function Z({ title: t, sub: a, onClose: l, children: i, wide: m, actions: s }) {
  return O(() => {
    const u = (n) => {
      n.key === "Escape" && l();
    };
    return window.addEventListener("keydown", u), () => window.removeEventListener("keydown", u);
  }, [l]), /* @__PURE__ */ r(S, { children: [
    /* @__PURE__ */ e("div", { className: "sf-scrim", onClick: l }),
    /* @__PURE__ */ r("aside", { className: "sf-drawer", "data-wide": !!m, role: "dialog", "aria-modal": "true", children: [
      /* @__PURE__ */ r("div", { className: "sf-dhead", children: [
        /* @__PURE__ */ r("div", { style: { minWidth: 0, flex: 1 }, children: [
          /* @__PURE__ */ e("div", { style: { fontWeight: 600, fontSize: 15, color: "var(--text-strong)" }, children: t }),
          a && /* @__PURE__ */ e("div", { style: { fontSize: 12, color: "var(--muted)", marginTop: 3 }, children: a })
        ] }),
        s,
        /* @__PURE__ */ e("button", { className: "sf-x", onClick: l, "aria-label": "Close", style: { marginLeft: 4 }, children: /* @__PURE__ */ e(ie, { size: 16 }) })
      ] }),
      /* @__PURE__ */ e("div", { className: "sf-dbody", children: i })
    ] })
  ] });
}
function _e({ it: t, onOpen: a }) {
  var i;
  const l = !!t.live_agent;
  return /* @__PURE__ */ r("div", { className: "sf-card", "data-live": l, onClick: a, role: "button", tabIndex: 0, onKeyDown: (m) => m.key === "Enter" && a(), children: [
    /* @__PURE__ */ r("div", { className: "sf-row", style: { justifyContent: "space-between", marginBottom: 4 }, children: [
      /* @__PURE__ */ r("span", { className: "sf-mono", style: { color: "var(--muted)" }, children: [
        "#",
        t.issue
      ] }),
      l && /* @__PURE__ */ r(R, { tone: "var(--accent)", children: [
        /* @__PURE__ */ e("span", { className: "sf-dot sf-pulse", style: { background: "var(--accent)", width: 7, height: 7 } }),
        B(t.live_agent)
      ] }),
      !l && t.stuck && /* @__PURE__ */ e(R, { tone: "var(--danger)", children: "stuck" }),
      !l && ((i = t.pr) == null ? void 0 : i.checks) && /* @__PURE__ */ e("span", { className: "sf-dot", title: `CI ${t.pr.checks}`, style: { background: t.pr.checks === "passing" ? "var(--ok)" : t.pr.checks === "failing" ? "var(--danger)" : "var(--warn)" } })
    ] }),
    /* @__PURE__ */ e("div", { className: "sf-cardtitle", children: t.title }),
    /* @__PURE__ */ r("div", { className: "sf-meta", children: [
      /* @__PURE__ */ r("span", { title: "Last activity", children: [
        /* @__PURE__ */ e(ne, { size: 11, style: { verticalAlign: -1 } }),
        " ",
        L(t.last_activity ?? t.stage_since)
      ] }),
      t.pr && /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e(ae, { size: 11, style: { verticalAlign: -1 } }),
        " PR ",
        t.pr.number
      ] }),
      t.rounds > 1 && /* @__PURE__ */ r("span", { children: [
        t.rounds,
        " rounds"
      ] }),
      t.credits > 0 && /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e(V, { size: 11, style: { verticalAlign: -1 } }),
        " ",
        t.credits.toFixed(1)
      ] })
    ] }),
    t.hops.length > 0 && /* @__PURE__ */ e("div", { className: "sf-hops", title: t.hops.map((m) => `${B(m.agent)} ${m.outcome} ${C(m.duration_ms)}`).join(`
`), children: t.hops.map((m) => /* @__PURE__ */ e("span", { className: `sf-hop ${m.live ? "sf-pulse" : ""}`, style: { background: F(m.agent), opacity: m.outcome === "completed" || m.live ? 0.9 : 0.35 } }, m.id)) })
  ] });
}
function $e({ state: t, onOpen: a, showAll: l, onToggleAll: i }) {
  const m = /* @__PURE__ */ new Set(["planning", "needs-owner", "implementing", "review", "ready"]), s = t.stages.filter((n) => m.has(n.id) || t.board.some((h) => h.stage === n.id)), u = t.board_total - t.board.length;
  return /* @__PURE__ */ r(S, { children: [
    /* @__PURE__ */ r("div", { className: "sf-row", style: { justifyContent: "space-between", marginBottom: 10, fontSize: 12, color: "var(--muted)", flexWrap: "wrap", gap: 10 }, children: [
      /* @__PURE__ */ r("span", { children: [
        l ? `All ${t.board_total} items` : `${t.board.length} most recently active${u > 0 ? ` · ${u} older hidden` : ""}`,
        ", newest first in each column"
      ] }),
      /* @__PURE__ */ r("div", { className: "sf-views", role: "tablist", "aria-label": "Board scope", children: [
        /* @__PURE__ */ r("button", { role: "tab", "aria-selected": !l, "data-on": !l, onClick: () => i(!1), children: [
          "Recent ",
          t.board_limit || 20
        ] }),
        /* @__PURE__ */ e("button", { role: "tab", "aria-selected": l, "data-on": l, onClick: () => i(!0), children: "All" })
      ] })
    ] }),
    /* @__PURE__ */ r("div", { className: "sf-legend", "aria-label": "Legend", children: [
      /* @__PURE__ */ e("span", { className: "sf-legend-h", children: "Bars: one per agent hop, oldest left" }),
      ["delivery-planner", "delivery-implementer", "delivery-reviewer", "delivery-scribe", "github-worker"].map((n) => /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("i", { className: "sf-hop", style: { background: F(n), width: 18, minWidth: 18, display: "inline-block" } }),
        " ",
        B(n)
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
        /* @__PURE__ */ e(ne, { size: 11, style: { verticalAlign: -1 } }),
        " last activity"
      ] }),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e(ae, { size: 11, style: { verticalAlign: -1 } }),
        " PR"
      ] }),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e(V, { size: 11, style: { verticalAlign: -1 } }),
        " credits"
      ] })
    ] }),
    /* @__PURE__ */ e("div", { className: "sf-board", children: s.map((n) => {
      const h = t.board.filter((g) => g.stage === n.id);
      return /* @__PURE__ */ r("div", { className: "sf-col", children: [
        /* @__PURE__ */ r("div", { className: "sf-colhead", children: [
          /* @__PURE__ */ r("span", { className: "sf-row", children: [
            /* @__PURE__ */ e("span", { className: "sf-dot", style: { background: Y[n.id] } }),
            n.label
          ] }),
          /* @__PURE__ */ e("span", { className: "sf-count", children: h.length })
        ] }),
        h.map((g) => /* @__PURE__ */ e(_e, { it: g, onOpen: () => a(g) }, g.issue)),
        h.length === 0 && /* @__PURE__ */ e("div", { className: "sf-empty", style: { padding: 10 }, children: "empty" })
      ] }, n.id);
    }) })
  ] });
}
function Se({ it: t, runs: a, onClose: l, onWatch: i }) {
  var s, u;
  const m = t.hops.map((n) => ({ hop: n, run: a.find((h) => h.id === n.id) }));
  return /* @__PURE__ */ r(Z, { onClose: l, title: /* @__PURE__ */ r("span", { children: [
    "#",
    t.issue,
    " ",
    t.title
  ] }), sub: /* @__PURE__ */ r("span", { className: "sf-row", children: [
    /* @__PURE__ */ e(R, { tone: Y[t.stage], children: t.stage }),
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
      /* @__PURE__ */ e("dd", { children: U(t.created_at) }),
      /* @__PURE__ */ e("dt", { children: "In stage since" }),
      /* @__PURE__ */ e("dd", { children: L(t.stage_since) }),
      /* @__PURE__ */ e("dt", { children: "Review rounds" }),
      /* @__PURE__ */ e("dd", { children: t.rounds }),
      /* @__PURE__ */ e("dt", { children: "Agent time" }),
      /* @__PURE__ */ e("dd", { children: t.agent_cycle_s != null ? C(t.agent_cycle_s * 1e3) : "–" }),
      /* @__PURE__ */ e("dt", { children: "Merge wait" }),
      /* @__PURE__ */ e("dd", { children: t.merge_wait_s != null ? C(t.merge_wait_s * 1e3) : "–" }),
      /* @__PURE__ */ e("dt", { children: "Ever parked" }),
      /* @__PURE__ */ e("dd", { children: t.parked_ever ? "yes" : "no" }),
      /* @__PURE__ */ e("dt", { children: "Credits" }),
      /* @__PURE__ */ e("dd", { children: t.credits.toFixed(2) }),
      /* @__PURE__ */ e("dt", { children: "CI" }),
      /* @__PURE__ */ e("dd", { children: ((s = t.pr) == null ? void 0 : s.checks) ?? "–" }),
      /* @__PURE__ */ e("dt", { children: "Labels" }),
      /* @__PURE__ */ e("dd", { style: { display: "flex", flexWrap: "wrap", gap: 4 }, children: [...t.labels, ...((u = t.pr) == null ? void 0 : u.labels) ?? []].filter((n) => n.startsWith("kiro-")).map((n) => /* @__PURE__ */ e("span", { className: "sf-chip", children: n }, n)) })
    ] }),
    /* @__PURE__ */ e(T, { children: "Hops" }),
    m.length === 0 && /* @__PURE__ */ e("div", { className: "sf-empty", children: "No agent run is linked to this issue on this gateway (it ran on another machine, or before its transcript was kept)." }),
    /* @__PURE__ */ e("div", { className: "sf-tl", children: m.map(({ hop: n, run: h }) => {
      var g, b, v;
      return /* @__PURE__ */ r("div", { className: "sf-tli", children: [
        /* @__PURE__ */ e("span", { className: `sf-dot ${n.live ? "sf-pulse" : ""}`, style: { background: F(n.agent) } }),
        /* @__PURE__ */ r("div", { className: "sf-row", style: { justifyContent: "space-between" }, children: [
          /* @__PURE__ */ r("div", { children: [
            /* @__PURE__ */ e("strong", { style: { color: "var(--text-strong)", fontSize: 13 }, children: B(n.agent) }),
            /* @__PURE__ */ e("span", { style: { color: "var(--muted)", fontSize: 12, marginLeft: 8 }, children: n.kind })
          ] }),
          /* @__PURE__ */ e(J, { o: n.outcome, live: n.live })
        ] }),
        /* @__PURE__ */ r("div", { className: "sf-meta", children: [
          /* @__PURE__ */ e("span", { children: U(n.started_at) }),
          /* @__PURE__ */ e("span", { children: C(n.duration_ms) }),
          n.credits != null && /* @__PURE__ */ r("span", { children: [
            /* @__PURE__ */ e(V, { size: 11, style: { verticalAlign: -1 } }),
            " ",
            n.credits.toFixed(2)
          ] }),
          ((g = h == null ? void 0 : h.session) == null ? void 0 : g.model) && /* @__PURE__ */ e("span", { children: h.session.model }),
          ((b = h == null ? void 0 : h.session) == null ? void 0 : b.tool_calls) != null && /* @__PURE__ */ r("span", { children: [
            h.session.tool_calls,
            " tool calls"
          ] }),
          (h == null ? void 0 : h.session_key) && /* @__PURE__ */ r("button", { className: "sf-btn", style: { padding: "2px 8px" }, onClick: () => i(h), children: [
            /* @__PURE__ */ e(se, { size: 12 }),
            " ",
            n.live ? "watch live" : "steps"
          ] })
        ] }),
        ((v = h == null ? void 0 : h.session) == null ? void 0 : v.last_text) && /* @__PURE__ */ e("div", { className: "sf-text", style: { marginTop: 8, maxHeight: 90, overflow: "hidden" }, children: h.session.last_text })
      ] }, n.id);
    }) })
  ] });
}
function Ce({ runs: t, onWatch: a }) {
  return /* @__PURE__ */ r(A, { children: [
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
      /* @__PURE__ */ e("tbody", { children: t.map((l) => {
        var i, m, s, u, n, h;
        return /* @__PURE__ */ r("tr", { children: [
          /* @__PURE__ */ e("td", { title: U(l.started_at), children: L(l.started_at) }),
          /* @__PURE__ */ e("td", { children: /* @__PURE__ */ r("span", { className: "sf-row", children: [
            /* @__PURE__ */ e("span", { className: "sf-dot", style: { background: F(l.agent) } }),
            B(l.agent)
          ] }) }),
          /* @__PURE__ */ e("td", { className: "sf-mono", children: l.kind }),
          /* @__PURE__ */ r("td", { children: [
            (i = l.session) != null && i.issue ? `#${l.session.issue}` : "",
            (m = l.session) != null && m.pr ? ` PR ${l.session.pr}` : ""
          ] }),
          /* @__PURE__ */ e("td", { children: /* @__PURE__ */ e(J, { o: l.outcome, live: l.live }) }),
          /* @__PURE__ */ e("td", { children: C(l.duration_ms) }),
          /* @__PURE__ */ e("td", { className: "sf-mono", children: ((s = l.session) == null ? void 0 : s.model) ?? "–" }),
          /* @__PURE__ */ e("td", { children: ((u = l.session) == null ? void 0 : u.tool_calls) ?? "–" }),
          /* @__PURE__ */ e("td", { children: (n = l.session) != null && n.credits ? l.session.credits.toFixed(2) : "–" }),
          /* @__PURE__ */ e("td", { children: l.session_key && ((h = l.session) == null ? void 0 : h.found) && /* @__PURE__ */ r("button", { className: "sf-btn", onClick: () => a(l), children: [
            /* @__PURE__ */ e(se, { size: 12 }),
            " ",
            l.live ? "watch" : "steps"
          ] }) })
        ] }, l.id);
      }) })
    ] }),
    t.length === 0 && /* @__PURE__ */ e("div", { className: "sf-empty", children: "No webhook runs recorded for this repository on this gateway." })
  ] });
}
const P = (t) => t < 1e3 ? `${Math.round(t)}ms` : t < 6e4 ? `${(t / 1e3).toFixed(t < 1e4 ? 2 : 1)}s` : `${Math.floor(t / 6e4)}m ${Math.round(t % 6e4 / 1e3)}s`, ee = (t) => {
  if (t.status === "error" || t.status === "denied") return "var(--danger)";
  if (t.kind === "run") return "var(--text)";
  if (t.kind === "turn") return "var(--muted-strong)";
  if (t.kind === "model") return "var(--info)";
  const a = t.meta.kind || "";
  return a === "read" || a === "read_files" || a === "search" ? "var(--muted)" : a === "edit" || a === "write" ? "var(--warn)" : "var(--accent)";
}, G = (t) => t.kind === "tool" ? t.meta.title && t.meta.title !== t.name ? t.meta.title : t.name : t.kind === "model" ? `model · ${t.output ? "said" : "thought"}` : t.name;
function ze({ spans: t, live: a }) {
  const [l, i] = y(/* @__PURE__ */ new Set()), [m, s] = y(null), [u, n] = y(""), h = t[0], g = h.start, b = Math.max(1e-3, h.end - h.start), v = X(() => {
    const o = /* @__PURE__ */ new Map();
    for (const k of t) {
      const N = o.get(k.parent) ?? [];
      N.push(k), o.set(k.parent, N);
    }
    return o;
  }, [t]), d = X(() => {
    const o = [], k = u.trim().toLowerCase(), N = (f) => !k || `${G(f)} ${f.input} ${f.name}`.toLowerCase().includes(k), c = (f, E) => {
      var D;
      for (const j of v.get(f) ?? []) {
        const pe = ((D = v.get(j.id)) == null ? void 0 : D.length) ?? 0;
        (N(j) || j.kind !== "tool" && j.kind !== "model") && o.push({ sp: j, depth: E, kids: pe }), l.has(j.id) || c(j.id, E + 1);
      }
    };
    return c(null, 0), o;
  }, [v, l, u]), w = (o) => i((k) => {
    const N = new Set(k);
    return N.has(o) ? N.delete(o) : N.add(o), N;
  }), x = t.filter((o) => o.kind === "tool").reduce((o, k) => o + (k.end - k.start) * 1e3, 0), z = t.filter((o) => o.kind === "model").reduce((o, k) => o + (k.end - k.start) * 1e3, 0), $ = t.filter((o) => o.status === "error" || o.status === "denied").length, p = t.find((o) => o.id === m) ?? null;
  return /* @__PURE__ */ r("div", { children: [
    /* @__PURE__ */ r("div", { className: "sf-tr-sum", children: [
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("b", { children: t.length }),
        "spans"
      ] }),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("b", { children: P(b * 1e3) }),
        "duration"
      ] }),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("b", { children: h.meta.tools ?? 0 }),
        "tool calls · ",
        P(x),
        " (",
        Math.round(100 * x / (b * 1e3)),
        "%)"
      ] }),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("b", { children: h.meta.model_spans ?? 0 }),
        "model spans · ",
        P(z),
        " (",
        Math.round(100 * z / (b * 1e3)),
        "%)"
      ] }),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("b", { children: (h.meta.credits ?? 0).toFixed(2) }),
        "credits"
      ] }),
      $ > 0 && /* @__PURE__ */ r("span", { style: { color: "var(--danger)" }, children: [
        /* @__PURE__ */ e("b", { style: { color: "var(--danger)" }, children: $ }),
        "refused or failed"
      ] }),
      a && /* @__PURE__ */ e("span", { style: { color: "var(--accent)" }, children: "live" })
    ] }),
    /* @__PURE__ */ r("div", { className: "sf-tr-tools", children: [
      /* @__PURE__ */ e("input", { value: u, onChange: (o) => n(o.target.value), placeholder: "Filter spans by name, command or path…", "aria-label": "Filter spans" }),
      /* @__PURE__ */ e("button", { className: "sf-btn", onClick: () => i(/* @__PURE__ */ new Set()), children: "Expand all" }),
      /* @__PURE__ */ e("button", { className: "sf-btn", onClick: () => i(new Set(t.filter((o) => o.kind === "turn").map((o) => o.id))), children: "Turns only" })
    ] }),
    /* @__PURE__ */ r("div", { className: "sf-tr", role: "tree", children: [
      /* @__PURE__ */ r("div", { className: "sf-tr-head", children: [
        /* @__PURE__ */ e("div", { children: "Span" }),
        /* @__PURE__ */ e("div", { className: "sf-tr-axis", children: [0, 0.25, 0.5, 0.75, 1].map((o) => /* @__PURE__ */ e("span", { style: { left: `calc(${o * 100}% - ${o === 1 ? 24 : o === 0 ? -6 : 0}px)` }, children: P(o * b * 1e3) }, o)) })
      ] }),
      d.map(({ sp: o, depth: k, kids: N }) => {
        const c = (o.start - g) / b * 100, f = Math.max(0.3, (o.end - o.start) / b * 100), E = ee(o);
        return /* @__PURE__ */ r("div", { className: "sf-tr-row", role: "treeitem", "aria-selected": m === o.id, "data-sel": m === o.id, onClick: () => s(o.id === m ? null : o.id), children: [
          /* @__PURE__ */ r("div", { style: { paddingLeft: 10 + k * 16 }, children: [
            /* @__PURE__ */ e("span", { className: "sf-caret", onClick: (D) => {
              D.stopPropagation(), N && w(o.id);
            }, "aria-hidden": "true", children: N ? l.has(o.id) ? "▸" : "▾" : "" }),
            /* @__PURE__ */ e("span", { className: "sf-dot", style: { background: E, width: 8, height: 8, flex: "none" } }),
            /* @__PURE__ */ e("span", { className: "sf-tr-name", title: G(o), children: G(o) }),
            o.kind === "tool" && o.input && /* @__PURE__ */ e("span", { className: "sf-tr-sub", title: o.input, children: o.input }),
            o.kind === "turn" && o.meta.credits != null && /* @__PURE__ */ r("span", { className: "sf-chip", children: [
              o.meta.credits.toFixed(2),
              " cr"
            ] })
          ] }),
          /* @__PURE__ */ r("div", { children: [
            /* @__PURE__ */ e("div", { className: "sf-tr-track", children: /* @__PURE__ */ e("span", { className: "sf-tr-bar", "data-status": o.status, style: { left: `${c}%`, width: `${f}%`, background: E } }) }),
            /* @__PURE__ */ e("span", { className: "sf-tr-dur", children: P((o.end - o.start) * 1e3) })
          ] })
        ] }, o.id);
      })
    ] }),
    p && /* @__PURE__ */ r("div", { className: "sf-tr-detail", children: [
      /* @__PURE__ */ r("div", { className: "sf-row", style: { marginBottom: 6 }, children: [
        /* @__PURE__ */ e("span", { className: "sf-dot", style: { background: ee(p), width: 9, height: 9 } }),
        /* @__PURE__ */ e("b", { style: { color: "var(--text-strong)" }, children: G(p) }),
        /* @__PURE__ */ e(R, { tone: p.status === "ok" ? "var(--ok)" : p.status === "running" ? "var(--accent)" : p.status === "warn" ? "var(--warn)" : "var(--danger)", children: p.status }),
        /* @__PURE__ */ r("span", { style: { color: "var(--muted)", fontSize: 12 }, children: [
          p.kind,
          p.meta.tool ? ` · ${p.meta.tool}` : "",
          p.meta.kind ? ` · ${p.meta.kind}` : ""
        ] })
      ] }),
      /* @__PURE__ */ r("div", { className: "sf-tr-kv", children: [
        /* @__PURE__ */ r("span", { children: [
          "start ",
          /* @__PURE__ */ r("b", { children: [
            "+",
            P((p.start - g) * 1e3)
          ] })
        ] }),
        /* @__PURE__ */ r("span", { children: [
          "duration ",
          /* @__PURE__ */ e("b", { children: P((p.end - p.start) * 1e3) })
        ] }),
        p.meta.approval_ms != null && /* @__PURE__ */ r("span", { children: [
          "approval wait ",
          /* @__PURE__ */ e("b", { children: P(p.meta.approval_ms) })
        ] }),
        p.meta.credits != null && p.kind !== "run" && /* @__PURE__ */ r("span", { children: [
          "credits ",
          /* @__PURE__ */ e("b", { children: p.meta.credits.toFixed(3) })
        ] }),
        p.meta.model_calls != null && /* @__PURE__ */ r("span", { children: [
          "model calls ",
          /* @__PURE__ */ e("b", { children: p.meta.model_calls })
        ] }),
        p.meta.context_pct != null && /* @__PURE__ */ r("span", { children: [
          "context used ",
          /* @__PURE__ */ r("b", { children: [
            p.meta.context_pct.toFixed(1),
            "%"
          ] })
        ] }),
        p.meta.model && /* @__PURE__ */ r("span", { children: [
          "model ",
          /* @__PURE__ */ e("b", { children: p.meta.model })
        ] })
      ] }),
      p.input && /* @__PURE__ */ r(S, { children: [
        /* @__PURE__ */ e("div", { className: "sf-label", children: p.kind === "turn" ? "prompt" : "input" }),
        /* @__PURE__ */ e("pre", { className: "sf-pre", children: p.input })
      ] }),
      p.output && /* @__PURE__ */ r(S, { children: [
        /* @__PURE__ */ e("div", { className: "sf-label", children: p.kind === "turn" ? "stop reason" : "output" }),
        /* @__PURE__ */ e("pre", { className: "sf-pre", children: p.output })
      ] }),
      !p.input && !p.output && /* @__PURE__ */ e("div", { className: "sf-empty", style: { padding: 8 }, children: "No input or output recorded for this span." })
    ] })
  ] });
}
function Re({ run: t, api: a, onClose: l }) {
  var w;
  const [i, m] = y("steps"), [s, u] = y(null), [n, h] = y(null), [g, b] = y(null);
  O(() => {
    let x = !0;
    const z = async () => {
      try {
        if (i === "steps") {
          const p = await a.get(`${I}/runs/${encodeURIComponent(t.id)}/steps`);
          if (!x) return;
          p.error ? b(p.error) : (u(p.steps), b(null));
        } else {
          const p = await a.get(`${I}/runs/${encodeURIComponent(t.id)}/trace`);
          if (!x) return;
          p.error ? b(p.error) : (h(p.found ? p.spans : []), b(null));
        }
      } catch (p) {
        x && b(String(p));
      }
    };
    z();
    const $ = t.live ? window.setInterval(z, 4e3) : null;
    return () => {
      x = !1, $ && window.clearInterval($);
    };
  }, [a, t.id, t.live, i]);
  const v = t.session, d = /* @__PURE__ */ e("div", { className: "sf-views", role: "tablist", "aria-label": "Transcript view", children: ["steps", "trace", "json"].map((x) => /* @__PURE__ */ e("button", { role: "tab", "aria-selected": i === x, "data-on": i === x, onClick: () => m(x), children: x === "steps" ? "Steps" : x === "trace" ? "Trace" : "JSON" }, x)) });
  return /* @__PURE__ */ r(
    Z,
    {
      onClose: l,
      wide: i !== "steps",
      actions: d,
      title: /* @__PURE__ */ r("span", { className: "sf-row", children: [
        /* @__PURE__ */ e(le, { size: 16, style: { color: F(t.agent) } }),
        B(t.agent),
        " ",
        /* @__PURE__ */ e("span", { style: { color: "var(--muted)", fontWeight: 400 }, children: t.kind }),
        " ",
        /* @__PURE__ */ e(J, { o: t.outcome, live: t.live })
      ] }),
      sub: /* @__PURE__ */ r("span", { children: [
        (v == null ? void 0 : v.title) ?? "",
        " · ",
        (v == null ? void 0 : v.model) ?? "",
        " ",
        v != null && v.effort ? `(${v.effort})` : "",
        " · ",
        C(t.duration_ms),
        " · ",
        (v == null ? void 0 : v.tool_calls) ?? 0,
        " tool calls · ",
        ((w = v == null ? void 0 : v.credits) == null ? void 0 : w.toFixed(2)) ?? "0",
        " credits",
        v != null && v.issue ? ` · #${v.issue}` : "",
        v != null && v.pr ? ` · PR ${v.pr}` : ""
      ] }),
      children: [
        t.detail && /* @__PURE__ */ r("div", { className: "sf-warnbox", children: [
          /* @__PURE__ */ e(Q, { size: 13, style: { verticalAlign: -2 } }),
          " ",
          t.detail
        ] }),
        g && /* @__PURE__ */ e("div", { className: "sf-empty", children: g }),
        i !== "steps" && !n && !g && /* @__PURE__ */ e("div", { className: "sf-empty", children: "Building trace…" }),
        i !== "steps" && n && n.length === 0 && /* @__PURE__ */ e("div", { className: "sf-empty", children: "Transcript not available on this gateway (the run happened on another machine)." }),
        i === "trace" && n && n.length > 0 && /* @__PURE__ */ e(ze, { spans: n, live: t.live }),
        i === "json" && n && n.length > 0 && /* @__PURE__ */ e("pre", { className: "sf-pre", style: { maxHeight: "none" }, children: JSON.stringify(n, null, 2) }),
        i === "steps" && !s && !g && /* @__PURE__ */ e("div", { className: "sf-empty", children: "Loading transcript…" }),
        i === "steps" && s && s.length === 0 && /* @__PURE__ */ e("div", { className: "sf-empty", children: "Transcript not available on this gateway (the run happened on another machine)." }),
        i === "steps" && (s == null ? void 0 : s.map((x, z) => x.kind === "tool" ? /* @__PURE__ */ r("div", { className: "sf-step", children: [
          /* @__PURE__ */ e("span", { className: "sf-dot", style: { marginTop: 5, background: x.ok === !1 ? "var(--danger)" : x.ok ? "var(--ok)" : "var(--muted)" } }),
          /* @__PURE__ */ r("div", { style: { minWidth: 0, flex: 1 }, children: [
            /* @__PURE__ */ r("div", { style: { color: "var(--text-strong)" }, children: [
              x.title,
              " ",
              /* @__PURE__ */ e("span", { style: { color: "var(--muted)", fontSize: 11 }, children: x.tool })
            ] }),
            x.detail && /* @__PURE__ */ e("div", { className: "sf-mono", children: x.detail })
          ] }),
          /* @__PURE__ */ e("span", { style: { color: "var(--muted)", fontSize: 11, whiteSpace: "nowrap" }, children: x.t ? new Date(x.t).toLocaleTimeString() : "" })
        ] }, z) : x.kind === "text" ? /* @__PURE__ */ r("div", { className: "sf-step", children: [
          /* @__PURE__ */ e("span", { className: "sf-dot", style: { marginTop: 5, background: F(t.agent) } }),
          /* @__PURE__ */ e("div", { className: "sf-text", style: { flex: 1 }, children: x.text })
        ] }, z) : /* @__PURE__ */ r("div", { className: "sf-step", style: { color: "var(--muted)" }, children: [
          /* @__PURE__ */ e(ve, { size: 14 }),
          " turn ended (",
          x.reason,
          ")"
        ] }, z)))
      ]
    }
  );
}
function Me({ state: t }) {
  const a = Math.max(1, ...t.agents.map((s) => s.avg_duration_ms ?? 0)), l = X(() => {
    var h;
    const s = [], u = /* @__PURE__ */ new Date();
    u.setHours(0, 0, 0, 0);
    for (let g = 13; g >= 0; g--) {
      const b = new Date(u);
      b.setDate(u.getDate() - g), s.push({ day: b.toLocaleDateString([], { weekday: "short" }), completed: 0, failed: 0, credits: 0 });
    }
    const n = u.getTime() / 1e3 - 13 * 86400;
    for (const g of t.runs) {
      if (!g.started_at || g.started_at < n) continue;
      const b = Math.min(13, Math.floor((g.started_at - n) / 86400));
      g.outcome === "completed" ? s[b].completed++ : g.outcome !== "running" && s[b].failed++, s[b].credits += ((h = g.session) == null ? void 0 : h.credits) ?? 0;
    }
    return s;
  }, [t.runs]), i = Math.max(1, ...l.map((s) => s.completed + s.failed)), m = Math.max(1, ...l.map((s) => s.credits));
  return /* @__PURE__ */ r(S, { children: [
    /* @__PURE__ */ e("div", { className: "sf-grid", style: { marginBottom: 16 }, children: t.agents.map((s) => /* @__PURE__ */ r("div", { className: "sf-agent", style: { "--sf-c": F(s.id) }, children: [
      /* @__PURE__ */ r("div", { className: "sf-row", style: { justifyContent: "space-between" }, children: [
        /* @__PURE__ */ r("div", { className: "sf-row", children: [
          /* @__PURE__ */ e(le, { size: 16, style: { color: F(s.id) } }),
          /* @__PURE__ */ e("strong", { style: { color: "var(--text-strong)" }, children: s.label })
        ] }),
        s.live > 0 ? /* @__PURE__ */ r(R, { tone: "var(--accent)", children: [
          /* @__PURE__ */ e("span", { className: "sf-dot sf-pulse", style: { background: "var(--accent)", width: 7, height: 7 } }),
          "running"
        ] }) : s.installed ? /* @__PURE__ */ e(R, { tone: "var(--ok)", children: "template installed" }) : /* @__PURE__ */ e(R, { tone: "var(--danger)", children: "template missing" })
      ] }),
      /* @__PURE__ */ e("div", { style: { fontSize: 12, color: "var(--muted)", marginTop: 4 }, children: s.role }),
      /* @__PURE__ */ r("dl", { className: "sf-kv", children: [
        /* @__PURE__ */ e("dt", { children: "Runs" }),
        /* @__PURE__ */ r("dd", { children: [
          s.runs,
          " ",
          /* @__PURE__ */ r("span", { style: { color: "var(--muted)", fontWeight: 400 }, children: [
            "(",
            s.completed,
            " ok, ",
            s.failed,
            " failed)"
          ] })
        ] }),
        /* @__PURE__ */ e("dt", { children: "Avg / p90" }),
        /* @__PURE__ */ r("dd", { children: [
          C(s.avg_duration_ms),
          " / ",
          C(s.p90_duration_ms)
        ] }),
        /* @__PURE__ */ e("dt", { children: "Avg credits" }),
        /* @__PURE__ */ e("dd", { children: s.avg_credits ?? "–" }),
        /* @__PURE__ */ e("dt", { children: "Model" }),
        /* @__PURE__ */ e("dd", { className: "sf-mono", children: s.model ?? "–" }),
        /* @__PURE__ */ e("dt", { children: "Last run" }),
        /* @__PURE__ */ r("dd", { children: [
          L(s.last_run_at),
          " ",
          s.last_outcome && /* @__PURE__ */ r("span", { style: { color: oe(s.last_outcome) }, children: [
            "· ",
            s.last_outcome
          ] })
        ] })
      ] }),
      /* @__PURE__ */ e("div", { className: "sf-bar", title: "Average duration relative to the slowest agent", children: /* @__PURE__ */ e("i", { style: { width: `${Math.round(100 * (s.avg_duration_ms ?? 0) / a)}%` } }) })
    ] }, s.id)) }),
    /* @__PURE__ */ r("div", { className: "sf-grid", children: [
      /* @__PURE__ */ r(A, { children: [
        /* @__PURE__ */ e(T, { children: "Runs per day (14d)" }),
        /* @__PURE__ */ e("div", { className: "sf-spark", style: { "--sf-c": "var(--accent)" }, children: l.map((s, u) => /* @__PURE__ */ e("i", { title: `${s.day}: ${s.completed} ok, ${s.failed} failed`, style: { height: `${Math.round(100 * (s.completed + s.failed) / i)}%`, background: s.failed ? `linear-gradient(to top, var(--danger) ${Math.round(100 * s.failed / Math.max(1, s.completed + s.failed))}%, var(--accent) 0)` : void 0 } }, u)) }),
        /* @__PURE__ */ r("div", { className: "sf-meta", style: { justifyContent: "space-between" }, children: [
          /* @__PURE__ */ e("span", { children: l[0].day }),
          /* @__PURE__ */ e("span", { children: "today" })
        ] })
      ] }),
      /* @__PURE__ */ r(A, { children: [
        /* @__PURE__ */ e(T, { children: "Credits per day (14d)" }),
        /* @__PURE__ */ e("div", { className: "sf-spark", style: { "--sf-c": "var(--warn)" }, children: l.map((s, u) => /* @__PURE__ */ e("i", { title: `${s.day}: ${s.credits.toFixed(1)} credits`, style: { height: `${Math.round(100 * s.credits / m)}%` } }, u)) }),
        /* @__PURE__ */ r("div", { className: "sf-meta", style: { justifyContent: "space-between" }, children: [
          /* @__PURE__ */ e("span", { children: l[0].day }),
          /* @__PURE__ */ e("span", { children: "today" })
        ] })
      ] })
    ] })
  ] });
}
const M = (t, a = 1) => t == null ? "–" : t.toFixed(a), Te = (t) => t == null ? "–" : t.toLocaleString(), ce = ["delivery-planner", "delivery-implementer", "delivery-reviewer", "delivery-scribe", "github-worker"];
function te({ parts: t, total: a, height: l = 8 }) {
  const i = Math.max(a, 1e-4);
  return /* @__PURE__ */ e(
    "div",
    {
      style: { display: "flex", height: l, borderRadius: l / 2, overflow: "hidden", background: "var(--bg-elevated)", width: "100%" },
      title: Object.entries(t).map(([m, s]) => `${B(m)} ${s.toFixed(2)}`).join(" · "),
      children: ce.filter((m) => t[m]).map((m) => /* @__PURE__ */ e("span", { style: { width: `${100 * t[m] / i}%`, background: F(m) } }, m))
    }
  );
}
function Ae({ costs: t, onOpen: a }) {
  var g, b, v;
  const l = t.totals, i = Math.max(1e-4, ...t.per_day.map((d) => d.credits)), m = Math.max(1e-4, ...t.per_issue.map((d) => d.credits)), [s, u] = y(!1), n = s ? t.per_issue : t.per_issue.slice(0, 10), h = t.per_agent.reduce((d, w) => d + w.credits, 0);
  return /* @__PURE__ */ r("div", { children: [
    /* @__PURE__ */ r("div", { className: "sf-stats", children: [
      /* @__PURE__ */ e(_, { label: "Credits, all runs", value: M(l.credits_total), accent: !0 }),
      /* @__PURE__ */ e(_, { label: "Credits, 7 days", value: M(l.credits_week) }),
      /* @__PURE__ */ e(_, { label: "Per hop (avg)", value: M(l.avg_per_hop, 2) }),
      /* @__PURE__ */ e(_, { label: "Per issue (avg)", value: M(l.avg_per_issue) }),
      /* @__PURE__ */ e(_, { label: "Per delivered issue (median)", value: M(l.median_per_delivered_issue) }),
      /* @__PURE__ */ e(_, { label: "Per shipped issue (avg)", value: M(l.avg_per_shipped_issue) })
    ] }),
    !t.tokens_recorded && /* @__PURE__ */ r("div", { className: "sf-legend", children: [
      /* @__PURE__ */ e("span", { className: "sf-legend-h", children: "Unit" }),
      /* @__PURE__ */ e("span", { children: "Credits are what kiro-cli records for a webhook run; token counts are not written on this surface. Model calls and context size stand in for them." })
    ] }),
    /* @__PURE__ */ r("div", { className: "sf-grid", style: { marginBottom: 16, gridTemplateColumns: "minmax(0,2fr) minmax(0,1fr)" }, children: [
      /* @__PURE__ */ r(A, { children: [
        /* @__PURE__ */ e(T, { children: "Credits per day, last 14 days" }),
        /* @__PURE__ */ e("div", { className: "sf-spark", style: { height: 120, marginTop: 10 }, children: t.per_day.map((d) => /* @__PURE__ */ r(
          "div",
          {
            title: `${d.day}: ${d.credits.toFixed(1)} credits, ${d.runs} runs
${Object.entries(d.by_agent).map(([w, x]) => `${B(w)} ${x.toFixed(1)}`).join(", ")}`,
            style: { flex: 1, display: "flex", flexDirection: "column", justifyContent: "flex-end", height: "100%", borderRadius: "2px 2px 0 0", overflow: "hidden" },
            children: [
              ce.filter((w) => d.by_agent[w]).map((w) => /* @__PURE__ */ e("span", { style: { height: `${Math.round(100 * d.by_agent[w] / i)}%`, background: F(w), display: "block" } }, w)),
              d.credits === 0 && /* @__PURE__ */ e("span", { style: { height: 2, background: "var(--border)", display: "block" } })
            ]
          },
          d.day
        )) }),
        /* @__PURE__ */ r("div", { style: { display: "flex", justifyContent: "space-between", fontSize: 10.5, color: "var(--muted)", marginTop: 4 }, children: [
          /* @__PURE__ */ e("span", { children: (g = t.per_day[0]) == null ? void 0 : g.day.slice(5) }),
          /* @__PURE__ */ e("span", { children: (b = t.per_day[Math.floor(t.per_day.length / 2)]) == null ? void 0 : b.day.slice(5) }),
          /* @__PURE__ */ e("span", { children: (v = t.per_day[t.per_day.length - 1]) == null ? void 0 : v.day.slice(5) })
        ] })
      ] }),
      /* @__PURE__ */ r(A, { children: [
        /* @__PURE__ */ e(T, { children: "By agent" }),
        /* @__PURE__ */ e(te, { parts: Object.fromEntries(t.per_agent.map((d) => [d.agent, d.credits])), total: h, height: 10 }),
        /* @__PURE__ */ r("table", { className: "sf-table", style: { marginTop: 10 }, children: [
          /* @__PURE__ */ e("thead", { children: /* @__PURE__ */ r("tr", { children: [
            /* @__PURE__ */ e("th", { children: "Agent" }),
            /* @__PURE__ */ e("th", { children: "Runs" }),
            /* @__PURE__ */ e("th", { children: "Credits" }),
            /* @__PURE__ */ e("th", { children: "Avg" }),
            /* @__PURE__ */ e("th", { children: "Cr/min" })
          ] }) }),
          /* @__PURE__ */ e("tbody", { children: t.per_agent.map((d) => /* @__PURE__ */ r("tr", { children: [
            /* @__PURE__ */ e("td", { children: /* @__PURE__ */ r("span", { className: "sf-row", children: [
              /* @__PURE__ */ e("span", { className: "sf-dot", style: { background: F(d.agent) } }),
              B(d.agent)
            ] }) }),
            /* @__PURE__ */ e("td", { children: d.runs }),
            /* @__PURE__ */ r("td", { children: [
              M(d.credits),
              " ",
              /* @__PURE__ */ r("span", { style: { color: "var(--muted)", fontSize: 11 }, children: [
                h ? Math.round(100 * d.credits / h) : 0,
                "%"
              ] })
            ] }),
            /* @__PURE__ */ e("td", { children: M(d.avg_credits, 2) }),
            /* @__PURE__ */ e("td", { children: M(d.credits_per_minute, 2) })
          ] }, d.agent)) })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ r(A, { children: [
      /* @__PURE__ */ r("div", { className: "sf-row", style: { justifyContent: "space-between" }, children: [
        /* @__PURE__ */ e(T, { children: "Most expensive issues" }),
        t.per_issue.length > 10 && /* @__PURE__ */ e("button", { className: "sf-btn", onClick: () => u((d) => !d), children: s ? "Top 10" : `All ${t.per_issue.length}` })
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
          n.map((d) => /* @__PURE__ */ r("tr", { style: { cursor: "pointer" }, onClick: () => a(d.issue), children: [
            /* @__PURE__ */ r("td", { children: [
              /* @__PURE__ */ r("span", { className: "sf-mono", style: { color: "var(--muted)" }, children: [
                "#",
                d.issue
              ] }),
              " ",
              d.title.length > 48 ? d.title.slice(0, 48) + "…" : d.title
            ] }),
            /* @__PURE__ */ e("td", { children: /* @__PURE__ */ r("div", { className: "sf-row", children: [
              /* @__PURE__ */ e("div", { className: "sf-bar", style: { flex: 1, marginTop: 0 }, children: /* @__PURE__ */ e("i", { style: { width: `${Math.round(100 * d.credits / m)}%`, background: "var(--accent)" } }) }),
              /* @__PURE__ */ e("b", { style: { minWidth: 44, textAlign: "right" }, children: M(d.credits) })
            ] }) }),
            /* @__PURE__ */ e("td", { children: d.hops }),
            /* @__PURE__ */ e("td", { children: d.rounds }),
            /* @__PURE__ */ e("td", { children: /* @__PURE__ */ e(R, { tone: Y[d.stage] ?? "var(--muted)", children: d.stage }) }),
            /* @__PURE__ */ e("td", { style: { minWidth: 140 }, children: /* @__PURE__ */ e(te, { parts: d.by_agent, total: d.credits }) })
          ] }, d.issue)),
          n.length === 0 && /* @__PURE__ */ e("tr", { children: /* @__PURE__ */ e("td", { colSpan: 6, className: "sf-empty", children: "No issue on this board has an agent run recorded on this gateway." }) })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ r(A, { children: [
      /* @__PURE__ */ e(T, { children: "By model" }),
      /* @__PURE__ */ r("table", { className: "sf-table", style: { marginTop: 8 }, children: [
        /* @__PURE__ */ e("thead", { children: /* @__PURE__ */ r("tr", { children: [
          /* @__PURE__ */ e("th", { children: "Model" }),
          /* @__PURE__ */ e("th", { children: "Runs" }),
          /* @__PURE__ */ e("th", { children: "Credits" }),
          /* @__PURE__ */ e("th", { children: "Avg per run" }),
          /* @__PURE__ */ e("th", { children: "Model calls" }),
          /* @__PURE__ */ e("th", { children: "Avg context" })
        ] }) }),
        /* @__PURE__ */ e("tbody", { children: t.per_model.map((d) => /* @__PURE__ */ r("tr", { children: [
          /* @__PURE__ */ e("td", { className: "sf-mono", children: d.model }),
          /* @__PURE__ */ e("td", { children: d.runs }),
          /* @__PURE__ */ e("td", { children: M(d.credits) }),
          /* @__PURE__ */ e("td", { children: M(d.avg_credits, 2) }),
          /* @__PURE__ */ e("td", { children: Te(d.model_calls) }),
          /* @__PURE__ */ e("td", { children: d.avg_context_chars != null ? `${Math.round(d.avg_context_chars / 1e3)}k chars` : "–" })
        ] }, d.model)) })
      ] }),
      t.per_model.length === 1 && t.per_model[0].model === "auto" && /* @__PURE__ */ r("div", { style: { fontSize: 12, color: "var(--muted)", marginTop: 8 }, children: [
        "Every template runs on ",
        /* @__PURE__ */ e("code", { children: "auto" }),
        ", so there is one row. Pin a model in a template (doc 08) and it appears here on its own."
      ] })
    ] })
  ] });
}
function W({ ok: t, unknown: a }) {
  return /* @__PURE__ */ e("span", { className: "sf-dot", style: { background: a ? "var(--muted)" : t ? "var(--ok)" : "var(--danger)", width: 10, height: 10 } });
}
function Ee({ infra: t }) {
  return /* @__PURE__ */ r("div", { className: "sf-grid", children: [
    /* @__PURE__ */ r(A, { children: [
      /* @__PURE__ */ e(T, { children: "Health" }),
      /* @__PURE__ */ r("dl", { className: "sf-kv", style: { gridTemplateColumns: "auto 1fr" }, children: [
        /* @__PURE__ */ e("dt", { children: /* @__PURE__ */ e(W, { ok: t.runner_ok }) }),
        /* @__PURE__ */ r("dd", { children: [
          "Actions runner ",
          t.runner_ok ? "online" : "offline",
          t.runners.map((a) => ` · ${a.name}${a.busy ? " (busy)" : ""}`)
        ] }),
        /* @__PURE__ */ e("dt", { children: /* @__PURE__ */ e(W, { ok: !!t.webhooks_enabled, unknown: t.webhooks_enabled == null }) }),
        /* @__PURE__ */ r("dd", { children: [
          "Inbound webhooks ",
          t.webhooks_enabled == null ? "unknown (switch not readable here)" : t.webhooks_enabled ? "enabled" : "DISABLED"
        ] }),
        /* @__PURE__ */ e("dt", { children: /* @__PURE__ */ e(W, { ok: t.templates_ok }) }),
        /* @__PURE__ */ r("dd", { children: [
          "Agent templates ",
          Object.values(t.templates).filter(Boolean).length,
          "/",
          Object.keys(t.templates).length,
          " installed on this gateway"
        ] }),
        /* @__PURE__ */ e("dt", { children: /* @__PURE__ */ e(W, { ok: t.workflow_failures_recent === 0 }) }),
        /* @__PURE__ */ r("dd", { children: [
          t.workflow_failures_recent,
          " failed workflow runs in the last 30 · last event ",
          L(t.workflow_last_at)
        ] }),
        /* @__PURE__ */ e("dt", { children: /* @__PURE__ */ e(be, { size: 12 }) }),
        /* @__PURE__ */ r("dd", { children: [
          "Gateway host ",
          /* @__PURE__ */ e("span", { className: "sf-mono", children: t.gateway_host })
        ] })
      ] }),
      t.errors.length > 0 && /* @__PURE__ */ e("div", { className: "sf-warnbox", style: { marginTop: 12 }, children: t.errors.map((a, l) => /* @__PURE__ */ e("div", { children: a }, l)) })
    ] }),
    /* @__PURE__ */ r(A, { children: [
      /* @__PURE__ */ e(T, { children: "Webhook sources" }),
      !t.sources_readable && /* @__PURE__ */ e("div", { className: "sf-empty", children: "Source list not readable from the backend on this host. Check Settings → Webhooks." }),
      t.sources.map((a) => /* @__PURE__ */ r("div", { className: "sf-row", style: { padding: "6px 0", borderBottom: "1px solid var(--border)", fontSize: 12.5 }, children: [
        /* @__PURE__ */ e(W, { ok: a.enabled }),
        /* @__PURE__ */ e("span", { style: { flex: 1 }, children: a.label || a.id }),
        /* @__PURE__ */ e("span", { className: "sf-mono", style: { color: "var(--muted)" }, children: a.agent }),
        a.signed && /* @__PURE__ */ e("span", { className: "sf-chip", children: "signed" }),
        /* @__PURE__ */ e("span", { style: { color: "var(--muted)" }, children: L(a.last_used_at) })
      ] }, a.id))
    ] }),
    /* @__PURE__ */ r(A, { children: [
      /* @__PURE__ */ e(T, { children: "Templates" }),
      Object.entries(t.templates).map(([a, l]) => /* @__PURE__ */ r("div", { className: "sf-row", style: { padding: "6px 0", borderBottom: "1px solid var(--border)", fontSize: 12.5 }, children: [
        /* @__PURE__ */ e(W, { ok: l }),
        /* @__PURE__ */ r("span", { className: "sf-mono", children: [
          a,
          ".json"
        ] }),
        /* @__PURE__ */ e("span", { style: { marginLeft: "auto", color: "var(--muted)" }, children: l ? "~/.kiro/agents" : "run scripts/install-agent.sh" })
      ] }, a))
    ] }),
    /* @__PURE__ */ r(A, { children: [
      /* @__PURE__ */ e(T, { children: "Recent workflow runs" }),
      t.workflow_recent.map((a) => /* @__PURE__ */ r("div", { className: "sf-row", style: { padding: "6px 0", borderBottom: "1px solid var(--border)", fontSize: 12.5 }, children: [
        /* @__PURE__ */ e(W, { ok: a.conclusion === "success", unknown: !a.conclusion }),
        /* @__PURE__ */ e("a", { className: "sf-link", href: a.url, target: "_blank", rel: "noreferrer", style: { flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, children: a.title || a.name }),
        /* @__PURE__ */ e("span", { className: "sf-mono", style: { color: "var(--muted)" }, children: a.event }),
        /* @__PURE__ */ e("span", { style: { color: "var(--muted)" }, children: L(a.created_at) })
      ] }, a.id))
    ] })
  ] });
}
const q = { pass: "var(--ok)", warn: "var(--warn)", fail: "var(--danger)", info: "var(--info)", "n/a": "var(--muted)", high: "var(--danger)", medium: "var(--warn)", low: "var(--info)" }, he = (t) => t == null ? "var(--muted)" : t >= 80 ? "var(--ok)" : t >= 50 ? "var(--warn)" : "var(--danger)", H = (t) => t === "collecting" || t === "judging";
function Be({ state: t, api: a }) {
  const [l, i] = y([]), [m, s] = y(""), [u, n] = y(""), [h, g] = y(null), [b, v] = y(!1), [d, w] = y(null), [x, z] = y(null), $ = de(async () => {
    try {
      const c = await a.get(`${I}/evals`);
      i(c.evals || []), s(c.judge_problem || ""), z(c.running ?? null);
    } catch (c) {
      g(c instanceof Error ? c.message : String(c));
    }
  }, [a]), p = !!x, o = async (c) => {
    try {
      await a.post(`${I}/evals/${encodeURIComponent(c)}/cancel`, {});
    } catch (f) {
      g(f instanceof Error ? f.message : String(f));
    }
    await $();
  };
  O(() => {
    $();
    const c = window.setInterval(() => void $(), p ? 4e3 : 2e4);
    return () => window.clearInterval(c);
  }, [$, p]);
  const k = t.board.filter((c) => c.pr).map((c) => c.pr).filter((c, f, E) => E.findIndex((D) => D.number === c.number) === f), N = async () => {
    const c = parseInt(u, 10);
    if (!c) {
      g("Pick a pull request first");
      return;
    }
    v(!0), g(null);
    try {
      const f = await a.post(`${I}/evals`, { pr: c, repo: t.repo });
      f.error && g(f.error), await $();
    } catch (f) {
      g(f instanceof Error ? f.message : String(f));
    } finally {
      v(!1);
    }
  };
  return /* @__PURE__ */ r(S, { children: [
    /* @__PURE__ */ e("div", { style: { marginBottom: 14 }, children: /* @__PURE__ */ r(A, { children: [
      /* @__PURE__ */ e(T, { children: "Evaluate a delivery PR end to end" }),
      /* @__PURE__ */ e("div", { style: { fontSize: 12.5, color: "var(--muted)", margin: "4px 0 10px" }, children: "A script joins every agent run with the GitHub record and checks the facts. Then a read-only Opus evaluator scores each agent and suggests one fix per problem. Nothing is changed for you." }),
      /* @__PURE__ */ r("div", { className: "sf-row", style: { gap: 8, flexWrap: "wrap" }, children: [
        /* @__PURE__ */ r("select", { "aria-label": "Pull request", value: u, onChange: (c) => n(c.target.value), style: { background: "var(--bg-elevated)", color: "var(--text)", border: "1px solid var(--border)", borderRadius: 6, padding: "5px 8px", font: "inherit", minWidth: 280 }, children: [
          /* @__PURE__ */ e("option", { value: "", children: "Pick a PR…" }),
          k.map((c) => /* @__PURE__ */ r("option", { value: c.number, children: [
            "#",
            c.number,
            " ",
            c.title.slice(0, 60)
          ] }, c.number))
        ] }),
        /* @__PURE__ */ e("input", { "aria-label": "PR number", placeholder: "or PR #", value: u, onChange: (c) => n(c.target.value.replace(/\D/g, "")), style: { width: 90, background: "var(--card)", color: "var(--text)", border: "1px solid var(--border)", borderRadius: 6, padding: "5px 8px", font: "inherit" } }),
        /* @__PURE__ */ r("button", { className: "sf-btn", disabled: b || p, onClick: () => void N(), style: { borderColor: "var(--accent)", color: "var(--accent)" }, children: [
          /* @__PURE__ */ e(V, { size: 13 }),
          " ",
          p ? "Eval running…" : b ? "Starting…" : "Run eval"
        ] })
      ] }),
      m && /* @__PURE__ */ r("div", { className: "sf-warnbox", style: { marginTop: 10, marginBottom: 0 }, children: [
        /* @__PURE__ */ e(Q, { size: 13, style: { verticalAlign: -2 } }),
        " Script checks will run, but the evaluator cannot start: ",
        m,
        "."
      ] }),
      h && /* @__PURE__ */ e("div", { className: "sf-warnbox", style: { marginTop: 10, marginBottom: 0 }, children: h })
    ] }) }),
    l.length === 0 ? /* @__PURE__ */ e("div", { className: "sf-empty", children: "No evals yet." }) : /* @__PURE__ */ r("table", { className: "sf-table", children: [
      /* @__PURE__ */ e("thead", { children: /* @__PURE__ */ r("tr", { children: [
        /* @__PURE__ */ e("th", { children: "PR" }),
        /* @__PURE__ */ e("th", { children: "Started" }),
        /* @__PURE__ */ e("th", { children: "State" }),
        /* @__PURE__ */ e("th", { children: "Score" }),
        /* @__PURE__ */ e("th", { children: "Runs" }),
        /* @__PURE__ */ e("th", { children: "Pipeline credits" }),
        /* @__PURE__ */ e("th", { children: "Waits" }),
        /* @__PURE__ */ e("th", { children: "Checks" }),
        /* @__PURE__ */ e("th", { children: "Eval credits" }),
        /* @__PURE__ */ e("th", {})
      ] }) }),
      /* @__PURE__ */ e("tbody", { children: l.map((c) => {
        var f;
        return /* @__PURE__ */ r("tr", { onClick: () => w(c.id), style: { cursor: "pointer" }, children: [
          /* @__PURE__ */ r("td", { className: "sf-mono", children: [
            "#",
            c.pr
          ] }),
          /* @__PURE__ */ e("td", { children: U(c.started_at) }),
          /* @__PURE__ */ e("td", { children: /* @__PURE__ */ r(R, { tone: c.state === "done" ? "var(--ok)" : H(c.state) ? "var(--accent)" : c.state === "collected" ? "var(--warn)" : "var(--danger)", children: [
            H(c.state) && /* @__PURE__ */ e("span", { className: "sf-dot sf-pulse", style: { background: "var(--accent)", width: 7, height: 7 } }),
            c.state
          ] }) }),
          /* @__PURE__ */ r("td", { children: [
            c.score != null ? /* @__PURE__ */ e("b", { style: { color: he(c.score) }, children: c.score }) : "–",
            " ",
            c.verdict && /* @__PURE__ */ e("span", { style: { color: "var(--muted)", fontSize: 11 }, children: c.verdict })
          ] }),
          /* @__PURE__ */ e("td", { children: ((f = c.numbers) == null ? void 0 : f.runs) ?? "–" }),
          /* @__PURE__ */ e("td", { children: c.numbers ? c.numbers.credits.toFixed(1) : "–" }),
          /* @__PURE__ */ e("td", { children: c.numbers ? C(c.numbers.wait_s * 1e3) : "–" }),
          /* @__PURE__ */ e("td", { children: c.numbers ? /* @__PURE__ */ r(S, { children: [
            /* @__PURE__ */ r("span", { style: { color: "var(--danger)" }, children: [
              c.numbers.fails,
              " fail"
            ] }),
            " · ",
            /* @__PURE__ */ r("span", { style: { color: "var(--warn)" }, children: [
              c.numbers.warns,
              " warn"
            ] })
          ] }) : "–" }),
          /* @__PURE__ */ e("td", { children: c.credits != null ? Number(c.credits).toFixed(1) : "–" }),
          /* @__PURE__ */ e("td", { children: H(c.state) && /* @__PURE__ */ r("button", { className: "sf-btn", onClick: (E) => {
            E.stopPropagation(), o(c.id);
          }, children: [
            /* @__PURE__ */ e(ie, { size: 12 }),
            " Cancel"
          ] }) })
        ] }, c.id);
      }) })
    ] }),
    d && /* @__PURE__ */ e(Fe, { id: d, api: a, onClose: () => w(null) })
  ] });
}
function Fe({ id: t, api: a, onClose: l }) {
  const [i, m] = y(null);
  O(() => {
    let n = !1;
    const h = async () => {
      try {
        const g = await a.get(`${I}/evals/${encodeURIComponent(t)}`);
        n || m(g), !n && H(g.state) && window.setTimeout(() => void h(), 4e3);
      } catch {
      }
    };
    return h(), () => {
      n = !0;
    };
  }, [a, t]);
  const s = i == null ? void 0 : i.report, u = i == null ? void 0 : i.numbers;
  return /* @__PURE__ */ e(Z, { wide: !0, title: /* @__PURE__ */ r(S, { children: [
    "Eval · PR #",
    (i == null ? void 0 : i.pr) ?? "",
    " ",
    (s == null ? void 0 : s.overall.score) != null && /* @__PURE__ */ r("span", { style: { color: he(s.overall.score), marginLeft: 8 }, children: [
      s.overall.score,
      "/100 ",
      s.overall.verdict
    ] })
  ] }), sub: i ? `${i.repo} · ${i.state}${i.error ? ` · ${i.error}` : ""}` : "Loading…", onClose: l, children: i ? /* @__PURE__ */ r(S, { children: [
    u && /* @__PURE__ */ r("div", { className: "sf-tr-sum", children: [
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("b", { children: u.runs }),
        "runs"
      ] }),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("b", { children: u.credits.toFixed(1) }),
        "credits"
      ] }),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("b", { children: C(u.agent_ms) }),
        "agent time"
      ] }),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("b", { children: u.wall_s != null ? C(u.wall_s * 1e3) : "–" }),
        "wall clock"
      ] }),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("b", { children: C(u.wait_s * 1e3) }),
        "waiting"
      ] }),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("b", { children: u.rounds }),
        "review rounds"
      ] }),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("b", { children: u.refusals }),
        "refused commands"
      ] })
    ] }),
    H(i.state) && /* @__PURE__ */ r("div", { className: "sf-text", style: { marginBottom: 12 }, children: [
      /* @__PURE__ */ e(re, { size: 13, className: "sf-pulse", style: { color: "var(--accent)", verticalAlign: -2 } }),
      " ",
      i.state === "collecting" ? "Collecting runs and GitHub record…" : i.awaiting_approval ? "Waiting for your approval to start the evaluator (dashboard Approvals)." : "The evaluator is reading the trace…"
    ] }),
    s && /* @__PURE__ */ r(S, { children: [
      /* @__PURE__ */ e("div", { className: "sf-label", children: "Summary" }),
      /* @__PURE__ */ e("div", { className: "sf-text", style: { marginBottom: 12 }, children: s.summary }),
      /* @__PURE__ */ e("div", { className: "sf-label", children: "Findings and fixes" }),
      s.findings.length === 0 && /* @__PURE__ */ e("div", { className: "sf-empty", children: "No findings." }),
      s.findings.map((n) => /* @__PURE__ */ r("div", { className: "sf-tr-detail", style: { borderLeft: `4px solid ${q[n.severity] || "var(--border)"}` }, children: [
        /* @__PURE__ */ r("div", { className: "sf-row", style: { marginBottom: 6, flexWrap: "wrap" }, children: [
          /* @__PURE__ */ e("b", { className: "sf-mono", children: n.id }),
          /* @__PURE__ */ e(R, { tone: q[n.severity] || "var(--muted)", children: n.severity }),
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
      s.human_steps.length > 0 && /* @__PURE__ */ r(S, { children: [
        /* @__PURE__ */ e("div", { className: "sf-label", style: { marginTop: 14 }, children: "For you to do" }),
        /* @__PURE__ */ e("ol", { style: { margin: "6px 0 12px 18px", fontSize: 12.5 }, children: s.human_steps.map((n, h) => /* @__PURE__ */ e("li", { children: n }, h)) })
      ] }),
      /* @__PURE__ */ e("div", { className: "sf-label", style: { marginTop: 14 }, children: "Scores" }),
      /* @__PURE__ */ r("table", { className: "sf-table", style: { marginBottom: 14 }, children: [
        /* @__PURE__ */ e("thead", { children: /* @__PURE__ */ r("tr", { children: [
          /* @__PURE__ */ e("th", { children: "Agent" }),
          /* @__PURE__ */ e("th", { children: "Check" }),
          /* @__PURE__ */ e("th", { children: "Result" }),
          /* @__PURE__ */ e("th", { children: "Evidence" })
        ] }) }),
        /* @__PURE__ */ e("tbody", { children: s.scores.map((n, h) => /* @__PURE__ */ r("tr", { children: [
          /* @__PURE__ */ e("td", { children: n.agent }),
          /* @__PURE__ */ e("td", { children: n.check }),
          /* @__PURE__ */ e("td", { children: /* @__PURE__ */ e(R, { tone: q[n.result] || "var(--muted)", children: n.result }) }),
          /* @__PURE__ */ e("td", { style: { fontSize: 12, color: "var(--muted)" }, children: n.evidence })
        ] }, h)) })
      ] })
    ] }),
    i.hops && i.hops.length > 0 && /* @__PURE__ */ r(S, { children: [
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
        /* @__PURE__ */ e("tbody", { children: i.hops.map((n) => {
          var h;
          return /* @__PURE__ */ r("tr", { children: [
            /* @__PURE__ */ e("td", { children: n.n }),
            /* @__PURE__ */ e("td", { children: B(n.agent || "") }),
            /* @__PURE__ */ e("td", { className: "sf-mono", children: n.kind }),
            /* @__PURE__ */ e("td", { children: /* @__PURE__ */ e(J, { o: n.outcome || "?" }) }),
            /* @__PURE__ */ e("td", { children: C(n.duration_ms) }),
            /* @__PURE__ */ e("td", { children: (h = n.credits) == null ? void 0 : h.toFixed(1) }),
            /* @__PURE__ */ e("td", { children: n.tool_calls })
          ] }, n.n);
        }) })
      ] })
    ] }),
    i.checks && /* @__PURE__ */ r(S, { children: [
      /* @__PURE__ */ e("div", { className: "sf-label", children: "Script checks" }),
      i.checks.length === 0 && /* @__PURE__ */ e("div", { className: "sf-empty", children: "None." }),
      i.checks.map((n, h) => /* @__PURE__ */ r("div", { className: "sf-step", children: [
        /* @__PURE__ */ e(R, { tone: q[n.level] || "var(--muted)", children: n.level }),
        /* @__PURE__ */ r("div", { style: { minWidth: 0 }, children: [
          /* @__PURE__ */ r("div", { children: [
            /* @__PURE__ */ e("b", { children: n.check }),
            n.count && n.count > 1 ? ` ×${n.count}` : "",
            " ",
            /* @__PURE__ */ r("span", { style: { color: "var(--muted)" }, children: [
              "· ",
              B(n.agent),
              n.run ? ` · run ${n.run}` : ""
            ] })
          ] }),
          /* @__PURE__ */ e("div", { className: "sf-mono", children: n.evidence })
        ] })
      ] }, h))
    ] })
  ] }) : /* @__PURE__ */ e("div", { className: "sf-empty", children: "Loading…" }) });
}
function De() {
  var c;
  const { state: t, error: a, loading: l, reload: i, api: m, showAll: s, setShowAll: u } = ke(), [n, h] = y(null), g = (f) => {
    if (t != null && t.board.some((E) => E.issue === f)) {
      $(f);
      return;
    }
    h(f), u(!0);
  };
  O(() => {
    n != null && (t != null && t.board.some((f) => f.issue === n)) && ($(n), h(null));
  }, [n, t]);
  const [b, v] = y("board"), [d, w] = y(null), x = async (f) => {
    if (!(!t || f === t.repo)) {
      w(f);
      try {
        await m.post(`${I}/config`, { repo: f }), await i();
      } finally {
        w(null);
      }
    }
  }, [z, $] = y(null), [p, o] = y(null), k = (t == null ? void 0 : t.board.find((f) => f.issue === z)) ?? null, N = p ? (t == null ? void 0 : t.runs.find((f) => f.id === p.id || f.session_key && f.session_key === p.session_key)) ?? p : null;
  return /* @__PURE__ */ r("div", { className: "sf-root", children: [
    /* @__PURE__ */ e("style", { children: we }),
    /* @__PURE__ */ e(
      ue,
      {
        title: "Software Factory",
        subtitle: t ? `${t.repo} · ${t.stats.live_runs > 0 ? `${t.stats.live_runs} agent${t.stats.live_runs > 1 ? "s" : ""} running` : "idle"} · refreshed ${L(t.generated_at)}` : "Issue to merged PR, observed end to end"
      }
    ),
    /* @__PURE__ */ r("div", { className: "sf-body", children: [
      a && /* @__PURE__ */ r("div", { className: "sf-warnbox", children: [
        /* @__PURE__ */ e(Q, { size: 13, style: { verticalAlign: -2 } }),
        " ",
        a
      ] }),
      l && !t && /* @__PURE__ */ e("div", { className: "sf-empty", children: "Reading GitHub and the gateway…" }),
      t && /* @__PURE__ */ r(S, { children: [
        /* @__PURE__ */ r("div", { className: "sf-row", style: { gap: 8, marginBottom: 12 }, children: [
          /* @__PURE__ */ e("label", { htmlFor: "sf-repo", style: { color: "var(--muted)", fontSize: 12 }, children: "Repository" }),
          /* @__PURE__ */ e(
            "select",
            {
              id: "sf-repo",
              value: d ?? t.repo,
              disabled: !!d,
              onChange: (f) => void x(f.target.value),
              style: { background: "var(--bg-elevated)", color: "var(--text)", border: "1px solid var(--border)", borderRadius: 6, padding: "4px 8px", font: "inherit" },
              children: (t.repos && t.repos.length ? t.repos : [t.repo]).map((f) => /* @__PURE__ */ e("option", { value: f, children: f }, f))
            }
          ),
          d && /* @__PURE__ */ r("span", { style: { color: "var(--muted)", fontSize: 12 }, children: [
            "Loading ",
            d,
            "…"
          ] })
        ] }),
        /* @__PURE__ */ r("div", { className: "sf-stats", children: [
          /* @__PURE__ */ e(_, { label: "In flight", value: String(t.stats.in_flight), accent: !0 }),
          /* @__PURE__ */ e(_, { label: "Stuck (idle > 1h)", value: String(t.stats.stuck ?? 0) }),
          /* @__PURE__ */ e(_, { label: "Ready to merge", value: String(t.stats.ready) }),
          /* @__PURE__ */ e(_, { label: "Shipped", value: String(t.stats.shipped) }),
          /* @__PURE__ */ e(_, { label: "Median agent time", value: t.stats.median_cycle_s != null ? C(t.stats.median_cycle_s * 1e3) : "–" }),
          /* @__PURE__ */ e(_, { label: "Median merge wait", value: t.stats.median_merge_wait_s != null ? C(t.stats.median_merge_wait_s * 1e3) : "–" }),
          /* @__PURE__ */ e(_, { label: "Review rounds / PR", value: t.stats.avg_rounds != null ? String(t.stats.avg_rounds) : "–" }),
          /* @__PURE__ */ e(_, { label: `Gate pass (${t.stats.gate_results ?? 0})`, value: t.stats.pass_rate != null ? `${t.stats.pass_rate}%` : "–" }),
          /* @__PURE__ */ e(_, { label: "Run success (7d)", value: t.stats.run_success_rate != null ? `${t.stats.run_success_rate}%` : "–" }),
          /* @__PURE__ */ e(_, { label: "Credits (7d)", value: t.stats.credits_week.toFixed(1) }),
          /* @__PURE__ */ e(_, { label: "Lessons", value: ((c = t.stats.learner) == null ? void 0 : c.lessons) != null ? String(t.stats.learner.lessons) : "–" })
        ] }),
        /* @__PURE__ */ r("div", { className: "sf-row", style: { justifyContent: "space-between", flexWrap: "wrap" }, children: [
          /* @__PURE__ */ e(Ne, { value: b, onChange: v, items: [["board", "Board"], ["runs", "Agent runs"], ["agents", "Agents"], ["costs", "Costs"], ["evals", "Evals"], ["infra", "Infrastructure"]] }),
          /* @__PURE__ */ r("div", { className: "sf-row", style: { marginBottom: 16 }, children: [
            /* @__PURE__ */ e("span", { className: "sf-row", style: { fontSize: 12, color: "var(--muted)" }, children: t.stats.live_runs > 0 ? /* @__PURE__ */ r(S, { children: [
              /* @__PURE__ */ e(re, { size: 13, className: "sf-pulse", style: { color: "var(--accent)" } }),
              " live"
            ] }) : /* @__PURE__ */ r(S, { children: [
              /* @__PURE__ */ e(fe, { size: 13 }),
              " polling"
            ] }) }),
            /* @__PURE__ */ r("button", { className: "sf-btn", onClick: i, children: [
              /* @__PURE__ */ e(ge, { size: 13 }),
              " Refresh"
            ] })
          ] })
        ] }),
        b === "board" && /* @__PURE__ */ e($e, { state: t, onOpen: (f) => $(f.issue), showAll: s, onToggleAll: u }),
        b === "runs" && /* @__PURE__ */ e(Ce, { runs: t.runs, onWatch: o }),
        b === "agents" && /* @__PURE__ */ e(Me, { state: t }),
        b === "costs" && /* @__PURE__ */ e(Ae, { costs: t.costs, onOpen: g }),
        b === "evals" && /* @__PURE__ */ e(Be, { state: t, api: m }),
        b === "infra" && /* @__PURE__ */ e(Ee, { infra: t.infra })
      ] })
    ] }),
    k && !p && /* @__PURE__ */ e(Se, { it: k, runs: t.runs, onClose: () => $(null), onWatch: o }),
    N && /* @__PURE__ */ e(Re, { run: N, api: m, onClose: () => o(null) })
  ] });
}
export {
  De as default
};
