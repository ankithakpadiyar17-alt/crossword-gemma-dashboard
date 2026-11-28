import { useState } from 'react'
import { LayoutDashboard, FolderSearch, FileText, FlaskConical } from 'lucide-react'
import Overview from './components/Overview.jsx'
import TaskExplorer from './components/TaskExplorer.jsx'
import RunDetails from './components/RunDetails.jsx'
import { MOCK_LABEL } from './data/mockRuns.js'

export default function App() {
  const [view, setView] = useState('overview')
  const [selectedRun, setSelectedRun] = useState(null)

  const openRun = (runId) => {
    setSelectedRun(runId)
    setView('run')
  }

  const nav = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'explorer', label: 'Task Explorer', icon: FolderSearch },
  ]

  return (
    <div className="min-h-screen">
      <header className="border-b border-line bg-panel sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center gap-3">
          <FlaskConical className="text-accent" />
          <div>
            <h1 className="font-bold text-lg leading-tight">crossword-gemma-dashboard</h1>
            <p className="text-xs text-slate-400">Gemma 4 Developer Agent — Team Crossword · First milestone</p>
          </div>
          <span className="ml-auto text-xs bg-amber-500/15 text-amber-300 border border-amber-500/30 rounded-full px-3 py-1">
            {MOCK_LABEL}
          </span>
        </div>
        <nav className="max-w-6xl mx-auto px-4 pb-3 flex gap-2">
          {nav.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setView(id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm border ${
                view === id ? 'bg-accent text-white border-accent' : 'border-line text-slate-300 hover:bg-panel2'
              }`}
            >
              <Icon size={15} /> {label}
            </button>
          ))}
          {view === 'run' && (
            <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm border border-accent bg-accent/15 text-accent">
              <FileText size={15} /> Run Details — {selectedRun}
            </span>
          )}
        </nav>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6">
        {view === 'overview' && <Overview onOpenRun={openRun} />}
        {view === 'explorer' && <TaskExplorer onOpenRun={openRun} />}
        {view === 'run' && selectedRun && <RunDetails runId={selectedRun} onBack={() => setView('explorer')} />}
      </main>

      <footer className="max-w-6xl mx-auto px-4 pb-6 text-xs text-slate-500">
        Mock data only — illustrative, not real benchmark results. API schema is a proposed contract, not final.
      </footer>
    </div>
  )
}
