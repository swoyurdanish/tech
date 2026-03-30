import { useState, useEffect } from 'react'
import { ref, onValue } from 'firebase/database'
import { db } from '../firebase/firebase'
import CourseCard from '../components/CourseCard'
import { SkeletonCard } from '../components/Loader'
import { Search, SlidersHorizontal, BookOpen, X } from 'lucide-react'

const CATEGORIES = ['All', 'Web Development', 'AI & ML', 'DevOps', 'DSA', 'Design', 'Cybersecurity', 'Mobile']

export default function Courses() {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery]     = useState('')
  const [cat, setCat]         = useState('All')

  useEffect(() => {
    const r = ref(db, 'courses')
    const unsub = onValue(r, snap => {
      const data = snap.val()
      setCourses(data ? Object.entries(data).map(([id, v]) => ({ id, ...v })) : [])
      setLoading(false)
    })
    return unsub
  }, [])

  const filtered = courses.filter(c => {
    const matchQ   = !query || c.title?.toLowerCase().includes(query.toLowerCase()) || c.description?.toLowerCase().includes(query.toLowerCase()) || c.instructor?.toLowerCase().includes(query.toLowerCase())
    const matchCat = cat === 'All' || c.category === cat
    return matchQ && matchCat
  })

  const clearFilters = () => { setQuery(''); setCat('All') }
  const hasFilter = query || cat !== 'All'

  return (
    <div className="min-h-screen bg-[#0b0f19] relative">
      <div aria-hidden className="bokeh-layer">
        <div className="bokeh-dot" style={{left:'5%',top:'10%',width:220,height:220,background:'radial-gradient(circle,rgba(20,184,166,.1) 0%,transparent 70%)',filter:'blur(70px)','--dur':'12s','--delay':'0s'}} />
        <div className="bokeh-dot" style={{right:'5%',bottom:'20%',width:200,height:200,background:'radial-gradient(circle,rgba(20,184,166,.08) 0%,transparent 70%)',filter:'blur(65px)','--dur':'10s','--delay':'4s'}} />
        <div style={{position:'absolute',inset:0,backgroundImage:'linear-gradient(rgba(20,184,166,.025) 1px,transparent 1px),linear-gradient(90deg,rgba(20,184,166,.025) 1px,transparent 1px)',backgroundSize:'56px 56px'}} />
      </div>

      <div className="relative z-10 pt-28 pb-16 px-4">
        <div className="max-w-7xl mx-auto">

          {/* Header */}
          <div className="mb-9">
            <p className="section-tag mb-2">All Courses</p>
            <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight mb-2">
              Premium Courses
            </h1>
            <p className="text-gray-500 text-sm">
              {loading ? 'Loading...' : `${courses.length} courses available`}
            </p>
          </div>

          {/* Search + Category row */}
          <div className="flex flex-col gap-4 mb-8">
            <div className="relative max-w-lg">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
              <input
                value={query}
                onChange={e => setQuery(e.target.value)}
                className="field pl-11 pr-10"
                placeholder="Search courses, topics, instructors..."
              />
              {query && (
                <button onClick={() => setQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <SlidersHorizontal className="w-4 h-4 text-gray-500 flex-shrink-0" />
              {CATEGORIES.map(c => (
                <button
                  key={c}
                  onClick={() => setCat(c)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all duration-150 cursor-pointer ${
                    cat === c
                      ? 'bg-teal-500/15 border-teal-500/40 text-teal-300'
                      : 'border-gray-700/50 text-gray-500 hover:text-gray-200 hover:border-gray-500/50'
                  }`}
                >
                  {c}
                </button>
              ))}
              {hasFilter && (
                <button onClick={clearFilters} className="px-3 py-1.5 rounded-full text-xs font-medium text-gray-600 hover:text-gray-300 transition-colors flex items-center gap-1 cursor-pointer">
                  <X className="w-3.5 h-3.5" /> Clear
                </button>
              )}
            </div>
          </div>

          {/* Grid */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[1,2,3,4,5,6].map(i => <SkeletonCard key={i} />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="glass rounded-2xl py-20 text-center">
              <BookOpen className="w-12 h-12 text-gray-700 mx-auto mb-4" />
              <p className="text-gray-400 font-medium mb-1">
                {courses.length === 0 ? 'No courses available yet' : 'No courses match your search'}
              </p>
              {hasFilter && (
                <button onClick={clearFilters} className="mt-4 btn-outline py-2 px-5 text-sm">
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <>
              <p className="text-xs text-gray-600 mb-5">{filtered.length} result{filtered.length !== 1 ? 's' : ''}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {filtered.map(c => <CourseCard key={c.id} id={c.id} course={c} />)}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
