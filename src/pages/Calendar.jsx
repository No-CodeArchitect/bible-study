import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { getKSTDate, getMonthDays, getStartDayOfMonth, formatDateString, formatMonth, isFuture } from '../lib/date'
import Header from '../components/layout/Header'
import BottomSheet from '../components/layout/BottomSheet'
import Button from '../components/ui/Button'
import Spinner from '../components/ui/Spinner'

export default function Calendar() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const kstNow = getKSTDate()
  const [year, setYear] = useState(kstNow.getFullYear())
  const [month, setMonth] = useState(kstNow.getMonth())
  const [logs, setLogs] = useState({})
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    setLoading(true)
    const days = getMonthDays(year, month)
    const from = formatDateString(days[0])
    const to = formatDateString(days[days.length - 1])
    supabase
      .from('devotion_logs')
      .select('*')
      .eq('user_id', user.userId)
      .gte('log_date', from)
      .lte('log_date', to)
      .then(({ data }) => {
        const map = {}
        data?.forEach((d) => { map[d.log_date] = d })
        setLogs(map)
        setLoading(false)
      })
  }, [year, month, user.userId])

  function prevMonth() {
    if (month === 0) { setMonth(11); setYear(year - 1) }
    else setMonth(month - 1)
  }
  function nextMonth() {
    if (month === 11) { setMonth(0); setYear(year + 1) }
    else setMonth(month + 1)
  }

  const days = getMonthDays(year, month)
  const startDay = getStartDayOfMonth(year, month)
  const todayStr = formatDateString(kstNow)

  return (
    <div className="pb-24">
      <Header title="나의 캘린더" />
      <div className="px-4 py-4 max-w-lg mx-auto">
        <div className="flex items-center justify-between mb-4">
          <button onClick={prevMonth} className="p-2 min-w-[44px] min-h-[44px] flex items-center justify-center">
            <svg className="w-5 h-5 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h2 className="text-base font-semibold text-slate-800">
            {formatMonth(new Date(year, month))}
          </h2>
          <button onClick={nextMonth} className="p-2 min-w-[44px] min-h-[44px] flex items-center justify-center">
            <svg className="w-5 h-5 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 mb-2">
          {['일','월','화','수','목','금','토'].map((d, i) => (
            <div key={d} className={`text-center text-xs font-medium py-1 ${i === 0 ? 'text-danger' : i === 6 ? 'text-blue-500' : 'text-slate-500'}`}>
              {d}
            </div>
          ))}
        </div>

        {loading ? <Spinner /> : (
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: startDay }).map((_, i) => <div key={`e-${i}`} />)}
            {days.map((day) => {
              const ds = formatDateString(day)
              const log = logs[ds]
              const future = isFuture(day) && ds !== todayStr
              const isToday = ds === todayStr
              const done = log ? (log.bible_done ? 1 : 0) + (log.prayer_done ? 1 : 0) : 0

              return (
                <button
                  key={ds}
                  disabled={future}
                  onClick={() => !future && setSelected({ date: ds, log })}
                  className={`aspect-square rounded-lg flex flex-col items-center justify-center gap-0.5 text-xs transition-colors min-h-[44px]
                    ${isToday ? 'ring-2 ring-primary ring-offset-1' : ''}
                    ${future ? 'text-slate-300' :
                      done === 2 ? 'bg-success/15 text-success font-semibold' :
                      done === 1 ? 'bg-warning/15 text-warning font-semibold' :
                      log ? 'bg-slate-100 text-slate-500' :
                      'text-slate-600 hover:bg-slate-50'}`}
                >
                  <span>{day.getDate()}</span>
                  <div className="flex gap-0.5">
                    {done >= 1 && <div className={`w-1.5 h-1.5 rounded-full ${done === 2 ? 'bg-success' : 'bg-warning'}`} />}
                    {done === 2 && <div className="w-1.5 h-1.5 rounded-full bg-success" />}
                    {done === 0 && log && <div className="w-1.5 h-1.5 rounded-full bg-slate-300" />}
                  </div>
                </button>
              )
            })}
          </div>
        )}
      </div>

      <BottomSheet
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected?.date}
      >
        {selected && (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className={`text-lg ${selected.log?.bible_done ? 'text-success' : 'text-slate-300'}`}>
                {selected.log?.bible_done ? '✓' : '✗'}
              </span>
              <span className="text-sm text-slate-700">성경 읽기</span>
              {selected.log?.bible_range && (
                <span className="text-xs text-slate-500 ml-auto">{selected.log.bible_range}</span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <span className={`text-lg ${selected.log?.prayer_done ? 'text-success' : 'text-slate-300'}`}>
                {selected.log?.prayer_done ? '✓' : '✗'}
              </span>
              <span className="text-sm text-slate-700">기도하기</span>
              {selected.log?.prayer_minutes && (
                <span className="text-xs text-slate-500 ml-auto">{selected.log.prayer_minutes}분</span>
              )}
            </div>
            {selected.log?.prayer_memo && (
              <div className="bg-slate-50 rounded-lg p-3 text-sm text-slate-600">
                {selected.log.prayer_memo}
              </div>
            )}
            <Button
              onClick={() => {
                setSelected(null)
                navigate(`/devotion?date=${selected.date}`)
              }}
              variant="secondary"
              className="w-full"
            >
              수정
            </Button>
          </div>
        )}
      </BottomSheet>
    </div>
  )
}
