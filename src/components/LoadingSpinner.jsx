// File purpose: centered spinner used while data is loading.

export default function LoadingSpinner({ label = 'Loading...' }) {
  return (
    <div className="flex items-center justify-center py-20">
      <div className="flex flex-col items-center gap-3">
        {/* Spinning ring */}
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-slate-900 motion-reduce:animate-none" />
        {/* Label underneath */}
        <span className="text-sm text-slate-500">{label}</span>
      </div>
    </div>
  )
}