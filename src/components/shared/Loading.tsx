export function Loading() {
  return (
    <div role="status" className="flex items-center justify-center py-16">
      <div className="w-8 h-8 rounded-full border-2 border-primary-teal border-t-transparent animate-spin" />
      <span className="sr-only">Opening your stories</span>
    </div>
  )
}
