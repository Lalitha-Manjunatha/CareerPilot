import { useState, useEffect, useCallback } from 'react'
import {
  PlusCircle, Search, Pencil, Trash2, ExternalLink,
  Briefcase, Filter, X, Calendar, ChevronDown
} from 'lucide-react'
import api from '../utils/api'
import { useApp } from '../context/AppContext'

const STATUSES = ['Saved', 'Applied', 'Interview', 'Offer', 'Rejected']

const STATUS_STYLES = {
  Saved:     'status-saved',
  Applied:   'status-applied',
  Interview: 'status-interview',
  Offer:     'status-offer',
  Rejected:  'status-rejected',
}

function ApplicationModal({ app, onClose, onSave }) {
  const isEdit = !!app?.id
  const [form, setForm] = useState({
    company_name: app?.company_name || '',
    job_title:    app?.job_title    || '',
    job_url:      app?.job_url      || '',
    applied_date: app?.applied_date || new Date().toISOString().slice(0, 10),
    status:       app?.status       || 'Applied',
    notes:        app?.notes        || '',
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.company_name || !form.job_title) {
      setError('Company name and job title are required.')
      return
    }
    setSaving(true)
    try {
      if (isEdit) {
        await api.put(`/applications/${app.id}`, form)
      } else {
        await api.post('/applications', form)
      }
      onSave()
      onClose()
    } catch (err) {
      setError(err.message || 'Failed to save.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-modal w-full max-w-lg animate-slide-up">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">{isEdit ? 'Edit Application' : 'Add Application'}</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 sm:col-span-1">
              <label className="label">Company Name *</label>
              <input className="input" value={form.company_name} onChange={e => setForm(f => ({ ...f, company_name: e.target.value }))} placeholder="Google" />
            </div>
            <div className="col-span-2 sm:col-span-1">
              <label className="label">Job Title *</label>
              <input className="input" value={form.job_title} onChange={e => setForm(f => ({ ...f, job_title: e.target.value }))} placeholder="Software Engineer" />
            </div>
          </div>

          <div>
            <label className="label">Job URL</label>
            <input className="input" type="url" value={form.job_url} onChange={e => setForm(f => ({ ...f, job_url: e.target.value }))} placeholder="https://careers.google.com/..." />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Applied Date</label>
              <input className="input" type="date" value={form.applied_date} onChange={e => setForm(f => ({ ...f, applied_date: e.target.value }))} />
            </div>
            <div>
              <label className="label">Status</label>
              <div className="relative">
                <select className="input appearance-none pr-8" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
                  {STATUSES.map(s => <option key={s}>{s}</option>)}
                </select>
                <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>
            </div>
          </div>

          <div>
            <label className="label">Notes</label>
            <textarea className="textarea h-24" value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} placeholder="Recruiter name, next steps, salary info…" />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? <><div className="spinner w-4 h-4" /> Saving…</> : isEdit ? 'Save Changes' : 'Add Application'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function ApplicationTracker() {
  const { showToast } = useApp()

  const [apps, setApps] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('All')
  const [modal, setModal] = useState(null) // null | 'add' | app object
  const [deleting, setDeleting] = useState(null)

  const fetchApps = useCallback(async () => {
    setLoading(true)
    try {
      const data = await api.get('/applications')
      setApps(data)
    } catch (err) {
      showToast('Failed to load applications.', 'error')
    } finally {
      setLoading(false)
    }
  }, [showToast])

  useEffect(() => { fetchApps() }, [fetchApps])

  async function handleDelete(id) {
    setDeleting(id)
    try {
      await api.delete(`/applications/${id}`)
      showToast('Application deleted.', 'info')
      fetchApps()
    } catch {
      showToast('Failed to delete.', 'error')
    } finally {
      setDeleting(null)
    }
  }

  async function handleStatusChange(id, status) {
    try {
      await api.patch(`/applications/${id}`, { status })
      setApps(apps => apps.map(a => a.id === id ? { ...a, status } : a))
    } catch {
      showToast('Failed to update status.', 'error')
    }
  }

  // Filter and search
  const filtered = apps
    .filter(a => filterStatus === 'All' || a.status === filterStatus)
    .filter(a =>
      a.company_name?.toLowerCase().includes(search.toLowerCase()) ||
      a.job_title?.toLowerCase().includes(search.toLowerCase())
    )

  return (
    <div className="animate-fade-in">
      <div className="page-header flex items-start justify-between">
        <div>
          <h1 className="page-title">Application Tracker</h1>
          <p className="page-subtitle">Track all your job and internship applications in one place.</p>
        </div>
        <button onClick={() => setModal('add')} className="btn-primary hidden sm:inline-flex">
          <PlusCircle size={16} /> Add Application
        </button>
      </div>

      {/* Stats strip */}
      <div className="flex gap-3 mb-6 overflow-x-auto pb-1">
        {['All', ...STATUSES].map(s => {
          const count = s === 'All' ? apps.length : apps.filter(a => a.status === s).length
          return (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all
                ${filterStatus === s
                  ? 'gradient-bg text-white shadow-sm'
                  : 'bg-white border border-gray-200 text-gray-600 hover:border-gray-300'}`}
            >
              {s} <span className={`text-xs px-1.5 py-0.5 rounded-full ${filterStatus === s ? 'bg-white/20' : 'bg-gray-100'}`}>{count}</span>
            </button>
          )
        })}
      </div>

      {/* Search + filter bar */}
      <div className="flex gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            className="input pl-9"
            placeholder="Search by company or job title…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <button onClick={() => setModal('add')} className="btn-primary sm:hidden">
          <PlusCircle size={16} />
        </button>
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center py-20">
          <div className="spinner w-8 h-8" />
        </div>
      )}

      {/* Empty state */}
      {!loading && filtered.length === 0 && (
        <div className="card flex flex-col items-center py-16 text-gray-400">
          <Briefcase size={48} className="mb-4 opacity-20" />
          {apps.length === 0 ? (
            <>
              <p className="font-medium text-gray-500">No applications yet</p>
              <p className="text-sm mt-1">Start tracking your job applications today.</p>
              <button onClick={() => setModal('add')} className="btn-primary mt-5">
                <PlusCircle size={15} /> Add First Application
              </button>
            </>
          ) : (
            <>
              <p className="font-medium text-gray-500">No results found</p>
              <p className="text-sm mt-1">Try a different search or filter.</p>
            </>
          )}
        </div>
      )}

      {/* Applications table */}
      {!loading && filtered.length > 0 && (
        <div className="card overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-3">Company</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-4 py-3">Job Title</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-4 py-3 hidden md:table-cell">Date</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-4 py-3">Status</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-4 py-3 hidden lg:table-cell">Notes</th>
                  <th className="text-right text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map(app => (
                  <tr key={app.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-electric-100 to-purple-100 flex items-center justify-center font-bold text-electric-700 text-sm flex-shrink-0">
                          {app.company_name?.charAt(0)?.toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900 text-sm">{app.company_name}</p>
                          {app.job_url && (
                            <a href={app.job_url} target="_blank" rel="noopener noreferrer"
                               className="text-xs text-electric-500 hover:underline flex items-center gap-0.5">
                              View posting <ExternalLink size={10} />
                            </a>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-700">{app.job_title}</td>
                    <td className="px-4 py-4 text-sm text-gray-500 hidden md:table-cell">
                      <div className="flex items-center gap-1">
                        <Calendar size={12} className="text-gray-400" />
                        {app.applied_date || '—'}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="relative">
                        <select
                          className={`text-xs font-semibold px-2.5 py-1 rounded-full border-0 cursor-pointer focus:outline-none focus:ring-2 focus:ring-electric-400 appearance-none pr-5
                            ${STATUS_STYLES[app.status] || 'badge-gray'}`}
                          value={app.status}
                          onChange={e => handleStatusChange(app.id, e.target.value)}
                        >
                          {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-500 max-w-xs truncate hidden lg:table-cell">
                      {app.notes || <span className="text-gray-300">—</span>}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => setModal(app)}
                          className="p-2 rounded-lg text-gray-400 hover:text-electric-600 hover:bg-electric-50 transition-colors"
                          title="Edit"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(app.id)}
                          disabled={deleting === app.id}
                          className="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                          title="Delete"
                        >
                          {deleting === app.id ? <div className="spinner w-3.5 h-3.5" /> : <Trash2 size={14} />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-6 py-3 border-t border-gray-100 bg-gray-50">
            <p className="text-xs text-gray-500">Showing {filtered.length} of {apps.length} applications</p>
          </div>
        </div>
      )}

      {/* Modal */}
      {modal && (
        <ApplicationModal
          app={modal === 'add' ? null : modal}
          onClose={() => setModal(null)}
          onSave={fetchApps}
        />
      )}
    </div>
  )
}
