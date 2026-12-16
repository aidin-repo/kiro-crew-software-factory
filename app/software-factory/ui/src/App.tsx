import { useAppApi } from '@kirocrew/app-sdk'
import { Card, CardTitle, PageHeader, StatCard } from '@kirocrew/app-sdk/ui'
import {
  Activity, AlertTriangle, Bot, CheckCircle2, CircleDot, Clock, ExternalLink, Eye,
  GitPullRequest, RefreshCw, Server, X, Zap,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

// ---------------------------------------------------------------------------
// Types (mirror backend/server.py)
// ---------------------------------------------------------------------------

type Stage = { id: string; label: string; agent: string | null }
type Hop = { id: string; agent: string; kind: string; outcome: string; started_at: number | null; duration_ms: number | null; credits: number | null; live: boolean }
type PR = { number: number; url: string; title: string; labels: string[]; state: string; merged_at: number | null; review_decision: string | null; checks: string | null }
type Item = {
  issue: number; title: string; url: string; state: string; labels: string[]; stage: string; stage_since: number | null
  created_at: number | null; closed_at: number | null; pr: PR | null; docs_pr: { number: number; url: string } | null
  rounds: number; hops: Hop[]; live_agent: string | null; credits: number; last_activity: number | null
  ready_at?: number | null; agent_cycle_s?: number | null; merge_wait_s?: number | null; parked_ever?: boolean; stuck?: boolean
}
type Session = {
  found: boolean; agent?: string; model?: string; effort?: string; status?: string; title?: string; tool_calls: number
  tools: Record<string, number>; model_calls: number; credits: number; elapsed_ms: number | null; issue: number | null; pr: number | null; last_text: string
}
type Run = {
  id: string; kind: string; agent: string; workflow_run_id: number; attempt: number; outcome: string; started_at: number | null
  duration_ms: number | null; delivered: boolean; detail: string; session_key: string | null; live: boolean; session: Session | null
}
type AgentStat = {
  id: string; label: string; role: string; runs: number; completed: number; failed: number; live: number
  avg_duration_ms: number | null; p90_duration_ms: number | null; avg_credits: number | null; model: string | null
  last_run_at: number | null; last_outcome: string | null; installed: boolean
}
type Infra = {
  repo: string; runners: { name: string; status: string; busy: boolean; labels: string[] }[]; runner_ok: boolean
  workflow_recent: { id: number; name: string; event: string; status: string; conclusion: string | null; created_at: number | null; url: string; title: string }[]
  workflow_failures_recent: number; workflow_last_at: number | null; webhooks_enabled: boolean | null
  sources: { id: string; label: string; agent: string; enabled: boolean; signed: boolean; last_used_at: number | null }[]
  sources_readable: boolean; templates: Record<string, boolean>; templates_ok: boolean; gateway_host: string; errors: string[]
}
type Stats = {
  in_flight: number; ready: number; parked: number; shipped: number; by_stage: Record<string, number>; median_cycle_s: number | null
  pass_rate: number | null; runs_total: number; runs_week: number; runs_completed: number; runs_failed: number; live_runs: number
  credits_total: number; credits_week: number; run_success_rate: number | null
  stuck?: number; waiting_owner?: number; median_merge_wait_s?: number | null; avg_rounds?: number | null
  first_pass_rate?: number | null; gate_results?: number; parked_ever?: number; dispatch_failed?: number
  learner?: { prs: number; merged: number; closed_unmerged: number; open: number; lessons: number | null; last_pr_at: number | null }
}
type CostIssue = { issue: number; title: string; url: string; stage: string; pr: number | null; hops: number; rounds: number; credits: number; by_agent: Record<string, number>; last_activity: number | null }
type CostAgent = { agent: string; runs: number; credits: number; model_calls: number; tool_calls: number; duration_ms: number; avg_credits: number | null; credits_per_minute: number | null }
type CostModel = { model: string; runs: number; credits: number; model_calls: number; avg_credits: number | null; avg_context_chars: number | null }
type CostDay = { day: string; credits: number; runs: number; by_agent: Record<string, number> }
type Costs = {
  unit: string; tokens_recorded: boolean
  totals: { credits_total: number; credits_week: number; runs: number; issues_with_cost: number; avg_per_issue: number | null; median_per_delivered_issue: number | null; avg_per_shipped_issue: number | null; avg_per_hop: number | null }
  per_issue: CostIssue[]; per_agent: CostAgent[]; per_model: CostModel[]; per_day: CostDay[]
}
type State = { generated_at: number; repo: string; repos?: string[]; stages: Stage[]; stats: Stats; board: Item[]; board_total: number; board_limit: number; runs: Run[]; agents: AgentStat[]; costs: Costs; infra: Infra }
type Step = { t: string; kind: 'tool' | 'text' | 'end'; tool?: string; title?: string; detail?: string; status?: string; ok?: boolean | null; text?: string; reason?: string }
type Span = {
  id: string; parent: string | null; kind: 'run' | 'turn' | 'model' | 'tool'; name: string; start: number; end: number
  status: 'ok' | 'error' | 'denied' | 'running' | 'pending' | 'warn'; input: string; output: string
  meta: { title?: string; tool?: string; kind?: string; approval_ms?: number; credits?: number; model_calls?: number; tools?: number; context_pct?: number; model?: string; turns?: number; model_spans?: number }
}

const API = '/apps/software-factory/api'

// ---------------------------------------------------------------------------
// Formatting
// ---------------------------------------------------------------------------

const fmtDur = (ms: number | null | undefined) => {
  if (ms == null) return '–'
  const s = Math.round(ms / 1000)
  if (s < 60) return `${s}s`
  const m = Math.floor(s / 60)
  if (m < 60) return `${m}m ${s % 60}s`
  const h = Math.floor(m / 60)
  return `${h}h ${m % 60}m`
}
const fmtAgo = (ts: number | null | undefined) => {
  if (!ts) return '–'
  const s = Math.max(0, Date.now() / 1000 - ts)
  if (s < 60) return `${Math.round(s)}s ago`
  if (s < 3600) return `${Math.round(s / 60)}m ago`
  if (s < 86400) return `${Math.round(s / 3600)}h ago`
  return `${Math.round(s / 86400)}d ago`
}
const fmtTime = (ts: number | null | undefined) => (ts ? new Date(ts * 1000).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '–')
const shortAgent = (a: string) => a.replace('delivery-', '').replace('github-', '')

const AGENT_HUE: Record<string, string> = {
  'delivery-planner': 'var(--info)',
  'delivery-implementer': 'var(--accent)',
  'delivery-reviewer': 'var(--warn)',
  'delivery-scribe': 'var(--ok)',
  'github-worker': 'var(--muted-strong)',
  'pr-gate': 'var(--text)',
}
const agentColor = (a: string) => AGENT_HUE[a] ?? 'var(--muted)'

const STAGE_TONE: Record<string, string> = {
  planning: 'var(--info)', 'needs-owner': 'var(--warn)', implementing: 'var(--accent)', review: 'var(--warn)',
  fixing: 'var(--warn)', gate: 'var(--muted-strong)', approving: 'var(--muted-strong)', ready: 'var(--ok)', parked: 'var(--danger)', shipped: 'var(--ok)',
}
const outcomeTone = (o: string) => (o === 'completed' ? 'var(--ok)' : o === 'running' ? 'var(--accent)' : 'var(--danger)')

// ---------------------------------------------------------------------------
// Styles: theme variables only, so light/dark and every palette work
// ---------------------------------------------------------------------------

const CSS = `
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
`

// ---------------------------------------------------------------------------
// Data hook
// ---------------------------------------------------------------------------

function useFactory() {
  const api = useAppApi()
  const [state, setState] = useState<State | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [showAll, setShowAll] = useState(false)
  const timer = useRef<number | null>(null)

  const load = useCallback(async (force = false) => {
    try {
      const q = [force ? 'refresh=1' : '', showAll ? 'limit=0' : ''].filter(Boolean).join('&')
      const data = (await api.get(`${API}/state${q ? `?${q}` : ''}`)) as State
      setState(data)
      setError(null)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setLoading(false)
    }
  }, [api, showAll])

  useEffect(() => {
    void load()
    const tick = () => {
      const live = (state?.stats.live_runs ?? 0) > 0
      timer.current = window.setTimeout(async () => { await load(); tick() }, live ? 5000 : 15000)
    }
    tick()
    return () => { if (timer.current) window.clearTimeout(timer.current) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [load])

  return { state, error, loading, reload: () => load(true), api, showAll, setShowAll }
}

// ---------------------------------------------------------------------------
// Pieces
// ---------------------------------------------------------------------------

function Pill({ tone, children }: { tone: string; children: React.ReactNode }) {
  return <span className="sf-pill" style={{ background: `color-mix(in srgb, ${tone} 16%, transparent)`, color: tone }}>{children}</span>
}

function Outcome({ o, live }: { o: string; live?: boolean }) {
  const tone = outcomeTone(o)
  return (
    <Pill tone={tone}>
      <span className={`sf-dot ${live ? 'sf-pulse' : ''}`} style={{ background: tone, width: 7, height: 7 }} />
      {o}
    </Pill>
  )
}

function Tabs({ value, onChange, items }: { value: string; onChange: (v: string) => void; items: [string, string][] }) {
  return (
    <div className="sf-tabs" role="tablist">
      {items.map(([id, label]) => (
        <button key={id} role="tab" aria-selected={value === id} data-on={value === id} className="sf-tab" onClick={() => onChange(id)}>{label}</button>
      ))}
    </div>
  )
}

function Drawer({ title, sub, onClose, children, wide, actions }: { title: React.ReactNode; sub?: React.ReactNode; onClose: () => void; children: React.ReactNode; wide?: boolean; actions?: React.ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  return (
    <>
      <div className="sf-scrim" onClick={onClose} />
      <aside className="sf-drawer" data-wide={!!wide} role="dialog" aria-modal="true">
        <div className="sf-dhead">
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ fontWeight: 600, fontSize: 15, color: 'var(--text-strong)' }}>{title}</div>
            {sub && <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 3 }}>{sub}</div>}
          </div>
          {actions}
          <button className="sf-x" onClick={onClose} aria-label="Close" style={{ marginLeft: 4 }}><X size={16} /></button>
        </div>
        <div className="sf-dbody">{children}</div>
      </aside>
    </>
  )
}

// ---------------------------------------------------------------------------
// Board
// ---------------------------------------------------------------------------

function BoardCard({ it, onOpen }: { it: Item; onOpen: () => void }) {
  const live = !!it.live_agent
  return (
    <div className="sf-card" data-live={live} onClick={onOpen} role="button" tabIndex={0} onKeyDown={e => e.key === 'Enter' && onOpen()}>
      <div className="sf-row" style={{ justifyContent: 'space-between', marginBottom: 4 }}>
        <span className="sf-mono" style={{ color: 'var(--muted)' }}>#{it.issue}</span>
        {live && <Pill tone="var(--accent)"><span className="sf-dot sf-pulse" style={{ background: 'var(--accent)', width: 7, height: 7 }} />{shortAgent(it.live_agent!)}</Pill>}
        {!live && it.stuck && <Pill tone="var(--danger)">stuck</Pill>}
        {!live && it.pr?.checks && <span className="sf-dot" title={`CI ${it.pr.checks}`} style={{ background: it.pr.checks === 'passing' ? 'var(--ok)' : it.pr.checks === 'failing' ? 'var(--danger)' : 'var(--warn)' }} />}
      </div>
      <div className="sf-cardtitle">{it.title}</div>
      <div className="sf-meta">
        <span title="Last activity"><Clock size={11} style={{ verticalAlign: -1 }} /> {fmtAgo(it.last_activity ?? it.stage_since)}</span>
        {it.pr && <span><GitPullRequest size={11} style={{ verticalAlign: -1 }} /> PR {it.pr.number}</span>}
        {it.rounds > 1 && <span>{it.rounds} rounds</span>}
        {it.credits > 0 && <span><Zap size={11} style={{ verticalAlign: -1 }} /> {it.credits.toFixed(1)}</span>}
      </div>
      {it.hops.length > 0 && (
        <div className="sf-hops" title={it.hops.map(h => `${shortAgent(h.agent)} ${h.outcome} ${fmtDur(h.duration_ms)}`).join('\n')}>
          {it.hops.map(h => <span key={h.id} className={`sf-hop ${h.live ? 'sf-pulse' : ''}`} style={{ background: agentColor(h.agent), opacity: h.outcome === 'completed' || h.live ? 0.9 : 0.35 }} />)}
        </div>
      )}
    </div>
  )
}

function Board({ state, onOpen, showAll, onToggleAll }: { state: State; onOpen: (it: Item) => void; showAll: boolean; onToggleAll: (v: boolean) => void }) {
  // Columns hold only the stages that have cards, plus the ones work can be waiting in.
  const always = new Set(['planning', 'needs-owner', 'implementing', 'review', 'ready'])
  const cols = state.stages.filter(s => always.has(s.id) || state.board.some(it => it.stage === s.id))
  const hidden = state.board_total - state.board.length
  return (
    <>
      <div className="sf-row" style={{ justifyContent: 'space-between', marginBottom: 10, fontSize: 12, color: 'var(--muted)', flexWrap: 'wrap', gap: 10 }}>
        <span>
          {showAll ? `All ${state.board_total} items` : `${state.board.length} most recently active${hidden > 0 ? ` · ${hidden} older hidden` : ''}`}, newest first in each column
        </span>
        <div className="sf-views" role="tablist" aria-label="Board scope">
          <button role="tab" aria-selected={!showAll} data-on={!showAll} onClick={() => onToggleAll(false)}>Recent {state.board_limit || 20}</button>
          <button role="tab" aria-selected={showAll} data-on={showAll} onClick={() => onToggleAll(true)}>All</button>
        </div>
      </div>
      <div className="sf-legend" aria-label="Legend">
        <span className="sf-legend-h">Bars: one per agent hop, oldest left</span>
        {(['delivery-planner', 'delivery-implementer', 'delivery-reviewer', 'delivery-scribe', 'github-worker'] as const).map(a => (
          <span key={a}><i className="sf-hop" style={{ background: agentColor(a), width: 18, minWidth: 18, display: 'inline-block' }} /> {shortAgent(a)}</span>
        ))}
        <span><i className="sf-hop" style={{ background: 'var(--muted)', opacity: 0.35, width: 18, minWidth: 18, display: 'inline-block' }} /> failed or stopped</span>
        <span><i className="sf-hop sf-pulse" style={{ background: 'var(--accent)', width: 18, minWidth: 18, display: 'inline-block' }} /> running</span>
        <span className="sf-legend-h" style={{ marginLeft: 8 }}>Card</span>
        <span><span className="sf-dot" style={{ background: 'var(--ok)' }} /> CI passing</span>
        <span><span className="sf-dot" style={{ background: 'var(--warn)' }} /> CI pending</span>
        <span><span className="sf-dot" style={{ background: 'var(--danger)' }} /> CI failing</span>
        <span><Clock size={11} style={{ verticalAlign: -1 }} /> last activity</span>
        <span><GitPullRequest size={11} style={{ verticalAlign: -1 }} /> PR</span>
        <span><Zap size={11} style={{ verticalAlign: -1 }} /> credits</span>
      </div>
      <div className="sf-board">
        {cols.map(s => {
          const items = state.board.filter(it => it.stage === s.id)
          return (
            <div className="sf-col" key={s.id}>
              <div className="sf-colhead">
                <span className="sf-row"><span className="sf-dot" style={{ background: STAGE_TONE[s.id] }} />{s.label}</span>
                <span className="sf-count">{items.length}</span>
              </div>
              {items.map(it => <BoardCard key={it.issue} it={it} onOpen={() => onOpen(it)} />)}
              {items.length === 0 && <div className="sf-empty" style={{ padding: 10 }}>empty</div>}
            </div>
          )
        })}
      </div>
    </>
  )
}

function IssueDrawer({ it, runs, onClose, onWatch }: { it: Item; runs: Run[]; onClose: () => void; onWatch: (r: Run) => void }) {
  const hops = it.hops.map(h => ({ hop: h, run: runs.find(r => r.id === h.id) }))
  return (
    <Drawer onClose={onClose} title={<span>#{it.issue} {it.title}</span>} sub={<span className="sf-row">
      <Pill tone={STAGE_TONE[it.stage]}>{it.stage}</Pill>
      <a className="sf-link" href={it.url} target="_blank" rel="noreferrer">issue <ExternalLink size={11} /></a>
      {it.pr && <a className="sf-link" href={it.pr.url} target="_blank" rel="noreferrer">PR {it.pr.number} <ExternalLink size={11} /></a>}
      {it.docs_pr && <a className="sf-link" href={it.docs_pr.url} target="_blank" rel="noreferrer">docs PR {it.docs_pr.number} <ExternalLink size={11} /></a>}
    </span>}>
      <dl className="sf-kv" style={{ marginTop: 0, marginBottom: 16 }}>
        <dt>Opened</dt><dd>{fmtTime(it.created_at)}</dd>
        <dt>In stage since</dt><dd>{fmtAgo(it.stage_since)}</dd>
        <dt>Review rounds</dt><dd>{it.rounds}</dd>
        <dt>Agent time</dt><dd>{it.agent_cycle_s != null ? fmtDur(it.agent_cycle_s * 1000) : '–'}</dd>
        <dt>Merge wait</dt><dd>{it.merge_wait_s != null ? fmtDur(it.merge_wait_s * 1000) : '–'}</dd>
        <dt>Ever parked</dt><dd>{it.parked_ever ? 'yes' : 'no'}</dd>
        <dt>Credits</dt><dd>{it.credits.toFixed(2)}</dd>
        <dt>CI</dt><dd>{it.pr?.checks ?? '–'}</dd>
        <dt>Labels</dt><dd style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>{[...it.labels, ...(it.pr?.labels ?? [])].filter(l => l.startsWith('kiro-')).map(l => <span key={l} className="sf-chip">{l}</span>)}</dd>
      </dl>
      <CardTitle>Hops</CardTitle>
      {hops.length === 0 && <div className="sf-empty">No agent run is linked to this issue on this gateway (it ran on another machine, or before its transcript was kept).</div>}
      <div className="sf-tl">
        {hops.map(({ hop, run }) => (
          <div className="sf-tli" key={hop.id}>
            <span className={`sf-dot ${hop.live ? 'sf-pulse' : ''}`} style={{ background: agentColor(hop.agent) }} />
            <div className="sf-row" style={{ justifyContent: 'space-between' }}>
              <div>
                <strong style={{ color: 'var(--text-strong)', fontSize: 13 }}>{shortAgent(hop.agent)}</strong>
                <span style={{ color: 'var(--muted)', fontSize: 12, marginLeft: 8 }}>{hop.kind}</span>
              </div>
              <Outcome o={hop.outcome} live={hop.live} />
            </div>
            <div className="sf-meta">
              <span>{fmtTime(hop.started_at)}</span>
              <span>{fmtDur(hop.duration_ms)}</span>
              {hop.credits != null && <span><Zap size={11} style={{ verticalAlign: -1 }} /> {hop.credits.toFixed(2)}</span>}
              {run?.session?.model && <span>{run.session.model}</span>}
              {run?.session?.tool_calls != null && <span>{run.session.tool_calls} tool calls</span>}
              {run?.session_key && <button className="sf-btn" style={{ padding: '2px 8px' }} onClick={() => onWatch(run)}><Eye size={12} /> {hop.live ? 'watch live' : 'steps'}</button>}
            </div>
            {run?.session?.last_text && <div className="sf-text" style={{ marginTop: 8, maxHeight: 90, overflow: 'hidden' }}>{run.session.last_text}</div>}
          </div>
        ))}
      </div>
    </Drawer>
  )
}

// ---------------------------------------------------------------------------
// Runs
// ---------------------------------------------------------------------------

function RunsTable({ runs, onWatch }: { runs: Run[]; onWatch: (r: Run) => void }) {
  return (
    <Card>
      <table className="sf-table">
        <thead><tr><th>When</th><th>Agent</th><th>Hop</th><th>Item</th><th>Outcome</th><th>Duration</th><th>Model</th><th>Tools</th><th>Credits</th><th /></tr></thead>
        <tbody>
          {runs.map(r => (
            <tr key={r.id}>
              <td title={fmtTime(r.started_at)}>{fmtAgo(r.started_at)}</td>
              <td><span className="sf-row"><span className="sf-dot" style={{ background: agentColor(r.agent) }} />{shortAgent(r.agent)}</span></td>
              <td className="sf-mono">{r.kind}</td>
              <td>{r.session?.issue ? `#${r.session.issue}` : ''}{r.session?.pr ? ` PR ${r.session.pr}` : ''}</td>
              <td><Outcome o={r.outcome} live={r.live} /></td>
              <td>{fmtDur(r.duration_ms)}</td>
              <td className="sf-mono">{r.session?.model ?? '–'}</td>
              <td>{r.session?.tool_calls ?? '–'}</td>
              <td>{r.session?.credits ? r.session.credits.toFixed(2) : '–'}</td>
              <td>{r.session_key && r.session?.found && <button className="sf-btn" onClick={() => onWatch(r)}><Eye size={12} /> {r.live ? 'watch' : 'steps'}</button>}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {runs.length === 0 && <div className="sf-empty">No webhook runs recorded for this repository on this gateway.</div>}
    </Card>
  )
}

// ---------------------------------------------------------------------------
// Trace view: the hop as a span tree on a shared time axis
// ---------------------------------------------------------------------------

const fmtMs = (ms: number) => (ms < 1000 ? `${Math.round(ms)}ms` : ms < 60000 ? `${(ms / 1000).toFixed(ms < 10000 ? 2 : 1)}s` : `${Math.floor(ms / 60000)}m ${Math.round((ms % 60000) / 1000)}s`)

const spanColor = (sp: Span) => {
  if (sp.status === 'error' || sp.status === 'denied') return 'var(--danger)'
  if (sp.kind === 'run') return 'var(--text)'
  if (sp.kind === 'turn') return 'var(--muted-strong)'
  if (sp.kind === 'model') return 'var(--info)'
  const k = sp.meta.kind || ''
  if (k === 'read' || k === 'read_files' || k === 'search') return 'var(--muted)'
  if (k === 'edit' || k === 'write') return 'var(--warn)'
  return 'var(--accent)'
}
const spanLabel = (sp: Span) => {
  if (sp.kind === 'tool') return sp.meta.title && sp.meta.title !== sp.name ? sp.meta.title : sp.name
  if (sp.kind === 'model') return `model · ${sp.output ? 'said' : 'thought'}`
  return sp.name
}

function TraceView({ spans, live }: { spans: Span[]; live: boolean }) {
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set())
  const [sel, setSel] = useState<string | null>(null)
  const [q, setQ] = useState('')
  const root = spans[0]
  const t0 = root.start
  const total = Math.max(0.001, root.end - root.start)
  const children = useMemo(() => {
    const m = new Map<string | null, Span[]>()
    for (const sp of spans) { const arr = m.get(sp.parent) ?? []; arr.push(sp); m.set(sp.parent, arr) }
    return m
  }, [spans])
  const rows = useMemo(() => {
    const out: { sp: Span; depth: number; kids: number }[] = []
    const ql = q.trim().toLowerCase()
    const matches = (sp: Span) => !ql || `${spanLabel(sp)} ${sp.input} ${sp.name}`.toLowerCase().includes(ql)
    const walk = (id: string | null, depth: number) => {
      for (const sp of children.get(id) ?? []) {
        const kids = children.get(sp.id)?.length ?? 0
        if (matches(sp) || sp.kind !== 'tool' && sp.kind !== 'model') out.push({ sp, depth, kids })
        if (!collapsed.has(sp.id)) walk(sp.id, depth + 1)
      }
    }
    walk(null, 0)
    return out
  }, [children, collapsed, q])
  const toggle = (id: string) => setCollapsed(c => { const n = new Set(c); if (n.has(id)) n.delete(id); else n.add(id); return n })
  const toolMs = spans.filter(s => s.kind === 'tool').reduce((a, s) => a + (s.end - s.start) * 1000, 0)
  const modelMs = spans.filter(s => s.kind === 'model').reduce((a, s) => a + (s.end - s.start) * 1000, 0)
  const errors = spans.filter(s => s.status === 'error' || s.status === 'denied').length
  const selected = spans.find(s => s.id === sel) ?? null
  return (
    <div>
      <div className="sf-tr-sum">
        <span><b>{spans.length}</b>spans</span>
        <span><b>{fmtMs(total * 1000)}</b>duration</span>
        <span><b>{root.meta.tools ?? 0}</b>tool calls · {fmtMs(toolMs)} ({Math.round(100 * toolMs / (total * 1000))}%)</span>
        <span><b>{root.meta.model_spans ?? 0}</b>model spans · {fmtMs(modelMs)} ({Math.round(100 * modelMs / (total * 1000))}%)</span>
        <span><b>{(root.meta.credits ?? 0).toFixed(2)}</b>credits</span>
        {errors > 0 && <span style={{ color: 'var(--danger)' }}><b style={{ color: 'var(--danger)' }}>{errors}</b>refused or failed</span>}
        {live && <span style={{ color: 'var(--accent)' }}>live</span>}
      </div>
      <div className="sf-tr-tools">
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Filter spans by name, command or path…" aria-label="Filter spans" />
        <button className="sf-btn" onClick={() => setCollapsed(new Set())}>Expand all</button>
        <button className="sf-btn" onClick={() => setCollapsed(new Set(spans.filter(s => s.kind === 'turn').map(s => s.id)))}>Turns only</button>
      </div>
      <div className="sf-tr" role="tree">
        <div className="sf-tr-head">
          <div>Span</div>
          <div className="sf-tr-axis">{[0, 0.25, 0.5, 0.75, 1].map(f => <span key={f} style={{ left: `calc(${f * 100}% - ${f === 1 ? 24 : f === 0 ? -6 : 0}px)` }}>{fmtMs(f * total * 1000)}</span>)}</div>
        </div>
        {rows.map(({ sp, depth, kids }) => {
          const left = ((sp.start - t0) / total) * 100
          const width = Math.max(0.3, ((sp.end - sp.start) / total) * 100)
          const color = spanColor(sp)
          return (
            <div key={sp.id} className="sf-tr-row" role="treeitem" aria-selected={sel === sp.id} data-sel={sel === sp.id} onClick={() => setSel(sp.id === sel ? null : sp.id)}>
              <div style={{ paddingLeft: 10 + depth * 16 }}>
                <span className="sf-caret" onClick={e => { e.stopPropagation(); if (kids) toggle(sp.id) }} aria-hidden="true">{kids ? (collapsed.has(sp.id) ? '▸' : '▾') : ''}</span>
                <span className="sf-dot" style={{ background: color, width: 8, height: 8, flex: 'none' }} />
                <span className="sf-tr-name" title={spanLabel(sp)}>{spanLabel(sp)}</span>
                {sp.kind === 'tool' && sp.input && <span className="sf-tr-sub" title={sp.input}>{sp.input}</span>}
                {sp.kind === 'turn' && sp.meta.credits != null && <span className="sf-chip">{sp.meta.credits.toFixed(2)} cr</span>}
              </div>
              <div>
                <div className="sf-tr-track"><span className="sf-tr-bar" data-status={sp.status} style={{ left: `${left}%`, width: `${width}%`, background: color }} /></div>
                <span className="sf-tr-dur">{fmtMs((sp.end - sp.start) * 1000)}</span>
              </div>
            </div>
          )
        })}
      </div>
      {selected && (
        <div className="sf-tr-detail">
          <div className="sf-row" style={{ marginBottom: 6 }}>
            <span className="sf-dot" style={{ background: spanColor(selected), width: 9, height: 9 }} />
            <b style={{ color: 'var(--text-strong)' }}>{spanLabel(selected)}</b>
            <Pill tone={selected.status === 'ok' ? 'var(--ok)' : selected.status === 'running' ? 'var(--accent)' : selected.status === 'warn' ? 'var(--warn)' : 'var(--danger)'}>{selected.status}</Pill>
            <span style={{ color: 'var(--muted)', fontSize: 12 }}>{selected.kind}{selected.meta.tool ? ` · ${selected.meta.tool}` : ''}{selected.meta.kind ? ` · ${selected.meta.kind}` : ''}</span>
          </div>
          <div className="sf-tr-kv">
            <span>start <b>+{fmtMs((selected.start - t0) * 1000)}</b></span>
            <span>duration <b>{fmtMs((selected.end - selected.start) * 1000)}</b></span>
            {selected.meta.approval_ms != null && <span>approval wait <b>{fmtMs(selected.meta.approval_ms)}</b></span>}
            {selected.meta.credits != null && selected.kind !== 'run' && <span>credits <b>{selected.meta.credits.toFixed(3)}</b></span>}
            {selected.meta.model_calls != null && <span>model calls <b>{selected.meta.model_calls}</b></span>}
            {selected.meta.context_pct != null && <span>context used <b>{selected.meta.context_pct.toFixed(1)}%</b></span>}
            {selected.meta.model && <span>model <b>{selected.meta.model}</b></span>}
          </div>
          {selected.input && <><div className="sf-label">{selected.kind === 'turn' ? 'prompt' : 'input'}</div><pre className="sf-pre">{selected.input}</pre></>}
          {selected.output && <><div className="sf-label">{selected.kind === 'turn' ? 'stop reason' : 'output'}</div><pre className="sf-pre">{selected.output}</pre></>}
          {!selected.input && !selected.output && <div className="sf-empty" style={{ padding: 8 }}>No input or output recorded for this span.</div>}
        </div>
      )}
    </div>
  )
}

function StepsDrawer({ run, api, onClose }: { run: Run; api: ReturnType<typeof useAppApi>; onClose: () => void }) {
  const [view, setView] = useState<'steps' | 'trace' | 'json'>('steps')
  const [steps, setSteps] = useState<Step[] | null>(null)
  const [spans, setSpans] = useState<Span[] | null>(null)
  const [err, setErr] = useState<string | null>(null)
  useEffect(() => {
    let alive = true
    const load = async () => {
      try {
        if (view === 'steps') {
          const d = (await api.get(`${API}/runs/${encodeURIComponent(run.id)}/steps`)) as { steps: Step[]; error?: string }
          if (!alive) return
          if (d.error) setErr(d.error); else { setSteps(d.steps); setErr(null) }
        } else {
          const d = (await api.get(`${API}/runs/${encodeURIComponent(run.id)}/trace`)) as { spans: Span[]; found: boolean; error?: string }
          if (!alive) return
          if (d.error) setErr(d.error); else { setSpans(d.found ? d.spans : []); setErr(null) }
        }
      } catch (e) { if (alive) setErr(String(e)) }
    }
    void load()
    const t = run.live ? window.setInterval(load, 4000) : null
    return () => { alive = false; if (t) window.clearInterval(t) }
  }, [api, run.id, run.live, view])
  const s = run.session
  const views = (
    <div className="sf-views" role="tablist" aria-label="Transcript view">
      {(['steps', 'trace', 'json'] as const).map(v => <button key={v} role="tab" aria-selected={view === v} data-on={view === v} onClick={() => setView(v)}>{v === 'steps' ? 'Steps' : v === 'trace' ? 'Trace' : 'JSON'}</button>)}
    </div>
  )
  return (
    <Drawer onClose={onClose} wide={view !== 'steps'} actions={views}
      title={<span className="sf-row"><Bot size={16} style={{ color: agentColor(run.agent) }} />{shortAgent(run.agent)} <span style={{ color: 'var(--muted)', fontWeight: 400 }}>{run.kind}</span> <Outcome o={run.outcome} live={run.live} /></span>}
      sub={<span>{s?.title ?? ''} · {s?.model ?? ''} {s?.effort ? `(${s.effort})` : ''} · {fmtDur(run.duration_ms)} · {s?.tool_calls ?? 0} tool calls · {s?.credits?.toFixed(2) ?? '0'} credits{s?.issue ? ` · #${s.issue}` : ''}{s?.pr ? ` · PR ${s.pr}` : ''}</span>}>
      {run.detail && <div className="sf-warnbox"><AlertTriangle size={13} style={{ verticalAlign: -2 }} /> {run.detail}</div>}
      {err && <div className="sf-empty">{err}</div>}
      {view !== 'steps' && !spans && !err && <div className="sf-empty">Building trace…</div>}
      {view !== 'steps' && spans && spans.length === 0 && <div className="sf-empty">Transcript not available on this gateway (the run happened on another machine).</div>}
      {view === 'trace' && spans && spans.length > 0 && <TraceView spans={spans} live={run.live} />}
      {view === 'json' && spans && spans.length > 0 && <pre className="sf-pre" style={{ maxHeight: 'none' }}>{JSON.stringify(spans, null, 2)}</pre>}
      {view === 'steps' && !steps && !err && <div className="sf-empty">Loading transcript…</div>}
      {view === 'steps' && steps && steps.length === 0 && <div className="sf-empty">Transcript not available on this gateway (the run happened on another machine).</div>}
      {view === 'steps' && steps?.map((st, i) => st.kind === 'tool' ? (
        <div className="sf-step" key={i}>
          <span className="sf-dot" style={{ marginTop: 5, background: st.ok === false ? 'var(--danger)' : st.ok ? 'var(--ok)' : 'var(--muted)' }} />
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ color: 'var(--text-strong)' }}>{st.title} <span style={{ color: 'var(--muted)', fontSize: 11 }}>{st.tool}</span></div>
            {st.detail && <div className="sf-mono">{st.detail}</div>}
          </div>
          <span style={{ color: 'var(--muted)', fontSize: 11, whiteSpace: 'nowrap' }}>{st.t ? new Date(st.t).toLocaleTimeString() : ''}</span>
        </div>
      ) : st.kind === 'text' ? (
        <div className="sf-step" key={i}><span className="sf-dot" style={{ marginTop: 5, background: agentColor(run.agent) }} /><div className="sf-text" style={{ flex: 1 }}>{st.text}</div></div>
      ) : (
        <div className="sf-step" key={i} style={{ color: 'var(--muted)' }}><CheckCircle2 size={14} /> turn ended ({st.reason})</div>
      ))}
    </Drawer>
  )
}

// ---------------------------------------------------------------------------
// Agents and trends
// ---------------------------------------------------------------------------

function Agents({ state }: { state: State }) {
  const maxDur = Math.max(1, ...state.agents.map(a => a.avg_duration_ms ?? 0))
  const days = useMemo(() => {
    const out: { day: string; completed: number; failed: number; credits: number }[] = []
    const today = new Date(); today.setHours(0, 0, 0, 0)
    for (let i = 13; i >= 0; i--) {
      const d = new Date(today); d.setDate(today.getDate() - i)
      out.push({ day: d.toLocaleDateString([], { weekday: 'short' }), completed: 0, failed: 0, credits: 0 })
    }
    const start = today.getTime() / 1000 - 13 * 86400
    for (const r of state.runs) {
      if (!r.started_at || r.started_at < start) continue
      const idx = Math.min(13, Math.floor((r.started_at - start) / 86400))
      if (r.outcome === 'completed') out[idx].completed++; else if (r.outcome !== 'running') out[idx].failed++
      out[idx].credits += r.session?.credits ?? 0
    }
    return out
  }, [state.runs])
  const maxRuns = Math.max(1, ...days.map(d => d.completed + d.failed))
  const maxCredits = Math.max(1, ...days.map(d => d.credits))
  return (
    <>
      <div className="sf-grid" style={{ marginBottom: 16 }}>
        {state.agents.map(a => (
          <div className="sf-agent" key={a.id} style={{ ['--sf-c' as string]: agentColor(a.id) }}>
            <div className="sf-row" style={{ justifyContent: 'space-between' }}>
              <div className="sf-row"><Bot size={16} style={{ color: agentColor(a.id) }} /><strong style={{ color: 'var(--text-strong)' }}>{a.label}</strong></div>
              {a.live > 0 ? <Pill tone="var(--accent)"><span className="sf-dot sf-pulse" style={{ background: 'var(--accent)', width: 7, height: 7 }} />running</Pill>
                : a.installed ? <Pill tone="var(--ok)">template installed</Pill> : <Pill tone="var(--danger)">template missing</Pill>}
            </div>
            <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>{a.role}</div>
            <dl className="sf-kv">
              <dt>Runs</dt><dd>{a.runs} <span style={{ color: 'var(--muted)', fontWeight: 400 }}>({a.completed} ok, {a.failed} failed)</span></dd>
              <dt>Avg / p90</dt><dd>{fmtDur(a.avg_duration_ms)} / {fmtDur(a.p90_duration_ms)}</dd>
              <dt>Avg credits</dt><dd>{a.avg_credits ?? '–'}</dd>
              <dt>Model</dt><dd className="sf-mono">{a.model ?? '–'}</dd>
              <dt>Last run</dt><dd>{fmtAgo(a.last_run_at)} {a.last_outcome && <span style={{ color: outcomeTone(a.last_outcome) }}>· {a.last_outcome}</span>}</dd>
            </dl>
            <div className="sf-bar" title="Average duration relative to the slowest agent"><i style={{ width: `${Math.round(100 * (a.avg_duration_ms ?? 0) / maxDur)}%` }} /></div>
          </div>
        ))}
      </div>
      <div className="sf-grid">
        <Card>
          <CardTitle>Runs per day (14d)</CardTitle>
          <div className="sf-spark" style={{ ['--sf-c' as string]: 'var(--accent)' }}>
            {days.map((d, i) => <i key={i} title={`${d.day}: ${d.completed} ok, ${d.failed} failed`} style={{ height: `${Math.round(100 * (d.completed + d.failed) / maxRuns)}%`, background: d.failed ? `linear-gradient(to top, var(--danger) ${Math.round(100 * d.failed / Math.max(1, d.completed + d.failed))}%, var(--accent) 0)` : undefined }} />)}
          </div>
          <div className="sf-meta" style={{ justifyContent: 'space-between' }}><span>{days[0].day}</span><span>today</span></div>
        </Card>
        <Card>
          <CardTitle>Credits per day (14d)</CardTitle>
          <div className="sf-spark" style={{ ['--sf-c' as string]: 'var(--warn)' }}>
            {days.map((d, i) => <i key={i} title={`${d.day}: ${d.credits.toFixed(1)} credits`} style={{ height: `${Math.round(100 * d.credits / maxCredits)}%` }} />)}
          </div>
          <div className="sf-meta" style={{ justifyContent: 'space-between' }}><span>{days[0].day}</span><span>today</span></div>
        </Card>
      </div>
    </>
  )
}

// ---------------------------------------------------------------------------
// Infrastructure
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// Costs: credits by issue, agent, model and day
// ---------------------------------------------------------------------------

const fmtCr = (n: number | null | undefined, d = 1) => (n == null ? '–' : n.toFixed(d))
const fmtInt = (n: number | null | undefined) => (n == null ? '–' : n.toLocaleString())
const AGENT_ORDER = ['delivery-planner', 'delivery-implementer', 'delivery-reviewer', 'delivery-scribe', 'github-worker']

function StackBar({ parts, total, height = 8 }: { parts: Record<string, number>; total: number; height?: number }) {
  const t = Math.max(total, 0.0001)
  return (
    <div style={{ display: 'flex', height, borderRadius: height / 2, overflow: 'hidden', background: 'var(--bg-elevated)', width: '100%' }}
      title={Object.entries(parts).map(([a, c]) => `${shortAgent(a)} ${c.toFixed(2)}`).join(' · ')}>
      {AGENT_ORDER.filter(a => parts[a]).map(a => <span key={a} style={{ width: `${(100 * parts[a]) / t}%`, background: agentColor(a) }} />)}
    </div>
  )
}

function CostsView({ costs, onOpen }: { costs: Costs; onOpen: (issue: number) => void }) {
  const t = costs.totals
  const maxDay = Math.max(0.0001, ...costs.per_day.map(d => d.credits))
  const maxIssue = Math.max(0.0001, ...costs.per_issue.map(i => i.credits))
  const [showAll, setShowAll] = useState(false)
  const issues = showAll ? costs.per_issue : costs.per_issue.slice(0, 10)
  const agentTotal = costs.per_agent.reduce((a, x) => a + x.credits, 0)
  return (
    <div>
      <div className="sf-stats">
        <StatCard label="Credits, all runs" value={fmtCr(t.credits_total)} accent />
        <StatCard label="Credits, 7 days" value={fmtCr(t.credits_week)} />
        <StatCard label="Per hop (avg)" value={fmtCr(t.avg_per_hop, 2)} />
        <StatCard label="Per issue (avg)" value={fmtCr(t.avg_per_issue)} />
        <StatCard label="Per delivered issue (median)" value={fmtCr(t.median_per_delivered_issue)} />
        <StatCard label="Per shipped issue (avg)" value={fmtCr(t.avg_per_shipped_issue)} />
      </div>
      {!costs.tokens_recorded && (
        <div className="sf-legend"><span className="sf-legend-h">Unit</span><span>Credits are what kiro-cli records for a webhook run; token counts are not written on this surface. Model calls and context size stand in for them.</span></div>
      )}

      <div className="sf-grid" style={{ marginBottom: 16, gridTemplateColumns: 'minmax(0,2fr) minmax(0,1fr)' }}>
        <Card>
          <CardTitle>Credits per day, last 14 days</CardTitle>
          <div className="sf-spark" style={{ height: 120, marginTop: 10 }}>
            {costs.per_day.map(d => (
              <div key={d.day} title={`${d.day}: ${d.credits.toFixed(1)} credits, ${d.runs} runs\n${Object.entries(d.by_agent).map(([a, c]) => `${shortAgent(a)} ${c.toFixed(1)}`).join(', ')}`}
                style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', height: '100%', borderRadius: '2px 2px 0 0', overflow: 'hidden' }}>
                {AGENT_ORDER.filter(a => d.by_agent[a]).map(a => <span key={a} style={{ height: `${Math.round((100 * d.by_agent[a]) / maxDay)}%`, background: agentColor(a), display: 'block' }} />)}
                {d.credits === 0 && <span style={{ height: 2, background: 'var(--border)', display: 'block' }} />}
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10.5, color: 'var(--muted)', marginTop: 4 }}>
            <span>{costs.per_day[0]?.day.slice(5)}</span><span>{costs.per_day[Math.floor(costs.per_day.length / 2)]?.day.slice(5)}</span><span>{costs.per_day[costs.per_day.length - 1]?.day.slice(5)}</span>
          </div>
        </Card>
        <Card>
          <CardTitle>By agent</CardTitle>
          <StackBar parts={Object.fromEntries(costs.per_agent.map(a => [a.agent, a.credits]))} total={agentTotal} height={10} />
          <table className="sf-table" style={{ marginTop: 10 }}>
            <thead><tr><th>Agent</th><th>Runs</th><th>Credits</th><th>Avg</th><th>Cr/min</th></tr></thead>
            <tbody>
              {costs.per_agent.map(a => (
                <tr key={a.agent}>
                  <td><span className="sf-row"><span className="sf-dot" style={{ background: agentColor(a.agent) }} />{shortAgent(a.agent)}</span></td>
                  <td>{a.runs}</td><td>{fmtCr(a.credits)} <span style={{ color: 'var(--muted)', fontSize: 11 }}>{agentTotal ? Math.round((100 * a.credits) / agentTotal) : 0}%</span></td>
                  <td>{fmtCr(a.avg_credits, 2)}</td><td>{fmtCr(a.credits_per_minute, 2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>

      <Card>
        <div className="sf-row" style={{ justifyContent: 'space-between' }}>
          <CardTitle>Most expensive issues</CardTitle>
          {costs.per_issue.length > 10 && <button className="sf-btn" onClick={() => setShowAll(v => !v)}>{showAll ? 'Top 10' : `All ${costs.per_issue.length}`}</button>}
        </div>
        <table className="sf-table" style={{ marginTop: 8 }}>
          <thead><tr><th>Issue</th><th style={{ width: '32%' }}>Credits</th><th>Hops</th><th>Rounds</th><th>Stage</th><th>Split by agent</th></tr></thead>
          <tbody>
            {issues.map(i => (
              <tr key={i.issue} style={{ cursor: 'pointer' }} onClick={() => onOpen(i.issue)}>
                <td><span className="sf-mono" style={{ color: 'var(--muted)' }}>#{i.issue}</span> {i.title.length > 48 ? i.title.slice(0, 48) + '…' : i.title}</td>
                <td>
                  <div className="sf-row">
                    <div className="sf-bar" style={{ flex: 1, marginTop: 0 }}><i style={{ width: `${Math.round((100 * i.credits) / maxIssue)}%`, background: 'var(--accent)' }} /></div>
                    <b style={{ minWidth: 44, textAlign: 'right' }}>{fmtCr(i.credits)}</b>
                  </div>
                </td>
                <td>{i.hops}</td><td>{i.rounds}</td>
                <td><Pill tone={STAGE_TONE[i.stage] ?? 'var(--muted)'}>{i.stage}</Pill></td>
                <td style={{ minWidth: 140 }}><StackBar parts={i.by_agent} total={i.credits} /></td>
              </tr>
            ))}
            {issues.length === 0 && <tr><td colSpan={6} className="sf-empty">No issue on this board has an agent run recorded on this gateway.</td></tr>}
          </tbody>
        </table>
      </Card>

      <Card>
        <CardTitle>By model</CardTitle>
        <table className="sf-table" style={{ marginTop: 8 }}>
          <thead><tr><th>Model</th><th>Runs</th><th>Credits</th><th>Avg per run</th><th>Model calls</th><th>Avg context</th></tr></thead>
          <tbody>
            {costs.per_model.map(m => (
              <tr key={m.model}>
                <td className="sf-mono">{m.model}</td><td>{m.runs}</td><td>{fmtCr(m.credits)}</td><td>{fmtCr(m.avg_credits, 2)}</td>
                <td>{fmtInt(m.model_calls)}</td><td>{m.avg_context_chars != null ? `${Math.round(m.avg_context_chars / 1000)}k chars` : '–'}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {costs.per_model.length === 1 && costs.per_model[0].model === 'auto' && (
          <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 8 }}>Every template runs on <code>auto</code>, so there is one row. Pin a model in a template (doc 08) and it appears here on its own.</div>
        )}
      </Card>
    </div>
  )
}

function Light({ ok, unknown }: { ok: boolean; unknown?: boolean }) {
  return <span className="sf-dot" style={{ background: unknown ? 'var(--muted)' : ok ? 'var(--ok)' : 'var(--danger)', width: 10, height: 10 }} />
}

function InfraView({ infra }: { infra: Infra }) {
  return (
    <div className="sf-grid">
      <Card>
        <CardTitle>Health</CardTitle>
        <dl className="sf-kv" style={{ gridTemplateColumns: 'auto 1fr' }}>
          <dt><Light ok={infra.runner_ok} /></dt><dd>Actions runner {infra.runner_ok ? 'online' : 'offline'}{infra.runners.map(r => ` · ${r.name}${r.busy ? ' (busy)' : ''}`)}</dd>
          <dt><Light ok={!!infra.webhooks_enabled} unknown={infra.webhooks_enabled == null} /></dt><dd>Inbound webhooks {infra.webhooks_enabled == null ? 'unknown (switch not readable here)' : infra.webhooks_enabled ? 'enabled' : 'DISABLED'}</dd>
          <dt><Light ok={infra.templates_ok} /></dt><dd>Agent templates {Object.values(infra.templates).filter(Boolean).length}/{Object.keys(infra.templates).length} installed on this gateway</dd>
          <dt><Light ok={infra.workflow_failures_recent === 0} /></dt><dd>{infra.workflow_failures_recent} failed workflow runs in the last 30 · last event {fmtAgo(infra.workflow_last_at)}</dd>
          <dt><Server size={12} /></dt><dd>Gateway host <span className="sf-mono">{infra.gateway_host}</span></dd>
        </dl>
        {infra.errors.length > 0 && <div className="sf-warnbox" style={{ marginTop: 12 }}>{infra.errors.map((e, i) => <div key={i}>{e}</div>)}</div>}
      </Card>
      <Card>
        <CardTitle>Webhook sources</CardTitle>
        {!infra.sources_readable && <div className="sf-empty">Source list not readable from the backend on this host. Check Settings → Webhooks.</div>}
        {infra.sources.map(s => (
          <div className="sf-row" key={s.id} style={{ padding: '6px 0', borderBottom: '1px solid var(--border)', fontSize: 12.5 }}>
            <Light ok={s.enabled} /><span style={{ flex: 1 }}>{s.label || s.id}</span>
            <span className="sf-mono" style={{ color: 'var(--muted)' }}>{s.agent}</span>
            {s.signed && <span className="sf-chip">signed</span>}
            <span style={{ color: 'var(--muted)' }}>{fmtAgo(s.last_used_at)}</span>
          </div>
        ))}
      </Card>
      <Card>
        <CardTitle>Templates</CardTitle>
        {Object.entries(infra.templates).map(([name, ok]) => (
          <div className="sf-row" key={name} style={{ padding: '6px 0', borderBottom: '1px solid var(--border)', fontSize: 12.5 }}>
            <Light ok={ok} /><span className="sf-mono">{name}.json</span><span style={{ marginLeft: 'auto', color: 'var(--muted)' }}>{ok ? '~/.kiro/agents' : 'run scripts/install-agent.sh'}</span>
          </div>
        ))}
      </Card>
      <Card>
        <CardTitle>Recent workflow runs</CardTitle>
        {infra.workflow_recent.map(w => (
          <div className="sf-row" key={w.id} style={{ padding: '6px 0', borderBottom: '1px solid var(--border)', fontSize: 12.5 }}>
            <Light ok={w.conclusion === 'success'} unknown={!w.conclusion} />
            <a className="sf-link" href={w.url} target="_blank" rel="noreferrer" style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{w.title || w.name}</a>
            <span className="sf-mono" style={{ color: 'var(--muted)' }}>{w.event}</span>
            <span style={{ color: 'var(--muted)' }}>{fmtAgo(w.created_at)}</span>
          </div>
        ))}
      </Card>
    </div>
  )
}

// ---------------------------------------------------------------------------
// App
// ---------------------------------------------------------------------------
// Evals: one delivery PR scored end to end (backend/evals.py, backend/insights.py)
// ---------------------------------------------------------------------------

type EvalCheck = { check: string; level: string; run: number | null; agent: string; evidence: string; count?: number }
type EvalNumbers = { runs: number; credits: number; agent_ms: number; wall_s: number | null; wait_s: number; tool_calls: number; rounds: number; refusals: number; fails: number; warns: number }
type EvalScore = { agent: string; check: string; result: string; evidence: string }
type EvalFinding = { id: string; severity: string; agent: string; what: string; evidence: string; fix: { type: string; target: string; change: string; role?: string } }
type EvalReport = { summary: string; overall: { score: number | null; verdict: string }; scores: EvalScore[]; findings: EvalFinding[]; human_steps: string[] }
type LessonPr = { finding: string; url: string; lesson: string; role: string; action?: string }
type Similar = { where: string; id: string; title: string; rule: string; score: number; pr?: number; url?: string }
type LessonsOverview = {
  repo: string; count: number; max: number; bytes: number; max_bytes: number; error?: string
  lessons: { id: string; title: string; roles: string[]; rule: string; evidence: string; added: string; review_by: string; age_days: number | null; overdue: boolean; seen_again: number[] }[]
  pending: { id: string; title: string; pr: number; url: string }[]; open_prs: { number: number; url: string; title: string }[]
}
type EvalRow = {
  id: string; repo: string; pr: number; model?: string; effort?: string; source?: string; group?: string; state: string
  queued_at?: number | null; started_at: number | null; finished_at: number | null; error?: string | null; numbers?: EvalNumbers
  credits?: number | null; score?: number | null; verdict?: string | null; lesson_pr?: LessonPr[] | null; comment_url?: string | null
}
type EvalFull = EvalRow & { awaiting_approval?: boolean; cloudwatch?: string; checks?: EvalCheck[]; report?: EvalReport; hops?: { n: number; agent: string; kind: string; outcome: string; duration_ms: number; credits: number; tool_calls: number }[] }
type EvalSettings = { suite: number[]; auto_enabled: boolean; auto_daily_credits: number; auto_model: string; auto_since: number | null; effort: string; eval_credit_cap: number; cloudwatch: boolean }
type EvalList = { evals: EvalRow[]; running: string | null; queued: string[]; settings: EvalSettings; judge_problem: string; repo: string; auto: { last_check: number | null; last_result: string; credits_today: number; every_s: number } }
type Models = { models: string[]; default: string; source: string; error: string; efforts: string[] }
type Patterns = { evaluated_prs: number; findings: { agent: string; fix_type: string; target: string; prs: number[]; high: number; medium: number; low: number; examples: { pr: number; eval: string; what: string }[] }[]; checks: { check: string; prs: number[]; count: number; agents: string[] }[] }
type Trends = { suite: number[]; per_pr: Record<string, { eval: string; at: number; model: string; score: number | null; source: string }[]>; suite_runs: { group: string; at: number; prs: number[]; avg_score: number | null; done: number; pending: number; failed: number; agents: Record<string, number> }[] }
type Compare = { a: { id: string; model: string; score: number | null; findings: number }; b: { id: string; model: string; score: number | null; findings: number }; agreement: number | null; compared: number; score_gap: number | null; rows: { key: string; check: string; agent: string; a: string | null; b: string | null; agree: boolean | null; a_evidence: string; b_evidence: string }[] }

const LEVEL_TONE: Record<string, string> = { pass: 'var(--ok)', warn: 'var(--warn)', fail: 'var(--danger)', info: 'var(--info)', 'n/a': 'var(--muted)', high: 'var(--danger)', medium: 'var(--warn)', low: 'var(--info)' }
const scoreTone = (s: number | null | undefined) => (s == null ? 'var(--muted)' : s >= 80 ? 'var(--ok)' : s >= 50 ? 'var(--warn)' : 'var(--danger)')
const evalBusy = (s: string) => s === 'queued' || s === 'collecting' || s === 'judging'
const errText = (e: unknown) => (e instanceof Error ? e.message : String(e))
const SELECT_STYLE: React.CSSProperties = { background: 'var(--bg-elevated)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: 6, padding: '5px 8px', font: 'inherit' }
const INPUT_STYLE: React.CSSProperties = { background: 'var(--card)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: 6, padding: '5px 8px', font: 'inherit' }
const EFFORTS = ['', 'low', 'medium', 'high', 'xhigh', 'max']
const FIX_HINT: Record<string, string> = {
  prompt: 'Prompt change: edit the agent template, then run install-agent.sh',
  host: 'Host change: do this on the machine yourself',
  script: 'Script change: edit the dispatcher, gate or workflow',
  human: 'A step for you',
}
const lessonDone = (d: Record<string, unknown>) => (d.added_to
  ? `Added ${d.action} ${d.lesson} to the pending lessons PR #${d.added_to}: ${d.url}`
  : `Opened the pending lessons PR with ${d.action} ${d.lesson}: ${d.url}`)
const pct = (v: number | null | undefined) => (v == null ? '–' : `${Math.round(v * 100)}%`)

function ModelSelect({ id, value, onChange, models, allowDefault }: { id: string; value: string; onChange: (v: string) => void; models: Models | null; allowDefault?: boolean }) {
  return (
    <select id={id} value={value} onChange={e => onChange(e.target.value)} style={SELECT_STYLE}>
      {allowDefault && <option value="">agent default</option>}
      {(models?.models ?? ['claude-opus-5.5']).map(m => <option key={m} value={m}>{m}{m === models?.default ? ' (default)' : ''}</option>)}
    </select>
  )
}

function EffortSelect({ id, value, onChange, models }: { id: string; value: string; onChange: (v: string) => void; models: Models | null }) {
  return (
    <select id={id} value={value} onChange={e => onChange(e.target.value)} style={SELECT_STYLE}>
      {(models?.efforts ?? EFFORTS).map(x => <option key={x} value={x}>{x || 'default'}</option>)}
    </select>
  )
}

function EvalsView({ state, api }: { state: State; api: ReturnType<typeof useAppApi> }) {
  const [data, setData] = useState<EvalList | null>(null)
  const [models, setModels] = useState<Models | null>(null)
  const [pr, setPr] = useState('')
  const [model, setModel] = useState('')
  const [model2, setModel2] = useState('')
  const [effort, setEffort] = useState<string | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const [note, setNote] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [open, setOpen] = useState<string | null>(null)
  const [view, setView] = useState<'runs' | 'trends' | 'patterns' | 'lessons' | 'settings'>('runs')

  const load = useCallback(async () => {
    try { setData((await api.get(`${API}/evals`)) as EvalList) } catch (e) { setErr(errText(e)) }
  }, [api])
  useEffect(() => {
    void (async () => {
      try {
        const m = (await api.get(`${API}/evals/models`)) as Models
        setModels(m)
        setModel(prev => prev || m.default)
        setModel2(prev => prev || m.models.find(x => x !== m.default && x !== 'auto') || '')
      } catch { /* keep the agent's default */ }
    })()
  }, [api])
  const active = !!data?.running || (data?.queued.length ?? 0) > 0
  useEffect(() => {
    void load()
    const t = window.setInterval(() => void load(), active ? 4000 : 20000)
    return () => window.clearInterval(t)
  }, [load, active])

  const eff = effort ?? data?.settings.effort ?? ''
  const prs = state.board.filter(it => it.pr).map(it => it.pr!).filter((p, i, a) => a.findIndex(x => x.number === p.number) === i)
  const post = async (path: string, body: Record<string, unknown>, ok: (d: Record<string, unknown>) => string) => {
    setBusy(true); setErr(null); setNote(null)
    try {
      const d = (await api.post(`${API}${path}`, { repo: state.repo, ...body })) as Record<string, unknown>
      if (d.error) setErr(String(d.error)); else setNote(ok(d))
      await load()
    } catch (e) { setErr(errText(e)) } finally { setBusy(false) }
  }
  const needPr = () => { const n = parseInt(pr, 10); if (!n) setErr('Pick a pull request first'); return n }
  const cancel = async (id: string) => {
    try { await api.post(`${API}/evals/${encodeURIComponent(id)}/cancel`, {}) } catch (e) { setErr(errText(e)) }
    await load()
  }
  const stateTone = (s: string) => (s === 'done' ? 'var(--ok)' : evalBusy(s) ? 'var(--accent)' : s === 'collected' || s === 'cancelled' ? 'var(--warn)' : 'var(--danger)')

  return (
    <>
      <div style={{ marginBottom: 14 }}><Card>
        <CardTitle>Evaluate a delivery PR end to end</CardTitle>
        <div style={{ fontSize: 12.5, color: 'var(--muted)', margin: '4px 0 10px' }}>
          A script joins every agent run with the GitHub record and checks the facts. Then a read-only evaluator scores each agent and suggests one fix per problem. Nothing is changed for you.
        </div>
        <div className="sf-row" style={{ gap: 8, flexWrap: 'wrap' }}>
          <select aria-label="Pull request" value={pr} onChange={e => setPr(e.target.value)} style={{ ...SELECT_STYLE, minWidth: 260 }}>
            <option value="">Pick a PR…</option>
            {prs.map(p => <option key={p.number} value={p.number}>#{p.number} {p.title.slice(0, 56)}</option>)}
          </select>
          <input aria-label="PR number" placeholder="or PR #" value={pr} onChange={e => setPr(e.target.value.replace(/\D/g, ''))} style={{ ...INPUT_STYLE, width: 80 }} />
          <label htmlFor="sf-eval-model" style={{ color: 'var(--muted)', fontSize: 12 }}>Model</label>
          <ModelSelect id="sf-eval-model" value={model} onChange={setModel} models={models} />
          <label htmlFor="sf-eval-effort" style={{ color: 'var(--muted)', fontSize: 12 }}>Effort</label>
          <EffortSelect id="sf-eval-effort" value={eff} onChange={setEffort} models={models} />
          <button className="sf-btn" disabled={busy} onClick={() => { const n = needPr(); if (n) void post('/evals', { pr: n, model, effort: eff }, () => (active ? `Queued #${n}` : `Started #${n}`)) }} style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}>
            <Zap size={13} /> {active ? 'Add to queue' : 'Run eval'}
          </button>
        </div>
        <div className="sf-row" style={{ gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
          <span style={{ color: 'var(--muted)', fontSize: 12 }}>Judge check (same PR, second model)</span>
          <ModelSelect id="sf-eval-model2" value={model2} onChange={setModel2} models={models} />
          <button className="sf-btn" disabled={busy} onClick={() => { const n = needPr(); if (n) void post('/evals/judge-check', { pr: n, models: [model, model2], effort: eff }, () => `Queued #${n} on ${model} and ${model2}. Open one result and use Compare with.`) }}>
            Run judge check
          </button>
          <span style={{ flex: 1 }} />
          {data && data.settings.suite.length > 0 && (
            <button className="sf-btn" disabled={busy} onClick={() => void post('/evals/suite/run', { model, effort: eff }, d => `Queued the test set (${(d.ids as string[]).length} PRs)`)}>
              Run test set ({data.settings.suite.map(n => `#${n}`).join(', ')})
            </button>
          )}
        </div>
        {models?.source === 'fallback' && <div style={{ fontSize: 11.5, color: 'var(--muted)', marginTop: 8 }}>Showing the default models only: the gateway's model list could not be read ({models.error || 'empty list'}).</div>}
        {data?.judge_problem && <div className="sf-warnbox" style={{ marginTop: 10, marginBottom: 0 }}><AlertTriangle size={13} style={{ verticalAlign: -2 }} /> Script checks will run, but the evaluator cannot start: {data.judge_problem}.</div>}
        {err && <div className="sf-warnbox" style={{ marginTop: 10, marginBottom: 0 }}>{err}</div>}
        {note && <div className="sf-text" style={{ marginTop: 10 }}>{note}</div>}
        {data && (
          <div style={{ fontSize: 11.5, color: 'var(--muted)', marginTop: 8 }}>
            {data.queued.length > 0 && <>{data.queued.length} queued · </>}
            {data.settings.auto_enabled
              ? <>Auto-eval on: {data.auto.credits_today} of {data.settings.auto_daily_credits} credits today · last check {fmtAgo(data.auto.last_check)}: {data.auto.last_result || '–'}</>
              : 'Auto-eval off (Settings)'}
          </div>
        )}
      </Card></div>

      <div className="sf-views" role="tablist" style={{ marginBottom: 12 }}>
        {([['runs', 'Evals'], ['trends', 'Trends'], ['patterns', 'Repeated problems'], ['lessons', 'Lessons'], ['settings', 'Settings']] as const).map(([id, label]) => (
          <button key={id} role="tab" aria-selected={view === id} data-on={view === id} onClick={() => setView(id)}>{label}</button>
        ))}
      </div>

      {view === 'runs' && (!data || data.evals.length === 0 ? <div className="sf-empty">No evals yet.</div> : (
        <table className="sf-table">
          <thead><tr><th>PR</th><th>Queued</th><th>Model</th><th>Source</th><th>State</th><th>Score</th><th>Runs</th><th>Pipeline credits</th><th>Waits</th><th>Checks</th><th>Eval credits</th><th /></tr></thead>
          <tbody>
            {data.evals.map(r => (
              <tr key={r.id} onClick={() => setOpen(r.id)} style={{ cursor: 'pointer' }}>
                <td className="sf-mono">#{r.pr}</td>
                <td>{fmtTime(r.queued_at ?? r.started_at)}</td>
                <td className="sf-mono">{r.model || '–'}{r.effort ? ` · ${r.effort}` : ''}</td>
                <td>{r.source || 'manual'}</td>
                <td><Pill tone={stateTone(r.state)}>{(r.state === 'collecting' || r.state === 'judging') && <span className="sf-dot sf-pulse" style={{ background: 'var(--accent)', width: 7, height: 7 }} />}{r.state}</Pill>{r.error && !evalBusy(r.state) && <div title={r.error} style={{ fontSize: 11, color: r.state === 'failed' ? 'var(--danger)' : 'var(--muted)', maxWidth: 260, marginTop: 3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.error}</div>}</td>
                <td>{r.score != null ? <b style={{ color: scoreTone(r.score) }}>{r.score}</b> : '–'} {r.verdict && <span style={{ color: 'var(--muted)', fontSize: 11 }}>{r.verdict}</span>}</td>
                <td>{r.numbers?.runs ?? '–'}</td>
                <td>{r.numbers ? r.numbers.credits.toFixed(1) : '–'}</td>
                <td>{r.numbers ? fmtDur(r.numbers.wait_s * 1000) : '–'}</td>
                <td>{r.numbers ? <><span style={{ color: 'var(--danger)' }}>{r.numbers.fails} fail</span> · <span style={{ color: 'var(--warn)' }}>{r.numbers.warns} warn</span></> : '–'}</td>
                <td>{r.credits != null ? Number(r.credits).toFixed(1) : '–'}</td>
                <td>{evalBusy(r.state) && <button className="sf-btn" onClick={e => { e.stopPropagation(); void cancel(r.id) }}><X size={12} /> Cancel</button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ))}
      {view === 'trends' && <EvalTrends api={api} />}
      {view === 'patterns' && <EvalPatterns api={api} onOpen={setOpen} />}
      {view === 'lessons' && <LessonsView api={api} />}
      {view === 'settings' && data && <EvalSettingsView settings={data.settings} models={models} onSave={changes => post('/evals/settings', changes, () => 'Settings saved')} />}
      {open && <EvalDrawer id={open} api={api} rows={data?.evals ?? []} onClose={() => setOpen(null)} onChanged={load} />}
    </>
  )
}

function EvalSettingsView({ settings, models, onSave }: { settings: EvalSettings; models: Models | null; onSave: (c: Partial<EvalSettings>) => Promise<void> }) {
  const [suite, setSuite] = useState(settings.suite.join(', '))
  const [auto, setAuto] = useState(settings.auto_enabled)
  const [daily, setDaily] = useState(String(settings.auto_daily_credits))
  const [autoModel, setAutoModel] = useState(settings.auto_model)
  const [effort, setEffort] = useState(settings.effort)
  const [cap, setCap] = useState(String(settings.eval_credit_cap))
  const [cw, setCw] = useState(settings.cloudwatch)
  const row = (label: string, hint: string, control: React.ReactNode) => (
    <div className="sf-step" style={{ alignItems: 'center' }}>
      <div style={{ width: 240, flex: 'none' }}><b>{label}</b><div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{hint}</div></div>
      <div>{control}</div>
    </div>
  )
  const save = () => onSave({
    suite: suite.split(/[\s,#]+/).filter(Boolean).map(Number).filter(n => n > 0), auto_enabled: auto,
    auto_daily_credits: Number(daily), auto_model: autoModel, effort, eval_credit_cap: Number(cap), cloudwatch: cw,
  })
  return (
    <Card>
      {row('Test set', 'PR numbers you re-run together after a prompt change', <input aria-label="Test set" value={suite} onChange={e => setSuite(e.target.value)} placeholder="148, 132, 122" style={{ ...INPUT_STYLE, width: 260 }} />)}
      {row('Auto-eval merged PRs', 'Queues one eval for each delivery PR merged after you switch this on', <input type="checkbox" aria-label="Auto-eval" checked={auto} onChange={e => setAuto(e.target.checked)} />)}
      {row('Auto-eval credits per day', 'Auto-eval stops for the day at this many credits', <input aria-label="Daily credits" value={daily} onChange={e => setDaily(e.target.value)} style={{ ...INPUT_STYLE, width: 90 }} />)}
      {row('Auto-eval model', 'The judge for automatic evals', <ModelSelect id="sf-auto-model" value={autoModel} onChange={setAutoModel} models={models} allowDefault />)}
      {row('Default effort', 'Reasoning effort for new evals', <EffortSelect id="sf-default-effort" value={effort} onChange={setEffort} models={models} />)}
      {row('Credit cap per eval', 'Stops one evaluator run past this many credits (0 = no cap)', <input aria-label="Credit cap" value={cap} onChange={e => setCap(e.target.value)} style={{ ...INPUT_STYLE, width: 90 }} />)}
      {row('Send scores to CloudWatch', 'Numbers only, to the local OTLP endpoint 127.0.0.1:4318', <input type="checkbox" aria-label="CloudWatch" checked={cw} onChange={e => setCw(e.target.checked)} />)}
      <div style={{ marginTop: 12 }}>
        <button className="sf-btn" style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }} onClick={() => void save()}>Save settings</button>
      </div>
    </Card>
  )
}

function EvalTrends({ api }: { api: ReturnType<typeof useAppApi> }) {
  const [t, setT] = useState<Trends | null>(null)
  useEffect(() => { void (async () => { try { setT((await api.get(`${API}/evals/trends`)) as Trends) } catch { /* empty */ } })() }, [api])
  if (!t) return <div className="sf-empty">Loading…</div>
  const prs = Object.entries(t.per_pr).sort((a, b) => Number(b[0]) - Number(a[0]))
  const agents = Array.from(new Set(t.suite_runs.flatMap(r => Object.keys(r.agents))))
  return (
    <>
      <div className="sf-label">Test-set runs {t.suite.length ? `(test set: ${t.suite.map(n => `#${n}`).join(', ')})` : '(no test set yet: add PRs under Settings)'}</div>
      {t.suite_runs.length === 0 ? <div className="sf-empty">No test-set runs yet.</div> : (
        <table className="sf-table" style={{ marginBottom: 16 }}>
          <thead><tr><th>Run</th><th>PRs</th><th>Average score</th><th>Done</th>{agents.map(a => <th key={a}>{a} pass</th>)}</tr></thead>
          <tbody>{t.suite_runs.slice().reverse().map(r => (
            <tr key={r.group}><td>{fmtTime(r.at)}</td><td className="sf-mono">{r.prs.map(n => `#${n}`).join(' ')}</td>
              <td><b style={{ color: scoreTone(r.avg_score) }}>{r.avg_score ?? '–'}</b></td>
              <td>{r.done}/{r.prs.length}{r.pending ? ` · ${r.pending} pending` : ''}{r.failed ? ` · ${r.failed} failed` : ''}</td>
              {agents.map(a => <td key={a}>{pct(r.agents[a])}</td>)}</tr>
          ))}</tbody>
        </table>
      )}
      <div className="sf-label">Score per PR over time</div>
      {prs.length === 0 ? <div className="sf-empty">No finished evals yet.</div> : (
        <table className="sf-table">
          <thead><tr><th>PR</th><th>Scores, oldest first</th><th>Latest</th></tr></thead>
          <tbody>{prs.map(([n, list]) => {
            const last = list[list.length - 1]
            return (
              <tr key={n}><td className="sf-mono">#{n}</td>
                <td><div className="sf-spark" style={{ height: 28, maxWidth: 260 }}>{list.map(p => <i key={p.eval} title={`${p.score} · ${p.model} · ${fmtTime(p.at)}`} style={{ height: `${Math.max(4, p.score ?? 0)}%`, background: scoreTone(p.score) }} />)}</div></td>
                <td><b style={{ color: scoreTone(last.score) }}>{last.score ?? '–'}</b> <span style={{ color: 'var(--muted)', fontSize: 11 }}>{last.model}</span></td></tr>
            )
          })}</tbody>
        </table>
      )}
    </>
  )
}

function EvalPatterns({ api, onOpen }: { api: ReturnType<typeof useAppApi>; onOpen: (id: string) => void }) {
  const [p, setP] = useState<Patterns | null>(null)
  useEffect(() => { void (async () => { try { setP((await api.get(`${API}/evals/patterns`)) as Patterns) } catch { /* empty */ } })() }, [api])
  if (!p) return <div className="sf-empty">Loading…</div>
  return (
    <>
      <div style={{ fontSize: 12.5, color: 'var(--muted)', marginBottom: 10 }}>Problems seen on two or more PRs, from the newest finished eval of {p.evaluated_prs} PR{p.evaluated_prs === 1 ? '' : 's'}. Fix these first.</div>
      <div className="sf-label">Findings that repeat</div>
      {p.findings.length === 0 ? <div className="sf-empty">None yet. Evaluate more PRs.</div> : p.findings.map((g, i) => (
        <div key={i} className="sf-tr-detail">
          <div className="sf-row" style={{ flexWrap: 'wrap', marginBottom: 6 }}>
            <b>{g.prs.length} PRs</b><span className="sf-chip">{g.agent}</span><span className="sf-chip">fix: {g.fix_type || '?'}</span>{g.target && <span className="sf-mono">{g.target}</span>}
            {g.high > 0 && <Pill tone="var(--danger)">{g.high} high</Pill>}{g.medium > 0 && <Pill tone="var(--warn)">{g.medium} medium</Pill>}{g.low > 0 && <Pill tone="var(--info)">{g.low} low</Pill>}
          </div>
          {g.examples.map(x => <div key={x.eval + x.what} style={{ fontSize: 12 }}><a className="sf-link" href="#" onClick={e => { e.preventDefault(); onOpen(x.eval) }}>#{x.pr}</a> {x.what}</div>)}
        </div>
      ))}
      <div className="sf-label" style={{ marginTop: 14 }}>Script checks that repeat</div>
      {p.checks.length === 0 ? <div className="sf-empty">None.</div> : (
        <table className="sf-table"><thead><tr><th>Check</th><th>PRs</th><th>Times</th><th>Agents</th></tr></thead>
          <tbody>{p.checks.map(c => <tr key={c.check}><td><b>{c.check}</b></td><td className="sf-mono">{c.prs.map(n => `#${n}`).join(' ')}</td><td>{c.count}</td><td>{c.agents.join(', ')}</td></tr>)}</tbody></table>
      )}
    </>
  )
}

function LessonsView({ api }: { api: ReturnType<typeof useAppApi> }) {
  const [o, setO] = useState<LessonsOverview | null>(null)
  const [msg, setMsg] = useState<string | null>(null)
  const [working, setWorking] = useState<string | null>(null)
  const load = useCallback(async () => {
    try { setO((await api.get(`${API}/evals/lessons`)) as LessonsOverview) } catch (e) { setMsg(errText(e)) }
  }, [api])
  useEffect(() => { void load() }, [load])
  const retire = async (id: string, reason: string) => {
    setWorking(id); setMsg(null)
    try {
      const d = (await api.post(`${API}/evals/lessons/retire`, { id, reason })) as Record<string, unknown>
      setMsg(d.error ? `Not done: ${d.error}` : lessonDone(d))
      await load()
    } catch (e) { setMsg(`Not done: ${errText(e)}`) } finally { setWorking(null) }
  }
  if (!o) return <div className="sf-empty">{msg ?? 'Loading…'}</div>
  if (o.error) return <div className="sf-warnbox">{o.error}</div>
  const fill = Math.max(o.count / o.max, o.bytes / o.max_bytes)
  return (
    <>
      <div className="sf-tr-sum">
        <span><b>{o.count}/{o.max}</b>lessons</span>
        <span><b>{(o.bytes / 1000).toFixed(1)}/{o.max_bytes / 1000} KB</b>size</span>
        <span><b>{o.lessons.filter(l => l.overdue).length}</b>past review date</span>
        <span><b>{o.pending.length}</b>waiting in open PRs</span>
      </div>
      <div className="sf-bar" style={{ ['--sf-c' as string]: fill > 0.8 ? 'var(--danger)' : fill > 0.5 ? 'var(--warn)' : 'var(--ok)', marginBottom: 12 } as React.CSSProperties}><i style={{ width: `${Math.round(fill * 100)}%` }} /></div>
      <div style={{ fontSize: 12.5, color: 'var(--muted)', marginBottom: 10 }}>
        Every lesson is added to the prompt of each role it names. Keep the list short: a lesson that keeps coming back belongs in the agent prompt. Add it there, then press Retire.
      </div>
      {msg && <div className="sf-text" style={{ marginBottom: 10 }}>{msg}</div>}
      {o.lessons.length === 0 ? <div className="sf-empty">No lessons in force.</div> : (
        <table className="sf-table" style={{ marginBottom: 16 }}>
          <thead><tr><th>Lesson</th><th>Roles</th><th>Age</th><th>Review by</th><th>Seen again</th><th /></tr></thead>
          <tbody>{o.lessons.map(l => (
            <tr key={l.id} title={l.rule}>
              <td><b className="sf-mono">{l.id}</b> {l.title}<div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{l.rule}</div></td>
              <td>{l.roles.map(r => <span key={r} className="sf-chip" style={{ marginRight: 4 }}>{r}</span>)}</td>
              <td>{l.age_days != null ? `${l.age_days}d` : '–'}</td>
              <td style={{ color: l.overdue ? 'var(--danger)' : undefined }}>{l.review_by || '–'}{l.overdue ? ' (past)' : ''}</td>
              <td>{l.seen_again.length ? <span style={{ color: 'var(--warn)' }}>{l.seen_again.map(n => `#${n}`).join(' ')}</span> : '–'}{l.seen_again.length >= 2 && <div style={{ fontSize: 11, color: 'var(--muted)' }}>promote to prompt</div>}</td>
              <td><button className="sf-btn" disabled={!!working} onClick={() => void retire(l.id, l.overdue ? 'past its review date' : l.seen_again.length >= 2 ? 'promoted into the agent prompt' : 'retired by the owner')}>{working === l.id ? 'Opening…' : 'Retire'}</button></td>
            </tr>
          ))}</tbody>
        </table>
      )}
      {o.pending.length > 0 && (
        <>
          <div className="sf-label">Waiting in open PRs</div>
          {o.pending.map(p => <div key={p.id + p.pr} style={{ fontSize: 12.5 }}><b className="sf-mono">{p.id}</b> {p.title} · <a className="sf-link" href={p.url} target="_blank" rel="noreferrer">#{p.pr} <ExternalLink size={12} /></a></div>)}
        </>
      )}
    </>
  )
}

function CompareView({ cmp }: { cmp: Compare }) {
  return (
    <div className="sf-tr-detail" style={{ marginBottom: 12 }}>
      <div className="sf-row" style={{ flexWrap: 'wrap', marginBottom: 8 }}>
        <b>Judge check</b>
        <span>{cmp.a.model}: <b style={{ color: scoreTone(cmp.a.score) }}>{cmp.a.score ?? '–'}</b></span>
        <span>{cmp.b.model}: <b style={{ color: scoreTone(cmp.b.score) }}>{cmp.b.score ?? '–'}</b></span>
        <span>agree on <b>{pct(cmp.agreement)}</b> of {cmp.compared} checks</span>
        {cmp.score_gap != null && <span>score gap <b>{cmp.score_gap}</b></span>}
      </div>
      <table className="sf-table"><thead><tr><th>Check</th><th>{cmp.a.model}</th><th>{cmp.b.model}</th><th /></tr></thead>
        <tbody>{cmp.rows.map(r => (
          <tr key={r.key} title={`${r.a_evidence}\n---\n${r.b_evidence}`}><td>{r.check}</td>
            <td>{r.a ? <Pill tone={LEVEL_TONE[r.a] || 'var(--muted)'}>{r.a}</Pill> : '–'}</td>
            <td>{r.b ? <Pill tone={LEVEL_TONE[r.b] || 'var(--muted)'}>{r.b}</Pill> : '–'}</td>
            <td>{r.agree === false ? <span style={{ color: 'var(--warn)' }}>differs</span> : ''}</td></tr>
        ))}</tbody></table>
    </div>
  )
}

function EvalDrawer({ id, api, rows, onClose, onChanged }: { id: string; api: ReturnType<typeof useAppApi>; rows: EvalRow[]; onClose: () => void; onChanged: () => void }) {
  const [ev, setEv] = useState<EvalFull | null>(null)
  const [msg, setMsg] = useState<string | null>(null)
  const [working, setWorking] = useState<string | null>(null)
  const [cmpWith, setCmpWith] = useState('')
  const [cmp, setCmp] = useState<Compare | null>(null)
  const fetchOne = useCallback(async () => (await api.get(`${API}/evals/${encodeURIComponent(id)}`)) as EvalFull, [api, id])
  useEffect(() => {
    let stop = false
    const tick = async () => {
      try {
        const d = await fetchOne()
        if (!stop) setEv(d)
        if (!stop && evalBusy(d.state)) window.setTimeout(() => void tick(), 4000)
      } catch { /* keep last */ }
    }
    void tick()
    return () => { stop = true }
  }, [fetchOne])
  const [similar, setSimilar] = useState<{ finding: string; match: Similar } | null>(null)
  const act = async (key: string, path: string, body: Record<string, unknown>, ok: (d: Record<string, unknown>) => string) => {
    setWorking(key); setMsg(null)
    try {
      const d = (await api.post(`${API}/evals/${encodeURIComponent(id)}${path}`, body)) as Record<string, unknown>
      if (d.similar) { setSimilar({ finding: String(body.finding), match: d.similar as Similar }); return }
      setSimilar(null)
      setMsg(d.error ? `Not done: ${d.error}` : ok(d))
      setEv(await fetchOne()); onChanged()
    } catch (e) { setMsg(`Not done: ${errText(e)}`) } finally { setWorking(null) }
  }
  const runCompare = async (other: string) => {
    setCmpWith(other); setCmp(null)
    if (!other) return
    try { setCmp((await api.get(`${API}/evals/compare?a=${encodeURIComponent(id)}&b=${encodeURIComponent(other)}`)) as Compare) } catch (e) { setMsg(errText(e)) }
  }
  const rep = ev?.report
  const n = ev?.numbers
  const peers = rows.filter(r => ev && r.pr === ev.pr && r.repo === ev.repo && r.id !== id && r.state === 'done')
  const lessonFor = (fid: string) => (ev?.lesson_pr ?? []).find(l => l.finding === fid)
  const sub = ev
    ? `${ev.repo} · ${ev.model || ''}${ev.effort ? ` (${ev.effort})` : ''} · ${ev.source || 'manual'} · ${ev.state}${ev.error ? ` · ${ev.error}` : ''}${ev.cloudwatch ? ` · CloudWatch ${ev.cloudwatch}` : ''}`
    : 'Loading…'
  const actions = ev?.state === 'done' ? (
    <div className="sf-row" style={{ gap: 6 }}>
      {peers.length > 0 && (
        <select aria-label="Compare with" value={cmpWith} onChange={e => void runCompare(e.target.value)} style={SELECT_STYLE}>
          <option value="">Compare with…</option>
          {peers.map(p => <option key={p.id} value={p.id}>{p.model} · {p.score ?? '–'} · {fmtTime(p.finished_at)}</option>)}
        </select>
      )}
      {ev.comment_url
        ? <a className="sf-link" href={ev.comment_url} target="_blank" rel="noreferrer">PR comment <ExternalLink size={12} /></a>
        : <button className="sf-btn" disabled={working === 'comment'} onClick={() => void act('comment', '/comment', {}, d => `Posted: ${d.url}`)}>{working === 'comment' ? 'Posting…' : 'Post to PR'}</button>}
    </div>
  ) : undefined
  const busyText = !ev ? '' : ev.state === 'queued' ? 'Waiting in the queue…' : ev.state === 'collecting' ? 'Collecting runs and GitHub record…'
    : ev.awaiting_approval ? 'Waiting for your approval to start the evaluator (dashboard Approvals).' : 'The evaluator is reading the trace…'
  return (
    <Drawer wide title={<>Eval · PR #{ev?.pr ?? ''} {rep?.overall.score != null && <span style={{ color: scoreTone(rep.overall.score), marginLeft: 8 }}>{rep.overall.score}/100 {rep.overall.verdict}</span>}</>} sub={sub} onClose={onClose} actions={actions}>
      {!ev ? <div className="sf-empty">Loading…</div> : (
        <>
          {msg && <div className="sf-text" style={{ marginBottom: 12 }}>{msg}</div>}
          {n && (
            <div className="sf-tr-sum">
              <span><b>{n.runs}</b>runs</span><span><b>{n.credits.toFixed(1)}</b>credits</span>
              <span><b>{fmtDur(n.agent_ms)}</b>agent time</span><span><b>{n.wall_s != null ? fmtDur(n.wall_s * 1000) : '–'}</b>wall clock</span>
              <span><b>{fmtDur(n.wait_s * 1000)}</b>waiting</span><span><b>{n.rounds}</b>review rounds</span><span><b>{n.refusals}</b>refused commands</span>
            </div>
          )}
          {evalBusy(ev.state) && <div className="sf-text" style={{ marginBottom: 12 }}><Activity size={13} className="sf-pulse" style={{ color: 'var(--accent)', verticalAlign: -2 }} /> {busyText}</div>}
          {cmp && <CompareView cmp={cmp} />}
          {rep && (
            <>
              <div className="sf-label">Summary</div>
              <div className="sf-text" style={{ marginBottom: 12 }}>{rep.summary}</div>
              <div className="sf-label">Findings and fixes</div>
              {rep.findings.length === 0 && <div className="sf-empty">No findings.</div>}
              {rep.findings.map(f => {
                const lp = lessonFor(f.id)
                return (
                  <div key={f.id} className="sf-tr-detail" style={{ borderLeft: `4px solid ${LEVEL_TONE[f.severity] || 'var(--border)'}` }}>
                    <div className="sf-row" style={{ marginBottom: 6, flexWrap: 'wrap' }}>
                      <b className="sf-mono">{f.id}</b><Pill tone={LEVEL_TONE[f.severity] || 'var(--muted)'}>{f.severity}</Pill><span className="sf-chip">{f.agent}</span>
                      <span style={{ color: 'var(--text-strong)', fontWeight: 500, flex: 1 }}>{f.what}</span>
                      {lp
                        ? <a className="sf-link" href={lp.url} target="_blank" rel="noreferrer">{lp.lesson} PR <ExternalLink size={12} /></a>
                        : f.fix.type === 'lesson'
                          ? <button className="sf-btn" disabled={working === f.id} onClick={() => void act(f.id, '/lesson', { finding: f.id }, lessonDone)}>{working === f.id ? 'Checking…' : 'Propose as lesson PR'}</button>
                          : <span style={{ fontSize: 11.5, color: 'var(--muted)', maxWidth: 220 }}>{FIX_HINT[f.fix.type] ?? 'Apply this fix by hand'}</span>}
                    </div>
                    {similar?.finding === f.id && (
                      <div className="sf-warnbox" style={{ marginBottom: 8 }}>
                        Similar to <b>{similar.match.id}</b> {similar.match.title} ({similar.match.where}{similar.match.pr ? ` #${similar.match.pr}` : ''}, {Math.round(similar.match.score * 100)}% same words): {similar.match.rule}
                        <div className="sf-row" style={{ gap: 6, marginTop: 8 }}>
                          {similar.match.where === 'in force' && <button className="sf-btn" disabled={!!working} onClick={() => void act(f.id, '/lesson', { finding: f.id, mode: 'update', target: similar.match.id }, lessonDone)}>Update {similar.match.id} instead</button>}
                          {similar.match.url && <a className="sf-link" href={similar.match.url} target="_blank" rel="noreferrer">Open PR #{similar.match.pr} <ExternalLink size={12} /></a>}
                          <button className="sf-btn" disabled={!!working} onClick={() => void act(f.id, '/lesson', { finding: f.id, force: true }, lessonDone)}>Add as new anyway</button>
                          <button className="sf-btn" onClick={() => setSimilar(null)}>Skip</button>
                        </div>
                      </div>
                    )}
                    <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 6 }}>Evidence: {f.evidence}</div>
                    <div className="sf-row" style={{ fontSize: 12 }}><span className="sf-chip">fix: {f.fix.type}</span>{f.fix.role && <span className="sf-chip">role: {f.fix.role}</span>}{f.fix.target && <span className="sf-mono">{f.fix.target}</span>}</div>
                    <div className="sf-pre">{f.fix.change}</div>
                  </div>
                )
              })}
              {rep.human_steps.length > 0 && (
                <>
                  <div className="sf-label" style={{ marginTop: 14 }}>For you to do</div>
                  <ol style={{ margin: '6px 0 12px 18px', fontSize: 12.5 }}>{rep.human_steps.map((s, i) => <li key={i}>{s}</li>)}</ol>
                </>
              )}
              <div className="sf-label" style={{ marginTop: 14 }}>Scores</div>
              <table className="sf-table" style={{ marginBottom: 14 }}>
                <thead><tr><th>Agent</th><th>Check</th><th>Result</th><th>Evidence</th></tr></thead>
                <tbody>{rep.scores.map((s, i) => (
                  <tr key={i}><td>{s.agent}</td><td>{s.check}</td><td><Pill tone={LEVEL_TONE[s.result] || 'var(--muted)'}>{s.result}</Pill></td><td style={{ fontSize: 12, color: 'var(--muted)' }}>{s.evidence}</td></tr>
                ))}</tbody>
              </table>
            </>
          )}
          {ev.hops && ev.hops.length > 0 && (
            <>
              <div className="sf-label">Runs</div>
              <table className="sf-table" style={{ marginBottom: 14 }}>
                <thead><tr><th>#</th><th>Agent</th><th>Mode</th><th>Outcome</th><th>Duration</th><th>Credits</th><th>Tool calls</th></tr></thead>
                <tbody>{ev.hops.map(h => (
                  <tr key={h.n}><td>{h.n}</td><td>{shortAgent(h.agent || '')}</td><td className="sf-mono">{h.kind}</td><td><Outcome o={h.outcome || '?'} /></td><td>{fmtDur(h.duration_ms)}</td><td>{h.credits?.toFixed(1)}</td><td>{h.tool_calls}</td></tr>
                ))}</tbody>
              </table>
            </>
          )}
          {ev.checks && (
            <>
              <div className="sf-label">Script checks</div>
              {ev.checks.length === 0 && <div className="sf-empty">None.</div>}
              {ev.checks.map((c, i) => (
                <div key={i} className="sf-step">
                  <Pill tone={LEVEL_TONE[c.level] || 'var(--muted)'}>{c.level}</Pill>
                  <div style={{ minWidth: 0 }}>
                    <div><b>{c.check}</b>{c.count && c.count > 1 ? ` ×${c.count}` : ''} <span style={{ color: 'var(--muted)' }}>· {shortAgent(c.agent)}{c.run ? ` · run ${c.run}` : ''}</span></div>
                    <div className="sf-mono">{c.evidence}</div>
                  </div>
                </div>
              ))}
            </>
          )}
        </>
      )}
    </Drawer>
  )
}

// ---------------------------------------------------------------------------

export default function SoftwareFactory() {
  const { state, error, loading, reload, api, showAll, setShowAll } = useFactory()
  // Costs lists every issue, but the board may be cut to the N most recent. Opening
  // an issue that is not loaded switches the board to All first; the drawer opens
  // once the full board has arrived.
  const [pendingOpen, setPendingOpen] = useState<number | null>(null)
  const openFromCosts = (issue: number) => {
    if (state?.board.some(it => it.issue === issue)) { setOpenIssue(issue); return }
    setPendingOpen(issue)
    setShowAll(true)
  }
  useEffect(() => {
    if (pendingOpen != null && state?.board.some(it => it.issue === pendingOpen)) {
      setOpenIssue(pendingOpen)
      setPendingOpen(null)
    }
  }, [pendingOpen, state])
  const [tab, setTab] = useState('board')
  const [switching, setSwitching] = useState<string | null>(null)
  const switchRepo = async (repo: string) => {
    if (!state || repo === state.repo) return
    setSwitching(repo)
    try {
      await api.post(`${API}/config`, { repo })
      await reload()
    } finally {
      setSwitching(null)
    }
  }
  const [openIssue, setOpenIssue] = useState<number | null>(null)
  const [watch, setWatch] = useState<Run | null>(null)

  const item = state?.board.find(it => it.issue === openIssue) ?? null
  const liveRun = watch ? state?.runs.find(r => r.id === watch.id || (r.session_key && r.session_key === watch.session_key)) ?? watch : null

  return (
    <div className="sf-root">
      <style>{CSS}</style>
      <PageHeader
        title="Software Factory"
        subtitle={state ? `${state.repo} · ${state.stats.live_runs > 0 ? `${state.stats.live_runs} agent${state.stats.live_runs > 1 ? 's' : ''} running` : 'idle'} · refreshed ${fmtAgo(state.generated_at)}` : 'Issue to merged PR, observed end to end'}
      />
      <div className="sf-body">
        {error && <div className="sf-warnbox"><AlertTriangle size={13} style={{ verticalAlign: -2 }} /> {error}</div>}
        {loading && !state && <div className="sf-empty">Reading GitHub and the gateway…</div>}
        {state && (
          <>
            <div className="sf-row" style={{ gap: 8, marginBottom: 12 }}>
              <label htmlFor="sf-repo" style={{ color: 'var(--muted)', fontSize: 12 }}>Repository</label>
              <select
                id="sf-repo"
                value={switching ?? state.repo}
                disabled={!!switching}
                onChange={e => void switchRepo(e.target.value)}
                style={{ background: 'var(--bg-elevated)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: 6, padding: '4px 8px', font: 'inherit' }}
              >
                {(state.repos && state.repos.length ? state.repos : [state.repo]).map(r => <option key={r} value={r}>{r}</option>)}
              </select>
              {switching && <span style={{ color: 'var(--muted)', fontSize: 12 }}>Loading {switching}…</span>}
            </div>
            <div className="sf-stats">
              <StatCard label="In flight" value={String(state.stats.in_flight)} accent />
              <StatCard label="Stuck (idle > 1h)" value={String(state.stats.stuck ?? 0)} />
              <StatCard label="Ready to merge" value={String(state.stats.ready)} />
              <StatCard label="Shipped" value={String(state.stats.shipped)} />
              <StatCard label="Median agent time" value={state.stats.median_cycle_s != null ? fmtDur(state.stats.median_cycle_s * 1000) : '–'} />
              <StatCard label="Median merge wait" value={state.stats.median_merge_wait_s != null ? fmtDur(state.stats.median_merge_wait_s * 1000) : '–'} />
              <StatCard label="Review rounds / PR" value={state.stats.avg_rounds != null ? String(state.stats.avg_rounds) : '–'} />
              <StatCard label={`Gate pass (${state.stats.gate_results ?? 0})`} value={state.stats.pass_rate != null ? `${state.stats.pass_rate}%` : '–'} />
              <StatCard label="Run success (7d)" value={state.stats.run_success_rate != null ? `${state.stats.run_success_rate}%` : '–'} />
              <StatCard label="Credits (7d)" value={state.stats.credits_week.toFixed(1)} />
              <StatCard label="Lessons" value={state.stats.learner?.lessons != null ? String(state.stats.learner.lessons) : '–'} />
            </div>
            <div className="sf-row" style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
              <Tabs value={tab} onChange={setTab} items={[['board', 'Board'], ['runs', 'Agent runs'], ['agents', 'Agents'], ['costs', 'Costs'], ['evals', 'Evals'], ['infra', 'Infrastructure']]} />
              <div className="sf-row" style={{ marginBottom: 16 }}>
                <span className="sf-row" style={{ fontSize: 12, color: 'var(--muted)' }}>
                  {state.stats.live_runs > 0 ? <><Activity size={13} className="sf-pulse" style={{ color: 'var(--accent)' }} /> live</> : <><CircleDot size={13} /> polling</>}
                </span>
                <button className="sf-btn" onClick={reload}><RefreshCw size={13} /> Refresh</button>
              </div>
            </div>
            {tab === 'board' && <Board state={state} onOpen={it => setOpenIssue(it.issue)} showAll={showAll} onToggleAll={setShowAll} />}
            {tab === 'runs' && <RunsTable runs={state.runs} onWatch={setWatch} />}
            {tab === 'agents' && <Agents state={state} />}
            {tab === 'costs' && <CostsView costs={state.costs} onOpen={openFromCosts} />}
            {tab === 'evals' && <EvalsView state={state} api={api} />}
            {tab === 'infra' && <InfraView infra={state.infra} />}
          </>
        )}
      </div>
      {item && !watch && <IssueDrawer it={item} runs={state!.runs} onClose={() => setOpenIssue(null)} onWatch={setWatch} />}
      {liveRun && <StepsDrawer run={liveRun} api={api} onClose={() => setWatch(null)} />}
    </div>
  )
}
