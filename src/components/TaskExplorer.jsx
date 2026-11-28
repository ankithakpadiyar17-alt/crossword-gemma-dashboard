import { useEffect, useMemo, useState } from 'react'
import { Search, FolderGit2 } from 'lucide-react'
import { getRuns } from '../api/mockApi.js'
import { repositories, models } from '../data/mockRuns.js'

function statusBadge(status) {
  const map = {
    completed: 'bg-emerald-500/15 text-emerald-300',
    failed: 'bg-red-500/15 text-red-300',
    'in-progress': 'bg-amber-500/15 text-amber-300',
  }
  return <span className={`px-2 py-0.5 rounded-full text-xs ${map[status] || 'bg-slate-500/15 text-slate-300'}`}>{status}</span>
}

export default function TaskExplorer({ onOpenRun }) {
  const [runs, setRuns] = useState([])
  const [repo, setRepo] = useState('all')
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')
  const [model, setModel] = useState('all')

  useEffect(() => {
    getRuns().then(setRuns)
  }, [])

  const filtered = useMemo(
    () =>
      runs.filter((r) => {
        if (repo !== 'all' && r.repository !== repo) return false
        if (status !== 'all' && r.status !== status) return false
        if (model !== 'all' && r.model !== model) return false
        if (query) {
          const q = query.toLowerCase()
          if (!`${r.task_id} ${r.issue} ${r.run_id}`.toLowerCase().includes(q)) return false
        }
        return true
      }),
    [runs, repo, query, status, model],
  )

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 items-center">
        <button
          onClick={() => setRepo('all')}
          className={`px-3 py-1.5 rounded-full text-sm border ${repo === 'all' ? 'bg-accent text-white border-accent' : 'border-line text-slate-300'}`}
        >
          All repos
        </button>
        {repositories.map((r) => (
          <button
            key={r}
            onClick={() => setRepo(r)}
            className={`px-3 py-1.5 rounded-full text-sm border ${repo === r ? 'bg-accent text-white border-accent' : 'border-line text-slate-300'}`}
          >
            {r}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="flex items-center gap-2 bg-panel border border-line rounded-lg px-3 py-2 flex-1 min-w-[220px]">
          <Search size={16} className="text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tasks — issue, task id, run id…"
            className="bg-transparent outline-none flex-1 text-sm placeholder:text-slate-500"
          />
        </div>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="bg-panel border border-line rounded-lg px-3 py-2 text-sm">
          <option value="all">All statuses</option>
          <option value="completed">Completed</option>
          <option value="failed">Failed</option>
          <option value="in-progress">In progress</option>
        </select>
        <select value={model} onChange={(e) => setModel(e.target.value)} className="bg-panel border border-line rounded-lg px-3 py-2 text-sm">
          <option value="all">All models</option>
          {models.map((m) => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>
      </div>

      <p className="text-sm text-slate-400">{filtered.length} of {runs.length} tasks</p>

      <ul className="space-y-3">
        {filtered.map((r) => (
          <li key={r.task_id} className="bg-panel border border-line rounded-xl p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 text-sm text-slate-400">
                  <FolderGit2 size={14} className="text-accent" />
                  <span className="font-mono">{r.repository}</span>
                  <span>·</span>
                  <span className="font-mono">{r.task_id}</span>
                  <span>·</span>
                  <span className="font-mono">{r.run_id}</span>
                </div>
                <h3 className="font-semibold mt-1">{r.issue}</h3>
                <p className="text-sm text-slate-400 mt-1">
                  {r.model} / {r.adapter} · {r.tests.passed} passed, {r.tests.failed} failed · {r.execution.tool_calls} tool calls · {r.execution.duration_seconds}s
                </p>
              </div>
              <div className="flex flex-col items-end gap-2 shrink-0">
                {statusBadge(r.status)}
                <button onClick={() => onOpenRun(r.run_id)} className="text-sm text-accent hover:underline">
                  Open run →
                </button>
              </div>
            </div>
          </li>
        ))}
        {filtered.length === 0 && <li className="text-slate-400 text-sm">No tasks match the current filters.</li>}
      </ul>
    </div>
  )
}
