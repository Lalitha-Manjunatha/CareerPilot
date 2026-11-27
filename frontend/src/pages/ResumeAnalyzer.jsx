import { useState, useRef } from 'react'
import { Upload, FileText, Loader, CheckCircle, AlertTriangle, Lightbulb, User, BookOpen, Code, Star } from 'lucide-react'
import api from '../utils/api'
import { useApp } from '../context/AppContext'

function SkillList({ skills, type = 'default' }) {
  if (!skills?.length) return <p className="text-sm text-gray-400 italic">None identified</p>
  return (
    <div className="flex flex-wrap gap-2">
      {skills.map((s, i) => (
        <span key={i} className={type === 'default' ? 'skill-tag' : type === 'soft' ? 'badge-purple' : 'badge-green'}>
          {s}
        </span>
      ))}
    </div>
  )
}

function Section({ icon: Icon, title, color, children }) {
  return (
    <div className="card">
      <div className="flex items-center gap-2 mb-4">
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${color}`}>
          <Icon size={16} className="text-white" />
        </div>
        <h3 className="font-semibold text-gray-900">{title}</h3>
      </div>
      {children}
    </div>
  )
}

export default function ResumeAnalyzer() {
  const { showToast } = useApp()
  const fileRef = useRef()
  const [file, setFile] = useState(null)
  const [dragging, setDragging] = useState(false)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  function handleFile(f) {
    if (!f) return
    if (f.type !== 'application/pdf') {
      setError('Only PDF files are accepted.')
      return
    }
    if (f.size > 5 * 1024 * 1024) {
      setError('File size must be under 5 MB.')
      return
    }
    setFile(f)
    setError('')
    setResult(null)
  }

  function onDrop(e) {
    e.preventDefault()
    setDragging(false)
    handleFile(e.dataTransfer.files[0])
  }

  async function handleAnalyze() {
    if (!file) return
    setLoading(true)
    setResult(null)
    setError('')
    try {
      const form = new FormData()
      form.append('file', file)
      const data = await api.upload('/resume/analyze', form)
      setResult(data)
      showToast('Resume analyzed successfully!', 'success')
    } catch (err) {
      setError(err.message || 'Analysis failed. Please try again.')
      showToast('Analysis failed.', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <h1 className="page-title">Resume Analyzer</h1>
        <p className="page-subtitle">Upload your PDF resume and get instant AI-powered insights.</p>
      </div>

      {/* Upload area */}
      <div className="card mb-6">
        <div
          className={`border-2 border-dashed rounded-xl p-10 text-center transition-all duration-200 cursor-pointer
            ${dragging ? 'border-electric-400 bg-electric-50' : 'border-gray-200 hover:border-electric-300 hover:bg-gray-50'}
            ${file ? 'border-green-300 bg-green-50' : ''}
          `}
          onDragOver={e => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          onClick={() => fileRef.current?.click()}
        >
          <input
            ref={fileRef}
            type="file"
            accept=".pdf"
            className="hidden"
            onChange={e => handleFile(e.target.files[0])}
          />

          {file ? (
            <div className="flex flex-col items-center gap-3">
              <div className="w-14 h-14 rounded-2xl bg-green-100 flex items-center justify-center">
                <FileText className="w-7 h-7 text-green-600" />
              </div>
              <div>
                <p className="font-semibold text-gray-900">{file.name}</p>
                <p className="text-sm text-gray-500">{(file.size / 1024).toFixed(1)} KB · PDF</p>
              </div>
              <span className="badge-green">Ready to analyze</span>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3">
              <div className="w-14 h-14 rounded-2xl bg-electric-50 flex items-center justify-center">
                <Upload className="w-7 h-7 text-electric-500" />
              </div>
              <div>
                <p className="font-semibold text-gray-900">Drop your resume here</p>
                <p className="text-sm text-gray-500">or click to browse · PDF only · Max 5 MB</p>
              </div>
            </div>
          )}
        </div>

        {error && (
          <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
            <AlertTriangle size={16} /> {error}
          </div>
        )}

        <div className="mt-5 flex gap-3">
          <button
            onClick={handleAnalyze}
            disabled={!file || loading}
            className="btn-primary"
          >
            {loading ? (
              <><Loader size={16} className="animate-spin" /> Analyzing…</>
            ) : (
              'Analyze Resume'
            )}
          </button>
          {file && (
            <button onClick={() => { setFile(null); setResult(null); setError('') }} className="btn-secondary">
              Remove
            </button>
          )}
        </div>
      </div>

      {/* Loading state */}
      {loading && (
        <div className="card flex flex-col items-center py-16 gap-4">
          <div className="spinner w-10 h-10" />
          <div className="text-center">
            <p className="font-semibold text-gray-900">Analyzing your resume…</p>
            <p className="text-sm text-gray-500">Our AI is extracting skills, experience, and generating insights.</p>
          </div>
        </div>
      )}

      {/* Results */}
      {result && !loading && (
        <div className="space-y-6 animate-slide-up">
          {/* AI Summary */}
          {result.summary && (
            <div className="card border-l-4 border-electric-500">
              <h3 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                <Star size={16} className="text-electric-600" /> AI Summary
              </h3>
              <p className="text-gray-700 text-sm leading-relaxed">{result.summary}</p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Technical Skills */}
            <Section icon={Code} title="Technical Skills" color="bg-electric-500">
              <SkillList skills={result.technical_skills} />
            </Section>

            {/* Soft Skills */}
            <Section icon={User} title="Soft Skills" color="bg-purple-500">
              <SkillList skills={result.soft_skills} type="soft" />
            </Section>

            {/* Education */}
            <Section icon={BookOpen} title="Education" color="bg-green-500">
              {result.education?.length ? (
                <ul className="space-y-2">
                  {result.education.map((e, i) => (
                    <li key={i} className="text-sm text-gray-700 border-b border-gray-50 pb-2 last:border-0 last:pb-0">{e}</li>
                  ))}
                </ul>
              ) : <p className="text-sm text-gray-400 italic">Not identified</p>}
            </Section>

            {/* Experience */}
            <Section icon={FileText} title="Experience & Projects" color="bg-orange-500">
              {result.experience?.length ? (
                <ul className="space-y-2">
                  {result.experience.map((e, i) => (
                    <li key={i} className="text-sm text-gray-700 border-b border-gray-50 pb-2 last:border-0 last:pb-0">{e}</li>
                  ))}
                </ul>
              ) : <p className="text-sm text-gray-400 italic">Not identified</p>}
            </Section>
          </div>

          {/* Strengths */}
          {result.strengths?.length > 0 && (
            <Section icon={CheckCircle} title="Key Strengths" color="bg-green-600">
              <ul className="space-y-2">
                {result.strengths.map((s, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                    <CheckCircle size={14} className="text-green-500 flex-shrink-0 mt-0.5" />
                    {s}
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {/* Recommendations */}
          {result.recommendations?.length > 0 && (
            <Section icon={Lightbulb} title="Improvement Recommendations" color="bg-yellow-500">
              <ul className="space-y-2">
                {result.recommendations.map((r, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                    <Lightbulb size={14} className="text-yellow-500 flex-shrink-0 mt-0.5" />
                    {r}
                  </li>
                ))}
              </ul>
            </Section>
          )}
        </div>
      )}

      {/* Empty state */}
      {!file && !loading && !result && (
        <div className="card flex flex-col items-center py-16 text-gray-400">
          <FileText size={48} className="mb-4 opacity-20" />
          <p className="font-medium text-gray-500">Upload a resume to get started</p>
          <p className="text-sm mt-1">We'll analyze your skills, experience, and generate actionable feedback.</p>
        </div>
      )}
    </div>
  )
}
