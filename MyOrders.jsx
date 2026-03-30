import { useState, useEffect } from 'react'
import { ref, onValue } from 'firebase/database'
import { onAuthStateChanged } from 'firebase/auth'
import { db, auth } from '../firebase/firebase'
import { useNavigate, Link } from 'react-router-dom'
import { Spinner } from '../components/Loader'
import {
  Package, CheckCircle, Clock, XCircle, Download,
  ExternalLink, BookOpen, LogIn
} from 'lucide-react'

const STATUS_CONFIG = {
  pending:  { icon: Clock,        label: 'Pending Review',  cls: 'text-amber-400  bg-amber-400/10  border-amber-400/20'  },
  approved: { icon: CheckCircle,  label: 'Approved',        cls: 'text-teal-400   bg-teal-400/10   border-teal-400/20'   },
  rejected: { icon: XCircle,      label: 'Rejected',        cls: 'text-red-400    bg-red-400/10    border-red-400/20'    },
}

function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.pending
  const Icon = cfg.icon
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${cfg.cls}`}>
      <Icon className="w-3.5 h-3.5" />
      {cfg.label}
    </span>
  )
}

export default function MyOrders() {
  const [user, setUser]     = useState(undefined)
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, u => setUser(u))
    return unsub
  }, [])

  useEffect(() => {
    if (user === undefined) return
    if (!user) { setLoading(false); return }

    const r = ref(db, 'orders')
    const unsub = onValue(r, snap => {
      const data = snap.val()
      if (data) {
        const all = Object.entries(data)
          .map(([id, v]) => ({ id, ...v }))
          .filter(o => o.userEmail?.toLowerCase() === user.email?.toLowerCase())
          .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
        setOrders(all)
      } else {
        setOrders([])
      }
      setLoading(false)
    })
    return unsub
  }, [user])

  if (user === undefined || loading) return (
    <div className="min-h-screen bg-[#0b0f19] flex items-center justify-center">
      <Spinner size={32} />
    </div>
  )

  if (!user) return (
    <div className="min-h-screen bg-[#0b0f19] flex items-center justify-center px-4 relative">
      <div aria-hidden className="bokeh-layer">
        <div className="bokeh-dot" style={{left:'10%',top:'30%',width:200,height:200,background:'radial-gradient(circle,rgba(20,184,166,.1) 0%,transparent 70%)',filter:'blur(70px)','--dur':'10s','--delay':'0s'}} />
      </div>
      <div className="relative z-10 glass rounded-2xl p-10 text-center max-w-sm w-full">
        <LogIn className="w-12 h-12 text-teal-500/40 mx-auto mb-4" />
        <h2 className="font-black text-xl text-white mb-2">Sign In Required</h2>
        <p className="text-gray-500 text-sm mb-6">You need to sign in to view your orders and access your courses.</p>
        <Link to="/login" className="btn-primary w-full py-3 justify-center">
          <LogIn className="w-4 h-4" /> Sign In
        </Link>
        <Link to="/courses" className="btn-ghost w-full py-3 mt-2 justify-center text-gray-500 hover:text-gray-200">
          Browse Courses
        </Link>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-[#0b0f19] relative">
      <div aria-hidden className="bokeh-layer">
        <div className="bokeh-dot" style={{left:'5%',top:'20%',width:220,height:220,background:'radial-gradient(circle,rgba(20,184,166,.1) 0%,transparent 70%)',filter:'blur(70px)','--dur':'12s','--delay':'0s'}} />
        <div className="bokeh-dot" style={{right:'5%',bottom:'20%',width:200,height:200,background:'radial-gradient(circle,rgba(20,184,166,.07) 0%,transparent 70%)',filter:'blur(65px)','--dur':'10s','--delay':'4s'}} />
        <div style={{position:'absolute',inset:0,backgroundImage:'linear-gradient(rgba(20,184,166,.025) 1px,transparent 1px),linear-gradient(90deg,rgba(20,184,166,.025) 1px,transparent 1px)',backgroundSize:'56px 56px'}} />
      </div>

      <div className="relative z-10 pt-28 pb-16 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <p className="section-tag mb-2">Your Account</p>
            <h1 className="text-3xl font-black text-white tracking-tight">My Orders</h1>
            <p className="text-gray-500 text-sm mt-1.5">{user.email}</p>
          </div>

          {orders.length === 0 ? (
            <div className="glass rounded-2xl py-20 text-center">
              <Package className="w-14 h-14 text-gray-700 mx-auto mb-4" />
              <h3 className="font-bold text-gray-400 text-lg mb-2">No Orders Yet</h3>
              <p className="text-gray-600 text-sm mb-6 max-w-xs mx-auto">You have not enrolled in any courses yet. Browse our catalog and start learning.</p>
              <Link to="/courses" className="btn-primary py-2.5 px-6">
                <BookOpen className="w-4 h-4" /> Browse Courses
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map(order => (
                <div key={order.id} className="glass rounded-2xl overflow-hidden hover:border-teal-500/20 transition-all duration-300">
                  <div className="p-5 sm:p-6">
                    <div className="flex items-start justify-between gap-4 flex-wrap">
                      <div className="flex items-start gap-4 min-w-0">
                        <div className="w-10 h-10 bg-teal-500/10 rounded-xl border border-teal-500/20 flex items-center justify-center flex-shrink-0">
                          <BookOpen className="w-5 h-5 text-teal-400" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-bold text-gray-100 text-base truncate">{order.courseTitle}</h3>
                          <p className="text-gray-600 text-xs mt-0.5">
                            Order ID: <span className="font-mono text-gray-500">{order.id.slice(-8).toUpperCase()}</span>
                          </p>
                          {order.createdAt && (
                            <p className="text-gray-600 text-xs mt-0.5">
                              {new Date(order.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                            </p>
                          )}
                        </div>
                      </div>
                      <StatusBadge status={order.status} />
                    </div>

                    {/* Screenshot link */}
                    {order.paymentScreenshot && (
                      <div className="mt-4 flex items-center gap-2">
                        <span className="text-xs text-gray-600">Screenshot:</span>
                        <a href={order.paymentScreenshot} target="_blank" rel="noopener noreferrer"
                          className="text-xs text-teal-400 hover:text-teal-300 flex items-center gap-1 transition-colors">
                          View proof <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    )}

                    {/* Status messages */}
                    {order.status === 'pending' && (
                      <div className="mt-4 flex items-start gap-3 bg-amber-500/8 border border-amber-500/15 rounded-xl p-4">
                        <Clock className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="text-amber-300 text-sm font-semibold">Awaiting Admin Approval</p>
                          <p className="text-amber-300/60 text-xs mt-0.5">Your payment is being verified. Course access will be unlocked within 24 hours.</p>
                        </div>
                      </div>
                    )}

                    {order.status === 'rejected' && (
                      <div className="mt-4 flex items-start gap-3 bg-red-500/8 border border-red-500/15 rounded-xl p-4">
                        <XCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="text-red-400 text-sm font-semibold">Order Rejected</p>
                          <p className="text-red-400/60 text-xs mt-0.5">Payment could not be verified. Please contact support or place a new order.</p>
                        </div>
                      </div>
                    )}

                    {order.status === 'approved' && (
                      <div className="mt-4 space-y-3">
                        <div className="flex items-start gap-3 bg-teal-500/8 border border-teal-500/15 rounded-xl p-4">
                          <CheckCircle className="w-4 h-4 text-teal-400 flex-shrink-0 mt-0.5" />
                          <div>
                            <p className="text-teal-300 text-sm font-semibold">Payment Approved — Course Unlocked!</p>
                            <p className="text-teal-300/60 text-xs mt-0.5">Your course is ready. Click the button below to download.</p>
                          </div>
                        </div>
                        {order.downloadLink ? (
                          <a
                            href={order.downloadLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-primary py-3 px-5 text-sm gap-2 inline-flex"
                          >
                            <Download className="w-4 h-4" /> Download Course
                          </a>
                        ) : (
                          <p className="text-xs text-gray-600">Download link will be provided by admin.</p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-8 text-center">
            <Link to="/courses" className="btn-ghost text-sm text-gray-500 hover:text-gray-200">
              <BookOpen className="w-4 h-4" /> Browse More Courses
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
