import { useNavigate } from 'react-router-dom'

export default function Header({ title, showBack = false, right }) {
  const navigate = useNavigate()
  return (
    <header className="sticky top-0 bg-white/95 backdrop-blur-sm border-b border-slate-100 z-20">
      <div className="flex items-center justify-between h-12 px-4 max-w-lg mx-auto">
        <div className="w-10">
          {showBack && (
            <button onClick={() => navigate(-1)} className="p-1 -ml-1 min-w-[44px] min-h-[44px] flex items-center justify-center">
              <svg className="w-5 h-5 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
            </button>
          )}
        </div>
        <h1 className="text-base font-semibold text-slate-800 truncate">{title}</h1>
        <div className="w-10 flex justify-end">{right}</div>
      </div>
    </header>
  )
}
