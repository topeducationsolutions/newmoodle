const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}/api${path}`, {
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    ...options,
  })
  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: 'Request failed' }))
    throw new Error(error.message || `HTTP ${res.status}`)
  }
  return res.json()
}

// ─── Questions ─────────────────────────────────────────
export const questionsApi = {
  list: (params?: Record<string, any>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : ''
    return request<any>(`/questions${qs}`)
  },
  get: (id: string) => request<any>(`/questions/${id}`),
  create: (data: any) => request<any>('/questions', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: any) => request<any>(`/questions/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: string) => request<any>(`/questions/${id}`, { method: 'DELETE' }),
  topics: () => request<any>('/questions/topics'),
}

// ─── Quiz ──────────────────────────────────────────────
export const quizApi = {
  start: (data: any) => request<any>('/quiz/start', { method: 'POST', body: JSON.stringify(data) }),
  getSession: (id: string) => request<any>(`/quiz/${id}`),
  answer: (sessionId: string, data: any) =>
    request<any>(`/quiz/${sessionId}/answer`, { method: 'POST', body: JSON.stringify(data) }),
  end: (sessionId: string) =>
    request<any>(`/quiz/${sessionId}/end`, { method: 'POST' }),
  history: (userId: string) => request<any>(`/quiz/history/${userId}`),
}

// ─── AI ────────────────────────────────────────────────
export const aiApi = {
  hint: (data: any) => request<any>('/ai/hint', { method: 'POST', body: JSON.stringify(data) }),
  explain: (data: any) => request<any>('/ai/explain', { method: 'POST', body: JSON.stringify(data) }),
  weeklyReport: (userId: string) =>
    request<any>(`/ai/weekly-report/${userId}`, { method: 'POST' }),
}

// ─── Auth ──────────────────────────────────────────────
export const authApi = {
  register: (data: any) => request<any>('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  login: (data: any) => request<any>('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  me: (userId: string) => request<any>(`/auth/me/${userId}`),
}

// ─── Tests (ZIP upload) ────────────────────────────────
export const testsApi = {
  upload: async (file: File, userId: string, source = 'SAT') => {
    const form = new FormData()
    form.append('file', file)
    form.append('userId', userId)
    form.append('source', source)
    const res = await fetch(`${API_URL}/api/tests/upload`, { method: 'POST', body: form })
    if (!res.ok) {
      const err = await res.json().catch(() => ({ message: 'Upload failed' }))
      throw new Error(err.message)
    }
    return res.json()
  },
  list: (userId: string) => request<any>(`/tests?userId=${userId}`),
  get: (id: string) => request<any>(`/tests/${id}`),
  updatePending: (testId: string, questionId: string, data: any) =>
    request<any>(`/tests/${testId}/questions/${questionId}`, { method: 'PUT', body: JSON.stringify(data) }),
  skip: (testId: string, questionId: string) =>
    request<any>(`/tests/${testId}/questions/${questionId}/skip`, { method: 'POST' }),
  finalize: (testId: string, userId: string, source?: string) =>
    request<any>(`/tests/${testId}/finalize`, { method: 'POST', body: JSON.stringify({ userId, source }) }),
}
