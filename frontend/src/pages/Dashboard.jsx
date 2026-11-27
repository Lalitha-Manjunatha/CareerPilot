import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  Briefcase, FileText, TrendingUp, Award, Clock,
  PlusCircle, ArrowRight, XCircle, Users, RefreshCw
} from 'lucide-react'
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid
} from 'recharts'
import { useAuth } from '../context/AuthContext'
import api from '../utils/api'

const STATUS_COLORS = {
  Saved:     '#94a3b8',
  Applied:   '#3b82f6',
  Interview: '#a855f7',
  Offer:     '#22c55e',
  Rejected:  '#ef4444',
}

function StatCard({ icon: Icon, label, value, colorClass, trend }) {
  return (
    <div className="card">
      <div className="flex items-start justify-between mb-4">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${colorClass}`}>
          <Icon size={18} className="text-white" />
        </div>
        {trend !== undefined && (
          <span className="text-xs font-medium text-gray-400">{trend}</span>
        )}
      </div>
      <p className="text-3xl font-bold text-gray-900 mb-1">{value}</p>
      <p className="text-sm text-gray-500 font-medium">{label}</p>
    </div>
  )
}

function SkeletonCard() {
  return (
    <div className="card animate-pulse">
      <div className="w-10 h-10 rounded-xl bg-gray-200 mb-4" />
      <div className="h-8 w-16 bg-gray-200 rounded mb-2" />
      <div className="h-4 w-28 bg-gray-100 rounded" />
    </div>
  )
}

export default function Dashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [recentApps, setRecentApps] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function fetchData() {
    setLoading(true)
    setError('')
    try {
      const [statsData, appsData] = await Promise.all([
        api.get('/applications/stats'),
        api.get('/applications?limit=5'),
      ])
      setStats(statsData)
      setRecentApps(appsData)
    } catch (err) {
      setError('Failed to load dashboard data. Please try again.')
      console.error('Dashboard fetch error:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchData() }, [])

  const statusCounts = stats?.status_counts || {}
  const pieData = Object.entries(statusCounts)
    .filter(([, v]) => v > 0)
    .map(([name, value]) => ({ name, value }))

  const barData = [
    { status: 'Saved',     count: statusCounts.Saved || 0 },
    { status: 'Applied',   count: statusCounts.Applied || 0 },
    { status: 'Interview', count: statusCounts.Interview || 0 },
    { status: 'Offer',     count: statusCounts.Offer || 0 },
    { status: 'Rejected',  count: statusCounts.Rejected || 0 },
  ]

  const totalApps = stats?.total || 0
  const inProgress = (statusCounts.Applied || 0) + (statusCounts.Interview || 0)
  const firstName = user?.name?.split(' ')[0] || 'there'

  const getGreeting = () => {
    const h = new Date().getHours()
    if (h < 12) return 'Good morning'
    if (h < 17) return 'Good afternoon'
    return 'Good evening'
  }

  return (
    <div className="animate-fade-in">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {getGreeting()}, {firstName}! 👋
          </h1>
          <p className="text-sm text-gray-500 mt-1">Here's your career progress at a glance.</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={fetchData} disabled={loading} className="btn-ghost text-xs">
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
          <Link to="/applications" className="btn-primary">
            <PlusCircle size={15} /> Add Application
          </Link>
        </div>
      </div>

      {/* ── Error ── */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm flex items-center justify-between">
          <span>{error}</span>
          <button onClick={fetchData} className="text-red-600 font-semibold hover:underline text-xs">Retry</button>
        </div>
      )}

      {/* ── Stat Cards ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {loading ? (
          Array(4).fill(0).map((_, i) => <SkeletonCard key={i} />)
        ) : (
          <>
            <StatCard icon={Briefcase} label="Total Applications" value={totalApps}                   colorClass="bg-gradient-to-br from-electric-500 to-electric-600" />
            <StatCard icon={Clock}     label="In Progress"         value={inProgress}                  colorClass="bg-gradient-to-br from-purple-500 to-purple-600" />
            <StatCard icon={Award}     label="Offers Received"     value={statusCounts.Offer || 0}     colorClass="bg-gradient-to-br from-green-500 to-green-600" />
            <StatCard icon={XCircle}   label="Rejected"            value={statusCounts.Rejected || 0}  colorClass="bg-gradient-to-br from-red-400 to-red-500" />
          </>
        )}
      </div>

      {/* ── Charts ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Bar Chart */}
        <div className="card lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-semibold text-gray-900">Application Pipeline</h2>
            <span className="text-xs text-gray-400 font-medium">By status</span>
          </div>
          {totalApps === 0 && !loading ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
                <TrendingUp size={24} className="text-gray-300" />
              </div>
              <p className="font-medium text-gray-500 mb-1">No data yet</p>
              <p className="text-sm text-gray-400">Add applications to see your pipeline chart.</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={barData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="status" tick={{ fontSize: 12, fill: '#94a3b8', fontWeight: 500 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.07)', fontSize: '13px' }}
                  cursor={{ fill: '#f8fafc', radius: 8 }}
                  formatter={(val, name) => [val, 'Applications']}
                />
                <Bar dataKey="count" radius={[8, 8, 0, 0]} maxBarSize={56}>
                  {barData.map(entry => (
                    <Cell key={entry.status} fill={STATUS_COLORS[entry.status] || '#3b82f6'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Pie Chart */}
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-semibold text-gray-900">Status Split</h2>
          </div>
          {pieData.length === 0 && !loading ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <div className="w-24 h-24 rounded-full border-4 border-dashed border-gray-200 flex items-center justify-center mb-4">
                <Users size={28} className="text-gray-200" />
              </div>
              <p className="text-sm text-gray-400">Start adding applications</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={82} paddingAngle={3} dataKey="value" stroke="none">
                  {pieData.map(entry => (
                    <Cell key={entry.name} fill={STATUS_COLORS[entry.name] || '#94a3b8'} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '12px', fontSize: '13px' }} formatter={(v, n) => [v, n]} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* ── Bottom Section ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent applications */}
        <div className="card lg:col-span-2">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-semibold text-gray-900">Recent Applications</h2>
            <Link to="/applications" className="text-sm text-electric-600 font-semibold hover:underline flex items-center gap-1">
              View all <ArrowRight size={13} />
            </Link>
          </div>

          {loading ? (
            <div className="space-y-4">
              {Array(3).fill(0).map((_, i) => (
                <div key={i} className="flex items-center gap-3 animate-pulse">
                  <div className="w-9 h-9 rounded-xl bg-gray-200 flex-shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-4 w-32 bg-gray-200 rounded" />
                    <div className="h-3 w-24 bg-gray-100 rounded" />
                  </div>
                  <div className="h-6 w-20 bg-gray-100 rounded-full" />
                </div>
              ))}
            </div>
          ) : recentApps.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <div className="w-14 h-14 rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
                <Briefcase size={22} className="text-gray-300" />
              </div>
              <p className="font-medium text-gray-500 mb-1">No applications yet</p>
              <p className="text-sm text-gray-400 mb-5">Start tracking to see your progress here.</p>
              <Link to="/applications" className="btn-primary text-sm">
                <PlusCircle size={14} /> Add First Application
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {recentApps.map(app => (
                <div key={app.id} className="flex items-center justify-between py-3.5">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-electric-100 to-purple-100 flex items-center justify-center font-bold text-electric-700 text-sm flex-shrink-0">
                      {app.company_name?.charAt(0)?.toUpperCase() || '?'}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-900">{app.company_name}</p>
                      <p className="text-xs text-gray-500">{app.job_title}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {app.applied_date && <span className="text-xs text-gray-400 hidden sm:block">{app.applied_date}</span>}
                    <span className={`status-${app.status?.toLowerCase()}`}>{app.status}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-5">Quick Actions</h2>
          <div className="space-y-2.5">
            {[
              { to: '/resume',       icon: FileText,   label: 'Analyze Resume',         desc: 'Get AI feedback',       color: 'bg-electric-50 text-electric-700 hover:bg-electric-100 border border-electric-100' },
              { to: '/jobs',         icon: Briefcase,  label: 'Match a Job',            desc: 'Check compatibility',   color: 'bg-purple-50 text-purple-700 hover:bg-purple-100 border border-purple-100' },
              { to: '/cover-letter', icon: TrendingUp, label: 'Generate Cover Letter',  desc: 'Personalized letter',   color: 'bg-green-50 text-green-700 hover:bg-green-100 border border-green-100' },
              { to: '/applications', icon: PlusCircle, label: 'Track Application',      desc: 'Add a new one',         color: 'bg-orange-50 text-orange-700 hover:bg-orange-100 border border-orange-100' },
            ].map(({ to, icon: Icon, label, desc, color }) => (
              <Link key={to} to={to} className={`flex items-center gap-3 px-4 py-3 rounded-xl ${color} transition-all duration-150 group`}>
                <Icon size={16} className="flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold leading-none mb-0.5">{label}</p>
                  <p className="text-xs opacity-60">{desc}</p>
                </div>
                <ArrowRight size={13} className="opacity-40 group-hover:opacity-80 transition-opacity flex-shrink-0" />
              </Link>
            ))}
          </div>

          {/* Mini progress */}
          {totalApps > 0 && (
            <div className="mt-5 pt-5 border-t border-gray-100">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-gray-600">Success Rate</span>
                <span className="text-xs text-gray-400">
                  {totalApps > 0 ? Math.round(((statusCounts.Offer || 0) / totalApps) * 100) : 0}%
                </span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-green-400 to-green-500 transition-all duration-500"
                  style={{ width: `${totalApps > 0 ? ((statusCounts.Offer || 0) / totalApps) * 100 : 0}%` }}
                />
              </div>
              <p className="text-xs text-gray-400 mt-1.5">{statusCounts.Offer || 0} offer{(statusCounts.Offer || 0) !== 1 ? 's' : ''} from {totalApps} application{totalApps !== 1 ? 's' : ''}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
