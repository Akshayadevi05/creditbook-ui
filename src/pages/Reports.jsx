
import { useEffect, useState } from 'react'
import { downloadReport, getMonthlyReport } from '../api/endpoints'
import useBranches from '../hooks/useBranches'
import { errorMessage, money } from '../utils/format'

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June', 'July',
  'August', 'September', 'October', 'November', 'December'
]

function Stat({ title, value, color }) {
  return (
    <div className="col-6 col-lg-3">
      <div className={'card stat-card ' + color}>
        <div className="card-body">
          <div className="text-muted small">{title}</div>
          <div className="fs-5 fw-bold">{value}</div>
        </div>
      </div>
    </div>
  )
}

export default function Reports() {
  const now = new Date()
  const [year, setYear] = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth() + 1)
  const [branchId, setBranchId] = useState('')
  const [report, setReport] = useState(null)
  const [error, setError] = useState('')
  const branches = useBranches()

  const years = [0, 1, 2, 3].map((i) => now.getFullYear() - i)
  const params = { year, month, ...(branchId ? { branchId } : {}) }

  useEffect(() => {
    setError('')
    getMonthlyReport(params)
      .then(setReport)
      .catch((err) => setError(errorMessage(err)))
  }, [year, month, branchId]) // eslint-disable-line react-hooks/exhaustive-deps

  async function download(kind) {
    try {
      const blob = await downloadReport(kind, params)
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `CreditBook_Report_${year}-${String(month).padStart(2, '0')}.` +
        (kind === 'pdf' ? 'pdf' : 'xlsx')
      link.click()
      URL.revokeObjectURL(url)
    } catch {
      setError('Could not download the file. Please try again.')
    }
  }

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h4 className="mb-0">Monthly report</h4>

        <div className="d-flex gap-2">
          <button
            className="btn btn-outline-danger"
            disabled={!report}
            onClick={() => download('pdf')}
          >
            Download PDF
          </button>

          <button
            className="btn btn-outline-success"
            disabled={!report}
            onClick={() => download('excel')}
          >
            Download Excel
          </button>
        </div>
      </div>

      <div className="row g-2 mb-3">
        <div className="col-6 col-md-3">
          <select
            className="form-select"
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
          >
            {MONTHS.map((name, i) => (
              <option key={name} value={i + 1}>{name}</option>
            ))}
          </select>
        </div>

        <div className="col-6 col-md-2">
          <select
            className="form-select"
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
          >
            {years.map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>

        <div className="col-12 col-md-4">
          <select
            className="form-select"
            value={branchId}
            onChange={(e) => setBranchId(e.target.value)}
          >
            <option value="">All branches</option>
            {branches.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {report && (
        <>
          <div className="row g-3 mb-3">
            <Stat title="Credit given" value={money(report.creditGiven)} color="red" />
            <Stat title="Received" value={money(report.received)} color="green" />
            <Stat title="Fines added" value={money(report.finesAdded)} color="amber" />
            <Stat title="Net pending" value={money(report.netPending)} color="blue" />
          </div>

          <div className="card border-0 shadow-sm">
            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th className="text-end">Credit</th>
                    <th className="text-end">Fine</th>
                    <th className="text-end">Paid</th>
                    <th className="text-end">Waived</th>
                    <th className="text-end">Balance</th>
                  </tr>
                </thead>

                <tbody>
                  {report.rows.map((r) => (
                    <tr key={r.customerId}>
                      <td>{r.customerName}</td>
                      <td className="text-end">{money(r.credit)}</td>
                      <td className="text-end">{money(r.fine)}</td>
                      <td className="text-end">{money(r.paid)}</td>
                      <td className="text-end">{money(r.waived)}</td>
                      <td className="text-end fw-semibold">{money(r.balance)}</td>
                    </tr>
                  ))}

                  {report.rows.length === 0 && (
                    <tr>
                      <td colSpan="6" className="text-center text-muted py-4">
                        No entries in this month
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <p className="text-muted small mt-3">
            Balance = Credit + Fine - Paid - Waived for this month only.
            It is not the customer's total pending balance.
          </p>
        </>
      )}
    </>
  )
}
