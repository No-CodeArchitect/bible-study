import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { getKSTDate, getMonthDays, getStartDayOfMonth, formatDateString, formatMonth, isFuture } from '../lib/date'
import Header from '../components/layout/Header'
import Spinner from '../components/ui/Spinner'

export default function ShareDetail() {
  const { userId } = useParams()
  const kstNow = getKSTDate()
  const [year, setYear] = useState(kstNow.getFullYear())
  const [month, setMonth] = useState(kstNow.getMonth())
  const [nickname, setNickname] = useState('')
  const [logs, setLogs] = useState({})
  const [loading, setLoading] = useState(true)
  const [denied, setDenied] = useState(false)

  useEffect(() => {
    supabase
      .from('users')
      .select('nickname, share_enabled')
      .eq('id', userId)
      .single()
      .then(({ data }) => {
        if (!data?.share_enabled) {
          setDenied(true)
          setLoading(false)
          return
        }
        setNickname(data.nickname)
      })
  }, [userId])

  useEffect(() => {
    if (denied || !nickname) return
    setLoading(true)
    const days = getMonthDays(year, month)
    const from = formatDateString(days[0])
    const to = formatDateString(days[days.length - 1])
    supabase
      .from('devotion_logs')
      .select('log_date, bible_done, bible_range')
      .eq('user_id', userId)
      .gte('log_date', from)
      .lte('log_date', to)
      .then(({ data }) => {
        const map = {}
        data?.forEach((d) => { map[d.log_date] = d })
        setLogs(map)
        setLoading(false)
      })
  }, [year, month, userId, nickname, denied])

  function prevMonth() {
    if (month === 0) { setMonth(11); setYear(year - 1) }
    else setMonth(month - 1)
  }
  function nextMonth() {
    if (month === 11) { setMonth(0); setYear(year + 1) }
    else setMonth(month + 1)
  }

  if (denied) return (
    <>
      <Header title="비공개" showBack />
      <p className="text-center py-16 text-slate-500 text-sm">이 멤버는 경건생활을 공유하지 않고 있습니다.</p>
    </>
  )

  const days = getMonthDays(year, month)
  const startDay = getStartDayOfMonth(year, month)
  const todayStr = formatDateString(kstNow)

  return (
    <div className="pb-24">
      <Header title={`${nickname}님의 경건 캘린더`} showBack />
      <div className="px-4 py-4 max-w-lg mx-auto">
        <div className="flex items-center justify-between mb-4">
          <button onClick={prevMonth} className="p-2 min-w-[44px] min-h-[44px] flex items-center justify-center">
            <svg className="w-5 h-5 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h2 className="text-base font-semibold text-slate-800">{formatMonth(new Date(year, month))}</h2>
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

              return (
                <div
                  key={ds}
                  className={`aspect-square rounded-lg flex flex-col items-center justify-center text-xs
                    ${future ? 'text-slate-300' :
                      log?.bible_done ? 'bg-success/15 text-success font-semibold' :
                      'text-slate-500'}`}
                >
                  <span>{day.getDate()}</span>
                  {log?.bible_done && <div className="w-1.5 h-1.5 rounded-full bg-success mt-0.5" />}
                </div>
              )
            })}
          </div>
        )}

        <p className="text-[10px] text-slate-400 mt-4 text-center">성경 읽기 현황만 공개됩니다. 기도 기록은 비공개입니다.</p>
      </div>
    </div>
  )
}
