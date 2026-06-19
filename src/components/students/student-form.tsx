'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { PROGRAM_TYPE_LABELS, ENROLLMENT_STATUS_LABELS, PRIORITY_STATUS_LABELS } from '@/types'

interface Advisor {
  id: string
  name: string
}

interface Props {
  advisors: Advisor[]
  defaultValues?: {
    studentId?: string | null
    firstName?: string
    lastName?: string
    email?: string
    phone?: string | null
    programType?: string
    enrollmentStatus?: string
    priorityStatus?: string
    graduationYear?: number | null
    assignedAdvisorId?: string | null
    currentGoal?: string | null
    advisorAction?: string | null
    studentAction?: string | null
  }
  studentId?: string
}

export function StudentForm({ advisors, defaultValues, studentId }: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    studentId: defaultValues?.studentId ?? '',
    firstName: defaultValues?.firstName ?? '',
    lastName: defaultValues?.lastName ?? '',
    email: defaultValues?.email ?? '',
    phone: defaultValues?.phone ?? '',
    programType: defaultValues?.programType ?? 'CS_MAJOR',
    enrollmentStatus: defaultValues?.enrollmentStatus ?? 'ACTIVE',
    priorityStatus: defaultValues?.priorityStatus ?? 'ON_TRACK',
    graduationYear: defaultValues?.graduationYear ? String(defaultValues.graduationYear) : '',
    assignedAdvisorId: defaultValues?.assignedAdvisorId ?? '',
    currentGoal: defaultValues?.currentGoal ?? '',
    advisorAction: defaultValues?.advisorAction ?? '',
    studentAction: defaultValues?.studentAction ?? '',
  })

  const set = (k: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [k]: e.target.value }))

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    const payload = {
      ...form,
      studentId: form.studentId || undefined,
      phone: form.phone || undefined,
      graduationYear: form.graduationYear ? parseInt(form.graduationYear, 10) : undefined,
      assignedAdvisorId: form.assignedAdvisorId || undefined,
      currentGoal: form.currentGoal || undefined,
      advisorAction: form.advisorAction || undefined,
      studentAction: form.studentAction || undefined,
    }

    const url = studentId ? `/api/students/${studentId}` : '/api/students'
    const method = studentId ? 'PATCH' : 'POST'

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    const json = await res.json()
    setLoading(false)

    if (!res.ok) {
      setError(json.error ?? 'Failed to save student')
      return
    }

    const id = studentId ?? json.data.id
    router.push(`/students/${id}`)
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <div className="rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="grid grid-cols-2 gap-4">
        <Field label="First Name" id="firstName" value={form.firstName} onChange={set('firstName')} required />
        <Field label="Last Name" id="lastName" value={form.lastName} onChange={set('lastName')} required />
      </div>

      <Field label="Email Address" id="email" type="email" value={form.email} onChange={set('email')} required />
      <Field label="Phone" id="phone" type="tel" value={form.phone} onChange={set('phone')} />
      <Field label="Student ID (optional)" id="studentId" value={form.studentId} onChange={set('studentId')} />

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Program</label>
          <select value={form.programType} onChange={set('programType')} className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none">
            {Object.entries(PROGRAM_TYPE_LABELS).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Enrollment Status</label>
          <select value={form.enrollmentStatus} onChange={set('enrollmentStatus')} className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none">
            {Object.entries(ENROLLMENT_STATUS_LABELS).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Graduation Year" id="graduationYear" type="number" value={form.graduationYear} onChange={set('graduationYear')} placeholder="e.g. 2026" />
        <div>
          <label className="block text-sm font-medium text-gray-700">Assigned Advisor</label>
          <select value={form.assignedAdvisorId} onChange={set('assignedAdvisorId')} className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none">
            <option value="">Unassigned</option>
            {advisors.map((a) => (
              <option key={a.id} value={a.id}>{a.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">Priority Status</label>
        <select value={form.priorityStatus} onChange={set('priorityStatus')} className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none">
          {Object.entries(PRIORITY_STATUS_LABELS).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
      </div>

      <div className="border-t border-gray-200 pt-4">
        <h3 className="text-sm font-semibold text-gray-700">Advisor Action Plan</h3>
        <div className="mt-3 space-y-4">
          <TextAreaField label="Current Goal" id="currentGoal" value={form.currentGoal} onChange={set('currentGoal')} placeholder="e.g. Secure a summer internship" />
          <TextAreaField label="Advisor Action" id="advisorAction" value={form.advisorAction} onChange={set('advisorAction')} placeholder="What the advisor will do to support this goal" />
          <TextAreaField label="Student Action" id="studentAction" value={form.studentAction} onChange={set('studentAction')} placeholder="What the student is expected to do" />
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={() => router.back()} className="rounded-md border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
          Cancel
        </button>
        <button type="submit" disabled={loading} className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60">
          {loading ? 'Saving…' : studentId ? 'Update Student' : 'Create Student'}
        </button>
      </div>
    </form>
  )
}

function Field({ label, id, ...props }: { label: string; id: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-700">{label}</label>
      <input
        id={id}
        className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        {...props}
      />
    </div>
  )
}

function TextAreaField({ label, id, ...props }: { label: string; id: string } & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-700">{label}</label>
      <textarea
        id={id}
        rows={2}
        className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        {...props}
      />
    </div>
  )
}
