import { Link } from 'react-router-dom'
import { Clock, Users, Star, BookOpen, ArrowRight } from 'lucide-react'

export default function CourseCard({ course, id }) {
  const disc = course.originalPrice
    ? Math.round((1 - course.price / course.originalPrice) * 100)
    : null

  return (
    <div className="card-hover group flex flex-col overflow-hidden cursor-pointer">
      {/* Thumbnail */}
      <div className="relative h-44 overflow-hidden bg-gray-900/80 flex-shrink-0">
        {course.image ? (
          <img src={course.image} alt={course.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-900 to-gray-800">
            <BookOpen className="w-12 h-12 text-teal-500/20" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-gray-900/60 via-transparent to-transparent" />
        {disc && (
          <span className="absolute top-3 left-3 bg-teal-500 text-gray-900 text-[10px] font-black px-2.5 py-0.5 rounded-full">
            {disc}% OFF
          </span>
        )}
        {course.isNew && (
          <span className="absolute top-3 right-3 bg-violet-500 text-white text-[10px] font-black px-2.5 py-0.5 rounded-full">
            NEW
          </span>
        )}
      </div>

      {/* Body */}
      <div className="p-5 flex flex-col flex-1 gap-0">
        {course.category && (
          <span className="inline-block text-[10px] font-bold text-teal-400 bg-teal-500/10 border border-teal-500/20 px-2.5 py-0.5 rounded-full uppercase tracking-wider mb-2.5 w-fit">
            {course.category}
          </span>
        )}
        <h3 className="font-bold text-gray-100 text-[15px] leading-snug mb-1.5 line-clamp-2 group-hover:text-teal-400 transition-colors">
          {course.title}
        </h3>
        {course.description && (
          <p className="text-xs text-gray-500 line-clamp-2 mb-3 leading-relaxed flex-1">
            {course.description}
          </p>
        )}

        {/* Meta */}
        <div className="flex items-center gap-3 mb-4 text-[11px] text-gray-500 flex-wrap">
          {course.duration && <span className="flex items-center gap-1"><Clock className="w-3 h-3 text-teal-500/50" />{course.duration}</span>}
          {course.students != null && <span className="flex items-center gap-1"><Users className="w-3 h-3 text-teal-500/50" />{Number(course.students).toLocaleString('en-IN')}</span>}
          {course.rating && <span className="flex items-center gap-1 text-yellow-400"><Star className="w-3 h-3 fill-yellow-400" />{course.rating}</span>}
        </div>

        {/* Price + CTA */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-700/40 mt-auto">
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-black text-teal-400">&#8377;{Number(course.price).toLocaleString('en-IN')}</span>
            {course.originalPrice && (
              <span className="text-xs text-gray-600 line-through">&#8377;{Number(course.originalPrice).toLocaleString('en-IN')}</span>
            )}
          </div>
          <Link to={`/course/${id}`} className="btn-primary py-2 px-4 text-xs gap-1.5">
            Enroll <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  )
}
