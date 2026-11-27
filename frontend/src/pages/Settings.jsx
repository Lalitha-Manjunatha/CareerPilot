import { useState } from 'react'
import { User, Mail, Lock, Save, Eye, EyeOff, Bell, Shield } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useApp } from '../context/AppContext'
import api from '../utils/api'

export default function Settings() {
  const { user } = useAuth()
  const { showToast } = useApp()

  const [profileForm, setProfileForm] = useState({ name: user?.name || '', email: user?.email || '' })
  const [passForm, setPassForm] = useState({ current_password: '', new_password: '', confirm: '' })
  const [showPass, setShowPass] = useState(false)
  const [savingProfile, setSavingProfile] = useState(false)
  const [savingPass, setSavingPass] = useState(false)

  async function handleProfileSave(e) {
    e.preventDefault()
    if (!profileForm.name) return
    setSavingProfile(true)
    try {
      await api.put('/auth/me', profileForm)
      showToast('Profile updated successfully!', 'success')
    } catch (err) {
      showToast(err.message || 'Failed to update profile.', 'error')
    } finally {
      setSavingProfile(false)
    }
  }

  async function handlePasswordSave(e) {
    e.preventDefault()
    if (passForm.new_password !== passForm.confirm) {
      showToast('New passwords do not match.', 'error')
      return
    }
    if (passForm.new_password.length < 8) {
      showToast('Password must be at least 8 characters.', 'error')
      return
    }
    setSavingPass(true)
    try {
      await api.put('/auth/change-password', {
        current_password: passForm.current_password,
        new_password: passForm.new_password,
      })
      showToast('Password changed successfully!', 'success')
      setPassForm({ current_password: '', new_password: '', confirm: '' })
    } catch (err) {
      showToast(err.message || 'Failed to change password.', 'error')
    } finally {
      setSavingPass(false)
    }
  }

  return (
    <div className="animate-fade-in max-w-2xl">
      <div className="page-header">
        <h1 className="page-title">Settings</h1>
        <p className="page-subtitle">Manage your account preferences and profile information.</p>
      </div>

      {/* Profile */}
      <div className="card mb-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-9 h-9 rounded-xl bg-electric-100 flex items-center justify-center">
            <User size={18} className="text-electric-600" />
          </div>
          <h2 className="font-semibold text-gray-900">Profile Information</h2>
        </div>

        <form onSubmit={handleProfileSave} className="space-y-4">
          <div>
            <label className="label">Full Name</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="text"
                className="input pl-9"
                value={profileForm.name}
                onChange={e => setProfileForm(f => ({ ...f, name: e.target.value }))}
                placeholder="Your full name"
              />
            </div>
          </div>
          <div>
            <label className="label">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="email"
                className="input pl-9"
                value={profileForm.email}
                onChange={e => setProfileForm(f => ({ ...f, email: e.target.value }))}
                placeholder="your@email.com"
              />
            </div>
          </div>
          <div className="flex justify-end">
            <button type="submit" disabled={savingProfile} className="btn-primary">
              {savingProfile ? <><div className="spinner w-4 h-4" /> Saving…</> : <><Save size={15} /> Save Profile</>}
            </button>
          </div>
        </form>
      </div>

      {/* Change Password */}
      <div className="card mb-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-9 h-9 rounded-xl bg-purple-100 flex items-center justify-center">
            <Lock size={18} className="text-purple-600" />
          </div>
          <h2 className="font-semibold text-gray-900">Change Password</h2>
        </div>

        <form onSubmit={handlePasswordSave} className="space-y-4">
          <div>
            <label className="label">Current Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input
                type={showPass ? 'text' : 'password'}
                className="input pl-9 pr-10"
                value={passForm.current_password}
                onChange={e => setPassForm(f => ({ ...f, current_password: e.target.value }))}
                placeholder="••••••••"
              />
              <button type="button" onClick={() => setShowPass(s => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>
          <div>
            <label className="label">New Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input
                type={showPass ? 'text' : 'password'}
                className="input pl-9"
                value={passForm.new_password}
                onChange={e => setPassForm(f => ({ ...f, new_password: e.target.value }))}
                placeholder="New password (min 8 chars)"
              />
            </div>
          </div>
          <div>
            <label className="label">Confirm New Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input
                type={showPass ? 'text' : 'password'}
                className={`input pl-9 ${passForm.confirm && passForm.confirm !== passForm.new_password ? 'border-red-400' : ''}`}
                value={passForm.confirm}
                onChange={e => setPassForm(f => ({ ...f, confirm: e.target.value }))}
                placeholder="Repeat new password"
              />
            </div>
            {passForm.confirm && passForm.confirm !== passForm.new_password && (
              <p className="text-xs text-red-500 mt-1">Passwords do not match</p>
            )}
          </div>
          <div className="flex justify-end">
            <button type="submit" disabled={savingPass} className="btn-primary">
              {savingPass ? <><div className="spinner w-4 h-4" /> Changing…</> : <><Shield size={15} /> Change Password</>}
            </button>
          </div>
        </form>
      </div>

      {/* Account Info (read-only) */}
      <div className="card">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 rounded-xl bg-green-100 flex items-center justify-center">
            <Bell size={18} className="text-green-600" />
          </div>
          <h2 className="font-semibold text-gray-900">Account Info</h2>
        </div>
        <div className="space-y-3">
          <div className="flex justify-between items-center py-2 border-b border-gray-50">
            <span className="text-sm text-gray-500">Member since</span>
            <span className="text-sm font-medium text-gray-900">
              {user?.created_at ? new Date(user.created_at).toLocaleDateString('en-IN', { year: 'numeric', month: 'long' }) : '—'}
            </span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-gray-50">
            <span className="text-sm text-gray-500">Account type</span>
            <span className="badge-green">Free Plan</span>
          </div>
          <div className="flex justify-between items-center py-2">
            <span className="text-sm text-gray-500">AI Provider</span>
            <span className="text-sm font-medium text-gray-900">Google Gemini</span>
          </div>
        </div>
      </div>
    </div>
  )
}
