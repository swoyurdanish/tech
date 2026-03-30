import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ref as dbRef, push } from 'firebase/database'
import { db } from '../firebase/firebase'
import AdminLayout from '../components/AdminLayout'
import { Spinner } from '../components/Loader'
import toast from 'react-hot-toast'
import { Image, Link as LinkIcon, Info, CheckCircle } from 'lucide-react'

const CATEGORIES = ['Web Development','AI & ML','DevOps','DSA','Design','Cybersecurity','Mobile','Data Science','Cloud','Other']
const LEVELS = ['Beginner','Intermediate','Advanced','All Levels']

function Field({ label, error, hint, children }) {
  return (
    <div>
      <label className="label">{label}</label>
      {children}
      {hint && !error && <p className="text-gray-600 text-xs mt-1.5 flex items-center gap-1"><Info className="w-3 h-3" />{hint}</p>}
      {error && <p className="text-red-400 text-xs mt-1">{error}</p>}
    </div>
  )
}

export default function AddCourse() {
  const navigate = useNavigate()
  const [saving, setSaving] = useState(false)
  const [done, setDone]     = useState(false)

  const [form, setForm] = useState({
    title: '', description: '', price: '', originalPrice: '',
    category: '', level: 'Beginner', instructor: '', duration: '',
    students: '', rating: '', image: '', downloadLink: '',
    features: '', isNew: false,
  })
  const [errors, setErrors] = useState({})

  const upd = k => e => {
    const val = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setForm(p => ({ ...p, [k]: val }))
    setErrors(p => ({ ...p, [k]: '' }))
  }

  const validate = () => {
    const e = {}
    if (!form.title.trim())        e.title = 'Course title is required'
    if (!form.description.trim())  e.description = 'Description is required'
    if (!form.price || isNaN(+form.price) || +form.price <= 0) e.price = 'Enter a valid price'
    if (!form.category)            e.category = 'Select a category'
    if (form.image && !/^https?:\/\/.+/.test(form.image)) e.image = 'Must be a valid URL (https://...)'
    if (form.downloadLink && !/^https?:\/\/.+/.test(form.downloadLink)) e.downloadLink = 'Must be a valid URL (https://...)'
    if (form.originalPrice && (isNaN(+form.originalPrice) || +form.originalPrice <= 0)) e.originalPrice = 'Must be a valid number'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const submit = async e => {
    e.preventDefault()
    if (!validate()) return
    setSaving(true)
    try {
      const payload = {
        title:        form.title.trim(),
        description:  form.description.trim(),
        price:        Number(form.price),
        category:     form.category,
        level:        form.level,
        isNew:        form.isNew,
        createdAt:    Date.now(),
      }
      if (form.originalPrice) payload.originalPrice = Number(form.originalPrice)
      if (form.instructor)    payload.instructor    = form.instructor.trim()
      if (form.duration)      payload.duration      = form.duration.trim()
      if (form.students)      payload.students      = Number(form.students)
      if (form.rating)        payload.rating        = Number(form.rating)
      if (form.image)         payload.image         = form.image.trim()
      if (form.downloadLink)  payload.downloadLink  = form.downloadLink.trim()
      if (form.features)      payload.features      = form.features.trim()

      await push(dbRef(db, 'courses'), payload)
      setDone(true)
      toast.success('Course published successfully!')
      setTimeout(() => navigate('/admin/courses'), 1800)
    } catch (err) {
      toast.error('Failed to save course. Check your connection.')
      console.error(err)
    } finally {
      setSaving(false)
    }
  }

  if (done) return (
    <AdminLayout title="Add Course">
      <div className="max-w-md mx-auto glass rounded-2xl p-10 text-center mt-8">
        <div className="w-16 h-16 bg-teal-500/10 border border-teal-500/20 rounded-2xl flex items-center justify-center mx-auto mb-5">
          <CheckCircle className="w-8 h-8 text-teal-400" />
        </div>
        <h2 className="font-black text-xl text-white mb-2">Course Published!</h2>
        <p className="text-gray-500 text-sm">Redirecting to course list...</p>
        <div className="mt-4 w-8 h-8 rounded-full border-2 border-teal-500/20 border-t-teal-500 animate-spin mx-auto" />
      </div>
    </AdminLayout>
  )

  return (
    <AdminLayout title="Add Course" subtitle="Create a new course listing">
      <div className="max-w-3xl mx-auto">
        <form onSubmit={submit} className="space-y-6" noValidate>

          {/* Basic Info */}
          <div className="glass rounded-2xl p-6 space-y-5">
            <h2 className="font-bold text-gray-200 text-sm uppercase tracking-wider border-b border-gray-700/50 pb-3">Basic Information</h2>

            <Field label="Course Title *" error={errors.title}>
              <input value={form.title} onChange={upd('title')} className={`field ${errors.title ? 'border-red-500/50' : ''}`} placeholder="e.g. Full Stack Web Development" />
            </Field>

            <Field label="Description *" error={errors.description}>
              <textarea value={form.description} onChange={upd('description')} rows={4} className={`field resize-none ${errors.description ? 'border-red-500/50' : ''}`} placeholder="Describe what students will learn..." />
            </Field>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <Field label="Category *" error={errors.category}>
                <select value={form.category} onChange={upd('category')} className={`field ${errors.category ? 'border-red-500/50' : ''}`}>
                  <option value="">Select category</option>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </Field>
              <Field label="Level">
                <select value={form.level} onChange={upd('level')} className="field">
                  {LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              </Field>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <Field label="Instructor Name">
                <input value={form.instructor} onChange={upd('instructor')} className="field" placeholder="e.g. Rahul Sharma" />
              </Field>
              <Field label="Duration">
                <input value={form.duration} onChange={upd('duration')} className="field" placeholder="e.g. 48 hours" />
              </Field>
            </div>

            <div className="flex items-center gap-3">
              <input type="checkbox" id="isNew" checked={form.isNew} onChange={upd('isNew')} className="w-4 h-4 rounded accent-teal-500 cursor-pointer" />
              <label htmlFor="isNew" className="text-sm text-gray-400 cursor-pointer select-none">Mark as New Course</label>
            </div>
          </div>

          {/* Pricing */}
          <div className="glass rounded-2xl p-6 space-y-5">
            <h2 className="font-bold text-gray-200 text-sm uppercase tracking-wider border-b border-gray-700/50 pb-3">Pricing</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <Field label="Selling Price (INR) *" error={errors.price}>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 text-sm">&#8377;</span>
                  <input type="number" min="1" value={form.price} onChange={upd('price')} className={`field pl-8 ${errors.price ? 'border-red-500/50' : ''}`} placeholder="2999" />
                </div>
              </Field>
              <Field label="Original Price (optional)" error={errors.originalPrice} hint="Used for showing strikethrough discount">
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 text-sm">&#8377;</span>
                  <input type="number" min="1" value={form.originalPrice} onChange={upd('originalPrice')} className={`field pl-8 ${errors.originalPrice ? 'border-red-500/50' : ''}`} placeholder="9999" />
                </div>
              </Field>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <Field label="Number of Students">
                <input type="number" min="0" value={form.students} onChange={upd('students')} className="field" placeholder="e.g. 12500" />
              </Field>
              <Field label="Rating (1–5)">
                <input type="number" min="1" max="5" step="0.1" value={form.rating} onChange={upd('rating')} className="field" placeholder="e.g. 4.8" />
              </Field>
            </div>
          </div>

          {/* Media */}
          <div className="glass rounded-2xl p-6 space-y-5">
            <h2 className="font-bold text-gray-200 text-sm uppercase tracking-wider border-b border-gray-700/50 pb-3">Media & Links</h2>
            <Field label="Course Thumbnail URL" error={errors.image} hint="Paste a public image URL (e.g. from Unsplash, Imgur, Drive)">
              <div className="relative">
                <Image className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
                <input value={form.image} onChange={upd('image')} className={`field pl-10 ${errors.image ? 'border-red-500/50' : ''}`} placeholder="https://..." />
              </div>
            </Field>
            {form.image && /^https?:\/\/.+/.test(form.image) && (
              <div className="rounded-xl overflow-hidden h-40 border border-gray-700/50">
                <img src={form.image} alt="Preview" className="w-full h-full object-cover" onError={e => { e.target.style.display='none' }} />
              </div>
            )}
            <Field label="Download / Access Link" error={errors.downloadLink} hint="Students will see this link only after admin approval">
              <div className="relative">
                <LinkIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
                <input value={form.downloadLink} onChange={upd('downloadLink')} className={`field pl-10 ${errors.downloadLink ? 'border-red-500/50' : ''}`} placeholder="https://drive.google.com/..." />
              </div>
            </Field>
          </div>

          {/* Features */}
          <div className="glass rounded-2xl p-6 space-y-5">
            <h2 className="font-bold text-gray-200 text-sm uppercase tracking-wider border-b border-gray-700/50 pb-3">Course Highlights</h2>
            <Field label="Key Features" hint="One feature per line (shown as checkmarks on course page)">
              <textarea value={form.features} onChange={upd('features')} rows={5} className="field resize-none" placeholder={"Lifetime access\nCertificate of completion\n5 real-world projects\nDoubt support\nMobile app access"} />
            </Field>
          </div>

          {/* Submit */}
          <div className="flex items-center gap-3">
            <button type="submit" disabled={saving} className="btn-primary py-3.5 px-8 text-sm">
              {saving ? <><Spinner size={16} /> Publishing...</> : 'Publish Course'}
            </button>
            <button type="button" onClick={() => navigate('/admin/courses')} className="btn-ghost text-gray-500 py-3.5 px-6 text-sm border border-gray-700/50">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </AdminLayout>
  )
}
