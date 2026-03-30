import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { signInWithEmailAndPassword } from 'firebase/auth'
import { auth } from '../firebase/firebase'
import { GraduationCap, Mail, Lock, Eye, EyeOff, AlertCircle, ShieldCheck } from 'lucide-react'
import toast from 'react-hot-toast'
import { Spinner } from '../components/Loader'

const ADMIN_EMAIL = 'ffd806001@gmail.com'

const AUTH_ERRORS = {
  'auth/wrong-password': 'Incorrect password. Please try again.',
  'auth/user-not-found': 'No admin account found.',
  'auth/too-many-requests': 'Too many failed attempts. Try again later.',
  'auth/invalid-credential': 'Invalid credentials.',
  'auth/invalid-email': 'Invalid email address.',
}

export default function Login() {
  const [form, setForm]       = useState({ email: '', password: '' })
  const [showPw, setShowPw]   = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')
  const navigate = useNavigate()

  const update = k => e => { setForm(p => ({ ...p, [k]: e.target.value })); setError('') }

  const submit = async e => {
    e.preventDefault()
    setError('')
    if (!form.email || !form.password) { setError('Please fill in all fields.'); return }
    if (form.email.trim() !== ADMIN_EMAIL) { setError('Access denied. Admin credentials required.'); return }
    setLoading(true)
    try {
      await signInWithEmailAndPassword(auth, form.email.trim(), form.password)
      toast.success('Welcome back, Admin!')
      navigate('/admin')
    } catch (err) {
      setError(AUTH_ERRORS[err.code] || 'Authentication failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#0b0f19] flex items-center justify-center px-4 relative overflow-hidden">
      {/* Bokeh background */}
      <div aria-hidden className="bokeh-layer">
        <div className="bokeh-dot" style={{left:'12%',top:'20%',width:180,height:180,background:'radial-gradient(circle,rgba(20,184,166,.18) 0%,transparent 70%)',filter:'blur(60px)','--dur':'11s','--delay':'0s'}} />
        <div className="bokeh-dot" style={{right:'10%',bottom:'25%',width:220,height:220,background:'radial-gradient(circle,rgba(59,130,246,.12) 0%,transparent 70%)',filter:'blur(80px)','--dur':'14s','--delay':'3s'}} />
        <div style={{position:'absolute',inset:0,backgroundImage:'linear-gradient(rgba(20,184,166,.03) 1px,transparent 1px),linear-gradient(90deg,rgba(20,184,166,.03) 1px,transparent 1px)',backgroundSize:'56px 56px'}} />
      </div>

      <div className="relative w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-teal-400 to-teal-600 rounded-2xl shadow-xl shadow-teal-500/30 mb-4">
            <GraduationCap className="w-8 h-8 text-gray-900" />
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight">Admin Login</h1>
          <p className="text-gray-500 text-sm mt-1">TechElite Academy &mdash; Restricted Access</p>
        </div>

        {/* Card */}
        <div className="glass rounded-2xl p-7 shadow-2xl shadow-black/40" style={{boxShadow:'0 0 0 1px rgba(20,184,166,.12), 0 25px 60px rgba(0,0,0,.5)'}}>
          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 flex items-start gap-3">
              <AlertCircle className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />
              <p className="text-sm text-red-400 leading-snug">{error}</p>
            </div>
          )}

          <form onSubmit={submit} className="space-y-4" noValidate>
            <div>
              <label className="label">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
                <input
                  type="email"
                  value={form.email}
                  onChange={update('email')}
                  className="field pl-10"
                  placeholder="admin@techelite.academy"
                  autoComplete="email"
                />
              </div>
            </div>

            <div>
              <label className="label">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
                <input
                  type={showPw ? 'text' : 'password'}
                  value={form.password}
                  onChange={update('password')}
                  className="field pl-10 pr-11"
                  placeholder="Enter your password"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPw(p => !p)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
                >
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3.5 text-sm mt-2"
            >
              {loading ? <><Spinner size={16} /> Authenticating...</> : 'Login to Admin Panel'}
            </button>
          </form>

          <div className="mt-5 flex items-center justify-center gap-2 text-xs text-gray-600">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Restricted to authorized administrators only</span>
          </div>
        </div>

        <div className="text-center mt-5">
          <Link to="/" className="text-sm text-gray-600 hover:text-teal-400 transition-colors">
            Back to website
          </Link>
        </div>
      </div>
    </div>
  )
}
