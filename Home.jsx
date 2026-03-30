import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ref, onValue } from 'firebase/database'
import { db } from '../firebase/firebase'
import CourseCard from '../components/CourseCard'
import { SkeletonCard } from '../components/Loader'
import {
  GraduationCap, Users, Star, Award, ArrowRight,
  CheckCircle, Zap, BookOpen, Shield, Globe
} from 'lucide-react'

const STATS = [
  { icon: Users,      value: '80,000+', label: 'Active Students'   },
  { icon: BookOpen,   value: '50+',     label: 'Premium Courses'   },
  { icon: Star,       value: '4.8',     label: 'Average Rating'    },
  { icon: Award,      value: '95%',     label: 'Placement Rate'    },
]

const FEATURES = [
  { icon: Zap,        title: 'FAANG Instructors',  desc: 'Learn directly from engineers at Google, Amazon & Meta.' },
  { icon: Shield,     title: 'Lifetime Access',    desc: 'Pay once, access forever. Revisit anytime, anywhere.'   },
  { icon: Globe,      title: 'Real Projects',      desc: '5+ industry-grade projects per course for your portfolio.' },
  { icon: CheckCircle,title: '24hr Doubt Support', desc: 'Never get stuck. Answers guaranteed within 24 hours.'   },
]

export default function Home() {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const r = ref(db, 'courses')
    const unsub = onValue(r, snap => {
      const data = snap.val()
      if (data) {
        const arr = Object.entries(data).map(([id, v]) => ({ id, ...v }))
        setCourses(arr.slice(0, 3)) // show top 3 on home
      } else {
        setCourses([])
      }
      setLoading(false)
    })
    return unsub
  }, [])

  return (
    <div className="min-h-screen bg-[#0b0f19] relative overflow-hidden">

      {/* Bokeh background */}
      <div aria-hidden className="bokeh-layer">
        <div className="bokeh-dot" style={{left:'5%',top:'15%',width:300,height:300,background:'radial-gradient(circle,rgba(20,184,166,.12) 0%,transparent 70%)',filter:'blur(80px)','--dur':'12s','--delay':'0s'}} />
        <div className="bokeh-dot" style={{right:'8%',top:'30%',width:250,height:250,background:'radial-gradient(circle,rgba(20,184,166,.1) 0%,transparent 70%)',filter:'blur(70px)','--dur':'9s','--delay':'3s'}} />
        <div className="bokeh-dot" style={{left:'40%',bottom:'20%',width:200,height:200,background:'radial-gradient(circle,rgba(59,130,246,.08) 0%,transparent 70%)',filter:'blur(60px)','--dur':'15s','--delay':'6s'}} />
        <div className="bokeh-dot" style={{right:'25%',bottom:'10%',width:180,height:180,background:'radial-gradient(circle,rgba(20,184,166,.08) 0%,transparent 70%)',filter:'blur(60px)','--dur':'11s','--delay':'2s'}} />
        <div style={{position:'absolute',inset:0,backgroundImage:'linear-gradient(rgba(20,184,166,.03) 1px,transparent 1px),linear-gradient(90deg,rgba(20,184,166,.03) 1px,transparent 1px)',backgroundSize:'60px 60px'}} />
      </div>

      {/* ── HERO ── */}
      <section className="relative z-10 pt-32 pb-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 border border-teal-500/25 bg-teal-500/8 rounded-full px-4 py-1.5 mb-7">
              <div className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-pulse" />
              <span className="text-teal-300 text-xs font-semibold tracking-wide">India&apos;s #1 Premium Tech Academy</span>
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl font-black text-white leading-[1.08] tracking-tight mb-6">
              Master Tech Skills{' '}
              <span className="relative">
                <span className="bg-gradient-to-r from-teal-400 via-teal-300 to-teal-500 bg-clip-text text-transparent">
                  That Pay Well
                </span>
              </span>
            </h1>

            <p className="text-gray-400 text-lg leading-relaxed max-w-2xl mx-auto mb-9">
              Learn from FAANG engineers, build production-grade projects, and land your dream job.
              Join 80,000 students already transforming their careers.
            </p>

            <div className="flex items-center justify-center gap-3 flex-wrap">
              <Link to="/courses" className="btn-primary px-7 py-3.5 text-base">
                Explore Courses <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/my-orders" className="btn-outline px-7 py-3.5 text-base">
                My Orders
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── STATS ── */}
      <section className="relative z-10 py-14 px-4 border-y border-gray-800/40">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {STATS.map(({ icon: Icon, value, label }) => (
              <div key={label} className="glass rounded-2xl p-5 text-center hover:border-teal-500/25 transition-all duration-300 hover:-translate-y-0.5">
                <div className="inline-flex items-center justify-center w-10 h-10 bg-teal-500/10 rounded-xl border border-teal-500/20 mb-3">
                  <Icon className="w-5 h-5 text-teal-400" />
                </div>
                <div className="text-2xl font-black text-white mb-0.5">{value}</div>
                <div className="text-xs text-gray-500 font-medium">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURED COURSES ── */}
      <section className="relative z-10 py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-end justify-between mb-9 flex-wrap gap-4">
            <div>
              <p className="section-tag mb-2">Top Picks</p>
              <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
                Bestselling Courses
              </h2>
              <p className="text-gray-500 text-sm mt-2">Curated for maximum career impact</p>
            </div>
            <Link to="/courses" className="btn-outline gap-1.5 py-2.5 px-5 text-sm">
              View All Courses <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[1,2,3].map(i => <SkeletonCard key={i} />)}
            </div>
          ) : courses.length === 0 ? (
            <div className="glass rounded-2xl py-16 text-center">
              <BookOpen className="w-12 h-12 text-gray-700 mx-auto mb-4" />
              <p className="text-gray-500 text-sm">No courses published yet. Check back soon.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {courses.map(c => <CourseCard key={c.id} id={c.id} course={c} />)}
            </div>
          )}
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section className="relative z-10 py-16 px-4 border-t border-gray-800/40">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-11">
            <p className="section-tag mb-2">Why TechElite</p>
            <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
              Built for Real Careers
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {FEATURES.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="glass rounded-2xl p-6 hover:border-teal-500/25 hover:-translate-y-0.5 transition-all duration-300">
                <div className="inline-flex items-center justify-center w-11 h-11 bg-teal-500/10 rounded-xl border border-teal-500/20 mb-4">
                  <Icon className="w-5 h-5 text-teal-400" />
                </div>
                <h3 className="font-bold text-gray-100 text-[15px] mb-2">{title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA BANNER ── */}
      <section className="relative z-10 py-16 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="relative overflow-hidden rounded-3xl p-10 text-center"
            style={{background:'linear-gradient(135deg,rgba(20,184,166,.12) 0%,rgba(15,118,110,.08) 50%,rgba(20,184,166,.06) 100%)',border:'1px solid rgba(20,184,166,.2)'}}>
            <div aria-hidden style={{position:'absolute',top:'-40%',left:'-10%',width:'60%',height:'200%',background:'radial-gradient(circle,rgba(20,184,166,.08) 0%,transparent 60%)',transform:'rotate(-15deg)',pointerEvents:'none'}} />
            <GraduationCap className="w-12 h-12 text-teal-400 mx-auto mb-5" />
            <h2 className="text-3xl sm:text-4xl font-black text-white mb-3 tracking-tight">Start Your Tech Journey Today</h2>
            <p className="text-gray-400 mb-7 max-w-xl mx-auto">Limited time — up to 85% off on all premium courses. Over 80,000 students already enrolled.</p>
            <Link to="/courses" className="btn-primary px-8 py-3.5 text-base">
              Claim Discount Now <Zap className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="relative z-10 border-t border-gray-800/40 py-8 px-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-600">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center">
              <GraduationCap className="w-3.5 h-3.5 text-gray-900" />
            </div>
            <span className="font-semibold text-gray-500">TechElite Academy</span>
          </div>
          <span>2024 TechElite Academy. All rights reserved.</span>
          <span>Payments secured &bull; UPI</span>
        </div>
      </footer>
    </div>
  )
}
