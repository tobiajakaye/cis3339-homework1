// Thin HTTP client for the Express REST API.

export class ApiError extends Error {
  constructor(message, status = 0, fields = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fields = fields
  }
}

async function request(path, { method = 'GET', body } = {}) {
  let response
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError('Cannot reach the server. Make sure the backend is running.')
  }

  const data = await response.json().catch(() => null)
  if (!response.ok) {
    throw new ApiError(data?.error || `Request failed (HTTP ${response.status}).`, response.status, data?.fields)
  }
  return data
}

const enc = encodeURIComponent

export const studentsApi = {
  list: (q = '') => request(`/students${q ? `?q=${enc(q)}` : ''}`),
  create: (student) => request('/students', { method: 'POST', body: student }),
  remove: (studentId) => request(`/students/${enc(studentId)}`, { method: 'DELETE' }),
}

export const coursesApi = {
  list: () => request('/courses'),
  create: (course) => request('/courses', { method: 'POST', body: course }),
  remove: (courseId) => request(`/courses/${enc(courseId)}`, { method: 'DELETE' }),
  roster: (courseId) => request(`/courses/${enc(courseId)}/students`),
}

export const enrollmentsApi = {
  create: (studentId, courseId) => request('/enrollments', { method: 'POST', body: { studentId, courseId } }),
}
