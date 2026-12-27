export async function getDepartments({ signal } = {}) {
  const response = await fetch('/api/Department', {
    headers: { Accept: 'application/json' },
    signal,
  })
  return readResponse(response, 'Department request')
}

export async function createDepartment(department) {
  const response = await fetch('/api/Department', {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify(department),
  })
  return readResponse(response, 'Create department request')
}

export async function updateDepartment(id, department) {
  const response = await fetch(`/api/Department/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify(department),
  })
  return readResponse(response, 'Update department request')
}

export async function deleteDepartment(id) {
  const response = await fetch(`/api/Department/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Accept: 'application/json' },
  })
  return readResponse(response, 'Delete department request')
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
