export default function Spinner({ size = 'md' }) {
  const s = size === 'sm' ? 'w-5 h-5' : size === 'lg' ? 'w-10 h-10' : 'w-7 h-7'
  return (
    <div className="flex justify-center items-center p-4">
      <div className={`${s} border-3 border-slate-200 border-t-primary rounded-full animate-spin`} />
    </div>
  )
}
