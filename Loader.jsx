import { Loader2 } from 'lucide-react'

export default function Loader({ text = 'Loading...' }) {
  return (
    <div className="min-h-screen bg-[#0b0f19] flex items-center justify-center">
      <div className="text-center">
        <div className="relative mx-auto mb-5 w-14 h-14">
          <div className="absolute inset-0 rounded-full border-2 border-teal-500/20" />
          <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-teal-500 animate-spin" />
        </div>
        <p className="text-sm text-gray-400 font-medium">{text}</p>
      </div>
    </div>
  )
}

export function Spinner({ size = 18, className = '' }) {
  return <Loader2 style={{ width: size, height: size }} className={`text-teal-400 animate-spin flex-shrink-0 ${className}`} />
}

export function SkeletonCard() {
  return (
    <div className="card overflow-hidden">
      <div className="h-44 shimmer" />
      <div className="p-5 space-y-3">
        <div className="h-3 w-16 rounded shimmer" />
        <div className="h-4 w-4/5 rounded shimmer" />
        <div className="h-3 w-3/5 rounded shimmer" />
        <div className="h-10 rounded-xl shimmer mt-4" />
      </div>
    </div>
  )
}
