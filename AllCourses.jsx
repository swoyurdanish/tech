import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ref, onValue, remove, update } from 'firebase/database'
import { db } from '../firebase/firebase'
import AdminLayout from '../components/AdminLayout'
import { Spinner } from '../components/Loader'
import toast from 'react-hot-toast'
import {
  PlusCircle, Trash2, Edit3, BookOpen, Users, Star,
  Search, ExternalLink, AlertTriangle, X
} from 'lucide-react'

function DeleteModal({ course, onConfirm, onCancel, loading }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/70 backdrop-blur-sm">
      <div className="glass rounded-2xl w-full max-w-sm p-6 shadow-2xl" style={{boxShadow:'0 0 0 1px rgba(239,68,68,.15),0 25px 50px rgba(0,0,0,.5)'}}>
        <div className="w-12 h-12 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center justify-center mb-4">
          <AlertTriangle className="w-6 h-6 text-red-400" />
        </div>
        <h3 className="font-bold text-white text-lg mb-1">Delete Course?</h3>
        <p className="text-gray-500 text-sm mb-1">This will permanently delete:</p>
        <p className="text-gray-300 text-sm font-semibold mb-5 line-clamp-2">{course.title}</p>
        <div className="flex gap-3">
          <button onClick={onCancel} disabled={loading} className="btn-ghost flex-1 border border-gray-700/50 py-2.5 text-sm">Cancel</button>
          <button onClick={onConfirm} disabled={loading} className="btn-danger flex-1 py-2.5 text-sm bg-red-500/10">
            {loading ? <Spinner size={15} /> : <><Trash2 className="w-4 h-4" /> Delete</>}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function AllCourses() {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery]     = useState('')
  const [toDelete, setToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    const r = ref(db, 'courses')
    const unsub = onValue(r, snap => {
      const data = snap.val()
      setCourses(data ? Object.entries(data).map(([id, v]) => ({ id, ...v })).sort((a,b)=>(b.createdAt||0)-(a.createdAt||0)) : [])
      setLoading(false)
    })
    return unsub
  }, [])

  const confirmDelete = async () => {
    if (!toDelete) return
    setDeleting(true)
    try {
      await remove(ref(db, `courses/${toDelete.id}`))
      toast.success(`"${toDelete.title}" deleted`)
      setToDelete(null)
    } catch {
      toast.error('Delete failed. Try again.')
    } finally {
      setDeleting(false)
    }
  }

  const filtered = courses.filter(c =>
    !query || c.title?.toLowerCase().includes(query.toLowerCase()) || c.category?.toLowerCase().includes(query.toLowerCase())
  )

  return (
    <AdminLayout title="All Courses" subtitle={`${courses.length} course${courses.length !== 1 ? 's' : ''} published`}>
      {toDelete && <DeleteModal course={toDelete} onConfirm={confirmDelete} onCancel={() => setToDelete(null)} loading={deleting} />}

      {/* Top bar */}
      <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            className="field pl-10 w-64"
            placeholder="Search courses..."
          />
          {query && (
            <button onClick={() => setQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <Link to="/admin/add-course" className="btn-primary py-2.5 px-5 text-sm">
          <PlusCircle className="w-4 h-4" /> Add Course
        </Link>
      </div>

      {/* Table */}
      {loading ? (
        <div className="glass rounded-2xl py-16 flex justify-center">
          <Spinner size={28} />
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass rounded-2xl py-20 text-center">
          <BookOpen className="w-12 h-12 text-gray-700 mx-auto mb-4" />
          <p className="text-gray-400 font-medium mb-1">{courses.length === 0 ? 'No courses yet' : 'No results found'}</p>
          {courses.length === 0 && (
            <Link to="/admin/add-course" className="btn-primary py-2.5 px-5 text-sm mt-5 inline-flex">
              <PlusCircle className="w-4 h-4" /> Add First Course
            </Link>
          )}
        </div>
      ) : (
        <div className="glass rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-700/30">
                  <th className="tbl-head">Course</th>
                  <th className="tbl-head">Category</th>
                  <th className="tbl-head">Price</th>
                  <th className="tbl-head">Stats</th>
                  <th className="tbl-head">Download</th>
                  <th className="tbl-head">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(c => (
                  <tr key={c.id} className="hover:bg-gray-800/20 transition-colors group">
                    <td className="tbl-cell">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl overflow-hidden bg-gray-800/60 border border-gray-700/50 flex-shrink-0">
                          {c.image ? (
                            <img src={c.image} alt="" className="w-full h-full object-cover" onError={e => {e.target.style.display='none'}} />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <BookOpen className="w-4 h-4 text-gray-600" />
                            </div>
                          )}
                        </div>
                        <div>
                          <div className="font-semibold text-gray-100 text-sm line-clamp-1 max-w-[200px]">{c.title}</div>
                          {c.instructor && <div className="text-gray-600 text-xs">{c.instructor}</div>}
                          {c.isNew && <span className="text-[9px] font-black text-violet-400 uppercase tracking-wider">NEW</span>}
                        </div>
                      </div>
                    </td>
                    <td className="tbl-cell">
                      <span className="text-xs text-teal-400 bg-teal-500/10 border border-teal-500/20 px-2 py-0.5 rounded-full font-medium">{c.category || '—'}</span>
                    </td>
                    <td className="tbl-cell">
                      <div className="font-bold text-teal-400 text-sm">&#8377;{Number(c.price).toLocaleString('en-IN')}</div>
                      {c.originalPrice && <div className="text-gray-600 text-xs line-through">&#8377;{Number(c.originalPrice).toLocaleString('en-IN')}</div>}
                    </td>
                    <td className="tbl-cell">
                      <div className="space-y-0.5">
                        {c.students != null && <div className="flex items-center gap-1 text-xs text-gray-500"><Users className="w-3 h-3" />{Number(c.students).toLocaleString('en-IN')}</div>}
                        {c.rating && <div className="flex items-center gap-1 text-xs text-yellow-400"><Star className="w-3 h-3 fill-yellow-400" />{c.rating}</div>}
                      </div>
                    </td>
                    <td className="tbl-cell">
                      {c.downloadLink ? (
                        <a href={c.downloadLink} target="_blank" rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-teal-400 hover:text-teal-300 transition-colors">
                          View <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : <span className="text-gray-700 text-xs">—</span>}
                    </td>
                    <td className="tbl-cell">
                      <button
                        onClick={() => setToDelete(c)}
                        className="btn-danger py-1.5 px-3 text-xs"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </AdminLayout>
  )
}
