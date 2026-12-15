const BASE_URL = import.meta.env.VITE_API_URL

async function request(path, options = {}) {
  const response = await fetch(`${BASE_URL}${path}`, options)

  let data = null
  try {
    data = await response.json()
  } catch {
    data = null
  }

  if (!response.ok) {
    const error = new Error(data?.message || 'Request failed')
    error.errors = data?.errors || {}
    throw error
  }

  return data
}

export function getOptions() {
  return request('/api/options')
}

export function getPatients(filters = {}) {
  const params = new URLSearchParams()

  if (filters.ward) params.set('ward', filters.ward)
  if (filters.department) params.set('department', filters.department)
  if (filters.doctor) params.set('doctor', filters.doctor)
  if (filters.search) params.set('search', filters.search)

  const query = params.toString()
  return request(`/api/patients${query ? `?${query}` : ''}`)
}

export function createPatient(data) {
  return request('/api/patients', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
}

export function updatePatient(id, data) {
  return request(`/api/patients/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
}

export function deletePatient(id) {
  return request(`/api/patients/${id}`, { method: 'DELETE' })
}

export function dischargePatient(id) {
  return request(`/api/patients/${id}/discharge`, { method: 'PATCH' })
}
