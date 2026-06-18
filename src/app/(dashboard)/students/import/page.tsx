'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Papa from 'papaparse'

interface ParsedRow {
  firstName: string
  lastName: string
  email: string
  phone?: string
  studentId?: string
  programType?: string
  enrollmentStatus?: string
  graduationYear?: string
  assignedAdvisorEmail?: string
}

interface PreviewRow extends ParsedRow {
  _rowIndex: number
  _errors: string[]
}

const REQUIRED_COLUMNS = ['firstName', 'lastName', 'email']

export default function ImportStudentsPage() {
  const router = useRouter()
  const fileRef = useRef<HTMLInputElement>(null)
  const [step, setStep] = useState<'upload' | 'preview' | 'importing' | 'done'>('upload')
  const [parseError, setParseError] = useState('')
  const [rows, setRows] = useState<PreviewRow[]>([])
  const [result, setResult] = useState<{ created: number; updated: number; errors: string[] } | null>(null)

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setParseError('')

    Papa.parse<Record<string, string>>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        if (results.errors.length > 0) {
          setParseError(`CSV parse error: ${results.errors[0].message}`)
          return
        }

        const headers = results.meta.fields ?? []
        const missing = REQUIRED_COLUMNS.filter((c) => !headers.includes(c))
        if (missing.length > 0) {
          setParseError(`Missing required columns: ${missing.join(', ')}`)
          return
        }

        const parsed: PreviewRow[] = results.data.map((row, i) => {
          const errors: string[] = []
          if (!row.firstName?.trim()) errors.push('firstName required')
          if (!row.lastName?.trim()) errors.push('lastName required')
          if (!row.email?.trim()) errors.push('email required')
          else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.email)) errors.push('invalid email')
          if (row.graduationYear && !/^\d{4}$/.test(row.graduationYear.trim())) errors.push('graduationYear must be 4-digit year')

          return {
            firstName: row.firstName?.trim() ?? '',
            lastName: row.lastName?.trim() ?? '',
            email: row.email?.trim() ?? '',
            phone: row.phone?.trim() || undefined,
            studentId: row.studentId?.trim() || undefined,
            programType: row.programType?.trim() || undefined,
            enrollmentStatus: row.enrollmentStatus?.trim() || undefined,
            graduationYear: row.graduationYear?.trim() || undefined,
            assignedAdvisorEmail: row.assignedAdvisorEmail?.trim() || undefined,
            _rowIndex: i + 2,
            _errors: errors,
          }
        })

        setRows(parsed)
        setStep('preview')
      },
    })
  }

  async function confirmImport() {
    setStep('importing')
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const payload = rows.map(({ _rowIndex, _errors, ...rest }) => rest)
    const res = await fetch('/api/students/import', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rows: payload }),
    })
    const json = await res.json()
    if (!res.ok) {
      setParseError(json.error ?? 'Import failed')
      setStep('preview')
      return
    }
    setResult(json.data)
    setStep('done')
    router.refresh()
  }

  const validRows = rows.filter((r) => r._errors.length === 0)
  const errorRows = rows.filter((r) => r._errors.length > 0)

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <div>
        <div className="flex items-center gap-2 text-sm text-gray-400">
          <Link href="/students" className="hover:text-gray-600">Students</Link>
          <span>/</span>
          <span>Import</span>
        </div>
        <h1 className="mt-1 text-2xl font-bold text-gray-900">Import Students</h1>
        <p className="text-sm text-gray-500">Upload a CSV file to create or update student records.</p>
      </div>

      {/* Format guide */}
      <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
        <h2 className="text-sm font-semibold text-gray-700 mb-2">CSV Format</h2>
        <p className="text-xs text-gray-500 mb-2">
          Required columns: <code className="bg-gray-100 px-1 rounded">firstName</code>,{' '}
          <code className="bg-gray-100 px-1 rounded">lastName</code>,{' '}
          <code className="bg-gray-100 px-1 rounded">email</code>
        </p>
        <p className="text-xs text-gray-500 mb-2">
          Optional: <code className="bg-gray-100 px-1 rounded">phone</code>,{' '}
          <code className="bg-gray-100 px-1 rounded">studentId</code>,{' '}
          <code className="bg-gray-100 px-1 rounded">programType</code> (CS_MAJOR | AI_CERTIFICATE | BOTH),{' '}
          <code className="bg-gray-100 px-1 rounded">enrollmentStatus</code> (ACTIVE | INACTIVE | GRADUATED),{' '}
          <code className="bg-gray-100 px-1 rounded">graduationYear</code> (4-digit),{' '}
          <code className="bg-gray-100 px-1 rounded">assignedAdvisorEmail</code>
        </p>
        <p className="text-xs text-gray-400">
          Existing students (matched by email) will be updated. New emails will be created.
        </p>
      </div>

      {parseError && (
        <div className="rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">{parseError}</div>
      )}

      {/* Step: Upload */}
      {step === 'upload' && (
        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
          <label className="flex flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed border-gray-300 px-6 py-12 cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-colors">
            <svg className="h-10 w-10 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
            <div className="text-center">
              <p className="text-sm font-medium text-gray-700">Click to upload CSV</p>
              <p className="text-xs text-gray-400">or drag and drop</p>
            </div>
            <input ref={fileRef} type="file" accept=".csv" className="hidden" onChange={handleFile} />
          </label>
        </div>
      )}

      {/* Step: Preview */}
      {step === 'preview' && (
        <div className="space-y-4">
          {errorRows.length > 0 && (
            <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-4">
              <p className="text-sm font-medium text-yellow-800 mb-2">
                {errorRows.length} row{errorRows.length !== 1 ? 's' : ''} with errors (will be skipped)
              </p>
              <ul className="text-xs text-yellow-700 space-y-1">
                {errorRows.map((r) => (
                  <li key={r._rowIndex}>Row {r._rowIndex}: {r._errors.join(', ')}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="rounded-lg border border-gray-200 bg-white shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
              <p className="text-sm font-medium text-gray-700">
                {validRows.length} valid row{validRows.length !== 1 ? 's' : ''} ready to import
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => { setStep('upload'); setRows([]); if (fileRef.current) fileRef.current.value = '' }}
                  className="rounded border border-gray-300 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50"
                >
                  Upload different file
                </button>
                <button
                  onClick={confirmImport}
                  disabled={validRows.length === 0}
                  className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  Confirm Import ({validRows.length})
                </button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">Row</th>
                    <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">First Name</th>
                    <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">Last Name</th>
                    <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">Email</th>
                    <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">Program</th>
                    <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">Status</th>
                    <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">Grad Year</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {rows.map((r) => (
                    <tr key={r._rowIndex} className={r._errors.length > 0 ? 'bg-red-50' : ''}>
                      <td className="px-3 py-2 text-xs text-gray-400">{r._rowIndex}</td>
                      <td className="px-3 py-2">{r.firstName}</td>
                      <td className="px-3 py-2">{r.lastName}</td>
                      <td className="px-3 py-2 text-gray-600">{r.email}</td>
                      <td className="px-3 py-2 text-gray-500">{r.programType ?? '—'}</td>
                      <td className="px-3 py-2 text-gray-500">{r.enrollmentStatus ?? '—'}</td>
                      <td className="px-3 py-2 text-gray-500">{r.graduationYear ?? '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Step: Importing */}
      {step === 'importing' && (
        <div className="rounded-lg border border-gray-200 bg-white p-8 shadow-sm text-center">
          <p className="text-sm text-gray-600">Importing {validRows.length} students…</p>
        </div>
      )}

      {/* Step: Done */}
      {step === 'done' && result && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-6 shadow-sm">
          <h2 className="text-sm font-semibold text-green-800 mb-3">Import complete</h2>
          <ul className="text-sm text-green-700 space-y-1">
            <li>Created: {result.created}</li>
            <li>Updated: {result.updated}</li>
          </ul>
          {result.errors.length > 0 && (
            <div className="mt-3">
              <p className="text-xs font-medium text-red-700 mb-1">Errors during import:</p>
              <ul className="text-xs text-red-600 space-y-1">
                {result.errors.map((e, i) => <li key={i}>{e}</li>)}
              </ul>
            </div>
          )}
          <div className="mt-4 flex gap-3">
            <Link href="/students" className="rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">
              View Students
            </Link>
            <button
              onClick={() => { setStep('upload'); setRows([]); setResult(null); if (fileRef.current) fileRef.current.value = '' }}
              className="rounded border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
            >
              Import Another File
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
