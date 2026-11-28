// Mock API layer — mirrors the proposed REST contract exactly.
// Each function returns a Promise, like a real fetch/axios call, so the
// UI code does not change when the real backend is wired in.
//
// To switch to the real backend:
//   1. Set VITE_API_BASE_URL in a .env file, e.g. VITE_API_BASE_URL=http://localhost:8000
//   2. Replace the body of each function below with an axios call to the
//      matching endpoint, e.g. api.get(`/api/runs/${runId}`).
//   3. Keep the same return shapes — the components depend on them.
//
// Proposed endpoints (API schema not final):
//   GET /api/dashboard/overview
//   GET /api/runs
//   GET /api/runs/{run_id}
//   GET /api/runs/{run_id}/tasks
//   GET /api/tasks/{task_id}
//   GET /api/experiments
//   GET /api/metrics

import axios from 'axios'
import { mockRuns } from '../data/mockRuns.js'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '',
  timeout: 10000,
})

const delay = (ms = 120) => new Promise((resolve) => setTimeout(resolve, ms))

export async function getOverview() {
  await delay()
  const total = mockRuns.length
  const successful = mockRuns.filter((r) => r.status === 'completed' && r.tests.status === 'passed').length
  const failed = mockRuns.filter((r) => r.status === 'failed').length
  const inProgress = mockRuns.filter((r) => r.status === 'in-progress').length
  return {
    total_runs: total,
    successful_runs: successful,
    failed_runs: failed,
    in_progress_runs: inProgress,
    success_rate: total ? Math.round((successful / total) * 100) : 0,
  }
}

export async function getRuns() {
  await delay()
  return mockRuns
}

export async function getRun(runId) {
  await delay()
  const run = mockRuns.find((r) => r.run_id === runId)
  if (!run) throw new Error(`Run not found: ${runId}`)
  return run
}

export async function getRunTasks(runId) {
  await delay()
  const run = mockRuns.find((r) => r.run_id === runId)
  if (!run) throw new Error(`Run not found: ${runId}`)
  return [{ task_id: run.task_id, run_id: run.run_id, repository: run.repository, issue: run.issue, status: run.status }]
}

export async function getTask(taskId) {
  await delay()
  const run = mockRuns.find((r) => r.task_id === taskId)
  if (!run) throw new Error(`Task not found: ${taskId}`)
  return { task_id: run.task_id, run_id: run.run_id, repository: run.repository, issue: run.issue, status: run.status, run }
}

export async function getExperiments() {
  await delay()
  const byModel = {}
  mockRuns.forEach((r) => {
    const key = `${r.model} / ${r.adapter}`
    byModel[key] = byModel[key] || { model: r.model, adapter: r.adapter, runs: 0, passed: 0 }
    byModel[key].runs += 1
    if (r.tests.status === 'passed') byModel[key].passed += 1
  })
  return Object.values(byModel).map((e) => ({
    ...e,
    pass_rate: e.runs ? Math.round((e.passed / e.runs) * 100) : 0,
  }))
}

export async function getMetrics() {
  await delay()
  const totalTokens = mockRuns.reduce((s, r) => s + r.execution.tokens_used, 0)
  const totalDuration = mockRuns.reduce((s, r) => s + r.execution.duration_seconds, 0)
  const totalToolCalls = mockRuns.reduce((s, r) => s + r.execution.tool_calls, 0)
  return {
    total_tokens: totalTokens,
    total_duration_seconds: totalDuration,
    total_tool_calls: totalToolCalls,
    avg_duration_seconds: mockRuns.length ? Math.round(totalDuration / mockRuns.length) : 0,
  }
}
