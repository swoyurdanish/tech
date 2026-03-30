import { Link, useLocation, useNavigate } from 'react-router-dom'
import { signOut } from 'firebase/auth'
import { auth } from '../firebase/firebase'
import toast from 'react-hot-toast'
import { GraduationCap, LayoutDashboard, PlusCircle, BookOpen, ShoppingBag, LogOut, ChevronRight } from 'lucide-react'

const NAV = [
  { to: '/admin',            icon: LayoutDashboard, label: 'Dashboard',   exact: true  },
  { to: '/admin/add-course', icon: PlusCircle,      label: 'Add Course',  exact: false },
  { to: '/admin/courses',    icon: BookOpen,        label: 'All Courses', exact: false },
  { to: '/admin/orders',     icon: ShoppingBag,     label: 'Orders',      exact: false },
]

export default function AdminLayout({ children, title, subtitle }) {
  const { pathname } = useLocation()
  const navigate = useNavigate()

  const logout = async () => {
    await signOut(auth)
    toast.success('Logged out')
    navigate('/')
  }

  return (
    <div style={{ minHeight: '100vh', background: '#0b0f19', display: 'flex' }}>

      {/* Sidebar — fixed, desktop only */}
      <aside style={{
        width: 230, flexShrink: 0,
        position: 'fixed', top: 0, left: 0, bottom: 0, zIndex: 40,
        background: 'rgba(15,23,42,.85)', backdropFilter: 'blur(20px)',
        borderRight: '1px solid rgba(255,255,255,.06)',
        display: 'none', flexDirection: 'column',
      }} className="md-sidebar">
        <style>{`@media(min-width:768px){.md-sidebar{display:flex!important}}`}</style>

        {/* Logo */}
        <div style={{ padding: '20px 16px', borderBottom: '1px solid rgba(255,255,255,.06)' }}>
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
            <div style={{ width: 32, height: 32, borderRadius: 10, background: 'linear-gradient(135deg,#2dd4bf,#0d9488)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <GraduationCap style={{ width: 16, height: 16, color: '#0b0f19' }} />
            </div>
            <div>
              <div style={{ fontWeight: 900, color: '#fff', fontSize: 14, lineHeight: 1 }}>TechElite</div>
              <div style={{ color: '#2dd4bf', fontSize: 8, fontWeight: 800, letterSpacing: 3, marginTop: 3 }}>ADMIN</div>
            </div>
          </Link>
        </div>

        {/* Nav links */}
        <nav style={{ flex: 1, padding: 10, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 2 }}>
          {NAV.map(({ to, icon: Icon, label, exact }) => {
            const active = exact ? pathname === to : pathname.startsWith(to)
            return (
              <Link key={to} to={to} className={`sb-link ${active ? 'on' : ''}`}>
                <Icon style={{ width: 16, height: 16, flexShrink: 0 }} />
                <span style={{ flex: 1 }}>{label}</span>
                {active && <ChevronRight style={{ width: 14, height: 14, opacity: .4 }} />}
              </Link>
            )
          })}
        </nav>

        {/* Logout */}
        <div style={{ padding: 10, borderTop: '1px solid rgba(255,255,255,.05)' }}>
          <button onClick={logout} className="sb-link" style={{ width: '100%', background: 'none', border: 'none', color: '#6b7280', cursor: 'pointer' }}
            onMouseEnter={e => { e.currentTarget.style.color='#f87171'; e.currentTarget.style.background='rgba(239,68,68,.06)' }}
            onMouseLeave={e => { e.currentTarget.style.color='#6b7280'; e.currentTarget.style.background='transparent' }}>
            <LogOut style={{ width: 16, height: 16, flexShrink: 0 }} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main wrapper — offset by sidebar on desktop */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }} className="admin-main-wrap">
        <style>{`@media(min-width:768px){.admin-main-wrap{margin-left:230px}}`}</style>

        {/* Top header */}
        <header style={{ position: 'sticky', top: 0, zIndex: 30, background: 'rgba(11,15,25,.92)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(255,255,255,.05)', padding: '14px 20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              {title    && <h1 style={{ fontWeight: 900, color: '#fff', fontSize: 18, letterSpacing: -.3, lineHeight: 1 }}>{title}</h1>}
              {subtitle && <p style={{ color: '#4b5563', fontSize: 12, marginTop: 3 }}>{subtitle}</p>}
            </div>
            {/* Mobile icon nav */}
            <div style={{ display: 'flex', gap: 4 }} className="admin-mobile-nav">
              <style>{`@media(min-width:768px){.admin-mobile-nav{display:none!important}}`}</style>
              {NAV.map(({ to, icon: Icon, exact }) => {
                const active = exact ? pathname === to : pathname.startsWith(to)
                return (
                  <Link key={to} to={to} style={{ padding: 7, borderRadius: 10, color: active ? '#2dd4bf' : '#6b7280', background: active ? 'rgba(45,212,191,.1)' : 'transparent', display: 'flex' }}>
                    <Icon style={{ width: 16, height: 16 }} />
                  </Link>
                )
              })}
              <button onClick={logout} style={{ padding: 7, borderRadius: 10, color: '#6b7280', background: 'transparent', border: 'none', cursor: 'pointer', display: 'flex' }}>
                <LogOut style={{ width: 16, height: 16 }} />
              </button>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main style={{ flex: 1, padding: '24px 20px' }}>
          {children}
        </main>
      </div>
    </div>
  )
}
