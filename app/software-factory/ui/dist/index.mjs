import { jsxs as r, jsx as e, Fragment as C } from "react/jsx-runtime";
import { useAppApi as fe } from "@kirocrew/app-sdk";
import { PageHeader as ge, StatCard as S, CardTitle as E, Card as B } from "@kirocrew/app-sdk/ui";
import { AlertTriangle as Z, Activity as ne, CircleDot as ve, RefreshCw as be, Clock as se, GitPullRequest as le, Zap as J, Eye as ie, ExternalLink as Q, CheckCircle2 as xe, Bot as de, Server as ye, X as oe } from "lucide-react";
import { useState as y, useEffect as O, useRef as we, useCallback as ce, useMemo as Y } from "react";
const L = "/apps/software-factory/api", z = (t) => {
  if (t == null) return "–";
  const n = Math.round(t / 1e3);
  if (n < 60) return `${n}s`;
  const l = Math.floor(n / 60);
  return l < 60 ? `${l}m ${n % 60}s` : `${Math.floor(l / 60)}h ${l % 60}m`;
}, W = (t) => {
  if (!t) return "–";
  const n = Math.max(0, Date.now() / 1e3 - t);
  return n < 60 ? `${Math.round(n)}s ago` : n < 3600 ? `${Math.round(n / 60)}m ago` : n < 86400 ? `${Math.round(n / 3600)}h ago` : `${Math.round(n / 86400)}d ago`;
}, V = (t) => t ? new Date(t * 1e3).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }) : "–", F = (t) => t.replace("delivery-", "").replace("github-", ""), ke = {
  "delivery-planner": "var(--info)",
  "delivery-implementer": "var(--accent)",
  "delivery-reviewer": "var(--warn)",
  "delivery-scribe": "var(--ok)",
  "github-worker": "var(--muted-strong)",
  "pr-gate": "var(--text)"
}, P = (t) => ke[t] ?? "var(--muted)", ee = {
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
}, he = (t) => t === "completed" ? "var(--ok)" : t === "running" ? "var(--accent)" : "var(--danger)", Ne = `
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
function _e() {
  const t = fe(), [n, l] = y(null), [d, p] = y(null), [s, u] = y(!0), [a, h] = y(!1), f = we(null), v = ce(async (g = !1) => {
    try {
      const o = [g ? "refresh=1" : "", a ? "limit=0" : ""].filter(Boolean).join("&"), w = await t.get(`${L}/state${o ? `?${o}` : ""}`);
      l(w), p(null);
    } catch (o) {
      p(o instanceof Error ? o.message : String(o));
    } finally {
      u(!1);
    }
  }, [t, a]);
  return O(() => {
    v();
    const g = () => {
      const o = ((n == null ? void 0 : n.stats.live_runs) ?? 0) > 0;
      f.current = window.setTimeout(async () => {
        await v(), g();
      }, o ? 5e3 : 15e3);
    };
    return g(), () => {
      f.current && window.clearTimeout(f.current);
    };
  }, [v]), { state: n, error: d, loading: s, reload: () => v(!0), api: t, showAll: a, setShowAll: h };
}
function R({ tone: t, children: n }) {
  return /* @__PURE__ */ e("span", { className: "sf-pill", style: { background: `color-mix(in srgb, ${t} 16%, transparent)`, color: t }, children: n });
}
function K({ o: t, live: n }) {
  const l = he(t);
  return /* @__PURE__ */ r(R, { tone: l, children: [
    /* @__PURE__ */ e("span", { className: `sf-dot ${n ? "sf-pulse" : ""}`, style: { background: l, width: 7, height: 7 } }),
    t
  ] });
}
function $e({ value: t, onChange: n, items: l }) {
  return /* @__PURE__ */ e("div", { className: "sf-tabs", role: "tablist", children: l.map(([d, p]) => /* @__PURE__ */ e("button", { role: "tab", "aria-selected": t === d, "data-on": t === d, className: "sf-tab", onClick: () => n(d), children: p }, d)) });
}
function te({ title: t, sub: n, onClose: l, children: d, wide: p, actions: s }) {
  return O(() => {
    const u = (a) => {
      a.key === "Escape" && l();
    };
    return window.addEventListener("keydown", u), () => window.removeEventListener("keydown", u);
  }, [l]), /* @__PURE__ */ r(C, { children: [
    /* @__PURE__ */ e("div", { className: "sf-scrim", onClick: l }),
    /* @__PURE__ */ r("aside", { className: "sf-drawer", "data-wide": !!p, role: "dialog", "aria-modal": "true", children: [
      /* @__PURE__ */ r("div", { className: "sf-dhead", children: [
        /* @__PURE__ */ r("div", { style: { minWidth: 0, flex: 1 }, children: [
          /* @__PURE__ */ e("div", { style: { fontWeight: 600, fontSize: 15, color: "var(--text-strong)" }, children: t }),
          n && /* @__PURE__ */ e("div", { style: { fontSize: 12, color: "var(--muted)", marginTop: 3 }, children: n })
        ] }),
        s,
        /* @__PURE__ */ e("button", { className: "sf-x", onClick: l, "aria-label": "Close", style: { marginLeft: 4 }, children: /* @__PURE__ */ e(oe, { size: 16 }) })
      ] }),
      /* @__PURE__ */ e("div", { className: "sf-dbody", children: d })
    ] })
  ] });
}
function Se({ it: t, onOpen: n }) {
  var d;
  const l = !!t.live_agent;
  return /* @__PURE__ */ r("div", { className: "sf-card", "data-live": l, onClick: n, role: "button", tabIndex: 0, onKeyDown: (p) => p.key === "Enter" && n(), children: [
    /* @__PURE__ */ r("div", { className: "sf-row", style: { justifyContent: "space-between", marginBottom: 4 }, children: [
      /* @__PURE__ */ r("span", { className: "sf-mono", style: { color: "var(--muted)" }, children: [
        "#",
        t.issue
      ] }),
      l && /* @__PURE__ */ r(R, { tone: "var(--accent)", children: [
        /* @__PURE__ */ e("span", { className: "sf-dot sf-pulse", style: { background: "var(--accent)", width: 7, height: 7 } }),
        F(t.live_agent)
      ] }),
      !l && t.stuck && /* @__PURE__ */ e(R, { tone: "var(--danger)", children: "stuck" }),
      !l && ((d = t.pr) == null ? void 0 : d.checks) && /* @__PURE__ */ e("span", { className: "sf-dot", title: `CI ${t.pr.checks}`, style: { background: t.pr.checks === "passing" ? "var(--ok)" : t.pr.checks === "failing" ? "var(--danger)" : "var(--warn)" } })
    ] }),
    /* @__PURE__ */ e("div", { className: "sf-cardtitle", children: t.title }),
    /* @__PURE__ */ r("div", { className: "sf-meta", children: [
      /* @__PURE__ */ r("span", { title: "Last activity", children: [
        /* @__PURE__ */ e(se, { size: 11, style: { verticalAlign: -1 } }),
        " ",
        W(t.last_activity ?? t.stage_since)
      ] }),
      t.pr && /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e(le, { size: 11, style: { verticalAlign: -1 } }),
        " PR ",
        t.pr.number
      ] }),
      t.rounds > 1 && /* @__PURE__ */ r("span", { children: [
        t.rounds,
        " rounds"
      ] }),
      t.credits > 0 && /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e(J, { size: 11, style: { verticalAlign: -1 } }),
        " ",
        t.credits.toFixed(1)
      ] })
    ] }),
    t.hops.length > 0 && /* @__PURE__ */ e("div", { className: "sf-hops", title: t.hops.map((p) => `${F(p.agent)} ${p.outcome} ${z(p.duration_ms)}`).join(`
`), children: t.hops.map((p) => /* @__PURE__ */ e("span", { className: `sf-hop ${p.live ? "sf-pulse" : ""}`, style: { background: P(p.agent), opacity: p.outcome === "completed" || p.live ? 0.9 : 0.35 } }, p.id)) })
  ] });
}
function Ce({ state: t, onOpen: n, showAll: l, onToggleAll: d }) {
  const p = /* @__PURE__ */ new Set(["planning", "needs-owner", "implementing", "review", "ready"]), s = t.stages.filter((a) => p.has(a.id) || t.board.some((h) => h.stage === a.id)), u = t.board_total - t.board.length;
  return /* @__PURE__ */ r(C, { children: [
    /* @__PURE__ */ r("div", { className: "sf-row", style: { justifyContent: "space-between", marginBottom: 10, fontSize: 12, color: "var(--muted)", flexWrap: "wrap", gap: 10 }, children: [
      /* @__PURE__ */ r("span", { children: [
        l ? `All ${t.board_total} items` : `${t.board.length} most recently active${u > 0 ? ` · ${u} older hidden` : ""}`,
        ", newest first in each column"
      ] }),
      /* @__PURE__ */ r("div", { className: "sf-views", role: "tablist", "aria-label": "Board scope", children: [
        /* @__PURE__ */ r("button", { role: "tab", "aria-selected": !l, "data-on": !l, onClick: () => d(!1), children: [
          "Recent ",
          t.board_limit || 20
        ] }),
        /* @__PURE__ */ e("button", { role: "tab", "aria-selected": l, "data-on": l, onClick: () => d(!0), children: "All" })
      ] })
    ] }),
    /* @__PURE__ */ r("div", { className: "sf-legend", "aria-label": "Legend", children: [
      /* @__PURE__ */ e("span", { className: "sf-legend-h", children: "Bars: one per agent hop, oldest left" }),
      ["delivery-planner", "delivery-implementer", "delivery-reviewer", "delivery-scribe", "github-worker"].map((a) => /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("i", { className: "sf-hop", style: { background: P(a), width: 18, minWidth: 18, display: "inline-block" } }),
        " ",
        F(a)
      ] }, a)),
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
        /* @__PURE__ */ e(se, { size: 11, style: { verticalAlign: -1 } }),
        " last activity"
      ] }),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e(le, { size: 11, style: { verticalAlign: -1 } }),
        " PR"
      ] }),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e(J, { size: 11, style: { verticalAlign: -1 } }),
        " credits"
      ] })
    ] }),
    /* @__PURE__ */ e("div", { className: "sf-board", children: s.map((a) => {
      const h = t.board.filter((f) => f.stage === a.id);
      return /* @__PURE__ */ r("div", { className: "sf-col", children: [
        /* @__PURE__ */ r("div", { className: "sf-colhead", children: [
          /* @__PURE__ */ r("span", { className: "sf-row", children: [
            /* @__PURE__ */ e("span", { className: "sf-dot", style: { background: ee[a.id] } }),
            a.label
          ] }),
          /* @__PURE__ */ e("span", { className: "sf-count", children: h.length })
        ] }),
        h.map((f) => /* @__PURE__ */ e(Se, { it: f, onOpen: () => n(f) }, f.issue)),
        h.length === 0 && /* @__PURE__ */ e("div", { className: "sf-empty", style: { padding: 10 }, children: "empty" })
      ] }, a.id);
    }) })
  ] });
}
function ze({ it: t, runs: n, onClose: l, onWatch: d }) {
  var s, u;
  const p = t.hops.map((a) => ({ hop: a, run: n.find((h) => h.id === a.id) }));
  return /* @__PURE__ */ r(te, { onClose: l, title: /* @__PURE__ */ r("span", { children: [
    "#",
    t.issue,
    " ",
    t.title
  ] }), sub: /* @__PURE__ */ r("span", { className: "sf-row", children: [
    /* @__PURE__ */ e(R, { tone: ee[t.stage], children: t.stage }),
    /* @__PURE__ */ r("a", { className: "sf-link", href: t.url, target: "_blank", rel: "noreferrer", children: [
      "issue ",
      /* @__PURE__ */ e(Q, { size: 11 })
    ] }),
    t.pr && /* @__PURE__ */ r("a", { className: "sf-link", href: t.pr.url, target: "_blank", rel: "noreferrer", children: [
      "PR ",
      t.pr.number,
      " ",
      /* @__PURE__ */ e(Q, { size: 11 })
    ] }),
    t.docs_pr && /* @__PURE__ */ r("a", { className: "sf-link", href: t.docs_pr.url, target: "_blank", rel: "noreferrer", children: [
      "docs PR ",
      t.docs_pr.number,
      " ",
      /* @__PURE__ */ e(Q, { size: 11 })
    ] })
  ] }), children: [
    /* @__PURE__ */ r("dl", { className: "sf-kv", style: { marginTop: 0, marginBottom: 16 }, children: [
      /* @__PURE__ */ e("dt", { children: "Opened" }),
      /* @__PURE__ */ e("dd", { children: V(t.created_at) }),
      /* @__PURE__ */ e("dt", { children: "In stage since" }),
      /* @__PURE__ */ e("dd", { children: W(t.stage_since) }),
      /* @__PURE__ */ e("dt", { children: "Review rounds" }),
      /* @__PURE__ */ e("dd", { children: t.rounds }),
      /* @__PURE__ */ e("dt", { children: "Agent time" }),
      /* @__PURE__ */ e("dd", { children: t.agent_cycle_s != null ? z(t.agent_cycle_s * 1e3) : "–" }),
      /* @__PURE__ */ e("dt", { children: "Merge wait" }),
      /* @__PURE__ */ e("dd", { children: t.merge_wait_s != null ? z(t.merge_wait_s * 1e3) : "–" }),
      /* @__PURE__ */ e("dt", { children: "Ever parked" }),
      /* @__PURE__ */ e("dd", { children: t.parked_ever ? "yes" : "no" }),
      /* @__PURE__ */ e("dt", { children: "Credits" }),
      /* @__PURE__ */ e("dd", { children: t.credits.toFixed(2) }),
      /* @__PURE__ */ e("dt", { children: "CI" }),
      /* @__PURE__ */ e("dd", { children: ((s = t.pr) == null ? void 0 : s.checks) ?? "–" }),
      /* @__PURE__ */ e("dt", { children: "Labels" }),
      /* @__PURE__ */ e("dd", { style: { display: "flex", flexWrap: "wrap", gap: 4 }, children: [...t.labels, ...((u = t.pr) == null ? void 0 : u.labels) ?? []].filter((a) => a.startsWith("kiro-")).map((a) => /* @__PURE__ */ e("span", { className: "sf-chip", children: a }, a)) })
    ] }),
    /* @__PURE__ */ e(E, { children: "Hops" }),
    p.length === 0 && /* @__PURE__ */ e("div", { className: "sf-empty", children: "No agent run is linked to this issue on this gateway (it ran on another machine, or before its transcript was kept)." }),
    /* @__PURE__ */ e("div", { className: "sf-tl", children: p.map(({ hop: a, run: h }) => {
      var f, v, g;
      return /* @__PURE__ */ r("div", { className: "sf-tli", children: [
        /* @__PURE__ */ e("span", { className: `sf-dot ${a.live ? "sf-pulse" : ""}`, style: { background: P(a.agent) } }),
        /* @__PURE__ */ r("div", { className: "sf-row", style: { justifyContent: "space-between" }, children: [
          /* @__PURE__ */ r("div", { children: [
            /* @__PURE__ */ e("strong", { style: { color: "var(--text-strong)", fontSize: 13 }, children: F(a.agent) }),
            /* @__PURE__ */ e("span", { style: { color: "var(--muted)", fontSize: 12, marginLeft: 8 }, children: a.kind })
          ] }),
          /* @__PURE__ */ e(K, { o: a.outcome, live: a.live })
        ] }),
        /* @__PURE__ */ r("div", { className: "sf-meta", children: [
          /* @__PURE__ */ e("span", { children: V(a.started_at) }),
          /* @__PURE__ */ e("span", { children: z(a.duration_ms) }),
          a.credits != null && /* @__PURE__ */ r("span", { children: [
            /* @__PURE__ */ e(J, { size: 11, style: { verticalAlign: -1 } }),
            " ",
            a.credits.toFixed(2)
          ] }),
          ((f = h == null ? void 0 : h.session) == null ? void 0 : f.model) && /* @__PURE__ */ e("span", { children: h.session.model }),
          ((v = h == null ? void 0 : h.session) == null ? void 0 : v.tool_calls) != null && /* @__PURE__ */ r("span", { children: [
            h.session.tool_calls,
            " tool calls"
          ] }),
          (h == null ? void 0 : h.session_key) && /* @__PURE__ */ r("button", { className: "sf-btn", style: { padding: "2px 8px" }, onClick: () => d(h), children: [
            /* @__PURE__ */ e(ie, { size: 12 }),
            " ",
            a.live ? "watch live" : "steps"
          ] })
        ] }),
        ((g = h == null ? void 0 : h.session) == null ? void 0 : g.last_text) && /* @__PURE__ */ e("div", { className: "sf-text", style: { marginTop: 8, maxHeight: 90, overflow: "hidden" }, children: h.session.last_text })
      ] }, a.id);
    }) })
  ] });
}
function Me({ runs: t, onWatch: n }) {
  return /* @__PURE__ */ r(B, { children: [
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
        var d, p, s, u, a, h;
        return /* @__PURE__ */ r("tr", { children: [
          /* @__PURE__ */ e("td", { title: V(l.started_at), children: W(l.started_at) }),
          /* @__PURE__ */ e("td", { children: /* @__PURE__ */ r("span", { className: "sf-row", children: [
            /* @__PURE__ */ e("span", { className: "sf-dot", style: { background: P(l.agent) } }),
            F(l.agent)
          ] }) }),
          /* @__PURE__ */ e("td", { className: "sf-mono", children: l.kind }),
          /* @__PURE__ */ r("td", { children: [
            (d = l.session) != null && d.issue ? `#${l.session.issue}` : "",
            (p = l.session) != null && p.pr ? ` PR ${l.session.pr}` : ""
          ] }),
          /* @__PURE__ */ e("td", { children: /* @__PURE__ */ e(K, { o: l.outcome, live: l.live }) }),
          /* @__PURE__ */ e("td", { children: z(l.duration_ms) }),
          /* @__PURE__ */ e("td", { className: "sf-mono", children: ((s = l.session) == null ? void 0 : s.model) ?? "–" }),
          /* @__PURE__ */ e("td", { children: ((u = l.session) == null ? void 0 : u.tool_calls) ?? "–" }),
          /* @__PURE__ */ e("td", { children: (a = l.session) != null && a.credits ? l.session.credits.toFixed(2) : "–" }),
          /* @__PURE__ */ e("td", { children: l.session_key && ((h = l.session) == null ? void 0 : h.found) && /* @__PURE__ */ r("button", { className: "sf-btn", onClick: () => n(l), children: [
            /* @__PURE__ */ e(ie, { size: 12 }),
            " ",
            l.live ? "watch" : "steps"
          ] }) })
        ] }, l.id);
      }) })
    ] }),
    t.length === 0 && /* @__PURE__ */ e("div", { className: "sf-empty", children: "No webhook runs recorded for this repository on this gateway." })
  ] });
}
const j = (t) => t < 1e3 ? `${Math.round(t)}ms` : t < 6e4 ? `${(t / 1e3).toFixed(t < 1e4 ? 2 : 1)}s` : `${Math.floor(t / 6e4)}m ${Math.round(t % 6e4 / 1e3)}s`, re = (t) => {
  if (t.status === "error" || t.status === "denied") return "var(--danger)";
  if (t.kind === "run") return "var(--text)";
  if (t.kind === "turn") return "var(--muted-strong)";
  if (t.kind === "model") return "var(--info)";
  const n = t.meta.kind || "";
  return n === "read" || n === "read_files" || n === "search" ? "var(--muted)" : n === "edit" || n === "write" ? "var(--warn)" : "var(--accent)";
}, q = (t) => t.kind === "tool" ? t.meta.title && t.meta.title !== t.name ? t.meta.title : t.name : t.kind === "model" ? `model · ${t.output ? "said" : "thought"}` : t.name;
function Re({ spans: t, live: n }) {
  const [l, d] = y(/* @__PURE__ */ new Set()), [p, s] = y(null), [u, a] = y(""), h = t[0], f = h.start, v = Math.max(1e-3, h.end - h.start), g = Y(() => {
    const c = /* @__PURE__ */ new Map();
    for (const k of t) {
      const _ = c.get(k.parent) ?? [];
      _.push(k), c.set(k.parent, _);
    }
    return c;
  }, [t]), o = Y(() => {
    const c = [], k = u.trim().toLowerCase(), _ = (x) => !k || `${q(x)} ${x.input} ${x.name}`.toLowerCase().includes(k), T = (x, I) => {
      var H;
      for (const i of g.get(x) ?? []) {
        const $ = ((H = g.get(i.id)) == null ? void 0 : H.length) ?? 0;
        (_(i) || i.kind !== "tool" && i.kind !== "model") && c.push({ sp: i, depth: I, kids: $ }), l.has(i.id) || T(i.id, I + 1);
      }
    };
    return T(null, 0), c;
  }, [g, l, u]), w = (c) => d((k) => {
    const _ = new Set(k);
    return _.has(c) ? _.delete(c) : _.add(c), _;
  }), b = t.filter((c) => c.kind === "tool").reduce((c, k) => c + (k.end - k.start) * 1e3, 0), M = t.filter((c) => c.kind === "model").reduce((c, k) => c + (k.end - k.start) * 1e3, 0), N = t.filter((c) => c.status === "error" || c.status === "denied").length, m = t.find((c) => c.id === p) ?? null;
  return /* @__PURE__ */ r("div", { children: [
    /* @__PURE__ */ r("div", { className: "sf-tr-sum", children: [
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("b", { children: t.length }),
        "spans"
      ] }),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("b", { children: j(v * 1e3) }),
        "duration"
      ] }),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("b", { children: h.meta.tools ?? 0 }),
        "tool calls · ",
        j(b),
        " (",
        Math.round(100 * b / (v * 1e3)),
        "%)"
      ] }),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("b", { children: h.meta.model_spans ?? 0 }),
        "model spans · ",
        j(M),
        " (",
        Math.round(100 * M / (v * 1e3)),
        "%)"
      ] }),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("b", { children: (h.meta.credits ?? 0).toFixed(2) }),
        "credits"
      ] }),
      N > 0 && /* @__PURE__ */ r("span", { style: { color: "var(--danger)" }, children: [
        /* @__PURE__ */ e("b", { style: { color: "var(--danger)" }, children: N }),
        "refused or failed"
      ] }),
      n && /* @__PURE__ */ e("span", { style: { color: "var(--accent)" }, children: "live" })
    ] }),
    /* @__PURE__ */ r("div", { className: "sf-tr-tools", children: [
      /* @__PURE__ */ e("input", { value: u, onChange: (c) => a(c.target.value), placeholder: "Filter spans by name, command or path…", "aria-label": "Filter spans" }),
      /* @__PURE__ */ e("button", { className: "sf-btn", onClick: () => d(/* @__PURE__ */ new Set()), children: "Expand all" }),
      /* @__PURE__ */ e("button", { className: "sf-btn", onClick: () => d(new Set(t.filter((c) => c.kind === "turn").map((c) => c.id))), children: "Turns only" })
    ] }),
    /* @__PURE__ */ r("div", { className: "sf-tr", role: "tree", children: [
      /* @__PURE__ */ r("div", { className: "sf-tr-head", children: [
        /* @__PURE__ */ e("div", { children: "Span" }),
        /* @__PURE__ */ e("div", { className: "sf-tr-axis", children: [0, 0.25, 0.5, 0.75, 1].map((c) => /* @__PURE__ */ e("span", { style: { left: `calc(${c * 100}% - ${c === 1 ? 24 : c === 0 ? -6 : 0}px)` }, children: j(c * v * 1e3) }, c)) })
      ] }),
      o.map(({ sp: c, depth: k, kids: _ }) => {
        const T = (c.start - f) / v * 100, x = Math.max(0.3, (c.end - c.start) / v * 100), I = re(c);
        return /* @__PURE__ */ r("div", { className: "sf-tr-row", role: "treeitem", "aria-selected": p === c.id, "data-sel": p === c.id, onClick: () => s(c.id === p ? null : c.id), children: [
          /* @__PURE__ */ r("div", { style: { paddingLeft: 10 + k * 16 }, children: [
            /* @__PURE__ */ e("span", { className: "sf-caret", onClick: (H) => {
              H.stopPropagation(), _ && w(c.id);
            }, "aria-hidden": "true", children: _ ? l.has(c.id) ? "▸" : "▾" : "" }),
            /* @__PURE__ */ e("span", { className: "sf-dot", style: { background: I, width: 8, height: 8, flex: "none" } }),
            /* @__PURE__ */ e("span", { className: "sf-tr-name", title: q(c), children: q(c) }),
            c.kind === "tool" && c.input && /* @__PURE__ */ e("span", { className: "sf-tr-sub", title: c.input, children: c.input }),
            c.kind === "turn" && c.meta.credits != null && /* @__PURE__ */ r("span", { className: "sf-chip", children: [
              c.meta.credits.toFixed(2),
              " cr"
            ] })
          ] }),
          /* @__PURE__ */ r("div", { children: [
            /* @__PURE__ */ e("div", { className: "sf-tr-track", children: /* @__PURE__ */ e("span", { className: "sf-tr-bar", "data-status": c.status, style: { left: `${T}%`, width: `${x}%`, background: I } }) }),
            /* @__PURE__ */ e("span", { className: "sf-tr-dur", children: j((c.end - c.start) * 1e3) })
          ] })
        ] }, c.id);
      })
    ] }),
    m && /* @__PURE__ */ r("div", { className: "sf-tr-detail", children: [
      /* @__PURE__ */ r("div", { className: "sf-row", style: { marginBottom: 6 }, children: [
        /* @__PURE__ */ e("span", { className: "sf-dot", style: { background: re(m), width: 9, height: 9 } }),
        /* @__PURE__ */ e("b", { style: { color: "var(--text-strong)" }, children: q(m) }),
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
            j((m.start - f) * 1e3)
          ] })
        ] }),
        /* @__PURE__ */ r("span", { children: [
          "duration ",
          /* @__PURE__ */ e("b", { children: j((m.end - m.start) * 1e3) })
        ] }),
        m.meta.approval_ms != null && /* @__PURE__ */ r("span", { children: [
          "approval wait ",
          /* @__PURE__ */ e("b", { children: j(m.meta.approval_ms) })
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
      m.input && /* @__PURE__ */ r(C, { children: [
        /* @__PURE__ */ e("div", { className: "sf-label", children: m.kind === "turn" ? "prompt" : "input" }),
        /* @__PURE__ */ e("pre", { className: "sf-pre", children: m.input })
      ] }),
      m.output && /* @__PURE__ */ r(C, { children: [
        /* @__PURE__ */ e("div", { className: "sf-label", children: m.kind === "turn" ? "stop reason" : "output" }),
        /* @__PURE__ */ e("pre", { className: "sf-pre", children: m.output })
      ] }),
      !m.input && !m.output && /* @__PURE__ */ e("div", { className: "sf-empty", style: { padding: 8 }, children: "No input or output recorded for this span." })
    ] })
  ] });
}
function Te({ run: t, api: n, onClose: l }) {
  var w;
  const [d, p] = y("steps"), [s, u] = y(null), [a, h] = y(null), [f, v] = y(null);
  O(() => {
    let b = !0;
    const M = async () => {
      try {
        if (d === "steps") {
          const m = await n.get(`${L}/runs/${encodeURIComponent(t.id)}/steps`);
          if (!b) return;
          m.error ? v(m.error) : (u(m.steps), v(null));
        } else {
          const m = await n.get(`${L}/runs/${encodeURIComponent(t.id)}/trace`);
          if (!b) return;
          m.error ? v(m.error) : (h(m.found ? m.spans : []), v(null));
        }
      } catch (m) {
        b && v(String(m));
      }
    };
    M();
    const N = t.live ? window.setInterval(M, 4e3) : null;
    return () => {
      b = !1, N && window.clearInterval(N);
    };
  }, [n, t.id, t.live, d]);
  const g = t.session, o = /* @__PURE__ */ e("div", { className: "sf-views", role: "tablist", "aria-label": "Transcript view", children: ["steps", "trace", "json"].map((b) => /* @__PURE__ */ e("button", { role: "tab", "aria-selected": d === b, "data-on": d === b, onClick: () => p(b), children: b === "steps" ? "Steps" : b === "trace" ? "Trace" : "JSON" }, b)) });
  return /* @__PURE__ */ r(
    te,
    {
      onClose: l,
      wide: d !== "steps",
      actions: o,
      title: /* @__PURE__ */ r("span", { className: "sf-row", children: [
        /* @__PURE__ */ e(de, { size: 16, style: { color: P(t.agent) } }),
        F(t.agent),
        " ",
        /* @__PURE__ */ e("span", { style: { color: "var(--muted)", fontWeight: 400 }, children: t.kind }),
        " ",
        /* @__PURE__ */ e(K, { o: t.outcome, live: t.live })
      ] }),
      sub: /* @__PURE__ */ r("span", { children: [
        (g == null ? void 0 : g.title) ?? "",
        " · ",
        (g == null ? void 0 : g.model) ?? "",
        " ",
        g != null && g.effort ? `(${g.effort})` : "",
        " · ",
        z(t.duration_ms),
        " · ",
        (g == null ? void 0 : g.tool_calls) ?? 0,
        " tool calls · ",
        ((w = g == null ? void 0 : g.credits) == null ? void 0 : w.toFixed(2)) ?? "0",
        " credits",
        g != null && g.issue ? ` · #${g.issue}` : "",
        g != null && g.pr ? ` · PR ${g.pr}` : ""
      ] }),
      children: [
        t.detail && /* @__PURE__ */ r("div", { className: "sf-warnbox", children: [
          /* @__PURE__ */ e(Z, { size: 13, style: { verticalAlign: -2 } }),
          " ",
          t.detail
        ] }),
        f && /* @__PURE__ */ e("div", { className: "sf-empty", children: f }),
        d !== "steps" && !a && !f && /* @__PURE__ */ e("div", { className: "sf-empty", children: "Building trace…" }),
        d !== "steps" && a && a.length === 0 && /* @__PURE__ */ e("div", { className: "sf-empty", children: "Transcript not available on this gateway (the run happened on another machine)." }),
        d === "trace" && a && a.length > 0 && /* @__PURE__ */ e(Re, { spans: a, live: t.live }),
        d === "json" && a && a.length > 0 && /* @__PURE__ */ e("pre", { className: "sf-pre", style: { maxHeight: "none" }, children: JSON.stringify(a, null, 2) }),
        d === "steps" && !s && !f && /* @__PURE__ */ e("div", { className: "sf-empty", children: "Loading transcript…" }),
        d === "steps" && s && s.length === 0 && /* @__PURE__ */ e("div", { className: "sf-empty", children: "Transcript not available on this gateway (the run happened on another machine)." }),
        d === "steps" && (s == null ? void 0 : s.map((b, M) => b.kind === "tool" ? /* @__PURE__ */ r("div", { className: "sf-step", children: [
          /* @__PURE__ */ e("span", { className: "sf-dot", style: { marginTop: 5, background: b.ok === !1 ? "var(--danger)" : b.ok ? "var(--ok)" : "var(--muted)" } }),
          /* @__PURE__ */ r("div", { style: { minWidth: 0, flex: 1 }, children: [
            /* @__PURE__ */ r("div", { style: { color: "var(--text-strong)" }, children: [
              b.title,
              " ",
              /* @__PURE__ */ e("span", { style: { color: "var(--muted)", fontSize: 11 }, children: b.tool })
            ] }),
            b.detail && /* @__PURE__ */ e("div", { className: "sf-mono", children: b.detail })
          ] }),
          /* @__PURE__ */ e("span", { style: { color: "var(--muted)", fontSize: 11, whiteSpace: "nowrap" }, children: b.t ? new Date(b.t).toLocaleTimeString() : "" })
        ] }, M) : b.kind === "text" ? /* @__PURE__ */ r("div", { className: "sf-step", children: [
          /* @__PURE__ */ e("span", { className: "sf-dot", style: { marginTop: 5, background: P(t.agent) } }),
          /* @__PURE__ */ e("div", { className: "sf-text", style: { flex: 1 }, children: b.text })
        ] }, M) : /* @__PURE__ */ r("div", { className: "sf-step", style: { color: "var(--muted)" }, children: [
          /* @__PURE__ */ e(xe, { size: 14 }),
          " turn ended (",
          b.reason,
          ")"
        ] }, M)))
      ]
    }
  );
}
function Ae({ state: t }) {
  const n = Math.max(1, ...t.agents.map((s) => s.avg_duration_ms ?? 0)), l = Y(() => {
    var h;
    const s = [], u = /* @__PURE__ */ new Date();
    u.setHours(0, 0, 0, 0);
    for (let f = 13; f >= 0; f--) {
      const v = new Date(u);
      v.setDate(u.getDate() - f), s.push({ day: v.toLocaleDateString([], { weekday: "short" }), completed: 0, failed: 0, credits: 0 });
    }
    const a = u.getTime() / 1e3 - 13 * 86400;
    for (const f of t.runs) {
      if (!f.started_at || f.started_at < a) continue;
      const v = Math.min(13, Math.floor((f.started_at - a) / 86400));
      f.outcome === "completed" ? s[v].completed++ : f.outcome !== "running" && s[v].failed++, s[v].credits += ((h = f.session) == null ? void 0 : h.credits) ?? 0;
    }
    return s;
  }, [t.runs]), d = Math.max(1, ...l.map((s) => s.completed + s.failed)), p = Math.max(1, ...l.map((s) => s.credits));
  return /* @__PURE__ */ r(C, { children: [
    /* @__PURE__ */ e("div", { className: "sf-grid", style: { marginBottom: 16 }, children: t.agents.map((s) => /* @__PURE__ */ r("div", { className: "sf-agent", style: { "--sf-c": P(s.id) }, children: [
      /* @__PURE__ */ r("div", { className: "sf-row", style: { justifyContent: "space-between" }, children: [
        /* @__PURE__ */ r("div", { className: "sf-row", children: [
          /* @__PURE__ */ e(de, { size: 16, style: { color: P(s.id) } }),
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
          z(s.avg_duration_ms),
          " / ",
          z(s.p90_duration_ms)
        ] }),
        /* @__PURE__ */ e("dt", { children: "Avg credits" }),
        /* @__PURE__ */ e("dd", { children: s.avg_credits ?? "–" }),
        /* @__PURE__ */ e("dt", { children: "Model" }),
        /* @__PURE__ */ e("dd", { className: "sf-mono", children: s.model ?? "–" }),
        /* @__PURE__ */ e("dt", { children: "Last run" }),
        /* @__PURE__ */ r("dd", { children: [
          W(s.last_run_at),
          " ",
          s.last_outcome && /* @__PURE__ */ r("span", { style: { color: he(s.last_outcome) }, children: [
            "· ",
            s.last_outcome
          ] })
        ] })
      ] }),
      /* @__PURE__ */ e("div", { className: "sf-bar", title: "Average duration relative to the slowest agent", children: /* @__PURE__ */ e("i", { style: { width: `${Math.round(100 * (s.avg_duration_ms ?? 0) / n)}%` } }) })
    ] }, s.id)) }),
    /* @__PURE__ */ r("div", { className: "sf-grid", children: [
      /* @__PURE__ */ r(B, { children: [
        /* @__PURE__ */ e(E, { children: "Runs per day (14d)" }),
        /* @__PURE__ */ e("div", { className: "sf-spark", style: { "--sf-c": "var(--accent)" }, children: l.map((s, u) => /* @__PURE__ */ e("i", { title: `${s.day}: ${s.completed} ok, ${s.failed} failed`, style: { height: `${Math.round(100 * (s.completed + s.failed) / d)}%`, background: s.failed ? `linear-gradient(to top, var(--danger) ${Math.round(100 * s.failed / Math.max(1, s.completed + s.failed))}%, var(--accent) 0)` : void 0 } }, u)) }),
        /* @__PURE__ */ r("div", { className: "sf-meta", style: { justifyContent: "space-between" }, children: [
          /* @__PURE__ */ e("span", { children: l[0].day }),
          /* @__PURE__ */ e("span", { children: "today" })
        ] })
      ] }),
      /* @__PURE__ */ r(B, { children: [
        /* @__PURE__ */ e(E, { children: "Credits per day (14d)" }),
        /* @__PURE__ */ e("div", { className: "sf-spark", style: { "--sf-c": "var(--warn)" }, children: l.map((s, u) => /* @__PURE__ */ e("i", { title: `${s.day}: ${s.credits.toFixed(1)} credits`, style: { height: `${Math.round(100 * s.credits / p)}%` } }, u)) }),
        /* @__PURE__ */ r("div", { className: "sf-meta", style: { justifyContent: "space-between" }, children: [
          /* @__PURE__ */ e("span", { children: l[0].day }),
          /* @__PURE__ */ e("span", { children: "today" })
        ] })
      ] })
    ] })
  ] });
}
const A = (t, n = 1) => t == null ? "–" : t.toFixed(n), Ee = (t) => t == null ? "–" : t.toLocaleString(), pe = ["delivery-planner", "delivery-implementer", "delivery-reviewer", "delivery-scribe", "github-worker"];
function ae({ parts: t, total: n, height: l = 8 }) {
  const d = Math.max(n, 1e-4);
  return /* @__PURE__ */ e(
    "div",
    {
      style: { display: "flex", height: l, borderRadius: l / 2, overflow: "hidden", background: "var(--bg-elevated)", width: "100%" },
      title: Object.entries(t).map(([p, s]) => `${F(p)} ${s.toFixed(2)}`).join(" · "),
      children: pe.filter((p) => t[p]).map((p) => /* @__PURE__ */ e("span", { style: { width: `${100 * t[p] / d}%`, background: P(p) } }, p))
    }
  );
}
function Be({ costs: t, onOpen: n }) {
  var f, v, g;
  const l = t.totals, d = Math.max(1e-4, ...t.per_day.map((o) => o.credits)), p = Math.max(1e-4, ...t.per_issue.map((o) => o.credits)), [s, u] = y(!1), a = s ? t.per_issue : t.per_issue.slice(0, 10), h = t.per_agent.reduce((o, w) => o + w.credits, 0);
  return /* @__PURE__ */ r("div", { children: [
    /* @__PURE__ */ r("div", { className: "sf-stats", children: [
      /* @__PURE__ */ e(S, { label: "Credits, all runs", value: A(l.credits_total), accent: !0 }),
      /* @__PURE__ */ e(S, { label: "Credits, 7 days", value: A(l.credits_week) }),
      /* @__PURE__ */ e(S, { label: "Per hop (avg)", value: A(l.avg_per_hop, 2) }),
      /* @__PURE__ */ e(S, { label: "Per issue (avg)", value: A(l.avg_per_issue) }),
      /* @__PURE__ */ e(S, { label: "Per delivered issue (median)", value: A(l.median_per_delivered_issue) }),
      /* @__PURE__ */ e(S, { label: "Per shipped issue (avg)", value: A(l.avg_per_shipped_issue) })
    ] }),
    !t.tokens_recorded && /* @__PURE__ */ r("div", { className: "sf-legend", children: [
      /* @__PURE__ */ e("span", { className: "sf-legend-h", children: "Unit" }),
      /* @__PURE__ */ e("span", { children: "Credits are what kiro-cli records for a webhook run; token counts are not written on this surface. Model calls and context size stand in for them." })
    ] }),
    /* @__PURE__ */ r("div", { className: "sf-grid", style: { marginBottom: 16, gridTemplateColumns: "minmax(0,2fr) minmax(0,1fr)" }, children: [
      /* @__PURE__ */ r(B, { children: [
        /* @__PURE__ */ e(E, { children: "Credits per day, last 14 days" }),
        /* @__PURE__ */ e("div", { className: "sf-spark", style: { height: 120, marginTop: 10 }, children: t.per_day.map((o) => /* @__PURE__ */ r(
          "div",
          {
            title: `${o.day}: ${o.credits.toFixed(1)} credits, ${o.runs} runs
${Object.entries(o.by_agent).map(([w, b]) => `${F(w)} ${b.toFixed(1)}`).join(", ")}`,
            style: { flex: 1, display: "flex", flexDirection: "column", justifyContent: "flex-end", height: "100%", borderRadius: "2px 2px 0 0", overflow: "hidden" },
            children: [
              pe.filter((w) => o.by_agent[w]).map((w) => /* @__PURE__ */ e("span", { style: { height: `${Math.round(100 * o.by_agent[w] / d)}%`, background: P(w), display: "block" } }, w)),
              o.credits === 0 && /* @__PURE__ */ e("span", { style: { height: 2, background: "var(--border)", display: "block" } })
            ]
          },
          o.day
        )) }),
        /* @__PURE__ */ r("div", { style: { display: "flex", justifyContent: "space-between", fontSize: 10.5, color: "var(--muted)", marginTop: 4 }, children: [
          /* @__PURE__ */ e("span", { children: (f = t.per_day[0]) == null ? void 0 : f.day.slice(5) }),
          /* @__PURE__ */ e("span", { children: (v = t.per_day[Math.floor(t.per_day.length / 2)]) == null ? void 0 : v.day.slice(5) }),
          /* @__PURE__ */ e("span", { children: (g = t.per_day[t.per_day.length - 1]) == null ? void 0 : g.day.slice(5) })
        ] })
      ] }),
      /* @__PURE__ */ r(B, { children: [
        /* @__PURE__ */ e(E, { children: "By agent" }),
        /* @__PURE__ */ e(ae, { parts: Object.fromEntries(t.per_agent.map((o) => [o.agent, o.credits])), total: h, height: 10 }),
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
              /* @__PURE__ */ e("span", { className: "sf-dot", style: { background: P(o.agent) } }),
              F(o.agent)
            ] }) }),
            /* @__PURE__ */ e("td", { children: o.runs }),
            /* @__PURE__ */ r("td", { children: [
              A(o.credits),
              " ",
              /* @__PURE__ */ r("span", { style: { color: "var(--muted)", fontSize: 11 }, children: [
                h ? Math.round(100 * o.credits / h) : 0,
                "%"
              ] })
            ] }),
            /* @__PURE__ */ e("td", { children: A(o.avg_credits, 2) }),
            /* @__PURE__ */ e("td", { children: A(o.credits_per_minute, 2) })
          ] }, o.agent)) })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ r(B, { children: [
      /* @__PURE__ */ r("div", { className: "sf-row", style: { justifyContent: "space-between" }, children: [
        /* @__PURE__ */ e(E, { children: "Most expensive issues" }),
        t.per_issue.length > 10 && /* @__PURE__ */ e("button", { className: "sf-btn", onClick: () => u((o) => !o), children: s ? "Top 10" : `All ${t.per_issue.length}` })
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
          a.map((o) => /* @__PURE__ */ r("tr", { style: { cursor: "pointer" }, onClick: () => n(o.issue), children: [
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
              /* @__PURE__ */ e("b", { style: { minWidth: 44, textAlign: "right" }, children: A(o.credits) })
            ] }) }),
            /* @__PURE__ */ e("td", { children: o.hops }),
            /* @__PURE__ */ e("td", { children: o.rounds }),
            /* @__PURE__ */ e("td", { children: /* @__PURE__ */ e(R, { tone: ee[o.stage] ?? "var(--muted)", children: o.stage }) }),
            /* @__PURE__ */ e("td", { style: { minWidth: 140 }, children: /* @__PURE__ */ e(ae, { parts: o.by_agent, total: o.credits }) })
          ] }, o.issue)),
          a.length === 0 && /* @__PURE__ */ e("tr", { children: /* @__PURE__ */ e("td", { colSpan: 6, className: "sf-empty", children: "No issue on this board has an agent run recorded on this gateway." }) })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ r(B, { children: [
      /* @__PURE__ */ e(E, { children: "By model" }),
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
          /* @__PURE__ */ e("td", { children: A(o.credits) }),
          /* @__PURE__ */ e("td", { children: A(o.avg_credits, 2) }),
          /* @__PURE__ */ e("td", { children: Ee(o.model_calls) }),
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
function D({ ok: t, unknown: n }) {
  return /* @__PURE__ */ e("span", { className: "sf-dot", style: { background: n ? "var(--muted)" : t ? "var(--ok)" : "var(--danger)", width: 10, height: 10 } });
}
function Fe({ infra: t }) {
  return /* @__PURE__ */ r("div", { className: "sf-grid", children: [
    /* @__PURE__ */ r(B, { children: [
      /* @__PURE__ */ e(E, { children: "Health" }),
      /* @__PURE__ */ r("dl", { className: "sf-kv", style: { gridTemplateColumns: "auto 1fr" }, children: [
        /* @__PURE__ */ e("dt", { children: /* @__PURE__ */ e(D, { ok: t.runner_ok }) }),
        /* @__PURE__ */ r("dd", { children: [
          "Actions runner ",
          t.runner_ok ? "online" : "offline",
          t.runners.map((n) => ` · ${n.name}${n.busy ? " (busy)" : ""}`)
        ] }),
        /* @__PURE__ */ e("dt", { children: /* @__PURE__ */ e(D, { ok: !!t.webhooks_enabled, unknown: t.webhooks_enabled == null }) }),
        /* @__PURE__ */ r("dd", { children: [
          "Inbound webhooks ",
          t.webhooks_enabled == null ? "unknown (switch not readable here)" : t.webhooks_enabled ? "enabled" : "DISABLED"
        ] }),
        /* @__PURE__ */ e("dt", { children: /* @__PURE__ */ e(D, { ok: t.templates_ok }) }),
        /* @__PURE__ */ r("dd", { children: [
          "Agent templates ",
          Object.values(t.templates).filter(Boolean).length,
          "/",
          Object.keys(t.templates).length,
          " installed on this gateway"
        ] }),
        /* @__PURE__ */ e("dt", { children: /* @__PURE__ */ e(D, { ok: t.workflow_failures_recent === 0 }) }),
        /* @__PURE__ */ r("dd", { children: [
          t.workflow_failures_recent,
          " failed workflow runs in the last 30 · last event ",
          W(t.workflow_last_at)
        ] }),
        /* @__PURE__ */ e("dt", { children: /* @__PURE__ */ e(ye, { size: 12 }) }),
        /* @__PURE__ */ r("dd", { children: [
          "Gateway host ",
          /* @__PURE__ */ e("span", { className: "sf-mono", children: t.gateway_host })
        ] })
      ] }),
      t.errors.length > 0 && /* @__PURE__ */ e("div", { className: "sf-warnbox", style: { marginTop: 12 }, children: t.errors.map((n, l) => /* @__PURE__ */ e("div", { children: n }, l)) })
    ] }),
    /* @__PURE__ */ r(B, { children: [
      /* @__PURE__ */ e(E, { children: "Webhook sources" }),
      !t.sources_readable && /* @__PURE__ */ e("div", { className: "sf-empty", children: "Source list not readable from the backend on this host. Check Settings → Webhooks." }),
      t.sources.map((n) => /* @__PURE__ */ r("div", { className: "sf-row", style: { padding: "6px 0", borderBottom: "1px solid var(--border)", fontSize: 12.5 }, children: [
        /* @__PURE__ */ e(D, { ok: n.enabled }),
        /* @__PURE__ */ e("span", { style: { flex: 1 }, children: n.label || n.id }),
        /* @__PURE__ */ e("span", { className: "sf-mono", style: { color: "var(--muted)" }, children: n.agent }),
        n.signed && /* @__PURE__ */ e("span", { className: "sf-chip", children: "signed" }),
        /* @__PURE__ */ e("span", { style: { color: "var(--muted)" }, children: W(n.last_used_at) })
      ] }, n.id))
    ] }),
    /* @__PURE__ */ r(B, { children: [
      /* @__PURE__ */ e(E, { children: "Templates" }),
      Object.entries(t.templates).map(([n, l]) => /* @__PURE__ */ r("div", { className: "sf-row", style: { padding: "6px 0", borderBottom: "1px solid var(--border)", fontSize: 12.5 }, children: [
        /* @__PURE__ */ e(D, { ok: l }),
        /* @__PURE__ */ r("span", { className: "sf-mono", children: [
          n,
          ".json"
        ] }),
        /* @__PURE__ */ e("span", { style: { marginLeft: "auto", color: "var(--muted)" }, children: l ? "~/.kiro/agents" : "run scripts/install-agent.sh" })
      ] }, n))
    ] }),
    /* @__PURE__ */ r(B, { children: [
      /* @__PURE__ */ e(E, { children: "Recent workflow runs" }),
      t.workflow_recent.map((n) => /* @__PURE__ */ r("div", { className: "sf-row", style: { padding: "6px 0", borderBottom: "1px solid var(--border)", fontSize: 12.5 }, children: [
        /* @__PURE__ */ e(D, { ok: n.conclusion === "success", unknown: !n.conclusion }),
        /* @__PURE__ */ e("a", { className: "sf-link", href: n.url, target: "_blank", rel: "noreferrer", style: { flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, children: n.title || n.name }),
        /* @__PURE__ */ e("span", { className: "sf-mono", style: { color: "var(--muted)" }, children: n.event }),
        /* @__PURE__ */ e("span", { style: { color: "var(--muted)" }, children: W(n.created_at) })
      ] }, n.id))
    ] })
  ] });
}
const U = { pass: "var(--ok)", warn: "var(--warn)", fail: "var(--danger)", info: "var(--info)", "n/a": "var(--muted)", high: "var(--danger)", medium: "var(--warn)", low: "var(--info)" }, me = (t) => t == null ? "var(--muted)" : t >= 80 ? "var(--ok)" : t >= 50 ? "var(--warn)" : "var(--danger)", G = (t) => t === "collecting" || t === "judging";
function Pe({ state: t, api: n }) {
  const [l, d] = y([]), [p, s] = y(""), [u, a] = y(""), [h, f] = y(null), [v, g] = y(!1), [o, w] = y(null), [b, M] = y(null), [N, m] = y(null), [c, k] = y("");
  O(() => {
    (async () => {
      try {
        const i = await n.get(`${L}/evals/models`);
        m(i), k(($) => $ || i.default);
      } catch {
      }
    })();
  }, [n]);
  const _ = ce(async () => {
    try {
      const i = await n.get(`${L}/evals`);
      d(i.evals || []), s(i.judge_problem || ""), M(i.running ?? null);
    } catch (i) {
      f(i instanceof Error ? i.message : String(i));
    }
  }, [n]), T = !!b, x = async (i) => {
    try {
      await n.post(`${L}/evals/${encodeURIComponent(i)}/cancel`, {});
    } catch ($) {
      f($ instanceof Error ? $.message : String($));
    }
    await _();
  };
  O(() => {
    _();
    const i = window.setInterval(() => void _(), T ? 4e3 : 2e4);
    return () => window.clearInterval(i);
  }, [_, T]);
  const I = t.board.filter((i) => i.pr).map((i) => i.pr).filter((i, $, X) => X.findIndex((ue) => ue.number === i.number) === $), H = async () => {
    const i = parseInt(u, 10);
    if (!i) {
      f("Pick a pull request first");
      return;
    }
    g(!0), f(null);
    try {
      const $ = await n.post(`${L}/evals`, { pr: i, repo: t.repo, model: c });
      $.error && f($.error), await _();
    } catch ($) {
      f($ instanceof Error ? $.message : String($));
    } finally {
      g(!1);
    }
  };
  return /* @__PURE__ */ r(C, { children: [
    /* @__PURE__ */ e("div", { style: { marginBottom: 14 }, children: /* @__PURE__ */ r(B, { children: [
      /* @__PURE__ */ e(E, { children: "Evaluate a delivery PR end to end" }),
      /* @__PURE__ */ e("div", { style: { fontSize: 12.5, color: "var(--muted)", margin: "4px 0 10px" }, children: "A script joins every agent run with the GitHub record and checks the facts. Then a read-only Opus evaluator scores each agent and suggests one fix per problem. Nothing is changed for you." }),
      /* @__PURE__ */ r("div", { className: "sf-row", style: { gap: 8, flexWrap: "wrap" }, children: [
        /* @__PURE__ */ r("select", { "aria-label": "Pull request", value: u, onChange: (i) => a(i.target.value), style: { background: "var(--bg-elevated)", color: "var(--text)", border: "1px solid var(--border)", borderRadius: 6, padding: "5px 8px", font: "inherit", minWidth: 280 }, children: [
          /* @__PURE__ */ e("option", { value: "", children: "Pick a PR…" }),
          I.map((i) => /* @__PURE__ */ r("option", { value: i.number, children: [
            "#",
            i.number,
            " ",
            i.title.slice(0, 60)
          ] }, i.number))
        ] }),
        /* @__PURE__ */ e("input", { "aria-label": "PR number", placeholder: "or PR #", value: u, onChange: (i) => a(i.target.value.replace(/\D/g, "")), style: { width: 90, background: "var(--card)", color: "var(--text)", border: "1px solid var(--border)", borderRadius: 6, padding: "5px 8px", font: "inherit" } }),
        /* @__PURE__ */ e("label", { htmlFor: "sf-eval-model", style: { color: "var(--muted)", fontSize: 12 }, children: "Model" }),
        /* @__PURE__ */ e("select", { id: "sf-eval-model", value: c, onChange: (i) => k(i.target.value), style: { background: "var(--bg-elevated)", color: "var(--text)", border: "1px solid var(--border)", borderRadius: 6, padding: "5px 8px", font: "inherit" }, children: ((N == null ? void 0 : N.models) ?? ["claude-opus-5.5"]).map((i) => /* @__PURE__ */ r("option", { value: i, children: [
          i,
          i === (N == null ? void 0 : N.default) ? " (default)" : ""
        ] }, i)) }),
        /* @__PURE__ */ r("button", { className: "sf-btn", disabled: v || T, onClick: () => void H(), style: { borderColor: "var(--accent)", color: "var(--accent)" }, children: [
          /* @__PURE__ */ e(J, { size: 13 }),
          " ",
          T ? "Eval running…" : v ? "Starting…" : "Run eval"
        ] })
      ] }),
      (N == null ? void 0 : N.source) === "fallback" && /* @__PURE__ */ r("div", { style: { fontSize: 11.5, color: "var(--muted)", marginTop: 8 }, children: [
        "Showing the default models only: the gateway's model list could not be read (",
        N.error || "empty list",
        ")."
      ] }),
      p && /* @__PURE__ */ r("div", { className: "sf-warnbox", style: { marginTop: 10, marginBottom: 0 }, children: [
        /* @__PURE__ */ e(Z, { size: 13, style: { verticalAlign: -2 } }),
        " Script checks will run, but the evaluator cannot start: ",
        p,
        "."
      ] }),
      h && /* @__PURE__ */ e("div", { className: "sf-warnbox", style: { marginTop: 10, marginBottom: 0 }, children: h })
    ] }) }),
    l.length === 0 ? /* @__PURE__ */ e("div", { className: "sf-empty", children: "No evals yet." }) : /* @__PURE__ */ r("table", { className: "sf-table", children: [
      /* @__PURE__ */ e("thead", { children: /* @__PURE__ */ r("tr", { children: [
        /* @__PURE__ */ e("th", { children: "PR" }),
        /* @__PURE__ */ e("th", { children: "Started" }),
        /* @__PURE__ */ e("th", { children: "Model" }),
        /* @__PURE__ */ e("th", { children: "State" }),
        /* @__PURE__ */ e("th", { children: "Score" }),
        /* @__PURE__ */ e("th", { children: "Runs" }),
        /* @__PURE__ */ e("th", { children: "Pipeline credits" }),
        /* @__PURE__ */ e("th", { children: "Waits" }),
        /* @__PURE__ */ e("th", { children: "Checks" }),
        /* @__PURE__ */ e("th", { children: "Eval credits" }),
        /* @__PURE__ */ e("th", {})
      ] }) }),
      /* @__PURE__ */ e("tbody", { children: l.map((i) => {
        var $;
        return /* @__PURE__ */ r("tr", { onClick: () => w(i.id), style: { cursor: "pointer" }, children: [
          /* @__PURE__ */ r("td", { className: "sf-mono", children: [
            "#",
            i.pr
          ] }),
          /* @__PURE__ */ e("td", { children: V(i.started_at) }),
          /* @__PURE__ */ e("td", { className: "sf-mono", children: i.model || "–" }),
          /* @__PURE__ */ e("td", { children: /* @__PURE__ */ r(R, { tone: i.state === "done" ? "var(--ok)" : G(i.state) ? "var(--accent)" : i.state === "collected" ? "var(--warn)" : "var(--danger)", children: [
            G(i.state) && /* @__PURE__ */ e("span", { className: "sf-dot sf-pulse", style: { background: "var(--accent)", width: 7, height: 7 } }),
            i.state
          ] }) }),
          /* @__PURE__ */ r("td", { children: [
            i.score != null ? /* @__PURE__ */ e("b", { style: { color: me(i.score) }, children: i.score }) : "–",
            " ",
            i.verdict && /* @__PURE__ */ e("span", { style: { color: "var(--muted)", fontSize: 11 }, children: i.verdict })
          ] }),
          /* @__PURE__ */ e("td", { children: (($ = i.numbers) == null ? void 0 : $.runs) ?? "–" }),
          /* @__PURE__ */ e("td", { children: i.numbers ? i.numbers.credits.toFixed(1) : "–" }),
          /* @__PURE__ */ e("td", { children: i.numbers ? z(i.numbers.wait_s * 1e3) : "–" }),
          /* @__PURE__ */ e("td", { children: i.numbers ? /* @__PURE__ */ r(C, { children: [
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
          /* @__PURE__ */ e("td", { children: G(i.state) && /* @__PURE__ */ r("button", { className: "sf-btn", onClick: (X) => {
            X.stopPropagation(), x(i.id);
          }, children: [
            /* @__PURE__ */ e(oe, { size: 12 }),
            " Cancel"
          ] }) })
        ] }, i.id);
      }) })
    ] }),
    o && /* @__PURE__ */ e(Ie, { id: o, api: n, onClose: () => w(null) })
  ] });
}
function Ie({ id: t, api: n, onClose: l }) {
  const [d, p] = y(null);
  O(() => {
    let a = !1;
    const h = async () => {
      try {
        const f = await n.get(`${L}/evals/${encodeURIComponent(t)}`);
        a || p(f), !a && G(f.state) && window.setTimeout(() => void h(), 4e3);
      } catch {
      }
    };
    return h(), () => {
      a = !0;
    };
  }, [n, t]);
  const s = d == null ? void 0 : d.report, u = d == null ? void 0 : d.numbers;
  return /* @__PURE__ */ e(te, { wide: !0, title: /* @__PURE__ */ r(C, { children: [
    "Eval · PR #",
    (d == null ? void 0 : d.pr) ?? "",
    " ",
    (s == null ? void 0 : s.overall.score) != null && /* @__PURE__ */ r("span", { style: { color: me(s.overall.score), marginLeft: 8 }, children: [
      s.overall.score,
      "/100 ",
      s.overall.verdict
    ] })
  ] }), sub: d ? `${d.repo} · ${d.model || ""} · ${d.state}${d.error ? ` · ${d.error}` : ""}` : "Loading…", onClose: l, children: d ? /* @__PURE__ */ r(C, { children: [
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
        /* @__PURE__ */ e("b", { children: z(u.agent_ms) }),
        "agent time"
      ] }),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("b", { children: u.wall_s != null ? z(u.wall_s * 1e3) : "–" }),
        "wall clock"
      ] }),
      /* @__PURE__ */ r("span", { children: [
        /* @__PURE__ */ e("b", { children: z(u.wait_s * 1e3) }),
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
    G(d.state) && /* @__PURE__ */ r("div", { className: "sf-text", style: { marginBottom: 12 }, children: [
      /* @__PURE__ */ e(ne, { size: 13, className: "sf-pulse", style: { color: "var(--accent)", verticalAlign: -2 } }),
      " ",
      d.state === "collecting" ? "Collecting runs and GitHub record…" : d.awaiting_approval ? "Waiting for your approval to start the evaluator (dashboard Approvals)." : "The evaluator is reading the trace…"
    ] }),
    s && /* @__PURE__ */ r(C, { children: [
      /* @__PURE__ */ e("div", { className: "sf-label", children: "Summary" }),
      /* @__PURE__ */ e("div", { className: "sf-text", style: { marginBottom: 12 }, children: s.summary }),
      /* @__PURE__ */ e("div", { className: "sf-label", children: "Findings and fixes" }),
      s.findings.length === 0 && /* @__PURE__ */ e("div", { className: "sf-empty", children: "No findings." }),
      s.findings.map((a) => /* @__PURE__ */ r("div", { className: "sf-tr-detail", style: { borderLeft: `4px solid ${U[a.severity] || "var(--border)"}` }, children: [
        /* @__PURE__ */ r("div", { className: "sf-row", style: { marginBottom: 6, flexWrap: "wrap" }, children: [
          /* @__PURE__ */ e("b", { className: "sf-mono", children: a.id }),
          /* @__PURE__ */ e(R, { tone: U[a.severity] || "var(--muted)", children: a.severity }),
          /* @__PURE__ */ e("span", { className: "sf-chip", children: a.agent }),
          /* @__PURE__ */ e("span", { style: { color: "var(--text-strong)", fontWeight: 500 }, children: a.what })
        ] }),
        /* @__PURE__ */ r("div", { style: { fontSize: 12, color: "var(--muted)", marginBottom: 6 }, children: [
          "Evidence: ",
          a.evidence
        ] }),
        /* @__PURE__ */ r("div", { className: "sf-row", style: { fontSize: 12 }, children: [
          /* @__PURE__ */ r("span", { className: "sf-chip", children: [
            "fix: ",
            a.fix.type
          ] }),
          a.fix.target && /* @__PURE__ */ e("span", { className: "sf-mono", children: a.fix.target })
        ] }),
        /* @__PURE__ */ e("div", { className: "sf-pre", children: a.fix.change })
      ] }, a.id)),
      s.human_steps.length > 0 && /* @__PURE__ */ r(C, { children: [
        /* @__PURE__ */ e("div", { className: "sf-label", style: { marginTop: 14 }, children: "For you to do" }),
        /* @__PURE__ */ e("ol", { style: { margin: "6px 0 12px 18px", fontSize: 12.5 }, children: s.human_steps.map((a, h) => /* @__PURE__ */ e("li", { children: a }, h)) })
      ] }),
      /* @__PURE__ */ e("div", { className: "sf-label", style: { marginTop: 14 }, children: "Scores" }),
      /* @__PURE__ */ r("table", { className: "sf-table", style: { marginBottom: 14 }, children: [
        /* @__PURE__ */ e("thead", { children: /* @__PURE__ */ r("tr", { children: [
          /* @__PURE__ */ e("th", { children: "Agent" }),
          /* @__PURE__ */ e("th", { children: "Check" }),
          /* @__PURE__ */ e("th", { children: "Result" }),
          /* @__PURE__ */ e("th", { children: "Evidence" })
        ] }) }),
        /* @__PURE__ */ e("tbody", { children: s.scores.map((a, h) => /* @__PURE__ */ r("tr", { children: [
          /* @__PURE__ */ e("td", { children: a.agent }),
          /* @__PURE__ */ e("td", { children: a.check }),
          /* @__PURE__ */ e("td", { children: /* @__PURE__ */ e(R, { tone: U[a.result] || "var(--muted)", children: a.result }) }),
          /* @__PURE__ */ e("td", { style: { fontSize: 12, color: "var(--muted)" }, children: a.evidence })
        ] }, h)) })
      ] })
    ] }),
    d.hops && d.hops.length > 0 && /* @__PURE__ */ r(C, { children: [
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
        /* @__PURE__ */ e("tbody", { children: d.hops.map((a) => {
          var h;
          return /* @__PURE__ */ r("tr", { children: [
            /* @__PURE__ */ e("td", { children: a.n }),
            /* @__PURE__ */ e("td", { children: F(a.agent || "") }),
            /* @__PURE__ */ e("td", { className: "sf-mono", children: a.kind }),
            /* @__PURE__ */ e("td", { children: /* @__PURE__ */ e(K, { o: a.outcome || "?" }) }),
            /* @__PURE__ */ e("td", { children: z(a.duration_ms) }),
            /* @__PURE__ */ e("td", { children: (h = a.credits) == null ? void 0 : h.toFixed(1) }),
            /* @__PURE__ */ e("td", { children: a.tool_calls })
          ] }, a.n);
        }) })
      ] })
    ] }),
    d.checks && /* @__PURE__ */ r(C, { children: [
      /* @__PURE__ */ e("div", { className: "sf-label", children: "Script checks" }),
      d.checks.length === 0 && /* @__PURE__ */ e("div", { className: "sf-empty", children: "None." }),
      d.checks.map((a, h) => /* @__PURE__ */ r("div", { className: "sf-step", children: [
        /* @__PURE__ */ e(R, { tone: U[a.level] || "var(--muted)", children: a.level }),
        /* @__PURE__ */ r("div", { style: { minWidth: 0 }, children: [
          /* @__PURE__ */ r("div", { children: [
            /* @__PURE__ */ e("b", { children: a.check }),
            a.count && a.count > 1 ? ` ×${a.count}` : "",
            " ",
            /* @__PURE__ */ r("span", { style: { color: "var(--muted)" }, children: [
              "· ",
              F(a.agent),
              a.run ? ` · run ${a.run}` : ""
            ] })
          ] }),
          /* @__PURE__ */ e("div", { className: "sf-mono", children: a.evidence })
        ] })
      ] }, h))
    ] })
  ] }) : /* @__PURE__ */ e("div", { className: "sf-empty", children: "Loading…" }) });
}
function He() {
  var T;
  const { state: t, error: n, loading: l, reload: d, api: p, showAll: s, setShowAll: u } = _e(), [a, h] = y(null), f = (x) => {
    if (t != null && t.board.some((I) => I.issue === x)) {
      N(x);
      return;
    }
    h(x), u(!0);
  };
  O(() => {
    a != null && (t != null && t.board.some((x) => x.issue === a)) && (N(a), h(null));
  }, [a, t]);
  const [v, g] = y("board"), [o, w] = y(null), b = async (x) => {
    if (!(!t || x === t.repo)) {
      w(x);
      try {
        await p.post(`${L}/config`, { repo: x }), await d();
      } finally {
        w(null);
      }
    }
  }, [M, N] = y(null), [m, c] = y(null), k = (t == null ? void 0 : t.board.find((x) => x.issue === M)) ?? null, _ = m ? (t == null ? void 0 : t.runs.find((x) => x.id === m.id || x.session_key && x.session_key === m.session_key)) ?? m : null;
  return /* @__PURE__ */ r("div", { className: "sf-root", children: [
    /* @__PURE__ */ e("style", { children: Ne }),
    /* @__PURE__ */ e(
      ge,
      {
        title: "Software Factory",
        subtitle: t ? `${t.repo} · ${t.stats.live_runs > 0 ? `${t.stats.live_runs} agent${t.stats.live_runs > 1 ? "s" : ""} running` : "idle"} · refreshed ${W(t.generated_at)}` : "Issue to merged PR, observed end to end"
      }
    ),
    /* @__PURE__ */ r("div", { className: "sf-body", children: [
      n && /* @__PURE__ */ r("div", { className: "sf-warnbox", children: [
        /* @__PURE__ */ e(Z, { size: 13, style: { verticalAlign: -2 } }),
        " ",
        n
      ] }),
      l && !t && /* @__PURE__ */ e("div", { className: "sf-empty", children: "Reading GitHub and the gateway…" }),
      t && /* @__PURE__ */ r(C, { children: [
        /* @__PURE__ */ r("div", { className: "sf-row", style: { gap: 8, marginBottom: 12 }, children: [
          /* @__PURE__ */ e("label", { htmlFor: "sf-repo", style: { color: "var(--muted)", fontSize: 12 }, children: "Repository" }),
          /* @__PURE__ */ e(
            "select",
            {
              id: "sf-repo",
              value: o ?? t.repo,
              disabled: !!o,
              onChange: (x) => void b(x.target.value),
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
          /* @__PURE__ */ e(S, { label: "In flight", value: String(t.stats.in_flight), accent: !0 }),
          /* @__PURE__ */ e(S, { label: "Stuck (idle > 1h)", value: String(t.stats.stuck ?? 0) }),
          /* @__PURE__ */ e(S, { label: "Ready to merge", value: String(t.stats.ready) }),
          /* @__PURE__ */ e(S, { label: "Shipped", value: String(t.stats.shipped) }),
          /* @__PURE__ */ e(S, { label: "Median agent time", value: t.stats.median_cycle_s != null ? z(t.stats.median_cycle_s * 1e3) : "–" }),
          /* @__PURE__ */ e(S, { label: "Median merge wait", value: t.stats.median_merge_wait_s != null ? z(t.stats.median_merge_wait_s * 1e3) : "–" }),
          /* @__PURE__ */ e(S, { label: "Review rounds / PR", value: t.stats.avg_rounds != null ? String(t.stats.avg_rounds) : "–" }),
          /* @__PURE__ */ e(S, { label: `Gate pass (${t.stats.gate_results ?? 0})`, value: t.stats.pass_rate != null ? `${t.stats.pass_rate}%` : "–" }),
          /* @__PURE__ */ e(S, { label: "Run success (7d)", value: t.stats.run_success_rate != null ? `${t.stats.run_success_rate}%` : "–" }),
          /* @__PURE__ */ e(S, { label: "Credits (7d)", value: t.stats.credits_week.toFixed(1) }),
          /* @__PURE__ */ e(S, { label: "Lessons", value: ((T = t.stats.learner) == null ? void 0 : T.lessons) != null ? String(t.stats.learner.lessons) : "–" })
        ] }),
        /* @__PURE__ */ r("div", { className: "sf-row", style: { justifyContent: "space-between", flexWrap: "wrap" }, children: [
          /* @__PURE__ */ e($e, { value: v, onChange: g, items: [["board", "Board"], ["runs", "Agent runs"], ["agents", "Agents"], ["costs", "Costs"], ["evals", "Evals"], ["infra", "Infrastructure"]] }),
          /* @__PURE__ */ r("div", { className: "sf-row", style: { marginBottom: 16 }, children: [
            /* @__PURE__ */ e("span", { className: "sf-row", style: { fontSize: 12, color: "var(--muted)" }, children: t.stats.live_runs > 0 ? /* @__PURE__ */ r(C, { children: [
              /* @__PURE__ */ e(ne, { size: 13, className: "sf-pulse", style: { color: "var(--accent)" } }),
              " live"
            ] }) : /* @__PURE__ */ r(C, { children: [
              /* @__PURE__ */ e(ve, { size: 13 }),
              " polling"
            ] }) }),
            /* @__PURE__ */ r("button", { className: "sf-btn", onClick: d, children: [
              /* @__PURE__ */ e(be, { size: 13 }),
              " Refresh"
            ] })
          ] })
        ] }),
        v === "board" && /* @__PURE__ */ e(Ce, { state: t, onOpen: (x) => N(x.issue), showAll: s, onToggleAll: u }),
        v === "runs" && /* @__PURE__ */ e(Me, { runs: t.runs, onWatch: c }),
        v === "agents" && /* @__PURE__ */ e(Ae, { state: t }),
        v === "costs" && /* @__PURE__ */ e(Be, { costs: t.costs, onOpen: f }),
        v === "evals" && /* @__PURE__ */ e(Pe, { state: t, api: p }),
        v === "infra" && /* @__PURE__ */ e(Fe, { infra: t.infra })
      ] })
    ] }),
    k && !m && /* @__PURE__ */ e(ze, { it: k, runs: t.runs, onClose: () => N(null), onWatch: c }),
    _ && /* @__PURE__ */ e(Te, { run: _, api: p, onClose: () => c(null) })
  ] });
}
export {
  He as default
};
