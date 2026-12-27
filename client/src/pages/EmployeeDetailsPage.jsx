import { useEffect, useState } from 'react'
import { getEmployeeById } from '../api/employees.js'

const dateFormatter = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

function displayDate(value) {
  return value ? dateFormatter.format(new Date(value)) : '—'
}

function EmployeeDetailsPage({ employeeId, onBack, onEdit }) {
  const [employee, setEmployee] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    Promise.resolve().then(() => {
      if (controller.signal.aborted) return
      getEmployeeById(employeeId, { signal: controller.signal })
        .then(setEmployee)
        .catch((requestError) => {
          if (requestError.name !== 'AbortError') setError(requestError.message || 'Could not load employee details.')
        })
        .finally(() => {
          if (!controller.signal.aborted) setLoading(false)
        })
    })
    return () => controller.abort()
  }, [employeeId])

  if (loading) {
    return <div className="loading-state page-loading" role="status"><span className="spinner" aria-hidden="true" /> Loading employee details…</div>
  }

  if (error || !employee) {
    return (
      <section className="form-page" aria-labelledby="details-title">
        <button className="back-link" type="button" onClick={onBack}>← Back to employees</button>
        <div className="message-state error-state" role="alert">
          <div className="state-icon" aria-hidden="true">!</div>
          <h3 id="details-title">Couldn’t open employee</h3>
          <p>{error || 'This employee could not be found.'}</p>
        </div>
      </section>
    )
  }

  const fullName = `${employee.firstName} ${employee.lastName}`.trim()

  return (
    <section className="form-page details-page" aria-labelledby="details-title">
      <button className="back-link" type="button" onClick={onBack}>
        <span aria-hidden="true">←</span> Back to employees
      </button>

      <div className="details-heading">
        <div className="details-identity">
          <span className="details-avatar" aria-hidden="true">
            {employee.firstName?.[0]}{employee.lastName?.[0]}
          </span>
          <div>
            <p className="eyebrow">EMPLOYEE PROFILE</p>
            <h1 id="details-title">{fullName}</h1>
            <p className="subheading">{employee.jobTitle}</p>
          </div>
        </div>
        <button className="primary-button" type="button" onClick={() => onEdit(employee.id)}>
          Edit employee
        </button>
      </div>

      <section className="details-card" aria-labelledby="personal-details-title">
        <div className="details-card-heading">
          <h2 id="personal-details-title">Personal details</h2>
        </div>
        <dl className="details-grid">
          <div><dt>Email</dt><dd><a className="email-link" href={`mailto:${employee.email}`}>{employee.email}</a></dd></div>
          <div><dt>Phone number</dt><dd>{employee.phoneNumber || '—'}</dd></div>
        </dl>
      </section>

      <section className="details-card" aria-labelledby="employment-details-title">
        <div className="details-card-heading">
          <h2 id="employment-details-title">Employment details</h2>
        </div>
        <dl className="details-grid">
          <div><dt>Job title</dt><dd>{employee.jobTitle}</dd></div>
          <div><dt>Department</dt><dd>{employee.departmentName || 'Unassigned'}</dd></div>
          <div><dt>Salary</dt><dd>{Number(employee.salary).toLocaleString('en-IN')}</dd></div>
          <div><dt>Date of joining</dt><dd>{displayDate(employee.dateOfJoining)}</dd></div>
        </dl>
      </section>
    </section>
  )
}

export default EmployeeDetailsPage
