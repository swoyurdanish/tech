import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ref, onValue } from 'firebase/database'
import { db } from '../firebase/firebase'
import AdminLayout from '../components/AdminLayout'
import { BookOpen, ShoppingBag, Clock, CheckCircle, TrendingUp, PlusCircle, ArrowRight } from 'lucide-react'

function StatCard({ icon: Icon, label, value, sub, color = 'teal', to }) {
  const palette = {
    teal:   'from-teal-500/10 to-teal-500/5 border-teal-500/20 text-teal-400',
    amber:  'from-amber-500/10 to-amber-500/5 border-amber-500/20 text-amber-400',
    violet: 'from-violet-500/10 to-violet-500/5 border-violet-500/20 text-violet-400',
    green:  'from-green-500/10 to-green-500/5 border-green-500/20 text-green-400',
  }
  const cls = palette[color] || palette.teal
  const inner = (
    <div className={`glass rounded-2xl p-5 bg-gradient-to-br ${cls.split(' ').slice(0,2).join(' ')} border ${cls.split(' ')[2]} hover:border-opacity-50 transition-all duration-200 h-full`}>
      <div className={`inline-flex items-center justify-center w-10 h-10 rounded-xl bg-gray-900/60 border ${cls.split(' ')[2]} mb-3`}>
        <Icon className={`w-5 h-5 ${cls.split(' ')[3]}`} />
      </div>
      <div className="text-3xl font-black text-white mb-0.5">{value}</div>
      <div className="text-sm font-semibold text-gray-300">{label}</div>
      {sub && <div className="text-xs text-gray-600 mt-1">{sub}</div>}
    </div>
  )
  return to ? <Link to={to} className="block">{inner}</Link> : <div>{inner}</div>
}

export default function AdminDashboard() {
  const [counts, setCounts] = useState({ courses: 0, total: 0, pending: 0, approved: 0 })
  const [recentOrders, setRecentOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let loaded = 0
    const done = () => { loaded++; if (loaded >= 2) setLoading(false) }

    const cRef = ref(db, 'courses')
    const oRef = ref(db, 'orders')

    const u1 = onValue(cRef, snap => {
      setCounts(p => ({ ...p, courses: snap.val() ? Object.keys(snap.val()).length : 0 }))
      done()
    })
    const u2 = onValue(oRef, snap => {
      const data = snap.val()
      if (data) {
        const arr = Object.entries(data).map(([id, v]) => ({ id, ...v }))
        const pending  = arr.filter(o => o.status === 'pending').length
        const approved = arr.filter(o => o.status === 'approved').length
        setCounts(p => ({ ...p, total: arr.length, pending, approved }))
        setRecentOrders(arr.sort((a,b) => (b.createdAt||0)-(a.createdAt||0)).slice(0, 6))
      } else {
        setCounts(p => ({ ...p, total: 0, pending: 0, approved: 0 }))
        setRecentOrders([])
      }
      done()
    })
    return () => { u1(); u2() }
  }, [])

  const STATUS_MAP = { pending: 'text-amber-400 bg-amber-400/10', approved: 'text-teal-400 bg-teal-400/10', rejected: 'text-red-400 bg-red-400/10' }

  return (
    <AdminLayout title="Dashboard" subtitle="Welcome back, Admin">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon={BookOpen}     label="Total Courses"    value={counts.courses}  color="teal"   to="/admin/courses" />
        <StatCard icon={ShoppingBag}  label="Total Orders"     value={counts.total}    color="violet" to="/admin/orders"  />
        <StatCard icon={Clock}        label="Pending"          value={counts.pending}  color="amber"  to="/admin/orders"  sub="Awaiting review" />
        <StatCard icon={CheckCircle}  label="Approved"         value={counts.approved} color="green"                      sub="Courses unlocked" />
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
        <Link to="/admin/add-course" className="glass rounded-2xl p-5 flex items-center gap-4 hover:border-teal-500/30 transition-all duration-200 group">
          <div className="w-11 h-11 bg-teal-500/10 border border-teal-500/20 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:bg-teal-500/20 transition-colors">
            <PlusCircle className="w-5 h-5 text-teal-400" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-bold text-gray-100 text-sm">Add New Course</div>
            <div className="text-gray-600 text-xs mt-0.5">Publish a new course to the platform</div>
          </div>
          <ArrowRight className="w-4 h-4 text-gray-600 group-hover:text-teal-400 group-hover:translate-x-0.5 transition-all" />
        </Link>
        <Link to="/admin/orders" className="glass rounded-2xl p-5 flex items-center gap-4 hover:border-amber-500/20 transition-all duration-200 group">
          <div className="w-11 h-11 bg-amber-500/10 border border-amber-500/20 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:bg-amber-500/20 transition-colors">
            <TrendingUp className="w-5 h-5 text-amber-400" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-bold text-gray-100 text-sm">Review Orders</div>
            <div className="text-gray-600 text-xs mt-0.5">
              {counts.pending > 0 ? <span className="text-amber-400">{counts.pending} order{counts.pending !== 1 ? 's' : ''} awaiting approval</span> : 'No pending orders'}
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-gray-600 group-hover:text-amber-400 group-hover:translate-x-0.5 transition-all" />
        </Link>
      </div>

      {/* Recent orders table */}
      <div className="glass rounded-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-700/40">
          <h2 className="font-bold text-gray-100">Recent Orders</h2>
          <Link to="/admin/orders" className="text-xs text-teal-400 hover:text-teal-300 font-medium flex items-center gap-1">
            View all <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        {loading ? (
          <div className="py-12 flex justify-center"><div className="w-6 h-6 rounded-full border-2 border-teal-500/20 border-t-teal-500 animate-spin" /></div>
        ) : recentOrders.length === 0 ? (
          <div className="py-14 text-center text-gray-600">
            <ShoppingBag className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p className="text-sm">No orders yet</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-700/30">
                  <th className="tbl-head">Student</th>
                  <th className="tbl-head">Course</th>
                  <th className="tbl-head">Date</th>
                  <th className="tbl-head">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map(o => (
                  <tr key={o.id} className="hover:bg-gray-800/20 transition-colors">
                    <td className="tbl-cell">
                      <div className="font-medium text-gray-200 text-sm">{o.userName}</div>
                      <div className="text-gray-600 text-xs">{o.userEmail}</div>
                    </td>
                    <td className="tbl-cell text-gray-400 max-w-[180px] truncate">{o.courseTitle}</td>
                    <td className="tbl-cell text-gray-600 text-xs whitespace-nowrap">
                      {o.createdAt ? new Date(o.createdAt).toLocaleDateString('en-IN',{day:'2-digit',month:'short'}) : '—'}
                    </td>
                    <td className="tbl-cell">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${STATUS_MAP[o.status] || STATUS_MAP.pending}`}>
                        {o.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  )
}
