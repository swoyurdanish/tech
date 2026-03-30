import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ref, onValue, push, serverTimestamp } from 'firebase/database'
import { onAuthStateChanged } from 'firebase/auth'
import { db, auth } from '../firebase/firebase'
import Loader, { Spinner } from '../components/Loader'
import toast from 'react-hot-toast'
import {
  Clock, Users, Star, ArrowLeft, CheckCircle, Shield,
  Copy, ExternalLink, X, BookOpen, AlertCircle, User, Mail, ImageIcon
} from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'

const UPI_ID = '9031399291@fam'

function Field({ label, children }) {
  return (
    <div>
      <label className="label">{label}</label>
      {children}
    </div>
  )
}

export default function CourseDetails() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [course, setCourse]       = useState(null)
  const [loading, setLoading]     = useState(true)
  const [user, setUser]           = useState(undefined)
  const [showModal, setShowModal] = useState(false)
  const [step, setStep]           = useState(1) // 1=instructions, 2=submit form
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm]           = useState({ name: '', email: '', screenshotUrl: '' })
  const [errors, setErrors]       = useState({})

  useEffect(() => {
    const r = ref(db, `courses/${id}`)
    const unsub = onValue(r, snap => {
      setCourse(snap.val() ? { id, ...snap.val() } : null)
      setLoading(false)
    })
    return unsub
  }, [id])

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, u => {
      setUser(u)
      if (u) setForm(p => ({ ...p, email: u.email || '' }))
    })
    return unsub
  }, [])

  const copyUpi = () => {
    navigator.clipboard.writeText(UPI_ID).then(() => toast.success('UPI ID copied!'))
  }

  const update = k => e => {
    setForm(p => ({ ...p, [k]: e.target.value }))
    setErrors(p => ({ ...p, [k]: '' }))
  }

  const validate = () => {
    const e = {}
    if (!form.name.trim())         e.name = 'Name is required'
    if (!form.email.trim())        e.email = 'Email is required'
    if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email'
    if (!form.screenshotUrl.trim()) e.screenshotUrl = 'Screenshot URL is required'
    if (form.screenshotUrl.trim() && !/^https?:\/\/.+/.test(form.screenshotUrl))
      e.screenshotUrl = 'Must be a valid URL (https://...)'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const submitOrder = async e => {
    e.preventDefault()
    if (!validate()) return
    setSubmitting(true)
    try {
      await push(ref(db, 'orders'), {
        userName:          form.name.trim(),
        userEmail:         form.email.trim().toLowerCase(),
        courseId:          id,
        courseTitle:       course.title,
        paymentScreenshot: form.screenshotUrl.trim(),
        status:            'pending',
        createdAt:         serverTimestamp(),
      })
      toast.success('Order submitted! Admin will verify and approve within 24 hours.')
      setShowModal(false)
      setStep(1)
      setForm({ name: '', email: user?.email || '', screenshotUrl: '' })
    } catch (err) {
      toast.error('Submission failed. Please try again.')
      console.error(err)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <Loader text="Loading course..." />
  if (!course) return (
    <div className="min-h-screen bg-[#0b0f19] flex items-center justify-center px-4">
      <div className="text-center">
        <BookOpen className="w-14 h-14 text-gray-700 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-gray-300 mb-2">Course Not Found</h2>
        <p className="text-gray-600 mb-6 text-sm">This course may have been removed.</p>
        <button onClick={() => navigate('/courses')} className="btn-outline py-2.5 px-5 text-sm">
          Back to Courses
        </button>
      </div>
    </div>
  )

  const disc = course.originalPrice ? Math.round((1 - course.price / course.originalPrice) * 100) : null

  return (
    <div className="min-h-screen bg-[#0b0f19] relative">
      <div aria-hidden className="bokeh-layer">
        <div className="bokeh-dot" style={{left:'5%',top:'12%',width:220,height:220,background:'radial-gradient(circle,rgba(20,184,166,.1) 0%,transparent 70%)',filter:'blur(70px)','--dur':'12s','--delay':'0s'}} />
        <div className="bokeh-dot" style={{right:'5%',top:'40%',width:200,height:200,background:'radial-gradient(circle,rgba(20,184,166,.08) 0%,transparent 70%)',filter:'blur(65px)','--dur':'10s','--delay':'3s'}} />
      </div>

      <div className="relative z-10 pt-24 pb-16 px-4">
        <div className="max-w-7xl mx-auto">

          {/* Back */}
          <button onClick={() => navigate('/courses')} className="btn-ghost mb-6 -ml-1 text-gray-500 hover:text-gray-200 text-sm gap-1.5">
            <ArrowLeft className="w-4 h-4" /> Back to Courses
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

            {/* ── LEFT COLUMN ── */}
            <div className="lg:col-span-2 space-y-6">
              {/* Hero card */}
              <div className="glass rounded-2xl overflow-hidden">
                {course.image ? (
                  <div className="relative h-56 sm:h-72 overflow-hidden">
                    <img src={course.image} alt={course.title} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-gray-900/80 via-gray-900/30 to-transparent" />
                    {disc && (
                      <span className="absolute top-4 left-4 bg-teal-500 text-gray-900 text-xs font-black px-2.5 py-1 rounded-full">
                        {disc}% OFF
                      </span>
                    )}
                  </div>
                ) : (
                  <div className="h-48 bg-gray-900/80 flex items-center justify-center border-b border-gray-800/50">
                    <BookOpen className="w-16 h-16 text-teal-500/20" />
                  </div>
                )}
                <div className="p-6 sm:p-8">
                  {course.category && (
                    <span className="inline-block text-[10px] font-bold text-teal-400 bg-teal-500/10 border border-teal-500/20 px-2.5 py-1 rounded-full uppercase tracking-wider mb-3">
                      {course.category}
                    </span>
                  )}
                  <h1 className="text-2xl sm:text-3xl font-black text-white leading-snug mb-3">
                    {course.title}
                  </h1>
                  <p className="text-gray-400 leading-relaxed text-sm mb-5">{course.description}</p>

                  {/* Meta row */}
                  <div className="flex flex-wrap gap-5 text-sm text-gray-500 border-t border-gray-700/40 pt-5">
                    {course.instructor && (
                      <span className="flex items-center gap-1.5">
                        <User className="w-4 h-4 text-teal-500/60" />
                        <span>{course.instructor}</span>
                      </span>
                    )}
                    {course.duration && (
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-teal-500/60" />
                        <span>{course.duration}</span>
                      </span>
                    )}
                    {course.students != null && (
                      <span className="flex items-center gap-1.5">
                        <Users className="w-4 h-4 text-teal-500/60" />
                        <span>{Number(course.students).toLocaleString('en-IN')} students</span>
                      </span>
                    )}
                    {course.rating && (
                      <span className="flex items-center gap-1.5 text-yellow-400">
                        <Star className="w-4 h-4 fill-yellow-400" />
                        <span>{course.rating}</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* What you'll get */}
              {course.features && (
                <div className="glass rounded-2xl p-6 sm:p-8">
                  <h2 className="font-bold text-gray-100 text-lg mb-5">What You Will Get</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {(Array.isArray(course.features) ? course.features : course.features.split('\n').filter(Boolean)).map((f, i) => (
                      <div key={i} className="flex items-start gap-3">
                        <CheckCircle className="w-4 h-4 text-teal-400 mt-0.5 flex-shrink-0" />
                        <span className="text-gray-400 text-sm leading-snug">{f}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* ── RIGHT COLUMN — sticky price card ── */}
            <div className="lg:sticky lg:top-24 h-fit">
              <div className="glass rounded-2xl p-6 shadow-2xl" style={{boxShadow:'0 0 0 1px rgba(20,184,166,.15),0 25px 50px rgba(0,0,0,.4)'}}>
                <div className="absolute top-0 left-0 right-0 h-0.5 rounded-t-2xl bg-gradient-to-r from-transparent via-teal-500 to-transparent" />

                {/* Price */}
                <div className="mb-5">
                  <div className="flex items-baseline gap-3 mb-1">
                    <span className="text-3xl font-black text-teal-400">
                      &#8377;{Number(course.price).toLocaleString('en-IN')}
                    </span>
                    {course.originalPrice && (
                      <span className="text-base text-gray-600 line-through">
                        &#8377;{Number(course.originalPrice).toLocaleString('en-IN')}
                      </span>
                    )}
                  </div>
                  {disc && (
                    <span className="inline-block bg-teal-500/15 text-teal-300 text-xs font-bold px-2.5 py-0.5 rounded-full border border-teal-500/25">
                      {disc}% discount applied
                    </span>
                  )}
                </div>

                {/* Urgency note */}
                <div className="bg-amber-500/8 border border-amber-500/15 rounded-xl px-3.5 py-2.5 mb-5">
                  <p className="text-amber-300/80 text-xs font-medium">Limited seats — offer ends soon</p>
                </div>

                <button
                  onClick={() => setShowModal(true)}
                  className="btn-primary w-full py-3.5 text-base mb-4"
                >
                  Buy Now — Pay via UPI
                </button>

                <div className="flex items-center justify-center gap-2 text-xs text-gray-600 mb-5">
                  <Shield className="w-3.5 h-3.5" />
                  <span>Secure payment &bull; 7-day refund guarantee</span>
                </div>

                {/* Includes */}
                <div className="border-t border-gray-700/40 pt-5 space-y-2.5">
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">This course includes</p>
                  {[
                    course.duration && `${course.duration} of content`,
                    'Lifetime access',
                    'Certificate of completion',
                    'Downloadable resources',
                    'Course download link after approval',
                  ].filter(Boolean).map((f, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm text-gray-500">
                      <CheckCircle className="w-3.5 h-3.5 text-teal-500/60 flex-shrink-0" />
                      <span>{f}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── PAYMENT MODAL ── */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 py-8 bg-black/70 backdrop-blur-sm" onClick={e => { if (e.target === e.currentTarget && !submitting) setShowModal(false) }}>
          <div className="glass rounded-2xl w-full max-w-md shadow-2xl relative overflow-hidden max-h-[90vh] overflow-y-auto" style={{boxShadow:'0 0 0 1px rgba(20,184,166,.2),0 30px 60px rgba(0,0,0,.6)'}}>
            <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-teal-500 to-transparent" />

            {/* Modal header */}
            <div className="flex items-center justify-between p-5 border-b border-gray-700/40">
              <div>
                <h2 className="font-bold text-gray-100">
                  {step === 1 ? 'Complete Payment' : 'Submit Payment Proof'}
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">{course.title}</p>
              </div>
              {!submitting && (
                <button onClick={() => { setShowModal(false); setStep(1) }} className="p-1.5 text-gray-500 hover:text-gray-200 hover:bg-gray-800/60 rounded-lg transition-colors cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>

            {step === 1 ? (
              /* ── STEP 1: Payment Instructions ── */
              <div className="p-6 space-y-5">
                <div className="bg-teal-500/8 border border-teal-500/20 rounded-xl p-4 text-center">
                  <p className="text-teal-300 font-bold text-xl mb-0.5">
                    &#8377;{Number(course.price).toLocaleString('en-IN')}
                  </p>
                  <p className="text-gray-500 text-xs">Amount to pay</p>
                </div>

                {/* QR + UPI */}
                <div className="flex flex-col items-center gap-4">
                  <div className="bg-white rounded-2xl p-3 shadow-lg">
                    <QRCodeSVG value={`upi://pay?pa=${UPI_ID}&pn=TechElite%20Academy&am=${course.price}&cu=INR&tn=${encodeURIComponent(course.title)}`} size={160} bgColor="#ffffff" fgColor="#0f172a" />
                  </div>
                  <p className="text-xs text-gray-500">Scan QR code with any UPI app</p>
                </div>

                <div className="text-center text-gray-600 text-xs font-medium">OR</div>

                <div className="bg-gray-900/60 border border-gray-700/50 rounded-xl p-4">
                  <p className="text-xs text-gray-500 mb-2 font-medium uppercase tracking-wider">Send payment to UPI ID</p>
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono font-bold text-teal-400 text-sm">{UPI_ID}</span>
                    <button onClick={copyUpi} className="btn-ghost py-1.5 px-3 text-xs gap-1.5 text-gray-400 hover:text-teal-400">
                      <Copy className="w-3.5 h-3.5" /> Copy
                    </button>
                  </div>
                </div>

                <div className="bg-gray-900/60 rounded-xl p-4 space-y-2">
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Payment Steps</p>
                  {[
                    'Open any UPI app (GPay, PhonePe, Paytm, BHIM)',
                    `Pay ₹${Number(course.price).toLocaleString('en-IN')} to ${UPI_ID}`,
                    'Take a screenshot of the payment confirmation',
                    'Upload screenshot to Imgur / Google Drive',
                    'Click Next and submit the screenshot URL',
                  ].map((s, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <span className="flex-shrink-0 w-5 h-5 rounded-full bg-teal-500/15 border border-teal-500/25 text-teal-400 text-[10px] font-bold flex items-center justify-center mt-0.5">{i + 1}</span>
                      <span className="text-gray-400 text-sm leading-snug">{s}</span>
                    </div>
                  ))}
                </div>

                <button onClick={() => setStep(2)} className="btn-primary w-full py-3.5">
                  I Have Paid — Next
                </button>
              </div>
            ) : (
              /* ── STEP 2: Submit Form ── */
              <form onSubmit={submitOrder} className="p-6 space-y-4" noValidate>
                <div className="bg-teal-500/8 border border-teal-500/20 rounded-xl p-3.5 flex gap-3">
                  <AlertCircle className="w-4 h-4 text-teal-400 flex-shrink-0 mt-0.5" />
                  <p className="text-teal-300/80 text-xs leading-relaxed">After submission, admin will verify your payment and unlock the course within 24 hours.</p>
                </div>

                <Field label="Full Name">
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
                    <input
                      value={form.name}
                      onChange={update('name')}
                      className={`field pl-10 ${errors.name ? 'border-red-500/50' : ''}`}
                      placeholder="Your full name"
                    />
                  </div>
                  {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name}</p>}
                </Field>

                <Field label="Email Address">
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
                    <input
                      type="email"
                      value={form.email}
                      onChange={update('email')}
                      className={`field pl-10 ${errors.email ? 'border-red-500/50' : ''}`}
                      placeholder="your@email.com"
                    />
                  </div>
                  {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email}</p>}
                </Field>

                <Field label="Payment Screenshot URL">
                  <div className="relative">
                    <ImageIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
                    <input
                      value={form.screenshotUrl}
                      onChange={update('screenshotUrl')}
                      className={`field pl-10 ${errors.screenshotUrl ? 'border-red-500/50' : ''}`}
                      placeholder="https://imgur.com/your-screenshot"
                    />
                  </div>
                  {errors.screenshotUrl && <p className="text-red-400 text-xs mt-1">{errors.screenshotUrl}</p>}
                  <p className="text-gray-600 text-xs mt-1.5 flex items-center gap-1">
                    <ExternalLink className="w-3 h-3" />
                    Upload to Imgur.com or Google Drive (public link)
                  </p>
                </Field>

                <div className="flex gap-3 pt-1">
                  <button type="button" onClick={() => setStep(1)} disabled={submitting} className="btn-ghost flex-1 py-3 border border-gray-700/50 text-sm">
                    Back
                  </button>
                  <button type="submit" disabled={submitting} className="btn-primary flex-[2] py-3.5">
                    {submitting ? <><Spinner size={16} /> Submitting...</> : 'Submit Order'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
