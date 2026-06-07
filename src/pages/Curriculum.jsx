import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { getKSTDateString } from '../lib/date'
import Header from '../components/layout/Header'
import Spinner from '../components/ui/Spinner'

export default function Curriculum() {
  const [weeks, setWeeks] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()
  const today = getKSTDateString()

  useEffect(() => {
    supabase
      .from('curriculum')
      .select('*')
      .order('scheduled_date', { ascending: true })
      .then(({ data }) => {
        setWeeks(data || [])
        setLoading(false)
      })
  }, [])

  if (loading) return <><Header title="커리큘럼" /><Spinner size="lg" /></>

  return (
    <div className="pb-24">
      <Header title="커리큘럼" />
      <div className="px-4 py-4 max-w-lg mx-auto space-y-3">
        {weeks.map((w) => {
          const isPast = w.scheduled_date <= today
          return (
            <button
              key={w.id}
              onClick={() => !w.is_off && w.week_number && navigate(`/curriculum/${w.week_number}`)}
              disabled={w.is_off}
              className={`w-full text-left p-4 rounded-xl border transition-colors
                ${w.is_off ? 'bg-slate-50 border-slate-100 opacity-60' :
                  isPast ? 'bg-white border-slate-200 hover:border-primary/30 shadow-sm' :
                  'bg-white border-slate-100'}`}
            >
              <div className="flex items-center gap-2 mb-1">
                {w.week_number ? (
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full
                    ${isPast ? 'bg-primary/10 text-primary' : 'bg-slate-100 text-slate-500'}`}>
                    {w.week_number}주차
                  </span>
                ) : (
                  <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-400">
                    휴강
                  </span>
                )}
                <span className="text-xs text-slate-400">{w.scheduled_date}</span>
              </div>
              <h3 className={`text-sm font-semibold ${w.is_off ? 'text-slate-400' : 'text-slate-800'}`}>
                {w.title}
              </h3>
              {w.verse_reference && (
                <p className="text-xs text-slate-500 mt-1">{w.verse_reference}</p>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
