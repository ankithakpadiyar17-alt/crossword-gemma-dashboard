import { useEffect, useState } from 'react'
import {
  ArrowLeft, FileSearch, FolderTree, Layers, Crosshair, ShieldCheck,
  CircleCheck, CircleX, CircleMinus, Clock, Cpu, Wrench, GitBranch,
} from 'lucide-react'
import { getRun } from '../api/mockApi.js'

const STAGE_ICONS = [FileSearch, FolderTree, Layers, Crosshair, ShieldCheck]
const STAGE_NAMES = [
  'Issue interpretation',
  'Repository navigation',
  'Context discipline',
  'Root cause analysis',
  'Verification',
]

function statusBadge(status) {
  const map = {
    completed: 'bg-emerald-500/15 text-emerald-300',
    failed: 'bg-red-500/15 text-red-300',
    'in-progress': 'bg-amber-500/15 text-amber-300',
  }
  return <span className={`px-2 py-0.5 rounded-full text-xs ${map[status] || 'bg-slate-500/15 text-slate-300'}`}>{status}</span>
}

function StageCard({ index, title, children }) {
  const Icon = STAGE_ICONS[index]
  return (
    <div className="bg-panel border border-line rounded-xl p-4">
      <div className="flex items-center gap-2 font-semibold">
        <span className="w-7 h-7 rounded-full bg-accent/20 text-accent flex items-center justify-center text-xs font-bold">
          {index + 1}
        </span>
        <Icon size={18} className="text-accent" />
        {title}
      </div>
      <div className="mt-3 text-sm space-y-2 text-slate-300">{children}</div>
    </div>
  )
}

export default function RunDetails({ runId, onBack }) {
  const [run, setRun] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    setRun(null)
    setError('')
    getRun(runId).then(setRun).catch((e) => setError(e.message))
  }, [runId])

  if (error) return <p className="text-red-300">{error}</p>
  if (!run) return <p className="text-slate-400">Loading run details…</p>

  const s = run.stages
  const stageBodies = [
    <>
      <p>{s.interpretation.summary}</p>
      <p><span className="text-slate-400">Expected: </span>{s.interpretation.expected}</p>
      <p><span className="text-slate-400">Actual: </span>{s.interpretation.actual}</p>
    </>,
    <>
      <p className="text-slate-400">Files visited by the agent:</p>
      <ul className="list-disc list-inside font-mono text-xs space-y-1">
        {s.navigation.filesVisited.map((f) => <li key={f}>{f}</li>)}
      </ul>
    </>,
    <>
      <p>
        Token budget {s.context.tokenBudget} · used {s.context.tokensUsed} (
        {Math.round((s.context.tokensUsed / s.context.tokenBudget) * 100)}%)
      </p>
      <p><span className="text-slate-400">Kept in context: </span>{s.context.kept.join(', ')}</p>
      <p><span className="text-slate-400">Dropped: </span>{s.context.dropped.join(', ')}</p>
    </>,
    <>
      <p>{s.rootCause.description}</p>
      <p className="font-mono text-xs bg-ink border border-line rounded-lg p-2">
        {s.rootCause.file}:{s.rootCause.line}
      </p>
      <p><span className="text-slate-400">Evidence: </span>{s.rootCause.evidence}</p>
    </>,
    <>
      <p>{s.verification.notes}</p>
      <p>
        Tests: {run.tests.passed} passed · {run.tests.failed} failed · {run.tests.skipped} skipped —{' '}
        <span className="font-semibold">{run.tests.status}</span>
      </p>
    </>,
  ]

  return (
    <div className="space-y-6">
      <button onClick={onBack} className="flex items-center gap-1 text-sm text-accent hover:underline">
        <ArrowLeft size={16} /> Back
      </button>

      <div className="bg-panel border border-line rounded-xl p-4">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-xl font-bold font-mono">{run.run_id}</h2>
          {statusBadge(run.status)}
          <span className="text-sm text-slate-400">{run.result.resolution_status}</span>
        </div>
        <p className="mt-2 font-semibold">{run.issue}</p>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-4 text-sm">
          <div className="flex items-center gap-2 text-slate-300"><Cpu size={15} className="text-accent" /> {run.model}</div>
          <div className="flex items-center gap-2 text-slate-300"><GitBranch size={15} className="text-accent" /> {run.adapter} · {run.repository}</div>
          <div className="flex items-center gap-2 text-slate-300"><Clock size={15} className="text-accent" /> {run.execution.duration_seconds}s · {run.execution.tokens_used} tokens</div>
          <div className="flex items-center gap-2 text-slate-300"><Wrench size={15} className="text-accent" /> {run.execution.tool_calls} tool calls</div>
        </div>
      </div>

      <div>
        <h3 className="font-semibold mb-3">Agent pipeline — 5 stages</h3>
        <div className="grid lg:grid-cols-2 gap-4">
          {STAGE_NAMES.map((name, i) => (
            <StageCard key={name} index={i} title={name}>{stageBodies[i]}</StageCard>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <div className="bg-panel border border-line rounded-xl p-4">
          <h3 className="font-semibold mb-3">Localization</h3>
          <p className="text-sm">
            Confidence <span className="font-bold text-accent">{Math.round(run.localization.confidence * 100)}%</span>
          </p>
          <p className="text-sm mt-2"><span className="text-slate-400">Files: </span><span className="font-mono text-xs">{run.localization.files.join(', ')}</span></p>
          <p className="text-sm mt-1"><span className="text-slate-400">Symbols: </span><span className="font-mono text-xs">{run.localization.symbols.join(', ')}</span></p>
        </div>

        <div className="bg-panel border border-line rounded-xl p-4">
          <h3 className="font-semibold mb-3">Patch</h3>
          <p className="text-sm">
            {run.patch.generated
              ? `+${run.patch.lines_added} / -${run.patch.lines_removed} lines across ${run.patch.files_changed} file(s) · ${run.patch.submitted ? 'submitted' : 'not submitted'}`
              : 'No patch generated yet.'}
          </p>
        </div>
      </div>

      {run.patch.diff && (
        <div className="bg-panel border border-line rounded-xl p-4">
          <h3 className="font-semibold mb-3">Patch diff</h3>
          <pre className="text-xs font-mono bg-ink border border-line rounded-lg p-3 overflow-x-auto whitespace-pre">{run.patch.diff}</pre>
        </div>
      )}

      <div className="bg-panel border border-line rounded-xl p-4">
        <h3 className="font-semibold mb-3">Test results</h3>
        <ul className="space-y-2 text-sm">
          {run.tests.cases.length === 0 && <li className="text-slate-400">No tests run yet for this run.</li>}
          {run.tests.cases.map((t) => (
            <li key={t.name} className="flex items-center gap-2">
              {t.status === 'passed' && <CircleCheck size={16} className="text-emerald-400 shrink-0" />}
              {t.status === 'failed' && <CircleX size={16} className="text-red-400 shrink-0" />}
              {t.status === 'skipped' && <CircleMinus size={16} className="text-amber-400 shrink-0" />}
              <span className="font-mono text-xs">{t.name}</span>
              <span className="text-slate-400">— {t.status}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="bg-panel border border-line rounded-xl p-4">
        <h3 className="font-semibold mb-3">Agent activity timeline</h3>
        <ol className="relative border-l border-line ml-2 space-y-4">
          {run.timeline.map((t) => (
            <li key={t.at + t.event} className="pl-4">
              <span className="absolute -left-1.5 mt-1 w-3 h-3 rounded-full bg-accent" />
              <span className="font-mono text-xs text-slate-400">{t.at}</span>
              <p className="text-sm">{t.event}</p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}
