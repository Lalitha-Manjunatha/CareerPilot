import { useState, useRef } from 'react'
import { Upload, Briefcase, Loader, CheckCircle, XCircle, AlertCircle, TrendingUp, Lightbulb } from 'lucide-react'
import api from '../utils/api'
import { useApp } from '../context/AppContext'

function MatchMeter({ score }) {
  const color = score >= 70 ? 'from-green-500 to-green-400' : score >= 40 ? 'from-yellow-500 to-yellow-400' : 'from-red-500 to-red-400'
  const label = score >= 70 ? 'Strong Match' : score >= 40 ? 'Partial Match' : 'Weak Match'
  const textColor = score >= 70 ? 'text-green-600' : score >= 40 ? 'text-yellow-600' : 'text-red-600'

  return (
    <div className="card text-center py-8">
      <div className="relative inline-flex items-center justify-center mb-4">
        <svg className="w-32 h-32 -rotate-90" viewBox="0 0 120 120">
          <circle cx="60" cy="60" r="50" fill="none" stroke="#f1f5f9" strokeWidth="12" />
          <circle
            cx="60" cy="60" r="50" fill="none"
            stroke="url(#scoreGrad)" strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={`${(score / 100) * 314} 314`}
          />
          <defs>
            <linearGradient id="scoreGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={score >= 70 ? '#22c55e' : score >= 40 ? '#eab308' : '#ef4444'} />
              <stop offset="100%" stopColor={score >= 70 ? '#16a34a' : score >= 40 ? '#ca8a04' : '#dc2626'} />
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute flex flex-col items-center">
          <span className="text-3xl font-bold text-gray-900">{score}%</span>
          <span className="text-xs text-gray-500">match</span>
        </div>
      </div>
      <p className={`text-lg font-semibold ${textColor}`}>{label}</p>
      <p className="text-xs text-gray-400 mt-1 max-w-xs mx-auto">
        This is an AI estimate based on keyword and skill alignment — not an official hiring decision.
      </p>
    </div>
  )
}

export default function JobMatcher() {
  const { showToast } = useApp()
  const fileRef = useRef()

  const [jd, setJd] = useState('')
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  function handleFile(f) {
    if (!f) return
    if (f.type !== 'application/pdf') { setError('Only PDF resumes are accepted.'); return }
    if (f.size > 5 * 1024 * 1024) { setError('File must be under 5 MB.'); return }
    setFile(f)
    setError('')
  }

  async function handleMatch() {
    if (!jd.trim() || !file) {
      setError('Please provide both a job description and your resume.')
      return
    }
    setLoading(true)
    setResult(null)
    setError('')
    try {
      const form = new FormData()
      form.append('file', file)
      form.append('job_description', jd)
      const data = await api.upload('/jobs/match', form)
      setResult(data)
      showToast('Job matching complete!', 'success')
    } catch (err) {
      setError(err.message || 'Matching failed. Please try again.')
      showToast('Matching failed.', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <h1 className="page-title">Job Matcher</h1>
        <p className="page-subtitle">Analyze how well your resume matches a job description.</p>
      </div>

      {/* Input section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Job Description */}
        <div className="card">
          <label className="label flex items-center gap-2 mb-3">
            <Briefcase size={15} className="text-electric-500" /> Job Description
          </label>
          <textarea
            className="textarea h-52"
            placeholder="Paste the full job description here…"
            value={jd}
            onChange={e => setJd(e.target.value)}
          />
          <p className="text-xs text-gray-400 mt-1.5">{jd.length} characters</p>
        </div>

        {/* Resume Upload */}
        <div className="card">
          <label className="label flex items-center gap-2 mb-3">
            <Upload size={15} className="text-purple-500" /> Your Resume (PDF)
          </label>
          <div
            className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all
              ${file ? 'border-green-300 bg-green-50' : 'border-gray-200 hover:border-purple-300 hover:bg-purple-50/30'}`}
            onClick={() => fileRef.current?.click()}
            onDragOver={e => e.preventDefault()}
            onDrop={e => { e.preventDefault(); handleFile(e.dataTransfer.files[0]) }}
          >
            <input ref={fileRef} type="file" accept=".pdf" className="hidden" onChange={e => handleFile(e.target.files[0])} />
            {file ? (
              <div className="flex flex-col items-center gap-2">
                <CheckCircle className="text-green-500" size={28} />
                <p className="text-sm font-semibold text-gray-900">{file.name}</p>
                <p className="text-xs text-gray-500">{(file.size / 1024).toFixed(1)} KB</p>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2 text-gray-400">
                <Upload size={28} />
                <p className="text-sm">Click or drop your resume PDF</p>
              </div>
            )}
          </div>

          {/* Instructions */}
          <div className="mt-4 p-3 bg-blue-50 rounded-xl border border-blue-100">
            <p className="text-xs text-blue-700 font-medium mb-1">💡 How it works</p>
            <p className="text-xs text-blue-600">Our AI compares your resume's skills and experience with the job requirements to generate a match score and skill-gap report.</p>
          </div>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
          <AlertCircle size={16} /> {error}
        </div>
      )}

      <button
        onClick={handleMatch}
        disabled={loading || !file || !jd.trim()}
        className="btn-primary mb-8"
      >
        {loading ? <><Loader size={16} className="animate-spin" /> Analyzing match…</> : 'Analyze Job Match'}
      </button>

      {/* Loading */}
      {loading && (
        <div className="card flex flex-col items-center py-16 gap-4">
          <div className="spinner w-10 h-10" />
          <p className="font-semibold text-gray-900">Analyzing compatibility…</p>
          <p className="text-sm text-gray-500">Comparing your skills against the job requirements.</p>
        </div>
      )}

      {/* Results */}
      {result && !loading && (
        <div className="space-y-6 animate-slide-up">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <MatchMeter score={result.match_score || 0} />

            {/* Matching skills */}
            <div className="card md:col-span-2">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <CheckCircle size={16} className="text-green-500" /> Matching Skills ({result.matching_skills?.length || 0})
              </h3>
              {result.matching_skills?.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {result.matching_skills.map((s, i) => <span key={i} className="skill-tag-match">{s}</span>)}
                </div>
              ) : <p className="text-sm text-gray-400 italic">No matching skills found</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Missing skills */}
            <div className="card">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <XCircle size={16} className="text-red-500" /> Missing Skills ({result.missing_skills?.length || 0})
              </h3>
              {result.missing_skills?.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {result.missing_skills.map((s, i) => <span key={i} className="skill-tag-missing">{s}</span>)}
                </div>
              ) : <p className="text-sm text-green-600 font-medium">✓ No critical missing skills!</p>}
            </div>

            {/* Recommended skills */}
            <div className="card">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <TrendingUp size={16} className="text-electric-500" /> Skills to Learn
              </h3>
              {result.recommended_skills?.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {result.recommended_skills.map((s, i) => <span key={i} className="skill-tag">{s}</span>)}
                </div>
              ) : <p className="text-sm text-gray-400 italic">No additional recommendations</p>}
            </div>
          </div>

          {/* AI Explanation */}
          {result.explanation && (
            <div className="card border-l-4 border-electric-500">
              <h3 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                <Lightbulb size={16} className="text-yellow-500" /> AI Analysis
              </h3>
              <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">{result.explanation}</p>
            </div>
          )}

          {/* Suggestions */}
          {result.suggestions?.length > 0 && (
            <div className="card">
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <Lightbulb size={16} className="text-purple-500" /> Improvement Suggestions
              </h3>
              <ul className="space-y-2">
                {result.suggestions.map((s, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                    <span className="text-purple-400 font-bold flex-shrink-0">→</span> {s}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Empty state */}
      {!result && !loading && (
        <div className="card flex flex-col items-center py-16 text-gray-400">
          <Briefcase size={48} className="mb-4 opacity-20" />
          <p className="font-medium text-gray-500">Ready to match your resume</p>
          <p className="text-sm mt-1">Paste a job description and upload your resume to see your compatibility score.</p>
        </div>
      )}
    </div>
  )
}
