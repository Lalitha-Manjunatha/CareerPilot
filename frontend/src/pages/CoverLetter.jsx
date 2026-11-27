import { useState, useRef } from 'react'
import { Upload, PenSquare, Loader, Copy, Download, RefreshCw, CheckCircle, AlertCircle } from 'lucide-react'
import api from '../utils/api'
import { useApp } from '../context/AppContext'

export default function CoverLetter() {
  const { showToast } = useApp()
  const fileRef = useRef()

  const [form, setForm] = useState({ company: '', job_title: '', job_description: '' })
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState('')
  const [edited, setEdited] = useState('')
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  function handleChange(e) {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))
  }

  function handleFile(f) {
    if (!f) return
    if (f.type !== 'application/pdf') { setError('Only PDF resumes accepted.'); return }
    if (f.size > 5 * 1024 * 1024) { setError('File must be under 5 MB.'); return }
    setFile(f)
    setError('')
  }

  async function handleGenerate() {
    if (!form.company || !form.job_title || !form.job_description || !file) {
      setError('Please fill in all fields and upload your resume.')
      return
    }
    setLoading(true)
    setResult('')
    setEdited('')
    setError('')
    try {
      const fd = new FormData()
      fd.append('file', file)
      fd.append('company_name', form.company)
      fd.append('job_title', form.job_title)
      fd.append('job_description', form.job_description)
      const data = await api.upload('/cover-letter/generate', fd)
      setResult(data.cover_letter)
      setEdited(data.cover_letter)
      showToast('Cover letter generated!', 'success')
    } catch (err) {
      setError(err.message || 'Generation failed. Please try again.')
      showToast('Generation failed.', 'error')
    } finally {
      setLoading(false)
    }
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(edited)
      setCopied(true)
      showToast('Copied to clipboard!', 'success')
      setTimeout(() => setCopied(false), 2000)
    } catch {
      showToast('Copy failed. Please select text manually.', 'error')
    }
  }

  function handleDownload() {
    const blob = new Blob([edited], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `cover-letter-${form.company.replace(/\s+/g, '-').toLowerCase()}.txt`
    a.click()
    URL.revokeObjectURL(url)
    showToast('Cover letter downloaded!', 'success')
  }

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <h1 className="page-title">Cover Letter Generator</h1>
        <p className="page-subtitle">Generate personalized, professional cover letters using your actual qualifications.</p>
      </div>

      {/* Disclaimer */}
      <div className="mb-6 p-4 bg-blue-50 border border-blue-100 rounded-xl flex items-start gap-3">
        <AlertCircle size={16} className="text-blue-500 flex-shrink-0 mt-0.5" />
        <p className="text-sm text-blue-700">
          <strong>Important:</strong> CareerPilot only generates cover letters based on your actual resume content. 
          We never invent experience, achievements, or qualifications.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input form */}
        <div className="space-y-5">
          <div className="card">
            <h2 className="font-semibold text-gray-900 mb-5">Job Details</h2>
            
            <div className="space-y-4">
              <div>
                <label className="label">Company Name</label>
                <input
                  type="text"
                  name="company"
                  value={form.company}
                  onChange={handleChange}
                  className="input"
                  placeholder="e.g. Google, Microsoft, Infosys"
                />
              </div>
              <div>
                <label className="label">Job Title</label>
                <input
                  type="text"
                  name="job_title"
                  value={form.job_title}
                  onChange={handleChange}
                  className="input"
                  placeholder="e.g. Software Engineer Intern"
                />
              </div>
              <div>
                <label className="label">Job Description</label>
                <textarea
                  name="job_description"
                  value={form.job_description}
                  onChange={handleChange}
                  className="textarea h-36"
                  placeholder="Paste the job description here…"
                />
              </div>
            </div>
          </div>

          {/* Resume upload */}
          <div className="card">
            <label className="label mb-3">Your Resume (PDF)</label>
            <div
              className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all
                ${file ? 'border-green-300 bg-green-50' : 'border-gray-200 hover:border-electric-300 hover:bg-electric-50/30'}`}
              onClick={() => fileRef.current?.click()}
              onDragOver={e => e.preventDefault()}
              onDrop={e => { e.preventDefault(); handleFile(e.dataTransfer.files[0]) }}
            >
              <input ref={fileRef} type="file" accept=".pdf" className="hidden" onChange={e => handleFile(e.target.files[0])} />
              {file ? (
                <div className="flex items-center gap-3 justify-center">
                  <CheckCircle className="text-green-500" size={20} />
                  <div className="text-left">
                    <p className="text-sm font-semibold text-gray-900">{file.name}</p>
                    <p className="text-xs text-gray-500">{(file.size / 1024).toFixed(1)} KB</p>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2 text-gray-400">
                  <Upload size={22} />
                  <p className="text-sm">Click or drop your resume PDF</p>
                </div>
              )}
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
              <AlertCircle size={15} /> {error}
            </div>
          )}

          <button
            onClick={handleGenerate}
            disabled={loading}
            className="btn-primary w-full justify-center py-3"
          >
            {loading ? (
              <><Loader size={16} className="animate-spin" /> Generating…</>
            ) : (
              <><PenSquare size={16} /> Generate Cover Letter</>
            )}
          </button>
        </div>

        {/* Output area */}
        <div className="card flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900">Generated Cover Letter</h2>
            {result && (
              <div className="flex items-center gap-2">
                <button onClick={handleGenerate} disabled={loading} className="btn-ghost text-xs">
                  <RefreshCw size={13} /> Regenerate
                </button>
                <button onClick={handleCopy} className="btn-ghost text-xs">
                  {copied ? <CheckCircle size={13} className="text-green-500" /> : <Copy size={13} />}
                  {copied ? 'Copied!' : 'Copy'}
                </button>
                <button onClick={handleDownload} className="btn-ghost text-xs">
                  <Download size={13} /> Download
                </button>
              </div>
            )}
          </div>

          {loading ? (
            <div className="flex-1 flex flex-col items-center justify-center py-20 gap-4">
              <div className="spinner w-10 h-10" />
              <div className="text-center">
                <p className="font-semibold text-gray-900">Writing your cover letter…</p>
                <p className="text-sm text-gray-500">The AI is crafting a personalized letter based on your resume.</p>
              </div>
            </div>
          ) : result ? (
            <>
              <textarea
                className="textarea flex-1 min-h-[500px] font-mono text-sm text-gray-700 leading-relaxed"
                value={edited}
                onChange={e => setEdited(e.target.value)}
              />
              <p className="text-xs text-gray-400 mt-2">✏️ You can edit the cover letter above before copying or downloading.</p>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center py-16 text-gray-400">
              <PenSquare size={48} className="mb-4 opacity-20" />
              <p className="font-medium text-gray-500">Your cover letter will appear here</p>
              <p className="text-sm mt-1 text-center max-w-xs">Fill in the job details, upload your resume, and click Generate.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
