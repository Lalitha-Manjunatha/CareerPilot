import { Link } from 'react-router-dom'
import {
  TrendingUp, ArrowRight, CheckCircle, Zap, FileText,
  Briefcase, PenSquare, ListChecks, Star, ChevronRight,
  Users, Award, Target
} from 'lucide-react'

const features = [
  {
    icon: FileText,
    title: 'Resume Analyzer',
    desc: 'Upload your resume and get instant AI-powered feedback. Identify skills, gaps, and areas for improvement.',
    color: 'text-electric-600',
    bg: 'bg-electric-50',
  },
  {
    icon: Briefcase,
    title: 'Job Matcher',
    desc: 'Paste any job description and see how well your resume matches. Get a compatibility score instantly.',
    color: 'text-purple-600',
    bg: 'bg-purple-50',
  },
  {
    icon: PenSquare,
    title: 'Cover Letter Generator',
    desc: 'Generate professional, personalized cover letters tailored to each company and job role.',
    color: 'text-green-600',
    bg: 'bg-green-50',
  },
  {
    icon: ListChecks,
    title: 'Application Tracker',
    desc: 'Track every application in one place. Never miss a follow-up with our organized dashboard.',
    color: 'text-orange-600',
    bg: 'bg-orange-50',
  },
]

const steps = [
  { step: '01', title: 'Upload Your Resume', desc: 'Upload your PDF resume and our AI extracts all your skills, experience, and education.' },
  { step: '02', title: 'Analyze & Compare', desc: 'Paste a job description to see how your profile matches, with a detailed skill-gap report.' },
  { step: '03', title: 'Generate & Apply', desc: 'Get a tailored cover letter and track your applications all in one place.' },
]

const stats = [
  { icon: Users, value: '10,000+', label: 'Students Helped' },
  { icon: Award, value: '85%', label: 'Interview Success Rate' },
  { icon: Target, value: '3x', label: 'Faster Job Search' },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white font-sans">
      {/* ── Navbar ── */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl gradient-bg flex items-center justify-center shadow-sm">
                <TrendingUp className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-gray-900 text-lg tracking-tight">CareerPilot</span>
            </div>

            {/* Nav links */}
            <div className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">Features</a>
              <a href="#how-it-works" className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">How it Works</a>
              <a href="#benefits" className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">Benefits</a>
            </div>

            {/* Auth buttons */}
            <div className="flex items-center gap-3">
              <Link to="/login" className="btn-ghost text-sm">Log in</Link>
              <Link to="/signup" className="btn-primary text-sm">Get Started <ArrowRight size={15} /></Link>
            </div>
          </div>
        </div>
      </nav>

      {/* ── Hero Section ── */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="max-w-7xl mx-auto">
          {/* Badge */}
          <div className="flex justify-center mb-6">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-electric-50 border border-electric-100 text-electric-700 text-sm font-semibold">
              <Zap size={14} className="text-electric-600" />
              Powered by Google Gemini AI
            </span>
          </div>

          {/* Headline */}
          <h1 className="text-center text-5xl sm:text-6xl lg:text-7xl font-bold text-gray-900 leading-tight tracking-tight mb-6">
            Your Career Journey,{' '}
            <span className="gradient-text">Powered by AI</span>
          </h1>

          <p className="text-center text-lg sm:text-xl text-gray-500 max-w-2xl mx-auto mb-10 leading-relaxed">
            CareerPilot helps students and fresh graduates analyze resumes,
            match jobs, generate cover letters, and track applications — all in one place.
          </p>

          {/* CTA buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <Link to="/signup" className="btn-primary text-base px-7 py-3">
              Get Started Free <ArrowRight size={16} />
            </Link>
            <a href="#features" className="btn-secondary text-base px-7 py-3">
              Explore Features <ChevronRight size={16} />
            </a>
          </div>

          {/* Dashboard preview card */}
          <div className="relative max-w-5xl mx-auto">
            {/* Glow effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-electric-500/20 to-purple-500/20 blur-3xl rounded-3xl" />
            
            {/* Mock dashboard preview */}
            <div className="relative bg-white rounded-2xl border border-gray-200 shadow-modal overflow-hidden">
              {/* Top bar */}
              <div className="flex items-center gap-2 px-4 py-3 bg-gray-50 border-b border-gray-100">
                <div className="w-3 h-3 rounded-full bg-red-400" />
                <div className="w-3 h-3 rounded-full bg-yellow-400" />
                <div className="w-3 h-3 rounded-full bg-green-400" />
                <div className="ml-4 flex-1 max-w-xs bg-white rounded-lg px-3 py-1 text-xs text-gray-400 border border-gray-200">
                  careerpilot.app/dashboard
                </div>
              </div>

              {/* Dashboard layout preview */}
              <div className="flex h-80">
                {/* Sidebar preview */}
                <div className="w-48 bg-white border-r border-gray-100 p-3 flex flex-col gap-1">
                  {['Dashboard', 'Resume Analyzer', 'Job Matcher', 'Cover Letter', 'Applications'].map((item, i) => (
                    <div key={item} className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium ${i === 0 ? 'bg-electric-50 text-electric-700' : 'text-gray-500'}`}>
                      <div className={`w-1.5 h-1.5 rounded-full ${i === 0 ? 'bg-electric-600' : 'bg-gray-300'}`} />
                      {item}
                    </div>
                  ))}
                </div>

                {/* Content preview */}
                <div className="flex-1 p-5 bg-gray-50">
                  <div className="grid grid-cols-4 gap-3 mb-4">
                    {[
                      { label: 'Total Apps', val: '24', color: 'electric' },
                      { label: 'Interviews', val: '6', color: 'purple' },
                      { label: 'Offers', val: '2', color: 'green' },
                      { label: 'Rejected', val: '5', color: 'red' },
                    ].map(({ label, val, color }) => (
                      <div key={label} className="bg-white rounded-xl p-3 border border-gray-100 shadow-card">
                        <p className="text-xs text-gray-500 mb-1">{label}</p>
                        <p className={`text-xl font-bold text-${color}-600`}>{val}</p>
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-5 gap-3">
                    <div className="col-span-3 bg-white rounded-xl border border-gray-100 shadow-card p-3">
                      <p className="text-xs font-semibold text-gray-700 mb-2">Application Status</p>
                      <div className="flex items-end gap-1 h-16">
                        {[40, 70, 50, 85, 60].map((h, i) => (
                          <div key={i} className="flex-1 rounded-t-sm bg-gradient-to-t from-electric-500 to-purple-500 opacity-80" style={{ height: `${h}%` }} />
                        ))}
                      </div>
                    </div>
                    <div className="col-span-2 bg-white rounded-xl border border-gray-100 shadow-card p-3">
                      <p className="text-xs font-semibold text-gray-700 mb-2">Recent Activity</p>
                      {['Google – SWE', 'Microsoft – PM', 'Flipkart – Dev'].map(a => (
                        <div key={a} className="text-xs text-gray-500 py-1 border-b border-gray-50 last:border-0">{a}</div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Stats ── */}
      <section className="py-16 bg-gradient-to-r from-navy-900 to-navy-800">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            {stats.map(({ icon: Icon, value, label }) => (
              <div key={label} className="text-center">
                <div className="flex justify-center mb-3">
                  <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center">
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                </div>
                <p className="text-4xl font-bold text-white mb-1">{value}</p>
                <p className="text-gray-400 text-sm">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section id="features" className="py-24 px-4 sm:px-6 lg:px-8 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <span className="badge-blue mb-4 inline-block">Features</span>
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Everything you need to land your dream job
            </h2>
            <p className="text-gray-500 text-lg max-w-2xl mx-auto">
              A complete career toolkit powered by advanced AI, designed specifically for students and fresh graduates.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {features.map(({ icon: Icon, title, desc, color, bg }) => (
              <div key={title} className="card-hover group">
                <div className={`w-12 h-12 rounded-2xl ${bg} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-200`}>
                  <Icon className={`w-6 h-6 ${color}`} />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
                <div className={`mt-4 flex items-center gap-1 text-sm font-medium ${color}`}>
                  Learn more <ChevronRight size={14} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section id="how-it-works" className="py-24 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <span className="badge-purple mb-4 inline-block">How it Works</span>
            <h2 className="text-4xl font-bold text-gray-900 mb-4">From upload to offer in 3 steps</h2>
            <p className="text-gray-500 text-lg max-w-xl mx-auto">
              Our AI-powered workflow makes career preparation faster and smarter.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map(({ step, title, desc }) => (
              <div key={step} className="relative text-center">
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl gradient-bg text-white font-bold text-lg shadow-md mb-5">
                  {step}
                </div>
                {/* Connector line */}
                <div className="hidden md:block absolute top-7 left-[calc(50%+2.5rem)] right-0 h-0.5 bg-gradient-to-r from-electric-200 to-purple-200" style={{ width: 'calc(100% - 5rem)' }} />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Benefits ── */}
      <section id="benefits" className="py-24 px-4 sm:px-6 lg:px-8 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <span className="badge-green mb-4 inline-block">Benefits</span>
              <h2 className="text-4xl font-bold text-gray-900 mb-6">
                Built for students who are serious about their careers
              </h2>
              <p className="text-gray-500 text-lg mb-8 leading-relaxed">
                Whether you're a final-year student or a fresh graduate,
                CareerPilot gives you the same tools that experienced professionals use — powered by AI.
              </p>
              <ul className="space-y-4">
                {[
                  'Get honest, AI-powered resume feedback in seconds',
                  'Identify skill gaps before you apply',
                  'Never send a generic cover letter again',
                  'Stay organized with application tracking',
                  'Free to use — no hidden costs for students',
                ].map(benefit => (
                  <li key={benefit} className="flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <CheckCircle className="w-3 h-3 text-green-600" />
                    </div>
                    <span className="text-gray-700 text-sm font-medium">{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Testimonial card */}
            <div className="space-y-4">
              {[
                { name: 'Priya S.', role: 'CS Student, IIT Delhi', quote: "CareerPilot's resume analyzer showed me exactly what I was missing. Got 3 interviews in my first week!", rating: 5 },
                { name: 'Rahul M.', role: 'Fresh Graduate', quote: "The job matcher is incredible. I stopped applying randomly and started applying strategically.", rating: 5 },
              ].map(({ name, role, quote, rating }) => (
                <div key={name} className="card">
                  <div className="flex gap-1 mb-3">
                    {Array(rating).fill(0).map((_, i) => (
                      <Star key={i} size={14} className="text-yellow-400 fill-yellow-400" />
                    ))}
                  </div>
                  <p className="text-gray-700 text-sm italic mb-4">"{quote}"</p>
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full gradient-bg flex items-center justify-center text-white font-bold text-sm">
                      {name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900 text-sm">{name}</p>
                      <p className="text-xs text-gray-500">{role}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <div className="relative bg-gradient-to-r from-navy-900 to-navy-800 rounded-3xl p-12 overflow-hidden">
            {/* Decorative blobs */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-electric-500/20 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-purple-500/20 rounded-full blur-3xl" />
            
            <div className="relative z-10">
              <h2 className="text-4xl font-bold text-white mb-4">
                Start your career journey today
              </h2>
              <p className="text-gray-400 text-lg mb-8">
                Join thousands of students who are landing better jobs faster with CareerPilot.
              </p>
              <Link to="/signup" className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-white text-gray-900 font-bold text-base hover:bg-gray-100 transition-colors shadow-md">
                Get Started for Free <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="bg-gray-900 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg gradient-bg flex items-center justify-center">
                <TrendingUp className="w-3.5 h-3.5 text-white" />
              </div>
              <span className="font-bold text-white">CareerPilot</span>
            </div>
            <p className="text-gray-500 text-sm text-center">
              © 2025 CareerPilot. Built for students, powered by AI.
            </p>
            <div className="flex items-center gap-6">
              <a href="#features" className="text-gray-500 hover:text-white text-sm transition-colors">Features</a>
              <Link to="/login" className="text-gray-500 hover:text-white text-sm transition-colors">Login</Link>
              <Link to="/signup" className="text-gray-500 hover:text-white text-sm transition-colors">Sign Up</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
