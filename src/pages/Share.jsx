import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { getKSTDate, getMonthDays, getStartDayOfMonth, formatDateString, formatMonth, isFuture } from '../lib/date'
import Header from '../components/layout/Header'
import BottomSheet from '../components/layout/BottomSheet'
import Spinner from '../components/ui/Spinner'

const USER_COLORS = [
  '#ef4444', '#f97316', '#eab308', '#22c55e', '#14b8a6',
  '#3b82f6', '#8b5cf6', '#ec4899', '#6366f1',
]

export default function Share() {
  const { user } = useAuth()
  const kstNow = getKSTDate()
  const [year, setYear] = useState(kstNow.getFullYear())
  const [month, setMonth] = useState(kstNow.getMonth())
  const [members, setMembers] = useState([])
  const [allLogs, setAllLogs] = useState({})
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)
  const [expandedUser, setExpandedUser] = useState(null)

  useEffect(() => {
    supabase
      .from('users')
      .select('id, nickname, share_enabled')
      .order('created_at', { ascending: true })
      .then(({ data }) => {
        setMembers(data || [])
      })
  }, [])

  const sharedMembers = members.filter((m) => m.share_enabled || m.id === user.userId)

  useEffect(() => {
    if (!sharedMembers.length) return
    setLoading(true)
    const days = getMonthDays(year, month)
    const from = formatDateString(days[0])
    const to = formatDateString(days[days.length - 1])
    const sharedIds = sharedMembers.map((m) => m.id)

    supabase
      .from('devotion_logs')
      .select('user_id, log_date, bible_done, bible_range, prayer_done, prayer_minutes, prayer_memo')
      .in('user_id', sharedIds)
      .gte('log_date', from)
      .lte('log_date', to)
      .then(({ data }) => {
        const map = {}
        data?.forEach((d) => {
          if (!map[d.log_date]) map[d.log_date] = []
          map[d.log_date].push(d)
        })
        setAllLogs(map)
        setLoading(false)
      })
  }, [year, month, members.length])

  function prevMonth() {
    if (month === 0) { setMonth(11); setYear(year - 1) }
    else setMonth(month - 1)
  }
  function nextMonth() {
    if (month === 11) { setMonth(0); setYear(year + 1) }
    else setMonth(month + 1)
  }

  function getMemberColor(memberId) {
    const idx = sharedMembers.findIndex((m) => m.id === memberId)
    return USER_COLORS[idx % USER_COLORS.length]
  }

  function getMemberNickname(memberId) {
    const m = members.find((m) => m.id === memberId)
    return m?.nickname || '?'
  }

  const days = getMonthDays(year, month)
  const startDay = getStartDayOfMonth(year, month)
  const todayStr = formatDateString(kstNow)

  const MAX_DOTS = 3

  function getDateUsers(dateStr) {
    const logs = allLogs[dateStr] || []
    return logs.filter((l) => l.bible_done || l.prayer_done)
  }

  function handleDateClick(dateStr) {
    const users = getDateUsers(dateStr)
    if (!users.length) return
    setExpandedUser(null)
    setSelected({ date: dateStr, users })
  }

  return (
    <div className="pb-24">
      <Header title="공유 캘린더" />
      <div className="px-4 py-4 max-w-lg mx-auto">
        <div className="flex flex-wrap gap-2 mb-4">
          {sharedMembers.map((m) => (
            <div key={m.id} className="flex items-center gap-1.5 text-xs text-slate-600">
              <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: getMemberColor(m.id) }} />
              <span>{m.nickname}{m.id === user.userId ? ' (나)' : ''}</span>
            </div>
          ))}
        </div>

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
              const future = isFuture(day) && ds !== todayStr
              const dateUsers = getDateUsers(ds)
              const isToday = ds === todayStr
              const hasUsers = dateUsers.length > 0

              return (
                <button
                  key={ds}
                  disabled={future || !hasUsers}
                  onClick={() => handleDateClick(ds)}
                  className={`aspect-square rounded-lg flex flex-col items-center justify-center gap-0.5 text-xs transition-colors min-h-[44px]
                    ${isToday ? 'ring-2 ring-primary ring-offset-1' : ''}
                    ${future ? 'text-slate-300' : hasUsers ? 'text-slate-700 hover:bg-slate-50' : 'text-slate-400'}`}
                >
                  <span className="font-medium">{day.getDate()}</span>
                  {hasUsers && (
                    <div className="flex items-center gap-px">
                      {dateUsers.slice(0, MAX_DOTS).map((u) => (
                        <div
                          key={u.user_id}
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: getMemberColor(u.user_id) }}
                        />
                      ))}
                      {dateUsers.length > MAX_DOTS && (
                        <span className="text-[8px] text-slate-400 ml-0.5">
                          +{dateUsers.length - MAX_DOTS}
                        </span>
                      )}
                    </div>
                  )}
                </button>
              )
            })}
          </div>
        )}
      </div>

      <BottomSheet
        open={!!selected}
        onClose={() => { setSelected(null); setExpandedUser(null) }}
        title={selected?.date}
      >
        {selected && (
          <div className="space-y-2">
            {selected.users.map((log) => {
              const isExpanded = expandedUser === log.user_id
              const nickname = getMemberNickname(log.user_id)
              const color = getMemberColor(log.user_id)

              return (
                <div key={log.user_id} className="rounded-xl border border-slate-100 overflow-hidden">
                  <button
                    onClick={() => setExpandedUser(isExpanded ? null : log.user_id)}
                    className="w-full flex items-center gap-3 p-3 hover:bg-slate-50 transition-colors min-h-[44px]"
                  >
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0" style={{ backgroundColor: color }}>
                      {nickname[0]}
                    </div>
                    <span className="text-sm font-medium text-slate-800 flex-1 text-left">{nickname}</span>
                    <div className="flex items-center gap-1.5">
                      {log.bible_done && <span className="text-xs bg-success/10 text-success px-1.5 py-0.5 rounded">성경</span>}
                      {log.prayer_done && <span className="text-xs bg-blue-50 text-blue-500 px-1.5 py-0.5 rounded">기도</span>}
                      <svg className={`w-4 h-4 text-slate-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="px-4 pb-3 pt-1 border-t border-slate-50 space-y-2 bg-slate-50/50">
                      <div className="flex items-center gap-2">
                        <span className={`text-base ${log.bible_done ? 'text-success' : 'text-slate-300'}`}>
                          {log.bible_done ? '✓' : '✗'}
                        </span>
                        <span className="text-sm text-slate-700">성경 읽기</span>
                        {log.bible_range && (
                          <span className="text-xs text-slate-500 ml-auto">{log.bible_range}</span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`text-base ${log.prayer_done ? 'text-success' : 'text-slate-300'}`}>
                          {log.prayer_done ? '✓' : '✗'}
                        </span>
                        <span className="text-sm text-slate-700">기도하기</span>
                        {log.prayer_minutes && (
                          <span className="text-xs text-slate-500 ml-auto">{log.prayer_minutes}분</span>
                        )}
                      </div>
                      {log.prayer_memo && (
                        <div className="bg-white rounded-lg p-3 text-sm text-slate-600">
                          {log.prayer_memo}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </BottomSheet>
    </div>
  )
}
