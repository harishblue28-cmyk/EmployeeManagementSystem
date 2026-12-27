import { useEffect, useState } from 'react'
import { getDepartments } from '../api/departments.js'
import { getEmployeeById, updateEmployee } from '../api/employees.js'

const blankForm = {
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

function EditEmployeePage({ employeeId, onCancel, onSaved }) {
  const [employee, setEmployee] = useState(null)
  const [form, setForm] = useState(blankForm)
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(true)
  const [departmentsLoading, setDepartmentsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [departmentError, setDepartmentError] = useState('')
  const [saveError, setSaveError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    Promise.resolve().then(() => {
      if (controller.signal.aborted) return

      getEmployeeById(employeeId, { signal: controller.signal })
        .then((data) => {
          setEmployee(data)
          setForm({
            firstName: data.firstName ?? '',
            lastName: data.lastName ?? '',
            email: data.email ?? '',
            phoneNumber: data.phoneNumber ?? '',
            jobTitle: data.jobTitle ?? '',
            salary: String(data.salary ?? ''),
            dateOfJoining: data.dateOfJoining?.slice(0, 10) ?? '',
            departmentId: data.departmentId ?? '',
          })
        })
        .catch((requestError) => {
          if (requestError.name !== 'AbortError') setLoadError(requestError.message)
        })
        .finally(() => {
          if (!controller.signal.aborted) setLoading(false)
        })

      getDepartments({ signal: controller.signal })
        .then(setDepartments)
        .catch((requestError) => {
          if (requestError.name !== 'AbortError') setDepartmentError(requestError.message)
        })
        .finally(() => {
          if (!controller.signal.aborted) setDepartmentsLoading(false)
        })
    })

    return () => controller.abort()
  }, [employeeId])

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setSaveError('')

    try {
      await updateEmployee(employeeId, {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        phoneNumber: form.phoneNumber.trim(),
        jobTitle: form.jobTitle.trim(),
        salary: Number(form.salary),
        dateOfJoining: `${form.dateOfJoining}T00:00:00.000Z`,
        departmentId: form.departmentId || null,
      })
      onSaved()
    } catch (requestError) {
      setSaveError(requestError.message || 'Could not update this employee.')
      setSaving(false)
    }
  }

  if (loading) {
    return <div className="loading-state page-loading" role="status"><span className="spinner" aria-hidden="true" /> Loading employee details…</div>
  }

  if (loadError || !employee) {
    return (
      <section className="form-page" aria-labelledby="edit-title">
        <button className="back-link" type="button" onClick={onCancel}>← Back to employees</button>
        <div className="message-state error-state" role="alert">
          <div className="state-icon" aria-hidden="true">!</div>
          <h3 id="edit-title">Couldn’t open employee</h3>
          <p>{loadError || 'This employee could not be found.'}</p>
        </div>
      </section>
    )
  }

  const currentDepartmentMissing = employee.departmentId &&
    !departments.some((department) => department.id === employee.departmentId)

  return (
    <section className="form-page" aria-labelledby="form-title">
      <button className="back-link" type="button" onClick={onCancel}>
        <span aria-hidden="true">←</span> Back to employees
      </button>

      <div className="form-page-heading">
        <p className="eyebrow">PEOPLE</p>
        <h1 id="form-title">Edit employee</h1>
        <p className="subheading">Update {employee.firstName} {employee.lastName}’s details.</p>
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
          <p>Update the job title, department, and compensation.</p>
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
              {currentDepartmentMissing && <option value={employee.departmentId}>{employee.departmentName || 'Current department'}</option>}
              {departments.map((department) => (
                <option key={department.id} value={department.id}>{department.name}</option>
              ))}
            </select>
            {departmentError && <small className="field-hint">Departments couldn’t load. The current assignment will be kept unless you change it.</small>}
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

        {saveError && <div className="form-error" role="alert">{saveError}</div>}

        <div className="form-actions">
          <button className="cancel-button" type="button" onClick={onCancel} disabled={saving}>Cancel</button>
          <button className="primary-button" type="submit" disabled={saving}>
            {saving ? 'Saving…' : 'Save changes'}
          </button>
        </div>
      </form>
    </section>
  )
}

export default EditEmployeePage
