import { useEffect, useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell, ResponsiveContainer } from 'recharts'
import { CircleCheck, CircleX, Activity, Percent, ArrowRight } from 'lucide-react'
import { getOverview, getRuns, getExperiments } from '../api/mockApi.js'

const COLORS = ['#34d399', '#f87171', '#fbbf24']

function statusBadge(status) {
  const map = {
    completed: 'bg-emerald-500/15 text-emerald-300',
    failed: 'bg-red-500/15 text-red-300',
    'in-progress': 'bg-amber-500/15 text-amber-300',
  }
  return <span className={`px-2 py-0.5 rounded-full text-xs ${map[status] || 'bg-slate-500/15 text-slate-300'}`}>{status}</span>
}

export default function Overview({ onOpenRun }) {
  const [overview, setOverview] = useState(null)
  const [runs, setRuns] = useState([])
  const [experiments, setExperiments] = useState([])

  useEffect(() => {
    getOverview().then(setOverview)
    getRuns().then(setRuns)
    getExperiments().then(setExperiments)
  }, [])

  if (!overview) return <p className="text-slate-400">Loading overview…</p>

  const donut = [
    { name: 'Successful', value: overview.successful_runs },
    { name: 'Failed', value: overview.failed_runs },
    { name: 'In progress', value: overview.in_progress_runs },
  ]

  const repoData = [...new Set(runs.map((r) => r.repository))].map((repo) => {
    const rs = runs.filter((r) => r.repository === repo)
    return {
      repo,
      passed: rs.filter((r) => r.tests.status === 'passed').length,
      failed: rs.filter((r) => r.tests.status !== 'passed').length,
    }
  })

  const modelData = experiments.map((e) => ({
    name: e.model.replace('gemma-4-', '').replace('-it-qat-w4a16-ct', ''),
    adapter: e.adapter,
    passRate: e.pass_rate,
    runs: e.runs,
  }))

  const cards = [
    { label: 'Total runs', value: overview.total_runs, icon: Activity },
    { label: 'Successful runs', value: overview.successful_runs, icon: CircleCheck },
    { label: 'Failed runs', value: overview.failed_runs, icon: CircleX },
    { label: 'Success rate', value: `${overview.success_rate}%`, icon: Percent },
  ]

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map(({ label, value, icon: Icon }) => (
          <div key={label} className="bg-panel border border-line rounded-xl p-4">
            <div className="flex items-center gap-2 text-slate-400 text-sm">
              <Icon size={16} className="text-accent" /> {label}
            </div>
            <div className="text-3xl font-bold mt-2">{value}</div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-panel border border-line rounded-xl p-4">
          <h2 className="font-semibold mb-3">Per-model pass rate (with LoRA adapter)</h2>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={modelData}>
              <CartesianGrid stroke="#2a2f4a" />
              <XAxis dataKey="name" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" domain={[0, 100]} />
              <Tooltip contentStyle={{ background: '#1e2238', border: '1px solid #2a2f4a' }} />
              <Bar dataKey="passRate" name="Pass rate %" fill="#8b7cf6" />
            </BarChart>
          </ResponsiveContainer>
          <ul className="text-sm text-slate-400 mt-2 space-y-1">
            {experiments.map((e) => (
              <li key={`${e.model}-${e.adapter}`}>
                {e.model} / {e.adapter} — {e.passed}/{e.runs} passed ({e.pass_rate}%)
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-panel border border-line rounded-xl p-4">
          <h2 className="font-semibold mb-3">Run outcomes</h2>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={donut} dataKey="value" nameKey="name" innerRadius={60} outerRadius={90} paddingAngle={3}>
                {donut.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: '#1e2238', border: '1px solid #2a2f4a' }} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-panel border border-line rounded-xl p-4">
        <h2 className="font-semibold mb-3">Per-repository pass / fail</h2>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={repoData}>
            <CartesianGrid stroke="#2a2f4a" />
            <XAxis dataKey="repo" stroke="#94a3b8" />
            <YAxis stroke="#94a3b8" allowDecimals={false} />
            <Tooltip contentStyle={{ background: '#1e2238', border: '1px solid #2a2f4a' }} />
            <Legend />
            <Bar dataKey="passed" stackId="a" fill="#34d399" />
            <Bar dataKey="failed" stackId="a" fill="#f87171" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-panel border border-line rounded-xl p-4">
        <h2 className="font-semibold mb-3">Recent runs</h2>
        <ul className="divide-y divide-line">
          {runs.map((r) => (
            <li key={r.run_id}>
              <button onClick={() => onOpenRun(r.run_id)} className="w-full flex items-center justify-between py-3 text-left hover:bg-panel2 px-2 rounded-lg">
                <span>
                  <span className="font-mono text-sm text-accent">{r.run_id}</span>
                  <span className="ml-3 text-sm">{r.issue}</span>
                  <span className="ml-3 text-xs text-slate-400">{r.repository} · {r.model}</span>
                </span>
                <span className="flex items-center gap-2">
                  {statusBadge(r.status)}
                  <ArrowRight size={16} className="text-slate-400" />
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
