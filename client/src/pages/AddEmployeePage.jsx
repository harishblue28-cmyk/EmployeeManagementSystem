import { useEffect, useState } from 'react'
import { getDepartments } from '../api/departments.js'
import { createEmployee } from '../api/employees.js'

const emptyForm = {
  firstName: '',
  lastName: '',
  email: '',
  phoneNumber: '',
  jobTitle: '',
  salary: '',
  dateOfJoining: '',
  departmentId: '',
}

function localToday() {
  const date = new Date()
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset())
  return date.toISOString().slice(0, 10)
}

function AddEmployeePage({ onCancel, onCreated }) {
  const [form, setForm] = useState(emptyForm)
  const [departments, setDepartments] = useState([])
  const [departmentsLoading, setDepartmentsLoading] = useState(true)
  const [departmentError, setDepartmentError] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    getDepartments({ signal: controller.signal })
      .then(setDepartments)
      .catch((requestError) => {
        if (requestError.name !== 'AbortError') setDepartmentError(requestError.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setDepartmentsLoading(false)
      })
    return () => controller.abort()
  }, [])

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setError('')

    try {
      await createEmployee({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        phoneNumber: form.phoneNumber.trim(),
        jobTitle: form.jobTitle.trim(),
        salary: Number(form.salary),
        dateOfJoining: `${form.dateOfJoining}T00:00:00.000Z`,
        departmentId: form.departmentId || null,
      })
      onCreated()
    } catch (requestError) {
      setError(requestError.message || 'Could not save this employee.')
      setSaving(false)
    }
  }

  return (
    <section className="form-page" aria-labelledby="form-title">
      <button className="back-link" type="button" onClick={onCancel}>
        <span aria-hidden="true">←</span> Back to employees
      </button>

      <div className="form-page-heading">
        <p className="eyebrow">PEOPLE</p>
        <h1 id="form-title">Add employee</h1>
        <p className="subheading">Enter the employee’s details below.</p>
      </div>

      <form className="employee-form" onSubmit={handleSubmit}>
        <div className="form-section-heading">
          <h2>Personal details</h2>
          <p>Fields marked with <span aria-hidden="true">*</span> are required.</p>
        </div>

        <div className="form-grid">
          <label className="field">
            <span>First name <b aria-hidden="true">*</b></span>
            <input name="firstName" value={form.firstName} onChange={updateField} autoComplete="given-name" maxLength="100" required />
          </label>
          <label className="field">
            <span>Last name <b aria-hidden="true">*</b></span>
            <input name="lastName" value={form.lastName} onChange={updateField} autoComplete="family-name" maxLength="100" required />
          </label>
          <label className="field">
            <span>Email <b aria-hidden="true">*</b></span>
            <input name="email" type="email" value={form.email} onChange={updateField} autoComplete="email" maxLength="254" required />
          </label>
          <label className="field">
            <span>Phone number</span>
            <input name="phoneNumber" type="tel" value={form.phoneNumber} onChange={updateField} autoComplete="tel" maxLength="30" />
          </label>
        </div>

        <div className="form-section-heading employment-heading">
          <h2>Employment details</h2>
          <p>Assign a job title and department.</p>
        </div>

        <div className="form-grid">
          <label className="field">
            <span>Job title <b aria-hidden="true">*</b></span>
            <input name="jobTitle" value={form.jobTitle} onChange={updateField} maxLength="120" required />
          </label>
          <label className="field">
            <span>Department</span>
            <select name="departmentId" value={form.departmentId} onChange={updateField} disabled={departmentsLoading}>
              <option value="">{departmentsLoading ? 'Loading departments…' : 'No department'}</option>
              {departments.map((department) => (
                <option key={department.id} value={department.id}>{department.name}</option>
              ))}
            </select>
            {departmentError && <small className="field-hint">Departments couldn’t load. You can still save without one.</small>}
          </label>
          <label className="field">
            <span>Salary <b aria-hidden="true">*</b></span>
            <input name="salary" type="number" min="0" step="0.01" value={form.salary} onChange={updateField} required />
          </label>
          <label className="field">
            <span>Date of joining <b aria-hidden="true">*</b></span>
            <input name="dateOfJoining" type="date" max={localToday()} value={form.dateOfJoining} onChange={updateField} required />
          </label>
        </div>

        {error && <div className="form-error" role="alert">{error}</div>}

        <div className="form-actions">
          <button className="cancel-button" type="button" onClick={onCancel} disabled={saving}>Cancel</button>
          <button className="primary-button" type="submit" disabled={saving}>
            {saving ? 'Saving…' : 'Save employee'}
          </button>
        </div>
      </form>
    </section>
  )
}

export default AddEmployeePage
