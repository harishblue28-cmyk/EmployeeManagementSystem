export async function getEmployees({
  signal,
  search = '',
  departmentId = '',
  jobTitle = '',
  pageNumber = 1,
  pageSize = 10,
} = {}) {
  const query = new URLSearchParams({
    pageNumber: String(pageNumber),
    pageSize: String(pageSize),
  })
  if (search) query.set('search', search)
  if (departmentId) query.set('departmentId', departmentId)
  if (jobTitle) query.set('jobTitle', jobTitle)

  const response = await fetch(`/api/Employee?${query.toString()}`, {
    headers: { Accept: 'application/json' },
    signal,
  })

  return readResponse(response, 'Employee request')
}

export async function createEmployee(employee) {
  const response = await fetch('/api/Employee', {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(employee),
  })

  return readResponse(response, 'Create employee request')
}

export async function getEmployeeById(id, { signal } = {}) {
  const response = await fetch(`/api/Employee/${encodeURIComponent(id)}`, {
    headers: { Accept: 'application/json' },
    signal,
  })

  return readResponse(response, 'Employee details request')
}

export async function updateEmployee(id, employee) {
  const response = await fetch(`/api/Employee/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(employee),
  })

  return readResponse(response, 'Update employee request')
}

async function readResponse(response, action) {
  const payload = await response.json().catch(() => null)

  if (!response.ok) {
    const validationMessage = Object.values(payload?.errors ?? {}).flat().join(' ')
    throw new Error(
      payload?.detail || payload?.title || validationMessage || `${action} failed (${response.status}).`,
    )
  }

  return payload
}
