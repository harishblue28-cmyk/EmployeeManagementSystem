import { useCallback, useEffect, useState } from 'react'
import AddEmployeePage from './pages/AddEmployeePage.jsx'
import DepartmentsPage from './pages/DepartmentsPage.jsx'
import EmployeeDetailsPage from './pages/EmployeeDetailsPage.jsx'
import EditEmployeePage from './pages/EditEmployeePage.jsx'
import { getDepartments } from './api/departments.js'
import { getEmployees } from './api/employees.js'
import './App.css'

const dateFormatter = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

function App() {
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [page, setPage] = useState('directory')
  const [selectedEmployeeId, setSelectedEmployeeId] = useState(null)
  const [refreshKey, setRefreshKey] = useState(0)
  const [departments, setDepartments] = useState([])
  const [departmentLoadError, setDepartmentLoadError] = useState('')
  const [searchDraft, setSearchDraft] = useState('')
  const [search, setSearch] = useState('')
  const [jobTitleDraft, setJobTitleDraft] = useState('')
  const [jobTitle, setJobTitle] = useState('')
  const [departmentId, setDepartmentId] = useState('')
  const [pageNumber, setPageNumber] = useState(1)
  const pageSize = 10

  const loadEmployees = useCallback(async (signal, filters) => {
    try {
      const data = await getEmployees({ signal, ...filters })
      setResult(data)
    } catch (requestError) {
      if (requestError.name !== 'AbortError') {
        setError(requestError.message || 'Could not load employees.')
      }
    } finally {
      if (!signal?.aborted) setLoading(false)
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    Promise.resolve().then(() => {
      if (!controller.signal.aborted) {
        loadEmployees(controller.signal, { search, jobTitle, departmentId, pageNumber, pageSize })
      }
    })
    return () => controller.abort()
  }, [loadEmployees, refreshKey, search, jobTitle, departmentId, pageNumber])

  useEffect(() => {
    const controller = new AbortController()
    Promise.resolve().then(() => {
      if (controller.signal.aborted) return
      getDepartments({ signal: controller.signal })
        .then(setDepartments)
        .catch((requestError) => {
          if (requestError.name !== 'AbortError') setDepartmentLoadError(requestError.message)
        })
    })
    return () => controller.abort()
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => {
      const nextSearch = searchDraft.trim()
      const nextJobTitle = jobTitleDraft.trim()
      if (nextSearch !== search || nextJobTitle !== jobTitle) {
        setLoading(true)
        setError('')
        setPageNumber(1)
        setSearch(nextSearch)
        setJobTitle(nextJobTitle)
      }
    }, 350)
    return () => clearTimeout(timer)
  }, [searchDraft, jobTitleDraft, search, jobTitle])

  const employees = result?.items ?? []

  function refreshEmployees() {
    setError('')
    setLoading(true)
    setRefreshKey((current) => current + 1)
  }

  function changeDepartment(value) {
    setLoading(true)
    setError('')
    setPageNumber(1)
    setDepartmentId(value)
  }

  function clearFilters() {
    setSearchDraft('')
    setJobTitleDraft('')
    changeDepartment('')
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="PeopleDesk home">
          <span className="brand-mark" aria-hidden="true">P</span>
          <span>PeopleDesk</span>
        </a>
        {(page === 'directory' || page === 'departments') && (
          <nav className="top-nav" aria-label="Main navigation">
            <button
              className={`nav-button${page === 'directory' ? ' active' : ''}`}
              type="button"
              onClick={() => setPage('directory')}
            >
              Employees
            </button>
            <button
              className={`nav-button${page === 'departments' ? ' active' : ''}`}
              type="button"
              onClick={() => setPage('departments')}
            >
              Departments
            </button>
          </nav>
        )}
        <div className="topbar-note">Employee administration</div>
      </header>

      <main className="main-content">
        {page === 'add' ? (
          <AddEmployeePage
            onCancel={() => setPage('directory')}
            onCreated={() => {
              setPage('directory')
              setError('')
              setLoading(true)
              setRefreshKey((current) => current + 1)
            }}
          />
        ) : page === 'edit' ? (
          <EditEmployeePage
            employeeId={selectedEmployeeId}
            onCancel={() => setPage('directory')}
            onSaved={() => {
              setPage('directory')
              setError('')
              setLoading(true)
              setRefreshKey((current) => current + 1)
            }}
          />
        ) : page === 'details' ? (
          <EmployeeDetailsPage
            employeeId={selectedEmployeeId}
            onBack={() => setPage('directory')}
            onEdit={(employeeId) => {
              setSelectedEmployeeId(employeeId)
              setPage('edit')
            }}
          />
        ) : page === 'departments' ? (
          <DepartmentsPage />
        ) : (
          <>
        <section className="page-heading" aria-labelledby="page-title">
          <div>
            <p className="eyebrow">PEOPLE</p>
            <h1 id="page-title">Employees</h1>
            <p className="subheading">View the people in your organization.</p>
          </div>
          <div className="record-count" aria-live="polite">
            <span className="count-value">{loading ? '—' : result?.totalRecords ?? 0}</span>
            <span className="count-label">team members</span>
          </div>
        </section>

        <section className="directory-card" aria-label="Employee directory">
          <div className="card-heading">
            <div>
              <h2>Employee directory</h2>
              <p>Employee details and department assignments</p>
            </div>
            <div className="card-actions">
              <button className="refresh-button" type="button" onClick={refreshEmployees} disabled={loading}>
                <span aria-hidden="true">↻</span> Refresh
              </button>
              <button className="primary-button" type="button" onClick={() => setPage('add')}>
                <span aria-hidden="true">＋</span> Add employee
              </button>
            </div>
          </div>

          <div className="employee-filters" aria-label="Filter employees">
            <label className="filter-field search-filter">
              <span>Search</span>
              <input
                type="search"
                value={searchDraft}
                onChange={(event) => setSearchDraft(event.target.value)}
                placeholder="Name, email, or job title"
                aria-label="Search by employee name, email, or job title"
              />
            </label>
            <label className="filter-field">
              <span>Job title</span>
              <input
                type="search"
                value={jobTitleDraft}
                onChange={(event) => setJobTitleDraft(event.target.value)}
                placeholder="Any job title"
                aria-label="Filter by job title"
              />
            </label>
            <label className="filter-field">
              <span>Department</span>
              <select value={departmentId} onChange={(event) => changeDepartment(event.target.value)} aria-label="Filter by department">
                <option value="">All departments</option>
                {departments.map((department) => (
                  <option key={department.id} value={department.id}>{department.name}</option>
                ))}
              </select>
            </label>
            {(searchDraft || jobTitleDraft || departmentId) && (
              <button className="clear-filters-button" type="button" onClick={clearFilters}>Clear filters</button>
            )}
          </div>
          {departmentLoadError && <p className="filter-hint">Department options couldn’t load: {departmentLoadError}</p>}

          {loading && <LoadingState />}

          {!loading && error && (
            <div className="message-state error-state" role="alert">
              <div className="state-icon" aria-hidden="true">!</div>
              <h3>Couldn’t load employees</h3>
              <p>{error}</p>
              <button className="secondary-button" type="button" onClick={refreshEmployees}>
                Try again
              </button>
            </div>
          )}

          {!loading && !error && employees.length === 0 && (
            <div className="message-state">
              <div className="state-icon empty-icon" aria-hidden="true">◎</div>
              <h3>No employees yet</h3>
              <p>When employees are added, they’ll appear here.</p>
            </div>
          )}

          {!loading && !error && employees.length > 0 && (
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th scope="col">Employee</th>
                    <th scope="col">Job title</th>
                    <th scope="col">Department</th>
                    <th scope="col">Email</th>
                    <th scope="col">Phone</th>
                    <th scope="col">Joined</th>
                    <th scope="col" className="salary-column">Salary</th>
                    <th scope="col" className="actions-column">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {employees.map((employee) => (
                    <tr key={employee.id}>
                      <td>
                        <div className="employee-cell">
                          <span className="avatar" aria-hidden="true">
                            {employee.firstName?.[0]}{employee.lastName?.[0]}
                          </span>
                          <span className="employee-name">
                            <strong>{employee.firstName} {employee.lastName}</strong>
                            <small>{employee.email}</small>
                          </span>
                        </div>
                      </td>
                      <td>{employee.jobTitle}</td>
                      <td>{employee.departmentName || <span className="muted">Unassigned</span>}</td>
                      <td><a className="email-link" href={`mailto:${employee.email}`}>{employee.email}</a></td>
                      <td>{employee.phoneNumber || <span className="muted">—</span>}</td>
                      <td>{employee.dateOfJoining ? dateFormatter.format(new Date(employee.dateOfJoining)) : '—'}</td>
                      <td className="salary-column">{Number(employee.salary).toLocaleString('en-IN')}</td>
                      <td className="actions-column">
                        <div className="row-actions">
                        <button
                          className="row-action-button"
                          type="button"
                          onClick={() => {
                            setSelectedEmployeeId(employee.id)
                            setPage('details')
                          }}
                          aria-label={`View ${employee.firstName} ${employee.lastName}`}
                        >
                          View
                        </button>
                        <button
                          className="row-action-button"
                          type="button"
                          onClick={() => {
                            setSelectedEmployeeId(employee.id)
                            setPage('edit')
                          }}
                          aria-label={`Edit ${employee.firstName} ${employee.lastName}`}
                        >
                          Edit
                        </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {!loading && !error && result?.totalPages > 1 && (
            <div className="pagination-note">
              <span>Page {result.pageNumber} of {result.totalPages} · {result.totalRecords} employees</span>
              <div className="pagination-actions">
                <button
                  className="pagination-button"
                  type="button"
                  disabled={!result.hasPreviousPage}
                  onClick={() => { setLoading(true); setPageNumber((current) => current - 1) }}
                >
                  Previous
                </button>
                <button
                  className="pagination-button"
                  type="button"
                  disabled={!result.hasNextPage}
                  onClick={() => { setLoading(true); setPageNumber((current) => current + 1) }}
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </section>
          </>
        )}
      </main>
    </div>
  )
}

function LoadingState() {
  return (
    <div className="loading-state" role="status" aria-label="Loading employees">
      <span className="spinner" aria-hidden="true" />
      <span>Loading employee directory…</span>
    </div>
  )
}

export default App
