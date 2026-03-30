import { useState, useEffect } from 'react'
import { ref, onValue, update } from 'firebase/database'
import { db } from '../firebase/firebase'
import { sendApprovalEmail } from '../utils/email'
import AdminLayout from '../components/AdminLayout'
import { Spinner } from '../components/Loader'
import toast from 'react-hot-toast'
import {
  CheckCircle, XCircle, Clock, ExternalLink, Search,
  SlidersHorizontal, X, RefreshCw, Package
} from 'lucide-react'

const STATUS_CONFIG = {
  pending:  { icon: Clock,       label: 'Pending',  cls: 'text-amber-400 bg-amber-400/10 border-amber-400/20'  },
  approved: { icon: CheckCircle, label: 'Approved', cls: 'text-teal-400  bg-teal-400/10  border-teal-400/20'   },
  rejected: { icon: XCircle,     label: 'Rejected', cls: 'text-red-400   bg-red-400/10   border-red-400/20'    },
}

function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.pending
  const Icon = cfg.icon
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${cfg.cls}`}>
      <Icon className="w-3.5 h-3.5 flex-shrink-0" />
      {cfg.label}
    </span>
  )
}

function OrderRow({ order, onApprove, onReject, actionLoading }) {
  const busy = actionLoading === order.id
  return (
    <tr className="hover:bg-gray-800/20 transition-colors">
      <td className="tbl-cell">
        <div className="font-medium text-gray-200 text-sm">{order.userName}</div>
        <div className="text-gray-600 text-xs mt-0.5">{order.userEmail}</div>
      </td>
      <td className="tbl-cell">
        <div className="text-gray-300 text-sm font-medium max-w-[180px] truncate">{order.courseTitle}</div>
        <div className="text-gray-600 text-xs font-mono mt-0.5">{order.courseId?.slice(-6).toUpperCase()}</div>
      </td>
      <td className="tbl-cell text-xs whitespace-nowrap text-gray-500">
        {order.createdAt ? new Date(order.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
      </td>
      <td className="tbl-cell">
        {order.paymentScreenshot ? (
          <a href={order.paymentScreenshot} target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs text-teal-400 hover:text-teal-300 font-medium transition-colors">
            View <ExternalLink className="w-3 h-3" />
          </a>
        ) : <span className="text-gray-700 text-xs">—</span>}
      </td>
      <td className="tbl-cell"><StatusBadge status={order.status} /></td>
      <td className="tbl-cell">
        {order.status === 'pending' ? (
          <div className="flex items-center gap-2">
            <button
              onClick={() => onApprove(order)}
              disabled={!!actionLoading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-teal-500/10 border border-teal-500/20 text-teal-400 hover:bg-teal-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {busy ? <Spinner size={13} /> : <CheckCircle className="w-3.5 h-3.5" />}
              Approve
            </button>
            <button
              onClick={() => onReject(order)}
              disabled={!!actionLoading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              <XCircle className="w-3.5 h-3.5" /> Reject
            </button>
          </div>
        ) : (
          <span className="text-gray-700 text-xs">No action</span>
        )}
      </td>
    </tr>
  )
}

export default function Orders() {
  const [orders, setOrders]   = useState([])
  const [courses, setCourses] = useState({})
  const [loading, setLoading] = useState(true)
  const [filter, setFilter]   = useState('all')
  const [query, setQuery]     = useState('')
  const [actionLoading, setActionLoading] = useState(null)

  useEffect(() => {
    let loaded = 0
    const done = () => { loaded++; if (loaded >= 2) setLoading(false) }

    const u1 = onValue(ref(db, 'orders'), snap => {
      const data = snap.val()
      setOrders(data
        ? Object.entries(data).map(([id,v]) => ({id,...v})).sort((a,b)=>(b.createdAt||0)-(a.createdAt||0))
        : []
      )
      done()
    })
    const u2 = onValue(ref(db, 'courses'), snap => {
      const data = snap.val()
      setCourses(data || {})
      done()
    })
    return () => { u1(); u2() }
  }, [])

  const approveOrder = async (order) => {
    setActionLoading(order.id)
    try {
      const course = courses[order.courseId] || {}
      const downloadLink = course.downloadLink || ''

      const updates = {}
      updates[`orders/${order.id}/status`]       = 'approved'
      updates[`orders/${order.id}/approvedAt`]   = Date.now()
      updates[`orders/${order.id}/downloadLink`] = downloadLink
      updates[`userCourses/${order.userEmail.replace(/\./g,'_')}/${order.courseId}`] = {
        courseTitle:  order.courseTitle,
        downloadLink,
        approvedAt:   Date.now(),
      }
      await update(ref(db), updates)

      // Send email
      const emailRes = await sendApprovalEmail({
        toEmail:      order.userEmail,
        toName:       order.userName,
        courseTitle:  order.courseTitle,
        downloadLink,
      })
      if (emailRes.success) {
        toast.success(`Order approved! Email sent to ${order.userEmail}`)
      } else {
        toast.success('Order approved! (Email not configured — see utils/email.js)')
      }
    } catch (err) {
      toast.error('Approval failed. Please try again.')
      console.error(err)
    } finally {
      setActionLoading(null)
    }
  }

  const rejectOrder = async (order) => {
    setActionLoading(order.id)
    try {
      await update(ref(db, `orders/${order.id}`), { status: 'rejected', rejectedAt: Date.now() })
      toast.error(`Order rejected for ${order.userName}`)
    } catch {
      toast.error('Action failed. Please try again.')
    } finally {
      setActionLoading(null)
    }
  }

  const pending  = orders.filter(o => o.status === 'pending').length
  const approved = orders.filter(o => o.status === 'approved').length
  const rejected = orders.filter(o => o.status === 'rejected').length

  const filtered = orders.filter(o => {
    const matchFilter = filter === 'all' || o.status === filter
    const matchQ = !query ||
      o.userName?.toLowerCase().includes(query.toLowerCase()) ||
      o.userEmail?.toLowerCase().includes(query.toLowerCase()) ||
      o.courseTitle?.toLowerCase().includes(query.toLowerCase())
    return matchFilter && matchQ
  })

  const FILTER_TABS = [
    { key: 'all',      label: 'All',      count: orders.length },
    { key: 'pending',  label: 'Pending',  count: pending       },
    { key: 'approved', label: 'Approved', count: approved      },
    { key: 'rejected', label: 'Rejected', count: rejected      },
  ]

  return (
    <AdminLayout
      title="Orders"
      subtitle={`${orders.length} total order${orders.length !== 1 ? 's' : ''}`}
    >
      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-7">
        {[
          { label: 'Total',    val: orders.length, cls: 'text-gray-300'  },
          { label: 'Pending',  val: pending,        cls: 'text-amber-400' },
          { label: 'Approved', val: approved,       cls: 'text-teal-400'  },
          { label: 'Rejected', val: rejected,       cls: 'text-red-400'   },
        ].map(({ label, val, cls }) => (
          <div key={label} className="glass rounded-xl p-4">
            <div className={`text-2xl font-black ${cls}`}>{val}</div>
            <div className="text-xs text-gray-600 mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 mb-5 flex-wrap">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
          <input value={query} onChange={e => setQuery(e.target.value)} className="field pl-10 w-56" placeholder="Search student or course..." />
          {query && <button onClick={() => setQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 cursor-pointer"><X className="w-4 h-4" /></button>}
        </div>
        <div className="flex items-center gap-1.5 bg-gray-900/60 border border-gray-700/50 rounded-xl p-1">
          {FILTER_TABS.map(({ key, label, count }) => (
            <button key={key} onClick={() => setFilter(key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${filter === key ? 'bg-teal-500/15 text-teal-300 border border-teal-500/20' : 'text-gray-500 hover:text-gray-200'}`}>
              {label}
              <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-black ${filter === key ? 'bg-teal-500/20 text-teal-300' : 'bg-gray-800/60 text-gray-600'}`}>
                {count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="glass rounded-2xl py-16 flex justify-center"><Spinner size={28} /></div>
      ) : filtered.length === 0 ? (
        <div className="glass rounded-2xl py-20 text-center">
          <Package className="w-12 h-12 text-gray-700 mx-auto mb-4" />
          <p className="text-gray-500 text-sm">{orders.length === 0 ? 'No orders received yet' : 'No orders match filters'}</p>
        </div>
      ) : (
        <div className="glass rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-700/30">
                  <th className="tbl-head">Student</th>
                  <th className="tbl-head">Course</th>
                  <th className="tbl-head">Date</th>
                  <th className="tbl-head">Screenshot</th>
                  <th className="tbl-head">Status</th>
                  <th className="tbl-head">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(o => (
                  <OrderRow
                    key={o.id}
                    order={o}
                    onApprove={approveOrder}
                    onReject={rejectOrder}
                    actionLoading={actionLoading}
                  />
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-6 py-3 border-t border-gray-700/30 text-xs text-gray-600">
            Showing {filtered.length} of {orders.length} orders
          </div>
        </div>
      )}
    </AdminLayout>
  )
}
