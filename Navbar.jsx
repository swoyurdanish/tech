import { useState, useEffect } from 'react'
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { auth } from '../firebase/firebase'
import { GraduationCap, Menu, X, LogOut, LayoutDashboard, BookOpen, Package } from 'lucide-react'
import toast from 'react-hot-toast'

const ADMIN_EMAIL = 'ffd806001@gmail.com'

export default function Navbar() {
  const [open, setOpen]     = useState(false)
  const [user, setUser]     = useState(undefined)
  const [scrolled, setScrolled] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => { const u = onAuthStateChanged(auth, setUser); return u }, [])
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 24)
    window.addEventListener('scroll', fn, { passive: true })
    return () => window.removeEventListener('scroll', fn)
  }, [])
  useEffect(() => setOpen(false), [location.pathname])

  const logout = async () => {
    await signOut(auth)
    toast.success('Logged out successfully')
    navigate('/')
  }

  const isAdmin = user?.email === ADMIN_EMAIL

  const navLinks = [
    { to: '/', label: 'Home', end: true },
    { to: '/courses', label: 'Courses', end: false },
    ...(user ? [{ to: '/my-orders', label: 'My Orders', end: false }] : []),
    ...(isAdmin ? [{ to: '/admin', label: 'Admin', end: false }] : []),
  ]

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      scrolled
        ? 'bg-[#0b0f19]/95 backdrop-blur-xl border-b border-gray-800/50 shadow-2xl shadow-black/30'
        : 'bg-transparent'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group select-none flex-shrink-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center shadow-lg shadow-teal-500/30 group-hover:shadow-teal-500/50 transition-all duration-200">
              <GraduationCap className="w-5 h-5 text-gray-900" />
            </div>
            <div className="hidden sm:block">
              <div className="font-black text-white text-[17px] leading-none tracking-tight">TechElite</div>
              <div className="text-teal-400 text-[9px] font-extrabold tracking-[4px] leading-none mt-0.5">ACADEMY</div>
            </div>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map(({ to, label, end }) => (
              <NavLink key={to} to={to} end={end} className={({ isActive }) =>
                `px-3.5 py-2 rounded-lg text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? 'text-teal-400 bg-teal-500/10'
                    : 'text-gray-400 hover:text-gray-100 hover:bg-gray-800/50'
                }`
              }>
                {label}
              </NavLink>
            ))}
          </nav>

          {/* Desktop actions */}
          <div className="hidden md:flex items-center gap-2">
            {user === undefined ? null : user ? (
              <>
                <span className="text-xs text-gray-600 mr-1 max-w-[140px] truncate">{user.email}</span>
                <button onClick={logout} className="flex items-center gap-1.5 px-3 py-2 text-sm text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-all duration-150 cursor-pointer font-medium">
                  <LogOut className="w-4 h-4" /> Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn-outline py-2 px-4 text-sm">Sign In</Link>
                <Link to="/courses" className="btn-primary py-2 px-4 text-sm">
                  <BookOpen className="w-4 h-4" /> Explore
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <button onClick={() => setOpen(p => !p)} className="md:hidden p-2 text-gray-400 hover:text-white rounded-xl hover:bg-gray-800/60 transition-colors cursor-pointer">
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden bg-[#0b0f19]/98 backdrop-blur-xl border-t border-gray-800/40 px-4 pt-2 pb-5">
          <div className="space-y-0.5">
            {navLinks.map(({ to, label }) => (
              <Link key={to} to={to} className="flex items-center px-3 py-3 text-sm font-medium text-gray-300 hover:text-teal-400 hover:bg-gray-800/50 rounded-xl transition-all">
                {label}
              </Link>
            ))}
          </div>
          <div className="mt-3 pt-3 border-t border-gray-800/50">
            {user ? (
              <button onClick={logout} className="w-full flex items-center justify-center gap-2 px-3 py-3 text-sm font-semibold text-red-400 hover:bg-red-500/10 rounded-xl transition-all cursor-pointer">
                <LogOut className="w-4 h-4" /> Logout
              </button>
            ) : (
              <Link to="/login" className="btn-primary w-full py-3 justify-center">
                <LayoutDashboard className="w-4 h-4" /> Admin Login
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
