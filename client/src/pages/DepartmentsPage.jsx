import { useCallback, useEffect, useState } from 'react'
import {
  createDepartment,
  deleteDepartment,
  getDepartments,
  updateDepartment,
} from '../api/departments.js'

const emptyForm = { name: '', description: '' }

function DepartmentsPage() {
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)
  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const [deletingId, setDeletingId] = useState(null)

  const loadDepartments = useCallback(async (signal) => {
    try {
      const data = await getDepartments({ signal })
      setDepartments(data)
    } catch (requestError) {
      if (requestError.name !== 'AbortError') setError(requestError.message || 'Could not load departments.')
    } finally {
      if (!signal?.aborted) setLoading(false)
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    Promise.resolve().then(() => {
      if (!controller.signal.aborted) loadDepartments(controller.signal)
    })
    return () => controller.abort()
  }, [loadDepartments, refreshKey])

  function openCreateForm() {
    setEditingId(null)
    setForm(emptyForm)
    setFormError('')
    setFormOpen(true)
  }

  function openEditForm(department) {
    setEditingId(department.id)
    setForm({ name: department.name, description: department.description ?? '' })
    setFormError('')
    setFormOpen(true)
  }

  function closeForm() {
    if (saving) return
    setFormOpen(false)
    setFormError('')
  }

  function refresh() {
    setError('')
    setLoading(true)
    setRefreshKey((current) => current + 1)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setFormError('')
    const request = { name: form.name.trim(), description: form.description.trim() || null }

    try {
      if (editingId) await updateDepartment(editingId, request)
      else await createDepartment(request)
      setFormOpen(false)
      setLoading(true)
      setRefreshKey((current) => current + 1)
    } catch (requestError) {
      setFormError(requestError.message || 'Could not save this department.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(department) {
    const confirmed = window.confirm(
      `Delete “${department.name}”? Employees assigned to it will become unassigned.`,
    )
    if (!confirmed) return

    setDeletingId(department.id)
    setError('')
    try {
      await deleteDepartment(department.id)
      setDepartments((current) => current.filter((item) => item.id !== department.id))
    } catch (requestError) {
      setError(requestError.message || 'Could not delete this department.')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <>
      <section className="page-heading" aria-labelledby="departments-title">
        <div>
          <p className="eyebrow">ORGANIZATION</p>
          <h1 id="departments-title">Departments</h1>
          <p className="subheading">Organize employees by team or business function.</p>
        </div>
        <div className="record-count" aria-live="polite">
          <span className="count-value">{loading ? '—' : departments.length}</span>
          <span className="count-label">departments</span>
        </div>
      </section>

      {formOpen && (
        <section className="department-form-card" aria-labelledby="department-form-title">
          <div className="card-heading">
            <div>
              <h2 id="department-form-title">{editingId ? 'Edit department' : 'Add department'}</h2>
              <p>Enter a department name and an optional description.</p>
            </div>
            <button className="icon-button" type="button" onClick={closeForm} disabled={saving} aria-label="Close form">×</button>
          </div>
          <form className="department-form" onSubmit={handleSubmit}>
            <label className="field">
              <span>Department name <b aria-hidden="true">*</b></span>
              <input
                autoFocus
                name="name"
                value={form.name}
                onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                maxLength="120"
                required
              />
            </label>
            <label className="field">
              <span>Description</span>
              <textarea
                name="description"
                value={form.description}
                onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
                maxLength="500"
                rows="3"
              />
            </label>
            {formError && <div className="form-error" role="alert">{formError}</div>}
            <div className="form-actions">
              <button className="cancel-button" type="button" onClick={closeForm} disabled={saving}>Cancel</button>
              <button className="primary-button" type="submit" disabled={saving}>
                {saving ? 'Saving…' : editingId ? 'Save changes' : 'Add department'}
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="directory-card" aria-label="Department directory">
        <div className="card-heading">
          <div>
            <h2>Department directory</h2>
            <p>Departments and the number of assigned employees</p>
          </div>
          <div className="card-actions">
            <button className="refresh-button" type="button" onClick={refresh} disabled={loading}>
              <span aria-hidden="true">↻</span> Refresh
            </button>
            <button className="primary-button" type="button" onClick={openCreateForm}>
              <span aria-hidden="true">＋</span> Add department
            </button>
          </div>
        </div>

        {error && <div className="inline-error" role="alert">{error}</div>}
        {loading && <div className="loading-state"><span className="spinner" aria-hidden="true" /> Loading departments…</div>}
        {!loading && !error && departments.length === 0 && (
          <div className="message-state">
            <div className="state-icon empty-icon" aria-hidden="true">◎</div>
            <h3>No departments yet</h3>
            <p>Add a department to start grouping employees.</p>
          </div>
        )}
        {!loading && departments.length > 0 && (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th scope="col">Department</th>
                  <th scope="col">Description</th>
                  <th scope="col" className="employee-count-column">Employees</th>
                  <th scope="col" className="actions-column">Actions</th>
                </tr>
              </thead>
              <tbody>
                {departments.map((department) => (
                  <tr key={department.id}>
                    <td><strong className="department-name">{department.name}</strong></td>
                    <td>{department.description || <span className="muted">No description</span>}</td>
                    <td className="employee-count-column">{department.employeeCount}</td>
                    <td className="actions-column">
                      <div className="row-actions">
                        <button className="row-action-button" type="button" onClick={() => openEditForm(department)}>Edit</button>
                        <button
                          className="row-action-button danger-action"
                          type="button"
                          onClick={() => handleDelete(department)}
                          disabled={deletingId === department.id}
                        >
                          {deletingId === department.id ? 'Deleting…' : 'Delete'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  )
}

export default DepartmentsPage
