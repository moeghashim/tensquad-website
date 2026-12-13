import { createFileRoute } from '@tanstack/react-router'
import { useRef, useState, type FormEvent } from 'react'
import { BRAND } from '../lib/brand'
import { LOCALE } from '../lib/locale'
import type { Signup, SignupReport } from '../lib/signups'

const labels = LOCALE === 'ar' ? {
  title: 'قائمة الانتظار', passcode: 'رمز الدخول', submit: 'دخول', loading: 'جارٍ التحميل…',
  wrong: 'رمز الدخول غير صحيح.', error: 'تعذّر تحميل القائمة. حاول مرة أخرى.',
  total: 'إجمالي المسجّلين', en: 'الإنجليزية', ar: 'العربية', all: 'الكل',
  search: 'بحث بالبريد الإلكتروني', refresh: 'تحديث', download: 'تنزيل CSV', lock: 'قفل',
  email: 'البريد الإلكتروني', site: 'الموقع', date: 'تاريخ التسجيل', empty: 'لا توجد نتائج.',
  actions: 'إجراء', remove: 'حذف', confirmRemove: 'تأكيد', cancel: 'إلغاء',
  removing: 'جارٍ الحذف…', removeError: 'تعذّر حذف السجل. حاول مرة أخرى.',
} : {
  title: 'Waitlist signups', passcode: 'Passcode', submit: 'Submit', loading: 'Loading…',
  wrong: 'Incorrect passcode.', error: 'Couldn’t load signups. Please try again.',
  total: 'Total signups', en: 'English', ar: 'Arabic', all: 'All',
  search: 'Search by email', refresh: 'Refresh', download: 'Download CSV', lock: 'Lock',
  email: 'Email', site: 'Site', date: 'Signed up', empty: 'No results.',
  actions: 'Actions', remove: 'Delete', confirmRemove: 'Confirm', cancel: 'Cancel',
  removing: 'Deleting…', removeError: 'Couldn’t delete signup. Please try again.',
}

export const Route = createFileRoute('/signups')({
  head: () => ({
    meta: [
      { title: `${labels.title} · ${BRAND}` },
      { name: 'robots', content: 'noindex, nofollow' },
    ],
  }),
  component: Signups,
})

function csvCell(value: string) {
  const safe = /^[\t\r\n]|^\s*[=+@\-＝＋＠－]/u.test(value) ? "'" + value : value
  return '"' + safe.replaceAll('"', '""') + '"'
}

function download(rows: Signup[]) {
  const lines = rows.map(row => [String(row.id), row.email, row.locale, row.created_at].map(csvCell).join(','))
  const csv = ['id,email,locale,created_at', ...lines, ''].join('\r\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = 'waitlist.csv'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function Signups() {
  const [passcode, setPasscode] = useState('')
  const [report, setReport] = useState<SignupReport>()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const pending = useRef<AbortController | null>(null)

  function lock() {
    pending.current?.abort()
    setBusy(false)
    setReport(undefined)
    setPasscode('')
    setError('')
  }

  async function load(event: FormEvent) {
    event.preventDefault()
    if (busy) return
    const controller = new AbortController()
    pending.current = controller
    setBusy(true)
    setError('')
    try {
      const response = await fetch('/api/signups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
        signal: controller.signal,
      })
      if (controller.signal.aborted) return
      if (response.status === 401) {
        lock()
        setError(labels.wrong)
        return
      }
      if (!response.ok) throw new Error()
      const data = await response.json() as SignupReport
      if (!controller.signal.aborted) setReport(data)
    } catch {
      if (!controller.signal.aborted) setError(labels.error)
    } finally {
      if (!controller.signal.aborted) setBusy(false)
    }
  }

  async function remove(row: Signup) {
    setError('')
    try {
      const response = await fetch('/api/signups', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode, id: row.id }),
      })
      if (response.status === 401) {
        lock()
        setError(labels.wrong)
        return
      }
      if (!response.ok) throw new Error()
      setReport(prev => {
        if (!prev) return prev
        const signups = prev.signups.filter(item => item.id !== row.id)
        const counts = { total: signups.length, en: 0, ar: 0 }
        for (const item of signups) counts[item.locale]++
        return { signups, counts }
      })
    } catch {
      setError(labels.removeError)
    }
  }

  return (
    <main className={report ? 'wl-page wl-admin' : 'wl-page wl-gate'}>
      <h1>{labels.title}</h1>
      {error && <p role="alert" className="wl-error">{error}</p>}
      {report ? (
        <Dashboard report={report} busy={busy} refresh={load} lock={lock} remove={remove} />
      ) : (
        <form method="post" className="wl-form" onSubmit={load}>
          <input type="password" aria-label={labels.passcode} placeholder={labels.passcode}
            value={passcode} onChange={e => setPasscode(e.target.value)} autoComplete="off" disabled={busy} required />
          <button disabled={busy}>{busy ? labels.loading : labels.submit}</button>
        </form>
      )}
    </main>
  )
}

const dates = new Intl.DateTimeFormat(LOCALE, { dateStyle: 'medium', timeStyle: 'short' })

function Dashboard({ report, busy, refresh, lock, remove }: {
  report: SignupReport
  busy: boolean
  refresh: (event: FormEvent) => void
  lock: () => void
  remove: (row: Signup) => Promise<void>
}) {
  const [search, setSearch] = useState('')
  const [site, setSite] = useState('all')
  const [confirmId, setConfirmId] = useState<number | null>(null)
  const [deletingId, setDeletingId] = useState<number | null>(null)
  const query = search.trim().toLowerCase()
  const rows = report.signups.filter(row =>
    (site === 'all' || site === row.locale) && row.email.toLowerCase().includes(query),
  )

  async function onConfirmDelete(row: Signup) {
    setDeletingId(row.id)
    try {
      await remove(row)
    } finally {
      setDeletingId(null)
      setConfirmId(current => (current === row.id ? null : current))
    }
  }

  return (
    <>
      <div className="wl-cards wl-stats">
        {(['total', 'en', 'ar'] as const).map(key => (
          <article key={key}>{labels[key]}<strong>{report.counts[key]}</strong></article>
        ))}
      </div>
      <div className="wl-controls">
        <input type="search" aria-label={labels.search} placeholder={labels.search}
          value={search} onChange={e => setSearch(e.target.value)} />
        <select aria-label={labels.site} value={site} onChange={e => setSite(e.target.value)}>
          <option value="all">{labels.all}</option>
          <option>en</option>
          <option>ar</option>
        </select>
        <button disabled={busy} onClick={refresh}>{busy ? labels.loading : labels.refresh}</button>
        <button onClick={() => download(rows)}>{labels.download}</button>
        <button onClick={lock}>{labels.lock}</button>
      </div>
      <table>
        <thead>
          <tr>
            <th>{labels.email}</th>
            <th>{labels.site}</th>
            <th>{labels.date}</th>
            <th>{labels.actions}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(row => (
            <tr key={row.id}>
              <td><bdi dir="ltr">{row.email}</bdi></td>
              <td><span className="wl-badge">{row.locale}</span></td>
              <td><time dateTime={row.created_at} title={row.created_at}>{dates.format(new Date(row.created_at))}</time></td>
              <td>
                {confirmId === row.id ? (
                  <span style={{ display: 'inline-flex', gap: 6, flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      disabled={deletingId === row.id}
                      onClick={() => void onConfirmDelete(row)}
                      style={{ minHeight: 32, padding: '0 12px', fontSize: 13, background: '#a32b17' }}
                    >
                      {deletingId === row.id ? labels.removing : labels.confirmRemove}
                    </button>
                    <button
                      type="button"
                      disabled={deletingId === row.id}
                      onClick={() => setConfirmId(null)}
                      style={{ minHeight: 32, padding: '0 12px', fontSize: 13, background: '#eee', color: '#181818' }}
                    >
                      {labels.cancel}
                    </button>
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={deletingId !== null}
                    onClick={() => setConfirmId(row.id)}
                    style={{ minHeight: 32, padding: '0 12px', fontSize: 13, background: 'rgba(163,43,23,.1)', color: '#a32b17' }}
                  >
                    {labels.remove}
                  </button>
                )}
              </td>
            </tr>
          ))}
          {!rows.length && <tr><td colSpan={4}>{labels.empty}</td></tr>}
        </tbody>
      </table>
    </>
  )
}
