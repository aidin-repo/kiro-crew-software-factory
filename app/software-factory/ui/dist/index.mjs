import { jsxs as r, jsx as e, Fragment as S } from "react/jsx-runtime";
import { useAppApi as ze } from "@kirocrew/app-sdk";
import { PageHeader as Re, StatCard as T, CardTitle as W, Card as j } from "@kirocrew/app-sdk/ui";
import { AlertTriangle as ce, Activity as ge, CircleDot as Te, RefreshCw as Me, Clock as ve, GitPullRequest as be, Zap as se, Eye as ye, ExternalLink as ee, CheckCircle2 as Ae, Bot as xe, Server as Pe, X as we } from "lucide-react";
import { useState as x, useEffect as H, useRef as Ee, useCallback as he, useMemo as de } from "react";
const B = "/apps/software-factory/api", A = (t) => {
  if (t == null) return "–";
  const s = Math.round(t / 1e3);
  if (s < 60) return `${s}s`;
  const a = Math.floor(s / 60);
  return a < 60 ? `${a}m ${s % 60}s` : `${Math.floor(a / 60)}h ${a % 60}m`;
}, q = (t) => {
  if (!t) return "–";
  const s = Math.max(0, Date.now() / 1e3 - t);
  return s < 60 ? `${Math.round(s)}s ago` : s < 3600 ? `${Math.round(s / 60)}m ago` : s < 86400 ? `${Math.round(s / 3600)}h ago` : `${Math.round(s / 86400)}d ago`;
}, K = (t) => t ? new Date(t * 1e3).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }) : "–", I = (t) => t.replace("delivery-", "").replace("github-", ""), je = {
  "delivery-planner": "var(--info)",
  "delivery-implementer": "var(--accent)",
  "delivery-reviewer": "var(--warn)",
  "delivery-scribe": "var(--ok)",
  "github-worker": "var(--muted-strong)",
  "pr-gate": "var(--text)"
}, O = (t) => je[t] ?? "var(--muted)", pe = {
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
}, ke = (t) => t === "completed" ? "var(--ok)" : t === "running" ? "var(--accent)" : "var(--danger)", Be = `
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
  const t = ze(), [s, a] = x(null), [p, l] = x(null), [n, f] = x(!0), [c, u] = x(!1), v = Ee(null), b = he(async (g = !1) => {
    try {
      const h = [g ? "refresh=1" : "", c ? "limit=0" : ""].filter(Boolean).join("&"), _ = await t.get(`${B}/state${h ? `?${h}` : ""}`);
      a(_), l(null);
    } catch (h) {
      l(h instanceof Error ? h.message : String(h));
    } finally {
      f(!1);
    }
  }, [t, c]);
  return H(() => {
    b();
    const g = () => {
      const h = ((s == null ? void 0 : s.stats.live_runs) ?? 0) > 0;
      v.current = window.setTimeout(async () => {
        await b(), g();
      }, h ? 5e3 : 15e3);
    };
    return g(), () => {
      v.current && window.clearTimeout(v.current);
    };
  }, [b]), { state: s, error: p, loading: n, reload: () => b(!0), api: t, showAll: c, setShowAll: u };
}
function R({ tone: t, children: s }) {
  return /* @__PURE__ */ e("span", { className: "sf-pill", style: { background: `color-mix(in srgb, ${t} 16%, transparent)`, color: t }, children: s });
}
function le({ o: t, live: s }) {
  const a = ke(t);
  return /* @__PURE__ */ r(R, { tone: a, children: [
    /* @__PURE__ */ e("span", { className: `sf-dot ${s ? "sf-pulse" : ""}`, style: { background: a, width: 7, height: 7 } }),
    t
  ] });
}
function We({ value: t, onChange: s, items: a }) {
  return /* @__PURE__ */ e("div", { className: "sf-tabs", role: "tablist", children: a.map(([p, l]) => /* @__PURE__ */ e("button", { role: "tab", "aria-selected": t === p, "data-on": t === p, className: "sf-tab", onClick: () => s(p), children: l }, p)) });
}
function ue({ title: t, sub: s, onClose: a, children: p, wide: l, actions: n }) {
  return H(() => {
    const f = (c) => {
      c.key === "Escape" && a();
    };
    return window.addEventListener("keydown", f), () => window.removeEventListener("keydown", f);
  }, [a]), /* @__PURE__ */ r(S, { children: [
    /* @__PURE__ */ e("div", { className: "sf-scrim", onClick: a }),
    /* @__PURE__ */ r("aside", { className: "sf-drawer", "data-wide": !!l, role: "dialog", "aria-modal": "true", children: [
      /* @__PURE__ */ r("div", { className: "sf-dhead", children: [
        /* @__PURE__ */ r("div", { style: { minWidth: 0, flex: 1 }, children: [
          /* @__PURE__ */ e("div", { style: { fontWeight: 600, fontSize: 15, color: "var(--text-strong)" }, children: t }),
          s && /* @__PURE__ */ e("div", { style: { fontSize: 12, color: "var(--muted)", marginTop: 3 }, children: s })
        ] }),
        n,
        /* @__PURE__ */ e("button", { className: "sf-x", onClick: a, "aria-label": "Close", style: { marginLeft: 4 }, children: /* @__PURE__ */ e(we, { size: 16 }) })
      ] }),
      /* @__PURE__ */ e("div", { className: "sf-dbody", children: p })
    ] })
  ] });
}
function Le({ it: t, onOpen: s }) {
  var p;
  const a = !!t.live_agent;
  return /* @__PURE__ */ r("div", { className: "sf-card", "data-live": a, onClick: s, role: "button", tabIndex: 0, onKeyDown: (l) => l.key === "Enter" && s(), children: [
    /* @__PURE__ */ r("div", { className: "sf-row", style: { justifyContent: "space-between", marginBottom: 4 }, children: [
      /* @__PURE__ */ r("span", { className: "sf-mono", style: { color: "var(--muted)" }, children: [
        "#",
        t.issue
      ] }),
      a && /* @__PURE__ */ r(R, { tone: "var(--accent)", children: [
        /* @__PURE__ */ e("span", { className: "sf-dot sf-pulse", style: { background: "var(--accent)", width: 7, height: 7 } }),
        I(t.live_agent)
      ] }),
      !a && t.stuck && /* @__PURE__ */ e(R, { tone: "var(--danger)", children: "stuck" }),
      !a && ((p = t.pr) == null ? void 0 : p.checks) && /* @__PURE__ */ e("span", { className: "sf-dot", title: `CI ${t.pr.checks}`, style: { background: t.pr.checks === "passing" ? "var(--ok)" : t.pr.checks === "failing" ? "var(--danger)" : "var(--warn)" } })
    ] }),
    /* @__PURE__ */ e("div", { className: "sf-cardtitle", children: t.title }),
    /* @__PURE__ */ r("div", { className: "sf-meta", children: [
      /* @__PURE__ */ r("span", { title: "Last activity", children: [
        /* @__PURE__ */ e(ve, { size: 11, style: { verticalAlign: -1 } }),
        " ",
        q(t.last_activity ?? t.stage_since)
      ] }),
      t.pr && /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e(be, { size: 11, style: { verticalAlign: -1 } }),
        " PR ",
        t.pr.number
      ] }),
      t.rounds > 1 && /* @__PURE__ */ r("span", { children: [
        t.rounds,
        " rounds"
      ] }),
      t.credits > 0 && /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e(se, { size: 11, style: { verticalAlign: -1 } }),
        " ",
        t.credits.toFixed(1)
      ] })
    ] }),
    t.hops.length > 0 && /* @__PURE__ */ e("div", { className: "sf-hops", title: t.hops.map((l) => `${I(l.agent)} ${l.outcome} ${A(l.duration_ms)}`).join(`
`), children: t.hops.map((l) => /* @__PURE__ */ e("span", { className: `sf-hop ${l.live ? "sf-pulse" : ""}`, style: { background: O(l.agent), opacity: l.outcome === "completed" || l.live ? 0.9 : 0.35 } }, l.id)) })
  ] });
}
function Ie({ state: t, onOpen: s, showAll: a, onToggleAll: p }) {
  const l = /* @__PURE__ */ new Set(["planning", "needs-owner", "implementing", "review", "ready"]), n = t.stages.filter((c) => l.has(c.id) || t.board.some((u) => u.stage === c.id)), f = t.board_total - t.board.length;
  return /* @__PURE__ */ r(S, { children: [
    /* @__PURE__ */ r("div", { className: "sf-row", style: { justifyContent: "space-between", marginBottom: 10, fontSize: 12, color: "var(--muted)", flexWrap: "wrap", gap: 10 }, children: [
      /* @__PURE__ */ r("span", { children: [
        a ? `All ${t.board_total} items` : `${t.board.length} most recently active${f > 0 ? ` · ${f} older hidden` : ""}`,
        ", newest first in each column"
      ] }),
      /* @__PURE__ */ r("div", { className: "sf-views", role: "tablist", "aria-label": "Board scope", children: [
        /* @__PURE__ */ r("button", { role: "tab", "aria-selected": !a, "data-on": !a, onClick: () => p(!1), children: [
          "Recent ",
          t.board_limit || 20
        ] }),
        /* @__PURE__ */ e("button", { role: "tab", "aria-selected": a, "data-on": a, onClick: () => p(!0), children: "All" })
      ] })
    ] }),
    /* @__PURE__ */ r("div", { className: "sf-legend", "aria-label": "Legend", children: [
      /* @__PURE__ */ e("span", { className: "sf-legend-h", children: "Bars: one per agent hop, oldest left" }),
      ["delivery-planner", "delivery-implementer", "delivery-reviewer", "delivery-scribe", "github-worker"].map((c) => /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("i", { className: "sf-hop", style: { background: O(c), width: 18, minWidth: 18, display: "inline-block" } }),
        " ",
        I(c)
      ] }, c)),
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
        /* @__PURE__ */ e(ve, { size: 11, style: { verticalAlign: -1 } }),
        " last activity"
      ] }),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e(be, { size: 11, style: { verticalAlign: -1 } }),
        " PR"
      ] }),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e(se, { size: 11, style: { verticalAlign: -1 } }),
        " credits"
      ] })
    ] }),
    /* @__PURE__ */ e("div", { className: "sf-board", children: n.map((c) => {
      const u = t.board.filter((v) => v.stage === c.id);
      return /* @__PURE__ */ r("div", { className: "sf-col", children: [
        /* @__PURE__ */ r("div", { className: "sf-colhead", children: [
          /* @__PURE__ */ r("span", { className: "sf-row", children: [
            /* @__PURE__ */ e("span", { className: "sf-dot", style: { background: pe[c.id] } }),
            c.label
          ] }),
          /* @__PURE__ */ e("span", { className: "sf-count", children: u.length })
        ] }),
        u.map((v) => /* @__PURE__ */ e(Le, { it: v, onOpen: () => s(v) }, v.issue)),
        u.length === 0 && /* @__PURE__ */ e("div", { className: "sf-empty", style: { padding: 10 }, children: "empty" })
      ] }, c.id);
    }) })
  ] });
}
function Oe({ it: t, runs: s, onClose: a, onWatch: p }) {
  var n, f;
  const l = t.hops.map((c) => ({ hop: c, run: s.find((u) => u.id === c.id) }));
  return /* @__PURE__ */ r(ue, { onClose: a, title: /* @__PURE__ */ r("span", { children: [
    "#",
    t.issue,
    " ",
    t.title
  ] }), sub: /* @__PURE__ */ r("span", { className: "sf-row", children: [
    /* @__PURE__ */ e(R, { tone: pe[t.stage], children: t.stage }),
    /* @__PURE__ */ r("a", { className: "sf-link", href: t.url, target: "_blank", rel: "noreferrer", children: [
      "issue ",
      /* @__PURE__ */ e(ee, { size: 11 })
    ] }),
    t.pr && /* @__PURE__ */ r("a", { className: "sf-link", href: t.pr.url, target: "_blank", rel: "noreferrer", children: [
      "PR ",
      t.pr.number,
      " ",
      /* @__PURE__ */ e(ee, { size: 11 })
    ] }),
    t.docs_pr && /* @__PURE__ */ r("a", { className: "sf-link", href: t.docs_pr.url, target: "_blank", rel: "noreferrer", children: [
      "docs PR ",
      t.docs_pr.number,
      " ",
      /* @__PURE__ */ e(ee, { size: 11 })
    ] })
  ] }), children: [
    /* @__PURE__ */ r("dl", { className: "sf-kv", style: { marginTop: 0, marginBottom: 16 }, children: [
      /* @__PURE__ */ e("dt", { children: "Opened" }),
      /* @__PURE__ */ e("dd", { children: K(t.created_at) }),
      /* @__PURE__ */ e("dt", { children: "In stage since" }),
      /* @__PURE__ */ e("dd", { children: q(t.stage_since) }),
      /* @__PURE__ */ e("dt", { children: "Review rounds" }),
      /* @__PURE__ */ e("dd", { children: t.rounds }),
      /* @__PURE__ */ e("dt", { children: "Agent time" }),
      /* @__PURE__ */ e("dd", { children: t.agent_cycle_s != null ? A(t.agent_cycle_s * 1e3) : "–" }),
      /* @__PURE__ */ e("dt", { children: "Merge wait" }),
      /* @__PURE__ */ e("dd", { children: t.merge_wait_s != null ? A(t.merge_wait_s * 1e3) : "–" }),
      /* @__PURE__ */ e("dt", { children: "Ever parked" }),
      /* @__PURE__ */ e("dd", { children: t.parked_ever ? "yes" : "no" }),
      /* @__PURE__ */ e("dt", { children: "Credits" }),
      /* @__PURE__ */ e("dd", { children: t.credits.toFixed(2) }),
      /* @__PURE__ */ e("dt", { children: "CI" }),
      /* @__PURE__ */ e("dd", { children: ((n = t.pr) == null ? void 0 : n.checks) ?? "–" }),
      /* @__PURE__ */ e("dt", { children: "Labels" }),
      /* @__PURE__ */ e("dd", { style: { display: "flex", flexWrap: "wrap", gap: 4 }, children: [...t.labels, ...((f = t.pr) == null ? void 0 : f.labels) ?? []].filter((c) => c.startsWith("kiro-")).map((c) => /* @__PURE__ */ e("span", { className: "sf-chip", children: c }, c)) })
    ] }),
    /* @__PURE__ */ e(W, { children: "Hops" }),
    l.length === 0 && /* @__PURE__ */ e("div", { className: "sf-empty", children: "No agent run is linked to this issue on this gateway (it ran on another machine, or before its transcript was kept)." }),
    /* @__PURE__ */ e("div", { className: "sf-tl", children: l.map(({ hop: c, run: u }) => {
      var v, b, g;
      return /* @__PURE__ */ r("div", { className: "sf-tli", children: [
        /* @__PURE__ */ e("span", { className: `sf-dot ${c.live ? "sf-pulse" : ""}`, style: { background: O(c.agent) } }),
        /* @__PURE__ */ r("div", { className: "sf-row", style: { justifyContent: "space-between" }, children: [
          /* @__PURE__ */ r("div", { children: [
            /* @__PURE__ */ e("strong", { style: { color: "var(--text-strong)", fontSize: 13 }, children: I(c.agent) }),
            /* @__PURE__ */ e("span", { style: { color: "var(--muted)", fontSize: 12, marginLeft: 8 }, children: c.kind })
          ] }),
          /* @__PURE__ */ e(le, { o: c.outcome, live: c.live })
        ] }),
        /* @__PURE__ */ r("div", { className: "sf-meta", children: [
          /* @__PURE__ */ e("span", { children: K(c.started_at) }),
          /* @__PURE__ */ e("span", { children: A(c.duration_ms) }),
          c.credits != null && /* @__PURE__ */ r("span", { children: [
            /* @__PURE__ */ e(se, { size: 11, style: { verticalAlign: -1 } }),
            " ",
            c.credits.toFixed(2)
          ] }),
          ((v = u == null ? void 0 : u.session) == null ? void 0 : v.model) && /* @__PURE__ */ e("span", { children: u.session.model }),
          ((b = u == null ? void 0 : u.session) == null ? void 0 : b.tool_calls) != null && /* @__PURE__ */ r("span", { children: [
            u.session.tool_calls,
            " tool calls"
          ] }),
          (u == null ? void 0 : u.session_key) && /* @__PURE__ */ r("button", { className: "sf-btn", style: { padding: "2px 8px" }, onClick: () => p(u), children: [
            /* @__PURE__ */ e(ye, { size: 12 }),
            " ",
            c.live ? "watch live" : "steps"
          ] })
        ] }),
        ((g = u == null ? void 0 : u.session) == null ? void 0 : g.last_text) && /* @__PURE__ */ e("div", { className: "sf-text", style: { marginTop: 8, maxHeight: 90, overflow: "hidden" }, children: u.session.last_text })
      ] }, c.id);
    }) })
  ] });
}
function De({ runs: t, onWatch: s }) {
  return /* @__PURE__ */ r(j, { children: [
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
      /* @__PURE__ */ e("tbody", { children: t.map((a) => {
        var p, l, n, f, c, u;
        return /* @__PURE__ */ r("tr", { children: [
          /* @__PURE__ */ e("td", { title: K(a.started_at), children: q(a.started_at) }),
          /* @__PURE__ */ e("td", { children: /* @__PURE__ */ r("span", { className: "sf-row", children: [
            /* @__PURE__ */ e("span", { className: "sf-dot", style: { background: O(a.agent) } }),
            I(a.agent)
          ] }) }),
          /* @__PURE__ */ e("td", { className: "sf-mono", children: a.kind }),
          /* @__PURE__ */ r("td", { children: [
            (p = a.session) != null && p.issue ? `#${a.session.issue}` : "",
            (l = a.session) != null && l.pr ? ` PR ${a.session.pr}` : ""
          ] }),
          /* @__PURE__ */ e("td", { children: /* @__PURE__ */ e(le, { o: a.outcome, live: a.live }) }),
          /* @__PURE__ */ e("td", { children: A(a.duration_ms) }),
          /* @__PURE__ */ e("td", { className: "sf-mono", children: ((n = a.session) == null ? void 0 : n.model) ?? "–" }),
          /* @__PURE__ */ e("td", { children: ((f = a.session) == null ? void 0 : f.tool_calls) ?? "–" }),
          /* @__PURE__ */ e("td", { children: (c = a.session) != null && c.credits ? a.session.credits.toFixed(2) : "–" }),
          /* @__PURE__ */ e("td", { children: a.session_key && ((u = a.session) == null ? void 0 : u.found) && /* @__PURE__ */ r("button", { className: "sf-btn", onClick: () => s(a), children: [
            /* @__PURE__ */ e(ye, { size: 12 }),
            " ",
            a.live ? "watch" : "steps"
          ] }) })
        ] }, a.id);
      }) })
    ] }),
    t.length === 0 && /* @__PURE__ */ e("div", { className: "sf-empty", children: "No webhook runs recorded for this repository on this gateway." })
  ] });
}
const V = (t) => t < 1e3 ? `${Math.round(t)}ms` : t < 6e4 ? `${(t / 1e3).toFixed(t < 1e4 ? 2 : 1)}s` : `${Math.floor(t / 6e4)}m ${Math.round(t % 6e4 / 1e3)}s`, me = (t) => {
  if (t.status === "error" || t.status === "denied") return "var(--danger)";
  if (t.kind === "run") return "var(--text)";
  if (t.kind === "turn") return "var(--muted-strong)";
  if (t.kind === "model") return "var(--info)";
  const s = t.meta.kind || "";
  return s === "read" || s === "read_files" || s === "search" ? "var(--muted)" : s === "edit" || s === "write" ? "var(--warn)" : "var(--accent)";
}, ne = (t) => t.kind === "tool" ? t.meta.title && t.meta.title !== t.name ? t.meta.title : t.name : t.kind === "model" ? `model · ${t.output ? "said" : "thought"}` : t.name;
function qe({ spans: t, live: s }) {
  const [a, p] = x(/* @__PURE__ */ new Set()), [l, n] = x(null), [f, c] = x(""), u = t[0], v = u.start, b = Math.max(1e-3, u.end - u.start), g = de(() => {
    const o = /* @__PURE__ */ new Map();
    for (const y of t) {
      const C = o.get(y.parent) ?? [];
      C.push(y), o.set(y.parent, C);
    }
    return o;
  }, [t]), h = de(() => {
    const o = [], y = f.trim().toLowerCase(), C = (w) => !y || `${ne(w)} ${w.input} ${w.name}`.toLowerCase().includes(y), M = (w, L) => {
      var E;
      for (const d of g.get(w) ?? []) {
        const N = ((E = g.get(d.id)) == null ? void 0 : E.length) ?? 0;
        (C(d) || d.kind !== "tool" && d.kind !== "model") && o.push({ sp: d, depth: L, kids: N }), a.has(d.id) || M(d.id, L + 1);
      }
    };
    return M(null, 0), o;
  }, [g, a, f]), _ = (o) => p((y) => {
    const C = new Set(y);
    return C.has(o) ? C.delete(o) : C.add(o), C;
  }), k = t.filter((o) => o.kind === "tool").reduce((o, y) => o + (y.end - y.start) * 1e3, 0), $ = t.filter((o) => o.kind === "model").reduce((o, y) => o + (y.end - y.start) * 1e3, 0), z = t.filter((o) => o.status === "error" || o.status === "denied").length, m = t.find((o) => o.id === l) ?? null;
  return /* @__PURE__ */ r("div", { children: [
    /* @__PURE__ */ r("div", { className: "sf-tr-sum", children: [
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("b", { children: t.length }),
        "spans"
      ] }),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("b", { children: V(b * 1e3) }),
        "duration"
      ] }),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("b", { children: u.meta.tools ?? 0 }),
        "tool calls · ",
        V(k),
        " (",
        Math.round(100 * k / (b * 1e3)),
        "%)"
      ] }),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("b", { children: u.meta.model_spans ?? 0 }),
        "model spans · ",
        V($),
        " (",
        Math.round(100 * $ / (b * 1e3)),
        "%)"
      ] }),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("b", { children: (u.meta.credits ?? 0).toFixed(2) }),
        "credits"
      ] }),
      z > 0 && /* @__PURE__ */ r("span", { style: { color: "var(--danger)" }, children: [
        /* @__PURE__ */ e("b", { style: { color: "var(--danger)" }, children: z }),
        "refused or failed"
      ] }),
      s && /* @__PURE__ */ e("span", { style: { color: "var(--accent)" }, children: "live" })
    ] }),
    /* @__PURE__ */ r("div", { className: "sf-tr-tools", children: [
      /* @__PURE__ */ e("input", { value: f, onChange: (o) => c(o.target.value), placeholder: "Filter spans by name, command or path…", "aria-label": "Filter spans" }),
      /* @__PURE__ */ e("button", { className: "sf-btn", onClick: () => p(/* @__PURE__ */ new Set()), children: "Expand all" }),
      /* @__PURE__ */ e("button", { className: "sf-btn", onClick: () => p(new Set(t.filter((o) => o.kind === "turn").map((o) => o.id))), children: "Turns only" })
    ] }),
    /* @__PURE__ */ r("div", { className: "sf-tr", role: "tree", children: [
      /* @__PURE__ */ r("div", { className: "sf-tr-head", children: [
        /* @__PURE__ */ e("div", { children: "Span" }),
        /* @__PURE__ */ e("div", { className: "sf-tr-axis", children: [0, 0.25, 0.5, 0.75, 1].map((o) => /* @__PURE__ */ e("span", { style: { left: `calc(${o * 100}% - ${o === 1 ? 24 : o === 0 ? -6 : 0}px)` }, children: V(o * b * 1e3) }, o)) })
      ] }),
      h.map(({ sp: o, depth: y, kids: C }) => {
        const M = (o.start - v) / b * 100, w = Math.max(0.3, (o.end - o.start) / b * 100), L = me(o);
        return /* @__PURE__ */ r("div", { className: "sf-tr-row", role: "treeitem", "aria-selected": l === o.id, "data-sel": l === o.id, onClick: () => n(o.id === l ? null : o.id), children: [
          /* @__PURE__ */ r("div", { style: { paddingLeft: 10 + y * 16 }, children: [
            /* @__PURE__ */ e("span", { className: "sf-caret", onClick: (E) => {
              E.stopPropagation(), C && _(o.id);
            }, "aria-hidden": "true", children: C ? a.has(o.id) ? "▸" : "▾" : "" }),
            /* @__PURE__ */ e("span", { className: "sf-dot", style: { background: L, width: 8, height: 8, flex: "none" } }),
            /* @__PURE__ */ e("span", { className: "sf-tr-name", title: ne(o), children: ne(o) }),
            o.kind === "tool" && o.input && /* @__PURE__ */ e("span", { className: "sf-tr-sub", title: o.input, children: o.input }),
            o.kind === "turn" && o.meta.credits != null && /* @__PURE__ */ r("span", { className: "sf-chip", children: [
              o.meta.credits.toFixed(2),
              " cr"
            ] })
          ] }),
          /* @__PURE__ */ r("div", { children: [
            /* @__PURE__ */ e("div", { className: "sf-tr-track", children: /* @__PURE__ */ e("span", { className: "sf-tr-bar", "data-status": o.status, style: { left: `${M}%`, width: `${w}%`, background: L } }) }),
            /* @__PURE__ */ e("span", { className: "sf-tr-dur", children: V((o.end - o.start) * 1e3) })
          ] })
        ] }, o.id);
      })
    ] }),
    m && /* @__PURE__ */ r("div", { className: "sf-tr-detail", children: [
      /* @__PURE__ */ r("div", { className: "sf-row", style: { marginBottom: 6 }, children: [
        /* @__PURE__ */ e("span", { className: "sf-dot", style: { background: me(m), width: 9, height: 9 } }),
        /* @__PURE__ */ e("b", { style: { color: "var(--text-strong)" }, children: ne(m) }),
        /* @__PURE__ */ e(R, { tone: m.status === "ok" ? "var(--ok)" : m.status === "running" ? "var(--accent)" : m.status === "warn" ? "var(--warn)" : "var(--danger)", children: m.status }),
        /* @__PURE__ */ r("span", { style: { color: "var(--muted)", fontSize: 12 }, children: [
          m.kind,
          m.meta.tool ? ` · ${m.meta.tool}` : "",
          m.meta.kind ? ` · ${m.meta.kind}` : ""
        ] })
      ] }),
      /* @__PURE__ */ r("div", { className: "sf-tr-kv", children: [
        /* @__PURE__ */ r("span", { children: [
          "start ",
          /* @__PURE__ */ r("b", { children: [
            "+",
            V((m.start - v) * 1e3)
          ] })
        ] }),
        /* @__PURE__ */ r("span", { children: [
          "duration ",
          /* @__PURE__ */ e("b", { children: V((m.end - m.start) * 1e3) })
        ] }),
        m.meta.approval_ms != null && /* @__PURE__ */ r("span", { children: [
          "approval wait ",
          /* @__PURE__ */ e("b", { children: V(m.meta.approval_ms) })
        ] }),
        m.meta.credits != null && m.kind !== "run" && /* @__PURE__ */ r("span", { children: [
          "credits ",
          /* @__PURE__ */ e("b", { children: m.meta.credits.toFixed(3) })
        ] }),
        m.meta.model_calls != null && /* @__PURE__ */ r("span", { children: [
          "model calls ",
          /* @__PURE__ */ e("b", { children: m.meta.model_calls })
        ] }),
        m.meta.context_pct != null && /* @__PURE__ */ r("span", { children: [
          "context used ",
          /* @__PURE__ */ r("b", { children: [
            m.meta.context_pct.toFixed(1),
            "%"
          ] })
        ] }),
        m.meta.model && /* @__PURE__ */ r("span", { children: [
          "model ",
          /* @__PURE__ */ e("b", { children: m.meta.model })
        ] })
      ] }),
      m.input && /* @__PURE__ */ r(S, { children: [
        /* @__PURE__ */ e("div", { className: "sf-label", children: m.kind === "turn" ? "prompt" : "input" }),
        /* @__PURE__ */ e("pre", { className: "sf-pre", children: m.input })
      ] }),
      m.output && /* @__PURE__ */ r(S, { children: [
        /* @__PURE__ */ e("div", { className: "sf-label", children: m.kind === "turn" ? "stop reason" : "output" }),
        /* @__PURE__ */ e("pre", { className: "sf-pre", children: m.output })
      ] }),
      !m.input && !m.output && /* @__PURE__ */ e("div", { className: "sf-empty", style: { padding: 8 }, children: "No input or output recorded for this span." })
    ] })
  ] });
}
function He({ run: t, api: s, onClose: a }) {
  var _;
  const [p, l] = x("steps"), [n, f] = x(null), [c, u] = x(null), [v, b] = x(null);
  H(() => {
    let k = !0;
    const $ = async () => {
      try {
        if (p === "steps") {
          const m = await s.get(`${B}/runs/${encodeURIComponent(t.id)}/steps`);
          if (!k) return;
          m.error ? b(m.error) : (f(m.steps), b(null));
        } else {
          const m = await s.get(`${B}/runs/${encodeURIComponent(t.id)}/trace`);
          if (!k) return;
          m.error ? b(m.error) : (u(m.found ? m.spans : []), b(null));
        }
      } catch (m) {
        k && b(String(m));
      }
    };
    $();
    const z = t.live ? window.setInterval($, 4e3) : null;
    return () => {
      k = !1, z && window.clearInterval(z);
    };
  }, [s, t.id, t.live, p]);
  const g = t.session, h = /* @__PURE__ */ e("div", { className: "sf-views", role: "tablist", "aria-label": "Transcript view", children: ["steps", "trace", "json"].map((k) => /* @__PURE__ */ e("button", { role: "tab", "aria-selected": p === k, "data-on": p === k, onClick: () => l(k), children: k === "steps" ? "Steps" : k === "trace" ? "Trace" : "JSON" }, k)) });
  return /* @__PURE__ */ r(
    ue,
    {
      onClose: a,
      wide: p !== "steps",
      actions: h,
      title: /* @__PURE__ */ r("span", { className: "sf-row", children: [
        /* @__PURE__ */ e(xe, { size: 16, style: { color: O(t.agent) } }),
        I(t.agent),
        " ",
        /* @__PURE__ */ e("span", { style: { color: "var(--muted)", fontWeight: 400 }, children: t.kind }),
        " ",
        /* @__PURE__ */ e(le, { o: t.outcome, live: t.live })
      ] }),
      sub: /* @__PURE__ */ r("span", { children: [
        (g == null ? void 0 : g.title) ?? "",
        " · ",
        (g == null ? void 0 : g.model) ?? "",
        " ",
        g != null && g.effort ? `(${g.effort})` : "",
        " · ",
        A(t.duration_ms),
        " · ",
        (g == null ? void 0 : g.tool_calls) ?? 0,
        " tool calls · ",
        ((_ = g == null ? void 0 : g.credits) == null ? void 0 : _.toFixed(2)) ?? "0",
        " credits",
        g != null && g.issue ? ` · #${g.issue}` : "",
        g != null && g.pr ? ` · PR ${g.pr}` : ""
      ] }),
      children: [
        t.detail && /* @__PURE__ */ r("div", { className: "sf-warnbox", children: [
          /* @__PURE__ */ e(ce, { size: 13, style: { verticalAlign: -2 } }),
          " ",
          t.detail
        ] }),
        v && /* @__PURE__ */ e("div", { className: "sf-empty", children: v }),
        p !== "steps" && !c && !v && /* @__PURE__ */ e("div", { className: "sf-empty", children: "Building trace…" }),
        p !== "steps" && c && c.length === 0 && /* @__PURE__ */ e("div", { className: "sf-empty", children: "Transcript not available on this gateway (the run happened on another machine)." }),
        p === "trace" && c && c.length > 0 && /* @__PURE__ */ e(qe, { spans: c, live: t.live }),
        p === "json" && c && c.length > 0 && /* @__PURE__ */ e("pre", { className: "sf-pre", style: { maxHeight: "none" }, children: JSON.stringify(c, null, 2) }),
        p === "steps" && !n && !v && /* @__PURE__ */ e("div", { className: "sf-empty", children: "Loading transcript…" }),
        p === "steps" && n && n.length === 0 && /* @__PURE__ */ e("div", { className: "sf-empty", children: "Transcript not available on this gateway (the run happened on another machine)." }),
        p === "steps" && (n == null ? void 0 : n.map((k, $) => k.kind === "tool" ? /* @__PURE__ */ r("div", { className: "sf-step", children: [
          /* @__PURE__ */ e("span", { className: "sf-dot", style: { marginTop: 5, background: k.ok === !1 ? "var(--danger)" : k.ok ? "var(--ok)" : "var(--muted)" } }),
          /* @__PURE__ */ r("div", { style: { minWidth: 0, flex: 1 }, children: [
            /* @__PURE__ */ r("div", { style: { color: "var(--text-strong)" }, children: [
              k.title,
              " ",
              /* @__PURE__ */ e("span", { style: { color: "var(--muted)", fontSize: 11 }, children: k.tool })
            ] }),
            k.detail && /* @__PURE__ */ e("div", { className: "sf-mono", children: k.detail })
          ] }),
          /* @__PURE__ */ e("span", { style: { color: "var(--muted)", fontSize: 11, whiteSpace: "nowrap" }, children: k.t ? new Date(k.t).toLocaleTimeString() : "" })
        ] }, $) : k.kind === "text" ? /* @__PURE__ */ r("div", { className: "sf-step", children: [
          /* @__PURE__ */ e("span", { className: "sf-dot", style: { marginTop: 5, background: O(t.agent) } }),
          /* @__PURE__ */ e("div", { className: "sf-text", style: { flex: 1 }, children: k.text })
        ] }, $) : /* @__PURE__ */ r("div", { className: "sf-step", style: { color: "var(--muted)" }, children: [
          /* @__PURE__ */ e(Ae, { size: 14 }),
          " turn ended (",
          k.reason,
          ")"
        ] }, $)))
      ]
    }
  );
}
function Ue({ state: t }) {
  const s = Math.max(1, ...t.agents.map((n) => n.avg_duration_ms ?? 0)), a = de(() => {
    var u;
    const n = [], f = /* @__PURE__ */ new Date();
    f.setHours(0, 0, 0, 0);
    for (let v = 13; v >= 0; v--) {
      const b = new Date(f);
      b.setDate(f.getDate() - v), n.push({ day: b.toLocaleDateString([], { weekday: "short" }), completed: 0, failed: 0, credits: 0 });
    }
    const c = f.getTime() / 1e3 - 13 * 86400;
    for (const v of t.runs) {
      if (!v.started_at || v.started_at < c) continue;
      const b = Math.min(13, Math.floor((v.started_at - c) / 86400));
      v.outcome === "completed" ? n[b].completed++ : v.outcome !== "running" && n[b].failed++, n[b].credits += ((u = v.session) == null ? void 0 : u.credits) ?? 0;
    }
    return n;
  }, [t.runs]), p = Math.max(1, ...a.map((n) => n.completed + n.failed)), l = Math.max(1, ...a.map((n) => n.credits));
  return /* @__PURE__ */ r(S, { children: [
    /* @__PURE__ */ e("div", { className: "sf-grid", style: { marginBottom: 16 }, children: t.agents.map((n) => /* @__PURE__ */ r("div", { className: "sf-agent", style: { "--sf-c": O(n.id) }, children: [
      /* @__PURE__ */ r("div", { className: "sf-row", style: { justifyContent: "space-between" }, children: [
        /* @__PURE__ */ r("div", { className: "sf-row", children: [
          /* @__PURE__ */ e(xe, { size: 16, style: { color: O(n.id) } }),
          /* @__PURE__ */ e("strong", { style: { color: "var(--text-strong)" }, children: n.label })
        ] }),
        n.live > 0 ? /* @__PURE__ */ r(R, { tone: "var(--accent)", children: [
          /* @__PURE__ */ e("span", { className: "sf-dot sf-pulse", style: { background: "var(--accent)", width: 7, height: 7 } }),
          "running"
        ] }) : n.installed ? /* @__PURE__ */ e(R, { tone: "var(--ok)", children: "template installed" }) : /* @__PURE__ */ e(R, { tone: "var(--danger)", children: "template missing" })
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
          A(n.avg_duration_ms),
          " / ",
          A(n.p90_duration_ms)
        ] }),
        /* @__PURE__ */ e("dt", { children: "Avg credits" }),
        /* @__PURE__ */ e("dd", { children: n.avg_credits ?? "–" }),
        /* @__PURE__ */ e("dt", { children: "Model" }),
        /* @__PURE__ */ e("dd", { className: "sf-mono", children: n.model ?? "–" }),
        /* @__PURE__ */ e("dt", { children: "Last run" }),
        /* @__PURE__ */ r("dd", { children: [
          q(n.last_run_at),
          " ",
          n.last_outcome && /* @__PURE__ */ r("span", { style: { color: ke(n.last_outcome) }, children: [
            "· ",
            n.last_outcome
          ] })
        ] })
      ] }),
      /* @__PURE__ */ e("div", { className: "sf-bar", title: "Average duration relative to the slowest agent", children: /* @__PURE__ */ e("i", { style: { width: `${Math.round(100 * (n.avg_duration_ms ?? 0) / s)}%` } }) })
    ] }, n.id)) }),
    /* @__PURE__ */ r("div", { className: "sf-grid", children: [
      /* @__PURE__ */ r(j, { children: [
        /* @__PURE__ */ e(W, { children: "Runs per day (14d)" }),
        /* @__PURE__ */ e("div", { className: "sf-spark", style: { "--sf-c": "var(--accent)" }, children: a.map((n, f) => /* @__PURE__ */ e("i", { title: `${n.day}: ${n.completed} ok, ${n.failed} failed`, style: { height: `${Math.round(100 * (n.completed + n.failed) / p)}%`, background: n.failed ? `linear-gradient(to top, var(--danger) ${Math.round(100 * n.failed / Math.max(1, n.completed + n.failed))}%, var(--accent) 0)` : void 0 } }, f)) }),
        /* @__PURE__ */ r("div", { className: "sf-meta", style: { justifyContent: "space-between" }, children: [
          /* @__PURE__ */ e("span", { children: a[0].day }),
          /* @__PURE__ */ e("span", { children: "today" })
        ] })
      ] }),
      /* @__PURE__ */ r(j, { children: [
        /* @__PURE__ */ e(W, { children: "Credits per day (14d)" }),
        /* @__PURE__ */ e("div", { className: "sf-spark", style: { "--sf-c": "var(--warn)" }, children: a.map((n, f) => /* @__PURE__ */ e("i", { title: `${n.day}: ${n.credits.toFixed(1)} credits`, style: { height: `${Math.round(100 * n.credits / l)}%` } }, f)) }),
        /* @__PURE__ */ r("div", { className: "sf-meta", style: { justifyContent: "space-between" }, children: [
          /* @__PURE__ */ e("span", { children: a[0].day }),
          /* @__PURE__ */ e("span", { children: "today" })
        ] })
      ] })
    ] })
  ] });
}
const F = (t, s = 1) => t == null ? "–" : t.toFixed(s), Ge = (t) => t == null ? "–" : t.toLocaleString(), Ne = ["delivery-planner", "delivery-implementer", "delivery-reviewer", "delivery-scribe", "github-worker"];
function fe({ parts: t, total: s, height: a = 8 }) {
  const p = Math.max(s, 1e-4);
  return /* @__PURE__ */ e(
    "div",
    {
      style: { display: "flex", height: a, borderRadius: a / 2, overflow: "hidden", background: "var(--bg-elevated)", width: "100%" },
      title: Object.entries(t).map(([l, n]) => `${I(l)} ${n.toFixed(2)}`).join(" · "),
      children: Ne.filter((l) => t[l]).map((l) => /* @__PURE__ */ e("span", { style: { width: `${100 * t[l] / p}%`, background: O(l) } }, l))
    }
  );
}
function Ve({ costs: t, onOpen: s }) {
  var v, b, g;
  const a = t.totals, p = Math.max(1e-4, ...t.per_day.map((h) => h.credits)), l = Math.max(1e-4, ...t.per_issue.map((h) => h.credits)), [n, f] = x(!1), c = n ? t.per_issue : t.per_issue.slice(0, 10), u = t.per_agent.reduce((h, _) => h + _.credits, 0);
  return /* @__PURE__ */ r("div", { children: [
    /* @__PURE__ */ r("div", { className: "sf-stats", children: [
      /* @__PURE__ */ e(T, { label: "Credits, all runs", value: F(a.credits_total), accent: !0 }),
      /* @__PURE__ */ e(T, { label: "Credits, 7 days", value: F(a.credits_week) }),
      /* @__PURE__ */ e(T, { label: "Per hop (avg)", value: F(a.avg_per_hop, 2) }),
      /* @__PURE__ */ e(T, { label: "Per issue (avg)", value: F(a.avg_per_issue) }),
      /* @__PURE__ */ e(T, { label: "Per delivered issue (median)", value: F(a.median_per_delivered_issue) }),
      /* @__PURE__ */ e(T, { label: "Per shipped issue (avg)", value: F(a.avg_per_shipped_issue) })
    ] }),
    !t.tokens_recorded && /* @__PURE__ */ r("div", { className: "sf-legend", children: [
      /* @__PURE__ */ e("span", { className: "sf-legend-h", children: "Unit" }),
      /* @__PURE__ */ e("span", { children: "Credits are what kiro-cli records for a webhook run; token counts are not written on this surface. Model calls and context size stand in for them." })
    ] }),
    /* @__PURE__ */ r("div", { className: "sf-grid", style: { marginBottom: 16, gridTemplateColumns: "minmax(0,2fr) minmax(0,1fr)" }, children: [
      /* @__PURE__ */ r(j, { children: [
        /* @__PURE__ */ e(W, { children: "Credits per day, last 14 days" }),
        /* @__PURE__ */ e("div", { className: "sf-spark", style: { height: 120, marginTop: 10 }, children: t.per_day.map((h) => /* @__PURE__ */ r(
          "div",
          {
            title: `${h.day}: ${h.credits.toFixed(1)} credits, ${h.runs} runs
${Object.entries(h.by_agent).map(([_, k]) => `${I(_)} ${k.toFixed(1)}`).join(", ")}`,
            style: { flex: 1, display: "flex", flexDirection: "column", justifyContent: "flex-end", height: "100%", borderRadius: "2px 2px 0 0", overflow: "hidden" },
            children: [
              Ne.filter((_) => h.by_agent[_]).map((_) => /* @__PURE__ */ e("span", { style: { height: `${Math.round(100 * h.by_agent[_] / p)}%`, background: O(_), display: "block" } }, _)),
              h.credits === 0 && /* @__PURE__ */ e("span", { style: { height: 2, background: "var(--border)", display: "block" } })
            ]
          },
          h.day
        )) }),
        /* @__PURE__ */ r("div", { style: { display: "flex", justifyContent: "space-between", fontSize: 10.5, color: "var(--muted)", marginTop: 4 }, children: [
          /* @__PURE__ */ e("span", { children: (v = t.per_day[0]) == null ? void 0 : v.day.slice(5) }),
          /* @__PURE__ */ e("span", { children: (b = t.per_day[Math.floor(t.per_day.length / 2)]) == null ? void 0 : b.day.slice(5) }),
          /* @__PURE__ */ e("span", { children: (g = t.per_day[t.per_day.length - 1]) == null ? void 0 : g.day.slice(5) })
        ] })
      ] }),
      /* @__PURE__ */ r(j, { children: [
        /* @__PURE__ */ e(W, { children: "By agent" }),
        /* @__PURE__ */ e(fe, { parts: Object.fromEntries(t.per_agent.map((h) => [h.agent, h.credits])), total: u, height: 10 }),
        /* @__PURE__ */ r("table", { className: "sf-table", style: { marginTop: 10 }, children: [
          /* @__PURE__ */ e("thead", { children: /* @__PURE__ */ r("tr", { children: [
            /* @__PURE__ */ e("th", { children: "Agent" }),
            /* @__PURE__ */ e("th", { children: "Runs" }),
            /* @__PURE__ */ e("th", { children: "Credits" }),
            /* @__PURE__ */ e("th", { children: "Avg" }),
            /* @__PURE__ */ e("th", { children: "Cr/min" })
          ] }) }),
          /* @__PURE__ */ e("tbody", { children: t.per_agent.map((h) => /* @__PURE__ */ r("tr", { children: [
            /* @__PURE__ */ e("td", { children: /* @__PURE__ */ r("span", { className: "sf-row", children: [
              /* @__PURE__ */ e("span", { className: "sf-dot", style: { background: O(h.agent) } }),
              I(h.agent)
            ] }) }),
            /* @__PURE__ */ e("td", { children: h.runs }),
            /* @__PURE__ */ r("td", { children: [
              F(h.credits),
              " ",
              /* @__PURE__ */ r("span", { style: { color: "var(--muted)", fontSize: 11 }, children: [
                u ? Math.round(100 * h.credits / u) : 0,
                "%"
              ] })
            ] }),
            /* @__PURE__ */ e("td", { children: F(h.avg_credits, 2) }),
            /* @__PURE__ */ e("td", { children: F(h.credits_per_minute, 2) })
          ] }, h.agent)) })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ r(j, { children: [
      /* @__PURE__ */ r("div", { className: "sf-row", style: { justifyContent: "space-between" }, children: [
        /* @__PURE__ */ e(W, { children: "Most expensive issues" }),
        t.per_issue.length > 10 && /* @__PURE__ */ e("button", { className: "sf-btn", onClick: () => f((h) => !h), children: n ? "Top 10" : `All ${t.per_issue.length}` })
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
          c.map((h) => /* @__PURE__ */ r("tr", { style: { cursor: "pointer" }, onClick: () => s(h.issue), children: [
            /* @__PURE__ */ r("td", { children: [
              /* @__PURE__ */ r("span", { className: "sf-mono", style: { color: "var(--muted)" }, children: [
                "#",
                h.issue
              ] }),
              " ",
              h.title.length > 48 ? h.title.slice(0, 48) + "…" : h.title
            ] }),
            /* @__PURE__ */ e("td", { children: /* @__PURE__ */ r("div", { className: "sf-row", children: [
              /* @__PURE__ */ e("div", { className: "sf-bar", style: { flex: 1, marginTop: 0 }, children: /* @__PURE__ */ e("i", { style: { width: `${Math.round(100 * h.credits / l)}%`, background: "var(--accent)" } }) }),
              /* @__PURE__ */ e("b", { style: { minWidth: 44, textAlign: "right" }, children: F(h.credits) })
            ] }) }),
            /* @__PURE__ */ e("td", { children: h.hops }),
            /* @__PURE__ */ e("td", { children: h.rounds }),
            /* @__PURE__ */ e("td", { children: /* @__PURE__ */ e(R, { tone: pe[h.stage] ?? "var(--muted)", children: h.stage }) }),
            /* @__PURE__ */ e("td", { style: { minWidth: 140 }, children: /* @__PURE__ */ e(fe, { parts: h.by_agent, total: h.credits }) })
          ] }, h.issue)),
          c.length === 0 && /* @__PURE__ */ e("tr", { children: /* @__PURE__ */ e("td", { colSpan: 6, className: "sf-empty", children: "No issue on this board has an agent run recorded on this gateway." }) })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ r(j, { children: [
      /* @__PURE__ */ e(W, { children: "By model" }),
      /* @__PURE__ */ r("table", { className: "sf-table", style: { marginTop: 8 }, children: [
        /* @__PURE__ */ e("thead", { children: /* @__PURE__ */ r("tr", { children: [
          /* @__PURE__ */ e("th", { children: "Model" }),
          /* @__PURE__ */ e("th", { children: "Runs" }),
          /* @__PURE__ */ e("th", { children: "Credits" }),
          /* @__PURE__ */ e("th", { children: "Avg per run" }),
          /* @__PURE__ */ e("th", { children: "Model calls" }),
          /* @__PURE__ */ e("th", { children: "Avg context" })
        ] }) }),
        /* @__PURE__ */ e("tbody", { children: t.per_model.map((h) => /* @__PURE__ */ r("tr", { children: [
          /* @__PURE__ */ e("td", { className: "sf-mono", children: h.model }),
          /* @__PURE__ */ e("td", { children: h.runs }),
          /* @__PURE__ */ e("td", { children: F(h.credits) }),
          /* @__PURE__ */ e("td", { children: F(h.avg_credits, 2) }),
          /* @__PURE__ */ e("td", { children: Ge(h.model_calls) }),
          /* @__PURE__ */ e("td", { children: h.avg_context_chars != null ? `${Math.round(h.avg_context_chars / 1e3)}k chars` : "–" })
        ] }, h.model)) })
      ] }),
      t.per_model.length === 1 && t.per_model[0].model === "auto" && /* @__PURE__ */ r("div", { style: { fontSize: 12, color: "var(--muted)", marginTop: 8 }, children: [
        "Every template runs on ",
        /* @__PURE__ */ e("code", { children: "auto" }),
        ", so there is one row. Pin a model in a template (doc 08) and it appears here on its own."
      ] })
    ] })
  ] });
}
function J({ ok: t, unknown: s }) {
  return /* @__PURE__ */ e("span", { className: "sf-dot", style: { background: s ? "var(--muted)" : t ? "var(--ok)" : "var(--danger)", width: 10, height: 10 } });
}
function Qe({ infra: t }) {
  return /* @__PURE__ */ r("div", { className: "sf-grid", children: [
    /* @__PURE__ */ r(j, { children: [
      /* @__PURE__ */ e(W, { children: "Health" }),
      /* @__PURE__ */ r("dl", { className: "sf-kv", style: { gridTemplateColumns: "auto 1fr" }, children: [
        /* @__PURE__ */ e("dt", { children: /* @__PURE__ */ e(J, { ok: t.runner_ok }) }),
        /* @__PURE__ */ r("dd", { children: [
          "Actions runner ",
          t.runner_ok ? "online" : "offline",
          t.runners.map((s) => ` · ${s.name}${s.busy ? " (busy)" : ""}`)
        ] }),
        /* @__PURE__ */ e("dt", { children: /* @__PURE__ */ e(J, { ok: !!t.webhooks_enabled, unknown: t.webhooks_enabled == null }) }),
        /* @__PURE__ */ r("dd", { children: [
          "Inbound webhooks ",
          t.webhooks_enabled == null ? "unknown (switch not readable here)" : t.webhooks_enabled ? "enabled" : "DISABLED"
        ] }),
        /* @__PURE__ */ e("dt", { children: /* @__PURE__ */ e(J, { ok: t.templates_ok }) }),
        /* @__PURE__ */ r("dd", { children: [
          "Agent templates ",
          Object.values(t.templates).filter(Boolean).length,
          "/",
          Object.keys(t.templates).length,
          " installed on this gateway"
        ] }),
        /* @__PURE__ */ e("dt", { children: /* @__PURE__ */ e(J, { ok: t.workflow_failures_recent === 0 }) }),
        /* @__PURE__ */ r("dd", { children: [
          t.workflow_failures_recent,
          " failed workflow runs in the last 30 · last event ",
          q(t.workflow_last_at)
        ] }),
        /* @__PURE__ */ e("dt", { children: /* @__PURE__ */ e(Pe, { size: 12 }) }),
        /* @__PURE__ */ r("dd", { children: [
          "Gateway host ",
          /* @__PURE__ */ e("span", { className: "sf-mono", children: t.gateway_host })
        ] })
      ] }),
      t.errors.length > 0 && /* @__PURE__ */ e("div", { className: "sf-warnbox", style: { marginTop: 12 }, children: t.errors.map((s, a) => /* @__PURE__ */ e("div", { children: s }, a)) })
    ] }),
    /* @__PURE__ */ r(j, { children: [
      /* @__PURE__ */ e(W, { children: "Webhook sources" }),
      !t.sources_readable && /* @__PURE__ */ e("div", { className: "sf-empty", children: "Source list not readable from the backend on this host. Check Settings → Webhooks." }),
      t.sources.map((s) => /* @__PURE__ */ r("div", { className: "sf-row", style: { padding: "6px 0", borderBottom: "1px solid var(--border)", fontSize: 12.5 }, children: [
        /* @__PURE__ */ e(J, { ok: s.enabled }),
        /* @__PURE__ */ e("span", { style: { flex: 1 }, children: s.label || s.id }),
        /* @__PURE__ */ e("span", { className: "sf-mono", style: { color: "var(--muted)" }, children: s.agent }),
        s.signed && /* @__PURE__ */ e("span", { className: "sf-chip", children: "signed" }),
        /* @__PURE__ */ e("span", { style: { color: "var(--muted)" }, children: q(s.last_used_at) })
      ] }, s.id))
    ] }),
    /* @__PURE__ */ r(j, { children: [
      /* @__PURE__ */ e(W, { children: "Templates" }),
      Object.entries(t.templates).map(([s, a]) => /* @__PURE__ */ r("div", { className: "sf-row", style: { padding: "6px 0", borderBottom: "1px solid var(--border)", fontSize: 12.5 }, children: [
        /* @__PURE__ */ e(J, { ok: a }),
        /* @__PURE__ */ r("span", { className: "sf-mono", children: [
          s,
          ".json"
        ] }),
        /* @__PURE__ */ e("span", { style: { marginLeft: "auto", color: "var(--muted)" }, children: a ? "~/.kiro/agents" : "run scripts/install-agent.sh" })
      ] }, s))
    ] }),
    /* @__PURE__ */ r(j, { children: [
      /* @__PURE__ */ e(W, { children: "Recent workflow runs" }),
      t.workflow_recent.map((s) => /* @__PURE__ */ r("div", { className: "sf-row", style: { padding: "6px 0", borderBottom: "1px solid var(--border)", fontSize: 12.5 }, children: [
        /* @__PURE__ */ e(J, { ok: s.conclusion === "success", unknown: !s.conclusion }),
        /* @__PURE__ */ e("a", { className: "sf-link", href: s.url, target: "_blank", rel: "noreferrer", style: { flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, children: s.title || s.name }),
        /* @__PURE__ */ e("span", { className: "sf-mono", style: { color: "var(--muted)" }, children: s.event }),
        /* @__PURE__ */ e("span", { style: { color: "var(--muted)" }, children: q(s.created_at) })
      ] }, s.id))
    ] })
  ] });
}
const Z = { pass: "var(--ok)", warn: "var(--warn)", fail: "var(--danger)", info: "var(--info)", "n/a": "var(--muted)", high: "var(--danger)", medium: "var(--warn)", low: "var(--info)" }, Y = (t) => t == null ? "var(--muted)" : t >= 80 ? "var(--ok)" : t >= 50 ? "var(--warn)" : "var(--danger)", te = (t) => t === "queued" || t === "collecting" || t === "judging", re = (t) => t instanceof Error ? t.message : String(t), ie = { background: "var(--bg-elevated)", color: "var(--text)", border: "1px solid var(--border)", borderRadius: 6, padding: "5px 8px", font: "inherit" }, ae = { background: "var(--card)", color: "var(--text)", border: "1px solid var(--border)", borderRadius: 6, padding: "5px 8px", font: "inherit" }, Je = ["", "low", "medium", "high", "xhigh", "max"], _e = (t) => t == null ? "–" : `${Math.round(t * 100)}%`;
function oe({ id: t, value: s, onChange: a, models: p, allowDefault: l }) {
  return /* @__PURE__ */ r("select", { id: t, value: s, onChange: (n) => a(n.target.value), style: ie, children: [
    l && /* @__PURE__ */ e("option", { value: "", children: "agent default" }),
    ((p == null ? void 0 : p.models) ?? ["claude-opus-5.5"]).map((n) => /* @__PURE__ */ r("option", { value: n, children: [
      n,
      n === (p == null ? void 0 : p.default) ? " (default)" : ""
    ] }, n))
  ] });
}
function $e({ id: t, value: s, onChange: a, models: p }) {
  return /* @__PURE__ */ e("select", { id: t, value: s, onChange: (l) => a(l.target.value), style: ie, children: ((p == null ? void 0 : p.efforts) ?? Je).map((l) => /* @__PURE__ */ e("option", { value: l, children: l || "default" }, l)) });
}
function Ye({ state: t, api: s }) {
  const [a, p] = x(null), [l, n] = x(null), [f, c] = x(""), [u, v] = x(""), [b, g] = x(""), [h, _] = x(null), [k, $] = x(null), [z, m] = x(null), [o, y] = x(!1), [C, M] = x(null), [w, L] = x("runs"), E = he(async () => {
    try {
      p(await s.get(`${B}/evals`));
    } catch (i) {
      $(re(i));
    }
  }, [s]);
  H(() => {
    (async () => {
      try {
        const i = await s.get(`${B}/evals/models`);
        n(i), v((P) => P || i.default), g((P) => P || i.models.find((G) => G !== i.default && G !== "auto") || "");
      } catch {
      }
    })();
  }, [s]);
  const d = !!(a != null && a.running) || ((a == null ? void 0 : a.queued.length) ?? 0) > 0;
  H(() => {
    E();
    const i = window.setInterval(() => void E(), d ? 4e3 : 2e4);
    return () => window.clearInterval(i);
  }, [E, d]);
  const N = h ?? (a == null ? void 0 : a.settings.effort) ?? "", D = t.board.filter((i) => i.pr).map((i) => i.pr).filter((i, P, G) => G.findIndex((Q) => Q.number === i.number) === P), X = async (i, P, G) => {
    y(!0), $(null), m(null);
    try {
      const Q = await s.post(`${B}${i}`, { repo: t.repo, ...P });
      Q.error ? $(String(Q.error)) : m(G(Q)), await E();
    } catch (Q) {
      $(re(Q));
    } finally {
      y(!1);
    }
  }, U = () => {
    const i = parseInt(f, 10);
    return i || $("Pick a pull request first"), i;
  }, Ce = async (i) => {
    try {
      await s.post(`${B}/evals/${encodeURIComponent(i)}/cancel`, {});
    } catch (P) {
      $(re(P));
    }
    await E();
  }, Se = (i) => i === "done" ? "var(--ok)" : te(i) ? "var(--accent)" : i === "collected" || i === "cancelled" ? "var(--warn)" : "var(--danger)";
  return /* @__PURE__ */ r(S, { children: [
    /* @__PURE__ */ e("div", { style: { marginBottom: 14 }, children: /* @__PURE__ */ r(j, { children: [
      /* @__PURE__ */ e(W, { children: "Evaluate a delivery PR end to end" }),
      /* @__PURE__ */ e("div", { style: { fontSize: 12.5, color: "var(--muted)", margin: "4px 0 10px" }, children: "A script joins every agent run with the GitHub record and checks the facts. Then a read-only evaluator scores each agent and suggests one fix per problem. Nothing is changed for you." }),
      /* @__PURE__ */ r("div", { className: "sf-row", style: { gap: 8, flexWrap: "wrap" }, children: [
        /* @__PURE__ */ r("select", { "aria-label": "Pull request", value: f, onChange: (i) => c(i.target.value), style: { ...ie, minWidth: 260 }, children: [
          /* @__PURE__ */ e("option", { value: "", children: "Pick a PR…" }),
          D.map((i) => /* @__PURE__ */ r("option", { value: i.number, children: [
            "#",
            i.number,
            " ",
            i.title.slice(0, 56)
          ] }, i.number))
        ] }),
        /* @__PURE__ */ e("input", { "aria-label": "PR number", placeholder: "or PR #", value: f, onChange: (i) => c(i.target.value.replace(/\D/g, "")), style: { ...ae, width: 80 } }),
        /* @__PURE__ */ e("label", { htmlFor: "sf-eval-model", style: { color: "var(--muted)", fontSize: 12 }, children: "Model" }),
        /* @__PURE__ */ e(oe, { id: "sf-eval-model", value: u, onChange: v, models: l }),
        /* @__PURE__ */ e("label", { htmlFor: "sf-eval-effort", style: { color: "var(--muted)", fontSize: 12 }, children: "Effort" }),
        /* @__PURE__ */ e($e, { id: "sf-eval-effort", value: N, onChange: _, models: l }),
        /* @__PURE__ */ r("button", { className: "sf-btn", disabled: o, onClick: () => {
          const i = U();
          i && X("/evals", { pr: i, model: u, effort: N }, () => d ? `Queued #${i}` : `Started #${i}`);
        }, style: { borderColor: "var(--accent)", color: "var(--accent)" }, children: [
          /* @__PURE__ */ e(se, { size: 13 }),
          " ",
          d ? "Add to queue" : "Run eval"
        ] })
      ] }),
      /* @__PURE__ */ r("div", { className: "sf-row", style: { gap: 8, flexWrap: "wrap", marginTop: 8 }, children: [
        /* @__PURE__ */ e("span", { style: { color: "var(--muted)", fontSize: 12 }, children: "Judge check (same PR, second model)" }),
        /* @__PURE__ */ e(oe, { id: "sf-eval-model2", value: b, onChange: g, models: l }),
        /* @__PURE__ */ e("button", { className: "sf-btn", disabled: o, onClick: () => {
          const i = U();
          i && X("/evals/judge-check", { pr: i, models: [u, b], effort: N }, () => `Queued #${i} on ${u} and ${b}. Open one result and use Compare with.`);
        }, children: "Run judge check" }),
        /* @__PURE__ */ e("span", { style: { flex: 1 } }),
        a && a.settings.suite.length > 0 && /* @__PURE__ */ r("button", { className: "sf-btn", disabled: o, onClick: () => void X("/evals/suite/run", { model: u, effort: N }, (i) => `Queued the test set (${i.ids.length} PRs)`), children: [
          "Run test set (",
          a.settings.suite.map((i) => `#${i}`).join(", "),
          ")"
        ] })
      ] }),
      (l == null ? void 0 : l.source) === "fallback" && /* @__PURE__ */ r("div", { style: { fontSize: 11.5, color: "var(--muted)", marginTop: 8 }, children: [
        "Showing the default models only: the gateway's model list could not be read (",
        l.error || "empty list",
        ")."
      ] }),
      (a == null ? void 0 : a.judge_problem) && /* @__PURE__ */ r("div", { className: "sf-warnbox", style: { marginTop: 10, marginBottom: 0 }, children: [
        /* @__PURE__ */ e(ce, { size: 13, style: { verticalAlign: -2 } }),
        " Script checks will run, but the evaluator cannot start: ",
        a.judge_problem,
        "."
      ] }),
      k && /* @__PURE__ */ e("div", { className: "sf-warnbox", style: { marginTop: 10, marginBottom: 0 }, children: k }),
      z && /* @__PURE__ */ e("div", { className: "sf-text", style: { marginTop: 10 }, children: z }),
      a && /* @__PURE__ */ r("div", { style: { fontSize: 11.5, color: "var(--muted)", marginTop: 8 }, children: [
        a.queued.length > 0 && /* @__PURE__ */ r(S, { children: [
          a.queued.length,
          " queued · "
        ] }),
        a.settings.auto_enabled ? /* @__PURE__ */ r(S, { children: [
          "Auto-eval on: ",
          a.auto.credits_today,
          " of ",
          a.settings.auto_daily_credits,
          " credits today · last check ",
          q(a.auto.last_check),
          ": ",
          a.auto.last_result || "–"
        ] }) : "Auto-eval off (Settings)"
      ] })
    ] }) }),
    /* @__PURE__ */ e("div", { className: "sf-views", role: "tablist", style: { marginBottom: 12 }, children: [["runs", "Evals"], ["trends", "Trends"], ["patterns", "Repeated problems"], ["settings", "Settings"]].map(([i, P]) => /* @__PURE__ */ e("button", { role: "tab", "aria-selected": w === i, "data-on": w === i, onClick: () => L(i), children: P }, i)) }),
    w === "runs" && (!a || a.evals.length === 0 ? /* @__PURE__ */ e("div", { className: "sf-empty", children: "No evals yet." }) : /* @__PURE__ */ r("table", { className: "sf-table", children: [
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
      /* @__PURE__ */ e("tbody", { children: a.evals.map((i) => {
        var P;
        return /* @__PURE__ */ r("tr", { onClick: () => M(i.id), style: { cursor: "pointer" }, children: [
          /* @__PURE__ */ r("td", { className: "sf-mono", children: [
            "#",
            i.pr
          ] }),
          /* @__PURE__ */ e("td", { children: K(i.queued_at ?? i.started_at) }),
          /* @__PURE__ */ r("td", { className: "sf-mono", children: [
            i.model || "–",
            i.effort ? ` · ${i.effort}` : ""
          ] }),
          /* @__PURE__ */ e("td", { children: i.source || "manual" }),
          /* @__PURE__ */ r("td", { children: [
            /* @__PURE__ */ r(R, { tone: Se(i.state), children: [
              (i.state === "collecting" || i.state === "judging") && /* @__PURE__ */ e("span", { className: "sf-dot sf-pulse", style: { background: "var(--accent)", width: 7, height: 7 } }),
              i.state
            ] }),
            i.error && !te(i.state) && /* @__PURE__ */ e("div", { title: i.error, style: { fontSize: 11, color: i.state === "failed" ? "var(--danger)" : "var(--muted)", maxWidth: 260, marginTop: 3, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, children: i.error })
          ] }),
          /* @__PURE__ */ r("td", { children: [
            i.score != null ? /* @__PURE__ */ e("b", { style: { color: Y(i.score) }, children: i.score }) : "–",
            " ",
            i.verdict && /* @__PURE__ */ e("span", { style: { color: "var(--muted)", fontSize: 11 }, children: i.verdict })
          ] }),
          /* @__PURE__ */ e("td", { children: ((P = i.numbers) == null ? void 0 : P.runs) ?? "–" }),
          /* @__PURE__ */ e("td", { children: i.numbers ? i.numbers.credits.toFixed(1) : "–" }),
          /* @__PURE__ */ e("td", { children: i.numbers ? A(i.numbers.wait_s * 1e3) : "–" }),
          /* @__PURE__ */ e("td", { children: i.numbers ? /* @__PURE__ */ r(S, { children: [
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
          /* @__PURE__ */ e("td", { children: te(i.state) && /* @__PURE__ */ r("button", { className: "sf-btn", onClick: (G) => {
            G.stopPropagation(), Ce(i.id);
          }, children: [
            /* @__PURE__ */ e(we, { size: 12 }),
            " Cancel"
          ] }) })
        ] }, i.id);
      }) })
    ] })),
    w === "trends" && /* @__PURE__ */ e(Xe, { api: s }),
    w === "patterns" && /* @__PURE__ */ e(Ze, { api: s, onOpen: M }),
    w === "settings" && a && /* @__PURE__ */ e(Ke, { settings: a.settings, models: l, onSave: (i) => X("/evals/settings", i, () => "Settings saved") }),
    C && /* @__PURE__ */ e(tt, { id: C, api: s, rows: (a == null ? void 0 : a.evals) ?? [], onClose: () => M(null), onChanged: E })
  ] });
}
function Ke({ settings: t, models: s, onSave: a }) {
  const [p, l] = x(t.suite.join(", ")), [n, f] = x(t.auto_enabled), [c, u] = x(String(t.auto_daily_credits)), [v, b] = x(t.auto_model), [g, h] = x(t.effort), [_, k] = x(String(t.eval_credit_cap)), [$, z] = x(t.cloudwatch), m = (y, C, M) => /* @__PURE__ */ r("div", { className: "sf-step", style: { alignItems: "center" }, children: [
    /* @__PURE__ */ r("div", { style: { width: 240, flex: "none" }, children: [
      /* @__PURE__ */ e("b", { children: y }),
      /* @__PURE__ */ e("div", { style: { fontSize: 11.5, color: "var(--muted)" }, children: C })
    ] }),
    /* @__PURE__ */ e("div", { children: M })
  ] }), o = () => a({
    suite: p.split(/[\s,#]+/).filter(Boolean).map(Number).filter((y) => y > 0),
    auto_enabled: n,
    auto_daily_credits: Number(c),
    auto_model: v,
    effort: g,
    eval_credit_cap: Number(_),
    cloudwatch: $
  });
  return /* @__PURE__ */ r(j, { children: [
    m("Test set", "PR numbers you re-run together after a prompt change", /* @__PURE__ */ e("input", { "aria-label": "Test set", value: p, onChange: (y) => l(y.target.value), placeholder: "148, 132, 122", style: { ...ae, width: 260 } })),
    m("Auto-eval merged PRs", "Queues one eval for each delivery PR merged after you switch this on", /* @__PURE__ */ e("input", { type: "checkbox", "aria-label": "Auto-eval", checked: n, onChange: (y) => f(y.target.checked) })),
    m("Auto-eval credits per day", "Auto-eval stops for the day at this many credits", /* @__PURE__ */ e("input", { "aria-label": "Daily credits", value: c, onChange: (y) => u(y.target.value), style: { ...ae, width: 90 } })),
    m("Auto-eval model", "The judge for automatic evals", /* @__PURE__ */ e(oe, { id: "sf-auto-model", value: v, onChange: b, models: s, allowDefault: !0 })),
    m("Default effort", "Reasoning effort for new evals", /* @__PURE__ */ e($e, { id: "sf-default-effort", value: g, onChange: h, models: s })),
    m("Credit cap per eval", "Stops one evaluator run past this many credits (0 = no cap)", /* @__PURE__ */ e("input", { "aria-label": "Credit cap", value: _, onChange: (y) => k(y.target.value), style: { ...ae, width: 90 } })),
    m("Send scores to CloudWatch", "Numbers only, to the local OTLP endpoint 127.0.0.1:4318", /* @__PURE__ */ e("input", { type: "checkbox", "aria-label": "CloudWatch", checked: $, onChange: (y) => z(y.target.checked) })),
    /* @__PURE__ */ e("div", { style: { marginTop: 12 }, children: /* @__PURE__ */ e("button", { className: "sf-btn", style: { borderColor: "var(--accent)", color: "var(--accent)" }, onClick: () => void o(), children: "Save settings" }) })
  ] });
}
function Xe({ api: t }) {
  const [s, a] = x(null);
  if (H(() => {
    (async () => {
      try {
        a(await t.get(`${B}/evals/trends`));
      } catch {
      }
    })();
  }, [t]), !s) return /* @__PURE__ */ e("div", { className: "sf-empty", children: "Loading…" });
  const p = Object.entries(s.per_pr).sort((n, f) => Number(f[0]) - Number(n[0])), l = Array.from(new Set(s.suite_runs.flatMap((n) => Object.keys(n.agents))));
  return /* @__PURE__ */ r(S, { children: [
    /* @__PURE__ */ r("div", { className: "sf-label", children: [
      "Test-set runs ",
      s.suite.length ? `(test set: ${s.suite.map((n) => `#${n}`).join(", ")})` : "(no test set yet: add PRs under Settings)"
    ] }),
    s.suite_runs.length === 0 ? /* @__PURE__ */ e("div", { className: "sf-empty", children: "No test-set runs yet." }) : /* @__PURE__ */ r("table", { className: "sf-table", style: { marginBottom: 16 }, children: [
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
      /* @__PURE__ */ e("tbody", { children: s.suite_runs.slice().reverse().map((n) => /* @__PURE__ */ r("tr", { children: [
        /* @__PURE__ */ e("td", { children: K(n.at) }),
        /* @__PURE__ */ e("td", { className: "sf-mono", children: n.prs.map((f) => `#${f}`).join(" ") }),
        /* @__PURE__ */ e("td", { children: /* @__PURE__ */ e("b", { style: { color: Y(n.avg_score) }, children: n.avg_score ?? "–" }) }),
        /* @__PURE__ */ r("td", { children: [
          n.done,
          "/",
          n.prs.length,
          n.pending ? ` · ${n.pending} pending` : "",
          n.failed ? ` · ${n.failed} failed` : ""
        ] }),
        l.map((f) => /* @__PURE__ */ e("td", { children: _e(n.agents[f]) }, f))
      ] }, n.group)) })
    ] }),
    /* @__PURE__ */ e("div", { className: "sf-label", children: "Score per PR over time" }),
    p.length === 0 ? /* @__PURE__ */ e("div", { className: "sf-empty", children: "No finished evals yet." }) : /* @__PURE__ */ r("table", { className: "sf-table", children: [
      /* @__PURE__ */ e("thead", { children: /* @__PURE__ */ r("tr", { children: [
        /* @__PURE__ */ e("th", { children: "PR" }),
        /* @__PURE__ */ e("th", { children: "Scores, oldest first" }),
        /* @__PURE__ */ e("th", { children: "Latest" })
      ] }) }),
      /* @__PURE__ */ e("tbody", { children: p.map(([n, f]) => {
        const c = f[f.length - 1];
        return /* @__PURE__ */ r("tr", { children: [
          /* @__PURE__ */ r("td", { className: "sf-mono", children: [
            "#",
            n
          ] }),
          /* @__PURE__ */ e("td", { children: /* @__PURE__ */ e("div", { className: "sf-spark", style: { height: 28, maxWidth: 260 }, children: f.map((u) => /* @__PURE__ */ e("i", { title: `${u.score} · ${u.model} · ${K(u.at)}`, style: { height: `${Math.max(4, u.score ?? 0)}%`, background: Y(u.score) } }, u.eval)) }) }),
          /* @__PURE__ */ r("td", { children: [
            /* @__PURE__ */ e("b", { style: { color: Y(c.score) }, children: c.score ?? "–" }),
            " ",
            /* @__PURE__ */ e("span", { style: { color: "var(--muted)", fontSize: 11 }, children: c.model })
          ] })
        ] }, n);
      }) })
    ] })
  ] });
}
function Ze({ api: t, onOpen: s }) {
  const [a, p] = x(null);
  return H(() => {
    (async () => {
      try {
        p(await t.get(`${B}/evals/patterns`));
      } catch {
      }
    })();
  }, [t]), a ? /* @__PURE__ */ r(S, { children: [
    /* @__PURE__ */ r("div", { style: { fontSize: 12.5, color: "var(--muted)", marginBottom: 10 }, children: [
      "Problems seen on two or more PRs, from the newest finished eval of ",
      a.evaluated_prs,
      " PR",
      a.evaluated_prs === 1 ? "" : "s",
      ". Fix these first."
    ] }),
    /* @__PURE__ */ e("div", { className: "sf-label", children: "Findings that repeat" }),
    a.findings.length === 0 ? /* @__PURE__ */ e("div", { className: "sf-empty", children: "None yet. Evaluate more PRs." }) : a.findings.map((l, n) => /* @__PURE__ */ r("div", { className: "sf-tr-detail", children: [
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
        l.high > 0 && /* @__PURE__ */ r(R, { tone: "var(--danger)", children: [
          l.high,
          " high"
        ] }),
        l.medium > 0 && /* @__PURE__ */ r(R, { tone: "var(--warn)", children: [
          l.medium,
          " medium"
        ] }),
        l.low > 0 && /* @__PURE__ */ r(R, { tone: "var(--info)", children: [
          l.low,
          " low"
        ] })
      ] }),
      l.examples.map((f) => /* @__PURE__ */ r("div", { style: { fontSize: 12 }, children: [
        /* @__PURE__ */ r("a", { className: "sf-link", href: "#", onClick: (c) => {
          c.preventDefault(), s(f.eval);
        }, children: [
          "#",
          f.pr
        ] }),
        " ",
        f.what
      ] }, f.eval + f.what))
    ] }, n)),
    /* @__PURE__ */ e("div", { className: "sf-label", style: { marginTop: 14 }, children: "Script checks that repeat" }),
    a.checks.length === 0 ? /* @__PURE__ */ e("div", { className: "sf-empty", children: "None." }) : /* @__PURE__ */ r("table", { className: "sf-table", children: [
      /* @__PURE__ */ e("thead", { children: /* @__PURE__ */ r("tr", { children: [
        /* @__PURE__ */ e("th", { children: "Check" }),
        /* @__PURE__ */ e("th", { children: "PRs" }),
        /* @__PURE__ */ e("th", { children: "Times" }),
        /* @__PURE__ */ e("th", { children: "Agents" })
      ] }) }),
      /* @__PURE__ */ e("tbody", { children: a.checks.map((l) => /* @__PURE__ */ r("tr", { children: [
        /* @__PURE__ */ e("td", { children: /* @__PURE__ */ e("b", { children: l.check }) }),
        /* @__PURE__ */ e("td", { className: "sf-mono", children: l.prs.map((n) => `#${n}`).join(" ") }),
        /* @__PURE__ */ e("td", { children: l.count }),
        /* @__PURE__ */ e("td", { children: l.agents.join(", ") })
      ] }, l.check)) })
    ] })
  ] }) : /* @__PURE__ */ e("div", { className: "sf-empty", children: "Loading…" });
}
function et({ cmp: t }) {
  return /* @__PURE__ */ r("div", { className: "sf-tr-detail", style: { marginBottom: 12 }, children: [
    /* @__PURE__ */ r("div", { className: "sf-row", style: { flexWrap: "wrap", marginBottom: 8 }, children: [
      /* @__PURE__ */ e("b", { children: "Judge check" }),
      /* @__PURE__ */ r("span", { children: [
        t.a.model,
        ": ",
        /* @__PURE__ */ e("b", { style: { color: Y(t.a.score) }, children: t.a.score ?? "–" })
      ] }),
      /* @__PURE__ */ r("span", { children: [
        t.b.model,
        ": ",
        /* @__PURE__ */ e("b", { style: { color: Y(t.b.score) }, children: t.b.score ?? "–" })
      ] }),
      /* @__PURE__ */ r("span", { children: [
        "agree on ",
        /* @__PURE__ */ e("b", { children: _e(t.agreement) }),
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
      /* @__PURE__ */ e("tbody", { children: t.rows.map((s) => /* @__PURE__ */ r("tr", { title: `${s.a_evidence}
---
${s.b_evidence}`, children: [
        /* @__PURE__ */ e("td", { children: s.check }),
        /* @__PURE__ */ e("td", { children: s.a ? /* @__PURE__ */ e(R, { tone: Z[s.a] || "var(--muted)", children: s.a }) : "–" }),
        /* @__PURE__ */ e("td", { children: s.b ? /* @__PURE__ */ e(R, { tone: Z[s.b] || "var(--muted)", children: s.b }) : "–" }),
        /* @__PURE__ */ e("td", { children: s.agree === !1 ? /* @__PURE__ */ e("span", { style: { color: "var(--warn)" }, children: "differs" }) : "" })
      ] }, s.key)) })
    ] })
  ] });
}
function tt({ id: t, api: s, rows: a, onClose: p, onChanged: l }) {
  const [n, f] = x(null), [c, u] = x(null), [v, b] = x(null), [g, h] = x(""), [_, k] = x(null), $ = he(async () => await s.get(`${B}/evals/${encodeURIComponent(t)}`), [s, t]);
  H(() => {
    let d = !1;
    const N = async () => {
      try {
        const D = await $();
        d || f(D), !d && te(D.state) && window.setTimeout(() => void N(), 4e3);
      } catch {
      }
    };
    return N(), () => {
      d = !0;
    };
  }, [$]);
  const z = async (d, N, D, X) => {
    b(d), u(null);
    try {
      const U = await s.post(`${B}/evals/${encodeURIComponent(t)}${N}`, D);
      u(U.error ? `Not done: ${U.error}` : X(U)), f(await $()), l();
    } catch (U) {
      u(`Not done: ${re(U)}`);
    } finally {
      b(null);
    }
  }, m = async (d) => {
    if (h(d), k(null), !!d)
      try {
        k(await s.get(`${B}/evals/compare?a=${encodeURIComponent(t)}&b=${encodeURIComponent(d)}`));
      } catch (N) {
        u(re(N));
      }
  }, o = n == null ? void 0 : n.report, y = n == null ? void 0 : n.numbers, C = a.filter((d) => n && d.pr === n.pr && d.repo === n.repo && d.id !== t && d.state === "done"), M = (d) => ((n == null ? void 0 : n.lesson_pr) ?? []).find((N) => N.finding === d), w = n ? `${n.repo} · ${n.model || ""}${n.effort ? ` (${n.effort})` : ""} · ${n.source || "manual"} · ${n.state}${n.error ? ` · ${n.error}` : ""}${n.cloudwatch ? ` · CloudWatch ${n.cloudwatch}` : ""}` : "Loading…", L = (n == null ? void 0 : n.state) === "done" ? /* @__PURE__ */ r("div", { className: "sf-row", style: { gap: 6 }, children: [
    C.length > 0 && /* @__PURE__ */ r("select", { "aria-label": "Compare with", value: g, onChange: (d) => void m(d.target.value), style: ie, children: [
      /* @__PURE__ */ e("option", { value: "", children: "Compare with…" }),
      C.map((d) => /* @__PURE__ */ r("option", { value: d.id, children: [
        d.model,
        " · ",
        d.score ?? "–",
        " · ",
        K(d.finished_at)
      ] }, d.id))
    ] }),
    n.comment_url ? /* @__PURE__ */ r("a", { className: "sf-link", href: n.comment_url, target: "_blank", rel: "noreferrer", children: [
      "PR comment ",
      /* @__PURE__ */ e(ee, { size: 12 })
    ] }) : /* @__PURE__ */ e("button", { className: "sf-btn", disabled: v === "comment", onClick: () => void z("comment", "/comment", {}, (d) => `Posted: ${d.url}`), children: v === "comment" ? "Posting…" : "Post to PR" })
  ] }) : void 0, E = n ? n.state === "queued" ? "Waiting in the queue…" : n.state === "collecting" ? "Collecting runs and GitHub record…" : n.awaiting_approval ? "Waiting for your approval to start the evaluator (dashboard Approvals)." : "The evaluator is reading the trace…" : "";
  return /* @__PURE__ */ e(ue, { wide: !0, title: /* @__PURE__ */ r(S, { children: [
    "Eval · PR #",
    (n == null ? void 0 : n.pr) ?? "",
    " ",
    (o == null ? void 0 : o.overall.score) != null && /* @__PURE__ */ r("span", { style: { color: Y(o.overall.score), marginLeft: 8 }, children: [
      o.overall.score,
      "/100 ",
      o.overall.verdict
    ] })
  ] }), sub: w, onClose: p, actions: L, children: n ? /* @__PURE__ */ r(S, { children: [
    c && /* @__PURE__ */ e("div", { className: "sf-text", style: { marginBottom: 12 }, children: c }),
    y && /* @__PURE__ */ r("div", { className: "sf-tr-sum", children: [
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("b", { children: y.runs }),
        "runs"
      ] }),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("b", { children: y.credits.toFixed(1) }),
        "credits"
      ] }),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("b", { children: A(y.agent_ms) }),
        "agent time"
      ] }),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("b", { children: y.wall_s != null ? A(y.wall_s * 1e3) : "–" }),
        "wall clock"
      ] }),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("b", { children: A(y.wait_s * 1e3) }),
        "waiting"
      ] }),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("b", { children: y.rounds }),
        "review rounds"
      ] }),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("b", { children: y.refusals }),
        "refused commands"
      ] })
    ] }),
    te(n.state) && /* @__PURE__ */ r("div", { className: "sf-text", style: { marginBottom: 12 }, children: [
      /* @__PURE__ */ e(ge, { size: 13, className: "sf-pulse", style: { color: "var(--accent)", verticalAlign: -2 } }),
      " ",
      E
    ] }),
    _ && /* @__PURE__ */ e(et, { cmp: _ }),
    o && /* @__PURE__ */ r(S, { children: [
      /* @__PURE__ */ e("div", { className: "sf-label", children: "Summary" }),
      /* @__PURE__ */ e("div", { className: "sf-text", style: { marginBottom: 12 }, children: o.summary }),
      /* @__PURE__ */ e("div", { className: "sf-label", children: "Findings and fixes" }),
      o.findings.length === 0 && /* @__PURE__ */ e("div", { className: "sf-empty", children: "No findings." }),
      o.findings.map((d) => {
        const N = M(d.id);
        return /* @__PURE__ */ r("div", { className: "sf-tr-detail", style: { borderLeft: `4px solid ${Z[d.severity] || "var(--border)"}` }, children: [
          /* @__PURE__ */ r("div", { className: "sf-row", style: { marginBottom: 6, flexWrap: "wrap" }, children: [
            /* @__PURE__ */ e("b", { className: "sf-mono", children: d.id }),
            /* @__PURE__ */ e(R, { tone: Z[d.severity] || "var(--muted)", children: d.severity }),
            /* @__PURE__ */ e("span", { className: "sf-chip", children: d.agent }),
            /* @__PURE__ */ e("span", { style: { color: "var(--text-strong)", fontWeight: 500, flex: 1 }, children: d.what }),
            N ? /* @__PURE__ */ r("a", { className: "sf-link", href: N.url, target: "_blank", rel: "noreferrer", children: [
              N.lesson,
              " PR ",
              /* @__PURE__ */ e(ee, { size: 12 })
            ] }) : /* @__PURE__ */ e("button", { className: "sf-btn", disabled: v === d.id, onClick: () => void z(d.id, "/lesson", { finding: d.id }, (D) => `Opened ${D.lesson} for ${D.role}: ${D.url}`), children: v === d.id ? "Opening…" : "Propose as lesson PR" })
          ] }),
          /* @__PURE__ */ r("div", { style: { fontSize: 12, color: "var(--muted)", marginBottom: 6 }, children: [
            "Evidence: ",
            d.evidence
          ] }),
          /* @__PURE__ */ r("div", { className: "sf-row", style: { fontSize: 12 }, children: [
            /* @__PURE__ */ r("span", { className: "sf-chip", children: [
              "fix: ",
              d.fix.type
            ] }),
            d.fix.role && /* @__PURE__ */ r("span", { className: "sf-chip", children: [
              "role: ",
              d.fix.role
            ] }),
            d.fix.target && /* @__PURE__ */ e("span", { className: "sf-mono", children: d.fix.target })
          ] }),
          /* @__PURE__ */ e("div", { className: "sf-pre", children: d.fix.change })
        ] }, d.id);
      }),
      o.human_steps.length > 0 && /* @__PURE__ */ r(S, { children: [
        /* @__PURE__ */ e("div", { className: "sf-label", style: { marginTop: 14 }, children: "For you to do" }),
        /* @__PURE__ */ e("ol", { style: { margin: "6px 0 12px 18px", fontSize: 12.5 }, children: o.human_steps.map((d, N) => /* @__PURE__ */ e("li", { children: d }, N)) })
      ] }),
      /* @__PURE__ */ e("div", { className: "sf-label", style: { marginTop: 14 }, children: "Scores" }),
      /* @__PURE__ */ r("table", { className: "sf-table", style: { marginBottom: 14 }, children: [
        /* @__PURE__ */ e("thead", { children: /* @__PURE__ */ r("tr", { children: [
          /* @__PURE__ */ e("th", { children: "Agent" }),
          /* @__PURE__ */ e("th", { children: "Check" }),
          /* @__PURE__ */ e("th", { children: "Result" }),
          /* @__PURE__ */ e("th", { children: "Evidence" })
        ] }) }),
        /* @__PURE__ */ e("tbody", { children: o.scores.map((d, N) => /* @__PURE__ */ r("tr", { children: [
          /* @__PURE__ */ e("td", { children: d.agent }),
          /* @__PURE__ */ e("td", { children: d.check }),
          /* @__PURE__ */ e("td", { children: /* @__PURE__ */ e(R, { tone: Z[d.result] || "var(--muted)", children: d.result }) }),
          /* @__PURE__ */ e("td", { style: { fontSize: 12, color: "var(--muted)" }, children: d.evidence })
        ] }, N)) })
      ] })
    ] }),
    n.hops && n.hops.length > 0 && /* @__PURE__ */ r(S, { children: [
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
        /* @__PURE__ */ e("tbody", { children: n.hops.map((d) => {
          var N;
          return /* @__PURE__ */ r("tr", { children: [
            /* @__PURE__ */ e("td", { children: d.n }),
            /* @__PURE__ */ e("td", { children: I(d.agent || "") }),
            /* @__PURE__ */ e("td", { className: "sf-mono", children: d.kind }),
            /* @__PURE__ */ e("td", { children: /* @__PURE__ */ e(le, { o: d.outcome || "?" }) }),
            /* @__PURE__ */ e("td", { children: A(d.duration_ms) }),
            /* @__PURE__ */ e("td", { children: (N = d.credits) == null ? void 0 : N.toFixed(1) }),
            /* @__PURE__ */ e("td", { children: d.tool_calls })
          ] }, d.n);
        }) })
      ] })
    ] }),
    n.checks && /* @__PURE__ */ r(S, { children: [
      /* @__PURE__ */ e("div", { className: "sf-label", children: "Script checks" }),
      n.checks.length === 0 && /* @__PURE__ */ e("div", { className: "sf-empty", children: "None." }),
      n.checks.map((d, N) => /* @__PURE__ */ r("div", { className: "sf-step", children: [
        /* @__PURE__ */ e(R, { tone: Z[d.level] || "var(--muted)", children: d.level }),
        /* @__PURE__ */ r("div", { style: { minWidth: 0 }, children: [
          /* @__PURE__ */ r("div", { children: [
            /* @__PURE__ */ e("b", { children: d.check }),
            d.count && d.count > 1 ? ` ×${d.count}` : "",
            " ",
            /* @__PURE__ */ r("span", { style: { color: "var(--muted)" }, children: [
              "· ",
              I(d.agent),
              d.run ? ` · run ${d.run}` : ""
            ] })
          ] }),
          /* @__PURE__ */ e("div", { className: "sf-mono", children: d.evidence })
        ] })
      ] }, N))
    ] })
  ] }) : /* @__PURE__ */ e("div", { className: "sf-empty", children: "Loading…" }) });
}
function it() {
  var M;
  const { state: t, error: s, loading: a, reload: p, api: l, showAll: n, setShowAll: f } = Fe(), [c, u] = x(null), v = (w) => {
    if (t != null && t.board.some((L) => L.issue === w)) {
      z(w);
      return;
    }
    u(w), f(!0);
  };
  H(() => {
    c != null && (t != null && t.board.some((w) => w.issue === c)) && (z(c), u(null));
  }, [c, t]);
  const [b, g] = x("board"), [h, _] = x(null), k = async (w) => {
    if (!(!t || w === t.repo)) {
      _(w);
      try {
        await l.post(`${B}/config`, { repo: w }), await p();
      } finally {
        _(null);
      }
    }
  }, [$, z] = x(null), [m, o] = x(null), y = (t == null ? void 0 : t.board.find((w) => w.issue === $)) ?? null, C = m ? (t == null ? void 0 : t.runs.find((w) => w.id === m.id || w.session_key && w.session_key === m.session_key)) ?? m : null;
  return /* @__PURE__ */ r("div", { className: "sf-root", children: [
    /* @__PURE__ */ e("style", { children: Be }),
    /* @__PURE__ */ e(
      Re,
      {
        title: "Software Factory",
        subtitle: t ? `${t.repo} · ${t.stats.live_runs > 0 ? `${t.stats.live_runs} agent${t.stats.live_runs > 1 ? "s" : ""} running` : "idle"} · refreshed ${q(t.generated_at)}` : "Issue to merged PR, observed end to end"
      }
    ),
    /* @__PURE__ */ r("div", { className: "sf-body", children: [
      s && /* @__PURE__ */ r("div", { className: "sf-warnbox", children: [
        /* @__PURE__ */ e(ce, { size: 13, style: { verticalAlign: -2 } }),
        " ",
        s
      ] }),
      a && !t && /* @__PURE__ */ e("div", { className: "sf-empty", children: "Reading GitHub and the gateway…" }),
      t && /* @__PURE__ */ r(S, { children: [
        /* @__PURE__ */ r("div", { className: "sf-row", style: { gap: 8, marginBottom: 12 }, children: [
          /* @__PURE__ */ e("label", { htmlFor: "sf-repo", style: { color: "var(--muted)", fontSize: 12 }, children: "Repository" }),
          /* @__PURE__ */ e(
            "select",
            {
              id: "sf-repo",
              value: h ?? t.repo,
              disabled: !!h,
              onChange: (w) => void k(w.target.value),
              style: { background: "var(--bg-elevated)", color: "var(--text)", border: "1px solid var(--border)", borderRadius: 6, padding: "4px 8px", font: "inherit" },
              children: (t.repos && t.repos.length ? t.repos : [t.repo]).map((w) => /* @__PURE__ */ e("option", { value: w, children: w }, w))
            }
          ),
          h && /* @__PURE__ */ r("span", { style: { color: "var(--muted)", fontSize: 12 }, children: [
            "Loading ",
            h,
            "…"
          ] })
        ] }),
        /* @__PURE__ */ r("div", { className: "sf-stats", children: [
          /* @__PURE__ */ e(T, { label: "In flight", value: String(t.stats.in_flight), accent: !0 }),
          /* @__PURE__ */ e(T, { label: "Stuck (idle > 1h)", value: String(t.stats.stuck ?? 0) }),
          /* @__PURE__ */ e(T, { label: "Ready to merge", value: String(t.stats.ready) }),
          /* @__PURE__ */ e(T, { label: "Shipped", value: String(t.stats.shipped) }),
          /* @__PURE__ */ e(T, { label: "Median agent time", value: t.stats.median_cycle_s != null ? A(t.stats.median_cycle_s * 1e3) : "–" }),
          /* @__PURE__ */ e(T, { label: "Median merge wait", value: t.stats.median_merge_wait_s != null ? A(t.stats.median_merge_wait_s * 1e3) : "–" }),
          /* @__PURE__ */ e(T, { label: "Review rounds / PR", value: t.stats.avg_rounds != null ? String(t.stats.avg_rounds) : "–" }),
          /* @__PURE__ */ e(T, { label: `Gate pass (${t.stats.gate_results ?? 0})`, value: t.stats.pass_rate != null ? `${t.stats.pass_rate}%` : "–" }),
          /* @__PURE__ */ e(T, { label: "Run success (7d)", value: t.stats.run_success_rate != null ? `${t.stats.run_success_rate}%` : "–" }),
          /* @__PURE__ */ e(T, { label: "Credits (7d)", value: t.stats.credits_week.toFixed(1) }),
          /* @__PURE__ */ e(T, { label: "Lessons", value: ((M = t.stats.learner) == null ? void 0 : M.lessons) != null ? String(t.stats.learner.lessons) : "–" })
        ] }),
        /* @__PURE__ */ r("div", { className: "sf-row", style: { justifyContent: "space-between", flexWrap: "wrap" }, children: [
          /* @__PURE__ */ e(We, { value: b, onChange: g, items: [["board", "Board"], ["runs", "Agent runs"], ["agents", "Agents"], ["costs", "Costs"], ["evals", "Evals"], ["infra", "Infrastructure"]] }),
          /* @__PURE__ */ r("div", { className: "sf-row", style: { marginBottom: 16 }, children: [
            /* @__PURE__ */ e("span", { className: "sf-row", style: { fontSize: 12, color: "var(--muted)" }, children: t.stats.live_runs > 0 ? /* @__PURE__ */ r(S, { children: [
              /* @__PURE__ */ e(ge, { size: 13, className: "sf-pulse", style: { color: "var(--accent)" } }),
              " live"
            ] }) : /* @__PURE__ */ r(S, { children: [
              /* @__PURE__ */ e(Te, { size: 13 }),
              " polling"
            ] }) }),
            /* @__PURE__ */ r("button", { className: "sf-btn", onClick: p, children: [
              /* @__PURE__ */ e(Me, { size: 13 }),
              " Refresh"
            ] })
          ] })
        ] }),
        b === "board" && /* @__PURE__ */ e(Ie, { state: t, onOpen: (w) => z(w.issue), showAll: n, onToggleAll: f }),
        b === "runs" && /* @__PURE__ */ e(De, { runs: t.runs, onWatch: o }),
        b === "agents" && /* @__PURE__ */ e(Ue, { state: t }),
        b === "costs" && /* @__PURE__ */ e(Ve, { costs: t.costs, onOpen: v }),
        b === "evals" && /* @__PURE__ */ e(Ye, { state: t, api: l }),
        b === "infra" && /* @__PURE__ */ e(Qe, { infra: t.infra })
      ] })
    ] }),
    y && !m && /* @__PURE__ */ e(Oe, { it: y, runs: t.runs, onClose: () => z(null), onWatch: o }),
    C && /* @__PURE__ */ e(He, { run: C, api: l, onClose: () => o(null) })
  ] });
}
export {
  it as default
};
